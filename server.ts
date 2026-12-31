import express from "express";
import dns from "node:dns/promises";
import http from "node:http";
import net from "node:net";
import fs from "fs";
import path from "path";
import zlib from "node:zlib";
import dotenv from "dotenv";
import {
  isPrivateOrReservedIp,
  isBlockedConnectorUrl,
  buildConnectorHostAllowlist,
  isAllowedConnectorHost,
  normalizeConnectorIso3,
} from "./src/server/serverValidation";
import {
  createCompressionMiddleware,
  createRateLimiter,
  negotiateContentEncoding,
  resolveTrustProxySetting,
} from "./src/server/runtimeHygiene";
import { extractInlineScriptHashesFromHtml, buildAtlasCsp } from "./src/server/cspPolicy";
import apiRegistry from "./src/data/apiRegistry.json";

dotenv.config();

function resolvePort(): number {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--port" || arg === "-p") {
      const next = Number(args[i + 1]);
      if (Number.isInteger(next) && next > 0) return next;
    } else if (arg.startsWith("--port=")) {
      const val = Number(arg.slice("--port=".length));
      if (Number.isInteger(val) && val > 0) return val;
    }
  }
  const envPort = Number(process.env.PORT);
  return Number.isInteger(envPort) && envPort > 0 ? envPort : 3000;
}

const app = express();
const PORT = resolvePort();

function resolveDistDir(): string {
  const candidates = [
    path.resolve(process.cwd(), "dist"),
    ...(typeof __dirname !== "undefined" ? [path.resolve(__dirname)] : []),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, "index.html"))) {
      return dir;
    }
  }
  return candidates[0];
}

function resolveMountPrefix(): string {
  const raw = process.env.BASE_PATH || process.env.BASE_URL || process.env.VITE_BASE_PATH || "";
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "/" || trimmed === "." || trimmed === "./") return "";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.replace(/\/+$/, "");
}

app.disable("x-powered-by");
app.set("trust proxy", resolveTrustProxySetting(process.env.TRUST_PROXY));

function computeSpaInlineScriptHashes(distDir: string): string[] {
  const indexHtmlPath = path.join(distDir, "index.html");
  if (!fs.existsSync(indexHtmlPath)) return [];
  try {
    const html = fs.readFileSync(indexHtmlPath, "utf8");
    return extractInlineScriptHashesFromHtml(html);
  } catch {
    return [];
  }
}

function computeDocsInlineScriptHashes(docsDir: string): string[] {
  if (!fs.existsSync(docsDir)) return [];
  const hashSet = new Set<string>();
  const stack = [docsDir];
  try {
    while (stack.length > 0) {
      const current = stack.pop()!;
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const full = path.join(current, entry.name);
        if (entry.isDirectory()) {
          stack.push(full);
        } else if (entry.isFile() && entry.name.endsWith(".html")) {
          const html = fs.readFileSync(full, "utf8");
          for (const h of extractInlineScriptHashesFromHtml(html)) {
            hashSet.add(h);
          }
        }
      }
    }
  } catch {
    return [];
  }
  return Array.from(hashSet);
}

const CONNECT_SRC_ALLOWLIST: string[] = apiRegistry.connectSrcAllowlist;

const mountPrefixForCsp = resolveMountPrefix();
const docsPathPrefix = `${mountPrefixForCsp}/docs`;
let cachedSpaScriptHashes: string[] | null = null;
let cachedDocsScriptHashes: string[] | null = null;

app.use((req, res, next) => {
  const isProdEnv = process.env.NODE_ENV === "production";
  const reqPath = req.path || "/";
  const isDocsRoute = reqPath === docsPathPrefix || reqPath.startsWith(`${docsPathPrefix}/`);

  if (isProdEnv) {
    const distDir = resolveDistDir();
    if (cachedSpaScriptHashes === null) {
      cachedSpaScriptHashes = computeSpaInlineScriptHashes(distDir);
    }
    if (isDocsRoute && cachedDocsScriptHashes === null) {
      cachedDocsScriptHashes = computeDocsInlineScriptHashes(path.join(distDir, "docs"));
    }
  }

  const routeHashes = isDocsRoute ? cachedDocsScriptHashes : cachedSpaScriptHashes;
  const prodScriptPolicy = isProdEnv
    ? (routeHashes && routeHashes.length > 0 ? routeHashes : (isDocsRoute ? ["'unsafe-inline'"] : []))
    : ["'unsafe-inline'"];

  const scriptSrcTokens = [
    "'self'",
    ...prodScriptPolicy,
    ...(isProdEnv ? [] : ["'unsafe-eval'"]),
  ];

  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader(
    "Content-Security-Policy",
    buildAtlasCsp({
      connectSrcAllowlist: CONNECT_SRC_ALLOWLIST,
      scriptSrcTokens,
      isProd: isProdEnv,
      isDocsRoute,
    })
  );
  next();
});

const compressionMiddleware = createCompressionMiddleware({ thresholdBytes: 1024 });
if (process.env.NODE_ENV === "production") {
  app.use(compressionMiddleware);
}

app.use(express.json({ limit: "16kb" }));

const MAX_CONNECTOR_PROBE_BYTES = 1024 * 1024; // 1 MB upstream probe read cap

const connectorProbeLimiter = createRateLimiter({ windowMs: 60_000, max: 60 });
const datasetRawLimiter = createRateLimiter({ windowMs: 60_000, max: 120 });

async function readUpstreamBytesCapped(
  response: globalThis.Response,
  maxBytes: number
): Promise<{ buffer: Buffer; byteLength: number; truncated: boolean }> {
  const declaredLen = Number(response.headers.get("content-length"));
  if (!response.body) {
    return { buffer: Buffer.alloc(0), byteLength: 0, truncated: false };
  }

  const reader = response.body.getReader();
  const chunks: Buffer[] = [];
  let totalBytes = 0;
  let truncated = false;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;

      const remaining = maxBytes - totalBytes;
      if (remaining <= 0) {
        truncated = true;
        await reader.cancel().catch(() => {});
        break;
      }

      if (value.byteLength > remaining) {
        chunks.push(Buffer.from(value.subarray(0, remaining)));
        totalBytes += remaining;
        truncated = true;
        await reader.cancel().catch(() => {});
        break;
      }

      chunks.push(Buffer.from(value));
      totalBytes += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }

  return {
    buffer: Buffer.concat(chunks),
    byteLength: Number.isFinite(declaredLen) && declaredLen > totalBytes ? declaredLen : totalBytes,
    truncated
  };
}

async function readUpstreamTextCapped(response: globalThis.Response, maxBytes: number): Promise<{ text: string; byteLength: number }> {
  const { buffer, byteLength } = await readUpstreamBytesCapped(response, maxBytes);
  return {
    text: buffer.toString("utf8"),
    byteLength
  };
}

import externalApisPayload from "./src/data/externalApisIngestion.json";
import akpRegistryPayload from "./src/data/akpRegistry241.json";
import { INITIAL_PIPELINE_STEPS } from "./src/data/atlas-pipeline";
import { getInitialEntities } from "./src/data/atlas-raw-data";

const EXTERNAL_API_CONNECTORS = externalApisPayload.connectors;
const CONNECTOR_HOST_ALLOWLIST = buildConnectorHostAllowlist(EXTERNAL_API_CONNECTORS);
const AKP_DATASETS_COUNT = akpRegistryPayload.pillarsMeta.reduce((sum, pillar) => sum + pillar.count, 0);
const PIPELINE_STAGES_COUNT = INITIAL_PIPELINE_STEPS.length;
const CANONICAL_ENTITIES_COUNT = getInitialEntities().length;

const apiRouter = express.Router();

/**
 * Health check endpoint
 */
apiRouter.get("/health", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({
    status: "ok",
    ingestionEngine: "operational",
    timestamp: new Date().toISOString()
  });
});

/**
 * Ingestion Engine Status & Telemetry
 */
apiRouter.get("/ingest/status", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const uniqueOrganizations = new Set(
    EXTERNAL_API_CONNECTORS.map((connector: { organization?: string }) => connector.organization).filter(Boolean)
  ).size;
  res.json({
    status: "operational",
    engineVersion: "2.4.0",
    connectorsCount: EXTERNAL_API_CONNECTORS.length,
    institutionalSourcesCount: uniqueOrganizations,
    akpDatasetsCount: AKP_DATASETS_COUNT,
    pipelineStagesCount: PIPELINE_STAGES_COUNT,
    canonicalEntitiesCount: CANONICAL_ENTITIES_COUNT,
    offlineCacheActive: true,
    timestamp: new Date().toISOString()
  });
});

/**
 * Raw Tracked Dataset Endpoint for Browser Web Crypto SHA-256 Verification
 */
const ALLOWED_TRACKED_DATASETS = new Set([
  "public/africa-final.svg",
  "src/data/africaFinalGeometry.ts",
  "src/data/authenticEthnicTreeSvg.ts",
  "src/data/afriataMasterTreeData.ts",
  "src/data/slaveVoyagesData.ts",
  "src/data/records-with-descriptions.json",
  "src/data/wikipediaTableEntries.json",
  "src/data/atlas-observations-seed.ts"
]);

apiRouter.get(["/research/dataset-raw", "/datasets/raw"], datasetRawLimiter, async (req, res) => {
  const fileScope = typeof req.query.file === "string" ? req.query.file : "";
  if (!ALLOWED_TRACKED_DATASETS.has(fileScope)) {
    return res.status(400).json({ error: "Invalid dataset scope" });
  }
  const baseDir = path.resolve(process.cwd());
  const fullPath = path.resolve(baseDir, fileScope);
  if (!fullPath.startsWith(baseDir + path.sep)) {
    return res.status(400).json({ error: "Invalid dataset path" });
  }
  try {
    const stat = await fs.promises.stat(fullPath);
    if (!stat.isFile()) {
      return res.status(404).json({ error: "Dataset file not found" });
    }
    const encoding = req.method === "HEAD" ? null : negotiateContentEncoding(req.headers["accept-encoding"]);
    const etag = `"${stat.size}-${Math.trunc(stat.mtimeMs)}-${encoding ?? "identity"}"`;
    res.setHeader("Vary", "Accept-Encoding");
    res.setHeader("ETag", etag);
    res.setHeader("Cache-Control", "public, max-age=3600");
    if (req.headers["if-none-match"] === etag) {
      return res.status(304).end();
    }
    res.setHeader("Content-Type", "application/octet-stream");
    if (req.method === "HEAD") {
      res.setHeader("Content-Length", String(stat.size));
      return res.status(200).end();
    }

    const fileStream = fs.createReadStream(fullPath);
    fileStream.on("error", () => {
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to stream dataset" });
      } else {
        res.end();
      }
    });

    if (encoding === "br" || encoding === "gzip") {
      res.setHeader("Content-Encoding", encoding);
      const transform =
        encoding === "br"
          ? zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } })
          : zlib.createGzip({ level: 6 });
      transform.on("error", () => {
        fileStream.destroy();
        if (!res.headersSent) {
          res.status(500).json({ error: "Failed to compress dataset" });
        } else {
          res.end();
        }
      });
      res.on("close", () => {
        fileStream.destroy();
        transform.destroy();
      });
      fileStream.pipe(transform).pipe(res);
      return;
    }

    res.setHeader("Content-Length", String(stat.size));
    res.on("close", () => fileStream.destroy());
    fileStream.pipe(res);
  } catch {
    return res.status(404).json({ error: "Dataset file not found" });
  }
});

/**
 * Server-Side Connector Handshake & Live Probe
 * Bypasses client-side browser CORS restrictions for multilateral data feeds
 */
apiRouter.post("/ingest/test-connector", connectorProbeLimiter, async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : null;
  const rawConnectorId = body ? (body as Record<string, unknown>).connectorId : undefined;
  const rawCountryIso3 = body ? (body as Record<string, unknown>).countryIso3 : undefined;
  if (typeof rawConnectorId !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(rawConnectorId.trim())) {
    return res.status(400).json({ error: "Invalid connectorId" });
  }
  const connectorId = rawConnectorId.trim();
  const safeIso3 = normalizeConnectorIso3(typeof rawCountryIso3 === "string" ? rawCountryIso3 : "GHA");
  const connector = EXTERNAL_API_CONNECTORS.find(c => c.id === connectorId);
  const startTime = performance.now();

  if (!connector) {
    return res.status(404).json({
      connectorId: String(connectorId || ""),
      url: "",
      status: "UNAVAILABLE",
      latencyMs: 0,
      statusCode: 404,
      payloadSize: 0,
      errorMessage: `Unknown connector ID: ${String(connectorId || "")}`,
      sampleRecord: { error: "Connector not registered in externalApisIngestion.json" },
      retrievedAt: new Date().toISOString()
    });
  }

  const targetUrl = connector.sampleEndpoint.replace(/\{iso3\}/g, encodeURIComponent(safeIso3));

  try {
    const parsedUrl = new URL(targetUrl);
    const host = parsedUrl.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (isBlockedConnectorUrl(parsedUrl) || !isAllowedConnectorHost(host, CONNECTOR_HOST_ALLOWLIST)) {
      return res.status(400).json({ error: "Connector target URL is not permitted" });
    }

    if (net.isIP(host) === 0) {
      const resolved = await dns.lookup(host, { all: true });
      if (!resolved.length || resolved.some((entry) => isPrivateOrReservedIp(entry.address))) {
        return res.status(400).json({ error: "Connector target resolved to a non-public address" });
      }
    }

    const upstreamRes = await fetch(parsedUrl.toString(), {
      signal: AbortSignal.timeout(5000),
      redirect: "error",
      headers: {
        "Accept": "application/json, application/geo+json, text/plain;q=0.5",
        "User-Agent": "Afriata-Data-Atlas/2.4 (Open Knowledge Research)"
      }
    });
    const latency = Math.round(performance.now() - startTime);

    if (upstreamRes.ok) {
      const contentType = (upstreamRes.headers.get("content-type") || "").toLowerCase();
      const isPermittedContentType =
        contentType.includes("application/json") ||
        contentType.includes("+json") ||
        contentType.includes("text/plain");
      if (!isPermittedContentType) {
        await upstreamRes.body?.cancel().catch(() => {});
        return res.json({
          connectorId,
          url: targetUrl,
          status: "UPSTREAM_ERROR",
          latencyMs: latency,
          statusCode: upstreamRes.status,
          payloadSize: 0,
          errorMessage: `Unexpected upstream Content-Type: ${contentType || "unknown"}`,
          sampleRecord: {
            error: `Upstream returned unsupported Content-Type (${contentType || "unknown"})`,
            source: connector.name,
            country: safeIso3
          },
          retrievedAt: new Date().toISOString()
        });
      }

      const { text: rawText, byteLength } = await readUpstreamTextCapped(upstreamRes, MAX_CONNECTOR_PROBE_BYTES);
      let data: unknown = rawText;
      try {
        data = JSON.parse(rawText);
      } catch {
        // Plain-text upstream response
      }
      return res.json({
        connectorId,
        url: targetUrl,
        status: "SUCCESS",
        latencyMs: latency,
        statusCode: upstreamRes.status,
        payloadSize: byteLength,
        sampleRecord: Array.isArray(data) ? (data[1] || data[0] || data) : data,
        retrievedAt: new Date().toISOString()
      });
    }

    const { byteLength: errBytes } = await readUpstreamTextCapped(upstreamRes, 16 * 1024).catch(() => ({ text: "", byteLength: 0 }));
    return res.json({
      connectorId,
      url: targetUrl,
      status: "UPSTREAM_ERROR",
      latencyMs: latency,
      statusCode: upstreamRes.status,
      payloadSize: errBytes,
      errorMessage: `Upstream HTTP ${upstreamRes.status}`,
      sampleRecord: {
        error: `Upstream responded with HTTP ${upstreamRes.status}`,
        source: connector.name,
        country: safeIso3
      },
      retrievedAt: new Date().toISOString()
    });
  } catch (err: unknown) {
    const latency = Math.round(performance.now() - startTime);
    const errName = err instanceof Error ? err.name : "";
    const isTimeout = errName === "TimeoutError" || errName === "AbortError";
    const errMsg = isTimeout ? "Upstream probe timed out (5000ms)" : "Upstream network probe unavailable";
    return res.json({
      connectorId,
      url: targetUrl,
      status: "UNAVAILABLE",
      latencyMs: Math.max(1, latency),
      statusCode: isTimeout ? 504 : 502,
      payloadSize: 0,
      errorMessage: errMsg,
      sampleRecord: {
        error: errMsg,
        source: connector.name,
        country: safeIso3
      },
      retrievedAt: new Date().toISOString()
    });
  }
});

// Return structured JSON 404 for unknown API endpoints instead of falling through to SPA HTML
apiRouter.all("*", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found" });
});

// Production static file serving or development Vite handling
async function startServer() {
  const mountPrefix = resolveMountPrefix();
  const distPath = resolveDistDir();
  const docsPath = path.join(distPath, "docs");

  if (process.env.NODE_ENV !== "production") {
    app.use("/api", compressionMiddleware, apiRouter);
    if (mountPrefix) {
      app.use(`${mountPrefix}/api`, compressionMiddleware, apiRouter);
    }
  } else {
    app.use("/api", apiRouter);
    if (mountPrefix) {
      app.use(`${mountPrefix}/api`, apiRouter);
    }
  }

  // Return structured JSON errors for malformed/oversized API bodies and unexpected route exceptions
  app.use((err: { type?: string; status?: number; statusCode?: number } | null, req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (!err) return next();
    const reqPath = req.path || "";
    const isApiRequest =
      reqPath === "/api" ||
      reqPath.startsWith("/api/") ||
      (mountPrefix ? reqPath === `${mountPrefix}/api` || reqPath.startsWith(`${mountPrefix}/api/`) : false);
    const isBodyParserError = err.type === "entity.parse.failed" || err.type === "entity.too.large";
    if (!isApiRequest && !isBodyParserError) {
      return next(err);
    }
    if (res.headersSent) {
      return next(err);
    }
    res.setHeader("Cache-Control", "no-store");
    if (err.type === "entity.too.large") {
      return res.status(413).json({ error: "Payload too large" });
    }
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Invalid JSON payload" });
    }
    const status = typeof err.statusCode === "number" ? err.statusCode : typeof err.status === "number" ? err.status : 500;
    const safeStatus = status >= 400 && status < 600 ? status : 500;
    return res.status(safeStatus).json({ error: safeStatus < 500 ? "Request error" : "Internal server error" });
  });

  const createStaticCacheHeaders = (rootDir: string) => {
    const resolvedRoot = path.resolve(rootDir);
    return (res: express.Response, filePath: string) => {
      const rel = path.relative(resolvedRoot, path.resolve(filePath)).replace(/\\/g, "/");
      const baseName = path.posix.basename(rel);
      if (baseName === "index.html" || baseName === "sw.js" || baseName === "manifest.webmanifest") {
        res.setHeader("Cache-Control", "no-cache");
        return;
      }
      if (rel.startsWith("assets/") && /[-.][A-Za-z0-9_-]{8}(?:\.lean)?\.[^./]+$/.test(baseName)) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      }
    };
  };

  const docsMount = `${mountPrefix}/docs`;
  if (fs.existsSync(path.join(docsPath, "index.html"))) {
    app.use(docsMount, (req, res, next) => {
      if (req.originalUrl.split("?")[0] === docsMount) {
        return res.redirect(301, `${docsMount}/`);
      }
      next();
    }, express.static(docsPath, { setHeaders: createStaticCacheHeaders(docsPath) }));
  }

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== "production") {
    const hmrDisabled = process.env.DISABLE_HMR === "true";
    let viteInstance: Awaited<ReturnType<typeof import("vite").createServer>> | null = null;
    const viteReady = import("vite")
      .then(({ createServer: createViteServer }) =>
        createViteServer({
          server: {
            middlewareMode: true,
            allowedHosts: true,
            ...(hmrDisabled
              ? { hmr: false, ws: false }
              : { hmr: { server: httpServer } }),
          },
          appType: "spa",
        })
      )
      .then((vite) => {
        viteInstance = vite;
        return vite;
      })
      .catch((err) => {
        console.error("Failed to initialize Vite dev middleware:", err);
        throw err;
      });

    if (hmrDisabled) {
      app.get("/@vite/client", async (_req, res, next) => {
        try {
          const vite = viteInstance || (await viteReady);
          const result = await vite.transformRequest("/@vite/client");
          if (!result?.code) return next();
          // Neutralize Vite's client WebSocket transport when HMR is explicitly disabled
          // so browsers do not log failed ws://host:24678 attempts, unhandled rejections, or ws.send errors.
          const patched = result.code
            .replace("await wsTransport.connect(handlers);", "return;")
            .replace("await wsTransport.disconnect();", "return;")
            .replace("wsTransport.send(data);", "return;");
          res.setHeader("Content-Type", "application/javascript; charset=utf-8");
          res.setHeader("Cache-Control", "no-cache");
          res.send(patched);
        } catch (err) {
          next(err);
        }
      });
    }

    app.use(async (req, res, next) => {
      if (viteInstance) {
        return viteInstance.middlewares(req, res, next);
      }
      try {
        const vite = await viteReady;
        return vite.middlewares(req, res, next);
      } catch (err) {
        return next(err);
      }
    });
  } else {
    const mountStaticAt = mountPrefix || "/";
    app.use(mountStaticAt, express.static(distPath, { setHeaders: createStaticCacheHeaders(distPath) }));
    if (mountPrefix) {
      app.get(mountPrefix, (req, res, next) => {
        if (req.originalUrl.split("?")[0] === mountPrefix) {
          return res.redirect(301, `${mountPrefix}/`);
        }
        next();
      });
    }
    const spaFallbackRoute = mountPrefix ? `${mountPrefix}/*` : "*";
    app.get(spaFallbackRoute, (_req, res) => {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Afriata server running on http://0.0.0.0:${PORT}${mountPrefix || "/"}`);
  });

  const gracefulShutdown = (signal: string) => {
    console.log(`Received ${signal}; closing Afriata HTTP server...`);
    const forceTimer = setTimeout(() => {
      process.exit(0);
    }, 5000);
    forceTimer.unref();
    httpServer.close(() => {
      clearTimeout(forceTimer);
      process.exit(0);
    });
  };

  process.once("SIGTERM", () => gracefulShutdown("SIGTERM"));
  process.once("SIGINT", () => gracefulShutdown("SIGINT"));
}

startServer();
