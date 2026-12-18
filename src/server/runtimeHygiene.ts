import type express from 'express';
import zlib from 'node:zlib';

const PRIVATE_PROXY_SUBNETS = ['loopback', 'linklocal', 'uniquelocal'] as const;
const NAMED_PROXY_SUBNETS = new Set<string>(PRIVATE_PROXY_SUBNETS);
const IPV4_OR_CIDR_REGEX = /^(?:\d{1,3}\.){3}\d{1,3}(?:\/\d{1,2})?$/;
const IPV6_OR_CIDR_REGEX = /^[0-9a-fA-F:]+(?:\/\d{1,3})?$/;

/**
 * Normalizes Express client IP values (unwrapping IPv4-mapped IPv6 prefixes such as `::ffff:`)
 * so rate-limiter buckets remain consistent across dual-stack sockets.
 */
export function normalizeClientIp(rawIp: string | undefined): string {
  if (!rawIp) return 'unknown';
  const trimmed = rawIp.trim();
  if (!trimmed) return 'unknown';
  const v4MappedMatch = trimmed.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i);
  return v4MappedMatch ? v4MappedMatch[1] : trimmed;
}

/**
 * Resolves a safe Express `trust proxy` setting from `TRUST_PROXY`:
 * - Unset / empty / `private` / `default` / `true`: trusts only local/private proxy hops
 *   (`loopback`, `linklocal`, `uniquelocal`) so public callers cannot spoof `X-Forwarded-For`.
 * - `false` / `0` / `off` / `none`: disables proxy header trust completely.
 * - Positive integer `1..10`: explicit reverse-proxy hop count for known CDN/LB chains.
 * - Comma-separated IPs/CIDRs/named subnets: explicit allowlist.
 */
export function resolveTrustProxySetting(rawEnv?: string): boolean | number | string[] {
  const normalized = (rawEnv ?? '').trim();
  if (!normalized || /^(?:private|default|true)$/i.test(normalized)) {
    return [...PRIVATE_PROXY_SUBNETS];
  }
  if (/^(?:false|0|off|none)$/i.test(normalized)) {
    return false;
  }
  if (/^\d+$/.test(normalized)) {
    const hops = Number(normalized);
    if (Number.isInteger(hops) && hops >= 1 && hops <= 10) {
      return hops;
    }
    return [...PRIVATE_PROXY_SUBNETS];
  }
  const allowlist = normalized
    .split(',')
    .map((entry) => entry.trim())
    .filter(
      (entry) =>
        NAMED_PROXY_SUBNETS.has(entry.toLowerCase()) ||
        IPV4_OR_CIDR_REGEX.test(entry) ||
        (entry.includes(':') && IPV6_OR_CIDR_REGEX.test(entry))
    )
    .map((entry) => (NAMED_PROXY_SUBNETS.has(entry.toLowerCase()) ? entry.toLowerCase() : entry));

  return allowlist.length > 0 ? allowlist : [...PRIVATE_PROXY_SUBNETS];
}

export interface RateLimiterOptions {
  windowMs: number;
  max: number;
  maxBuckets?: number;
  sweepIntervalMs?: number;
}

export type SweepableRateLimiter = express.RequestHandler & {
  sweepExpired: (now?: number) => number;
  getBucketCount: () => number;
  stop: () => void;
};

/**
 * In-memory fixed-window rate limiter with bounded bucket growth and periodic `.unref()` expiry sweeps.
 */
export function createRateLimiter({
  windowMs,
  max,
  maxBuckets = 5000,
  sweepIntervalMs = Math.max(windowMs, 60_000),
}: RateLimiterOptions): SweepableRateLimiter {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  const sweepExpired = (now = Date.now()): number => {
    let removed = 0;
    for (const [key, bucket] of buckets.entries()) {
      if (now >= bucket.resetAt) {
        buckets.delete(key);
        removed += 1;
      }
    }
    return removed;
  };

  let timer: ReturnType<typeof setInterval> | null = null;
  if (sweepIntervalMs > 0 && Number.isFinite(sweepIntervalMs)) {
    timer = setInterval(() => {
      sweepExpired(Date.now());
    }, sweepIntervalMs);
    if (typeof timer.unref === 'function') {
      timer.unref();
    }
  }

  const handler: express.RequestHandler = (req, res, next) => {
    const now = Date.now();
    if (buckets.size > 1000) {
      sweepExpired(now);
    }
    while (buckets.size >= maxBuckets) {
      const oldestKey = buckets.keys().next().value;
      if (!oldestKey) break;
      buckets.delete(oldestKey);
    }

    const clientIp = normalizeClientIp(req.ip || req.socket?.remoteAddress);
    const existing = buckets.get(clientIp);

    if (!existing || now >= existing.resetAt) {
      if (existing) buckets.delete(clientIp);
      buckets.set(clientIp, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (existing.count >= max) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: 'Rate limit exceeded. Please retry shortly.',
        retryAfterSeconds: retryAfterSec,
      });
    }

    existing.count += 1;
    return next();
  };

  const augmented = handler as SweepableRateLimiter;
  augmented.sweepExpired = sweepExpired;
  augmented.getBucketCount = () => buckets.size;
  augmented.stop = () => {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };

  return augmented;
}

export interface AudioCacheEntry {
  base64Audio: string;
  mimeType: string;
  timestamp: number;
}

export interface BoundedTtlAudioCacheOptions {
  maxEntries?: number;
  ttlMs?: number;
  sweepIntervalMs?: number;
}

/**
 * Bounded LRU + TTL speech cache with periodic `.unref()` eviction sweeps.
 */
export class BoundedTtlAudioCache {
  private readonly entries = new Map<string, AudioCacheEntry>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor({
    maxEntries = 100,
    ttlMs = 60 * 60 * 1000,
    sweepIntervalMs = 10 * 60 * 1000,
  }: BoundedTtlAudioCacheOptions = {}) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
    if (sweepIntervalMs > 0 && Number.isFinite(sweepIntervalMs)) {
      this.timer = setInterval(() => {
        this.sweepExpired(Date.now());
      }, sweepIntervalMs);
      if (typeof this.timer.unref === 'function') {
        this.timer.unref();
      }
    }
  }

  get size(): number {
    return this.entries.size;
  }

  sweepExpired(now = Date.now()): number {
    let removed = 0;
    for (const [k, v] of this.entries.entries()) {
      if (now - v.timestamp > this.ttlMs) {
        this.entries.delete(k);
        removed += 1;
      }
    }
    return removed;
  }

  get(key: string, now = Date.now()): AudioCacheEntry | null {
    const entry = this.entries.get(key);
    if (!entry) return null;
    if (now - entry.timestamp > this.ttlMs) {
      this.entries.delete(key);
      return null;
    }
    // Refresh LRU order
    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry;
  }

  set(key: string, entry: AudioCacheEntry, now = Date.now()): void {
    this.sweepExpired(now);
    if (this.entries.has(key)) {
      this.entries.delete(key);
    }
    while (this.entries.size >= this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;
      if (!oldestKey) break;
      this.entries.delete(oldestKey);
    }
    this.entries.set(key, entry);
  }

  clear(): void {
    this.entries.clear();
  }

  stop(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}

export type SupportedContentEncoding = 'br' | 'gzip';

const INCOMPRESSIBLE_CONTENT_TYPE_RE =
  /^(?:image\/(?:png|jpeg|jpg|webp|avif|gif|x-icon)|font\/(?:woff2?|otf|ttf)|audio\/|video\/|application\/(?:zip|gzip|x-gzip|x-brotli|octet-stream-compressed|pdf|wasm))|text\/event-stream/i;
const INCOMPRESSIBLE_PATH_EXT_RE =
  /\.(?:woff2?|png|jpe?g|webp|avif|gif|ico|mp3|opus|ogg|wav|mp4|webm|zip|gz|br|pdf)$/i;

/**
 * Selects the highest-priority supported encoding (`br` preferred over `gzip`) from `Accept-Encoding`.
 */
export function negotiateContentEncoding(acceptEncodingHeader?: string | string[]): SupportedContentEncoding | null {
  const raw = Array.isArray(acceptEncodingHeader) ? acceptEncodingHeader.join(',') : (acceptEncodingHeader || '');
  if (!raw.trim()) return null;

  const qualityByAlg = new Map<string, number>();
  for (const part of raw.split(',')) {
    const segments = part.trim().toLowerCase().split(';');
    const name = segments[0]?.trim();
    if (!name) continue;
    let q = 1;
    for (let i = 1; i < segments.length; i++) {
      const kv = segments[i].trim();
      if (kv.startsWith('q=')) {
        const parsed = Number(kv.slice(2));
        if (Number.isFinite(parsed)) q = parsed;
      }
    }
    if (q <= 0) {
      qualityByAlg.set(name, 0);
      continue;
    }
    qualityByAlg.set(name, Math.max(qualityByAlg.get(name) ?? 0, q));
  }

  const brQ = qualityByAlg.get('br') ?? 0;
  const gzipQ = qualityByAlg.get('gzip') ?? 0;
  if (brQ > 0 && brQ >= gzipQ) return 'br';
  if (gzipQ > 0) return 'gzip';
  if (brQ > 0) return 'br';
  return null;
}

export function isCompressibleContentType(contentType: string): boolean {
  const normalized = contentType.split(';')[0]?.trim().toLowerCase() || '';
  if (!normalized) return true;
  if (INCOMPRESSIBLE_CONTENT_TYPE_RE.test(normalized)) return false;
  return (
    normalized.startsWith('text/') ||
    normalized.includes('json') ||
    normalized.includes('javascript') ||
    normalized.includes('svg') ||
    normalized.includes('xml') ||
    normalized === 'application/octet-stream' ||
    normalized === 'application/manifest+json'
  );
}

function appendVaryAcceptEncoding(res: express.Response): void {
  const existing = res.getHeader?.('Vary');
  if (!existing) {
    res.setHeader('Vary', 'Accept-Encoding');
    return;
  }
  const existingStr = Array.isArray(existing) ? existing.join(', ') : String(existing);
  const tokens = existingStr
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.includes('accept-encoding')) {
    res.setHeader('Vary', `${existingStr}, Accept-Encoding`);
  }
}

export interface CompressionMiddlewareOptions {
  thresholdBytes?: number;
}

/**
 * Lightweight zero-dependency Express compression middleware using Node built-in `zlib` (`br` & `gzip`).
 * Skips already-compressed binary media, SSE streams, small responses (`< thresholdBytes`), HEAD, and Range requests.
 */
export function createCompressionMiddleware({
  thresholdBytes = 1024,
}: CompressionMiddlewareOptions = {}): express.RequestHandler {
  return (req, res, next) => {
    if (req.method === 'HEAD' || req.headers.range) {
      return next();
    }
    const cleanPath = (req.path || req.originalUrl || '').split('?')[0];
    if (INCOMPRESSIBLE_PATH_EXT_RE.test(cleanPath)) {
      return next();
    }

    const negotiated = negotiateContentEncoding(req.headers['accept-encoding']);
    appendVaryAcceptEncoding(res);
    if (!negotiated) {
      return next();
    }

    const origWrite = res.write.bind(res) as (...args: unknown[]) => boolean;
    const origEnd = res.end.bind(res) as (...args: unknown[]) => express.Response;
    const bufferedChunks: Buffer[] = [];
    let bufferedBytes = 0;
    let mode: 'pending' | 'passthrough' | 'compress' = 'pending';
    let compressStream: zlib.BrotliCompress | zlib.Gzip | null = null;
    let needUpstreamDrain = false;
    let socketBackpressured = false;

    const onSocketDrain = () => {
      if (socketBackpressured) {
        socketBackpressured = false;
        if (needUpstreamDrain && compressStream && !compressStream.writableNeedDrain) {
          needUpstreamDrain = false;
        }
        compressStream?.resume();
      }
    };
    res.on('drain', onSocketDrain);

    const cleanupListeners = () => {
      res.off('drain', onSocketDrain);
      if (compressStream && !res.writableFinished) {
        compressStream.destroy();
      }
    };
    res.once('close', cleanupListeners);
    res.once('finish', () => {
      res.off('drain', onSocketDrain);
      res.off('close', cleanupListeners);
    });

    const canCompressAtHeaders = (totalBytesHint?: number): boolean => {
      if (res.headersSent) return false;
      if (res.statusCode < 200 || res.statusCode === 204 || res.statusCode === 304 || (res.statusCode >= 300 && res.statusCode < 400)) {
        return false;
      }
      if (res.getHeader('Content-Encoding')) return false;
      const contentType = String(res.getHeader('Content-Type') || '');
      if (contentType && !isCompressibleContentType(contentType)) return false;
      const declaredLength = Number(res.getHeader('Content-Length'));
      if (Number.isFinite(declaredLength) && declaredLength >= 0 && declaredLength < thresholdBytes) {
        return false;
      }
      if (typeof totalBytesHint === 'number' && totalBytesHint < thresholdBytes) {
        return false;
      }
      return true;
    };

    const startCompressor = (): boolean => {
      mode = 'compress';
      res.removeHeader('Content-Length');
      res.setHeader('Content-Encoding', negotiated);
      const etag = res.getHeader('ETag');
      if (typeof etag === 'string' && !etag.startsWith('W/')) {
        res.setHeader('ETag', `W/${etag}`);
      }
      const stream =
        negotiated === 'br'
          ? zlib.createBrotliCompress({
              params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
            })
          : zlib.createGzip({ level: 6 });
      compressStream = stream;

      stream.on('data', (chunk: Buffer) => {
        if (origWrite(chunk) === false) {
          socketBackpressured = true;
          stream.pause();
        }
      });
      stream.on('drain', () => {
        if (!socketBackpressured && needUpstreamDrain) {
          needUpstreamDrain = false;
          res.emit('drain');
        }
      });
      stream.on('end', () => {
        origEnd();
      });
      stream.on('error', () => {
        if (!res.writableEnded) {
          origEnd();
        }
      });

      let writeOk = true;
      for (const c of bufferedChunks) {
        if (!stream.write(c)) {
          writeOk = false;
        }
      }
      bufferedChunks.length = 0;
      bufferedBytes = 0;
      if (!writeOk) {
        needUpstreamDrain = true;
      }
      return writeOk;
    };

    const switchToPassthrough = () => {
      mode = 'passthrough';
      res.off('drain', onSocketDrain);
      res.write = origWrite as express.Response['write'];
      res.end = origEnd as express.Response['end'];
      for (const c of bufferedChunks) {
        origWrite(c);
      }
      bufferedChunks.length = 0;
      bufferedBytes = 0;
    };

    const toBuffer = (chunk: unknown, encoding?: BufferEncoding): Buffer | null => {
      if (chunk === undefined || chunk === null || chunk === '') return null;
      if (Buffer.isBuffer(chunk)) return chunk;
      if (typeof chunk === 'string') return Buffer.from(chunk, encoding || 'utf8');
      if (chunk instanceof Uint8Array) return Buffer.from(chunk);
      return Buffer.from(String(chunk), encoding || 'utf8');
    };

    res.write = ((chunk: unknown, encodingOrCb?: BufferEncoding | (() => void), cb?: () => void) => {
      const encoding = typeof encodingOrCb === 'string' ? encodingOrCb : undefined;
      const doneCb = typeof encodingOrCb === 'function' ? encodingOrCb : cb;
      const buf = toBuffer(chunk, encoding);
      if (mode === 'passthrough') {
        return origWrite(chunk, encodingOrCb, cb);
      }
      if (mode === 'compress' && compressStream) {
        if (!buf) {
          if (doneCb) doneCb();
          return true;
        }
        const ok = compressStream.write(buf, doneCb);
        if (!ok) needUpstreamDrain = true;
        return ok;
      }
      if (buf) {
        bufferedChunks.push(buf);
        bufferedBytes += buf.byteLength;
      }
      let canContinue = true;
      if (bufferedBytes >= thresholdBytes) {
        if (canCompressAtHeaders()) {
          canContinue = startCompressor();
        } else {
          switchToPassthrough();
        }
      }
      if (doneCb) doneCb();
      return canContinue;
    }) as express.Response['write'];

    res.end = ((chunk?: unknown, encodingOrCb?: BufferEncoding | (() => void), cb?: () => void) => {
      const encoding = typeof encodingOrCb === 'string' ? encodingOrCb : undefined;
      const doneCb = typeof encodingOrCb === 'function' ? encodingOrCb : cb;
      const buf = toBuffer(chunk, encoding);

      if (mode === 'passthrough') {
        return origEnd(chunk, encodingOrCb, cb);
      }
      if (mode === 'compress' && compressStream) {
        if (doneCb) res.once('finish', doneCb);
        if (buf) compressStream.write(buf);
        compressStream.end();
        return res;
      }

      if (buf) {
        bufferedChunks.push(buf);
        bufferedBytes += buf.byteLength;
      }

      if (bufferedBytes > 0 && canCompressAtHeaders(bufferedBytes)) {
        startCompressor();
        if (doneCb) res.once('finish', doneCb);
        compressStream!.end();
        return res;
      }

      switchToPassthrough();
      return doneCb ? origEnd(doneCb) : origEnd();
    }) as express.Response['end'];

    return next();
  };
}
