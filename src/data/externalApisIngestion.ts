import { DataSource, IndicatorDefinition } from './types';
import * as v from 'valibot';
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';
import {
  fetchWithTimeout,
  fetchWithTransientRetry,
  isBackendApiAvailable,
  isPermittedJsonContentType,
  isStaticOnlyDeployment,
  resolveApiUrl
} from '../utils/apiClient';
import {
  WbRowSchema,
  extractLiveObservationFromPayload,
  type ExtractedLiveObservation,
} from './externalApisPayloadParser';

export { extractLiveObservationFromPayload };
export type { ExtractedLiveObservation };

export interface ExternalApiConnector {
  id: string;
  name: string;
  acronym: string;
  organization: string;
  category: 'Governance & Rights' | 'Macro & Debt' | 'Social & Health' | 'Education & Science' | 'Climate & Environment' | 'Trade & Competitiveness';
  apiUrl: string;
  docUrl: string;
  format: 'REST / JSON' | 'OData / REST' | 'SDMX 2.1 / JSON' | 'OpenData CSV/JSON' | 'Bulk API';
  authType: 'Public Open Access' | 'API Key Optional' | 'Bearer Token';
  rateLimit: string;
  reliabilityTier: 'Tier 1 (Institutional/Multilateral)' | 'Tier 2 (Specialized Index)' | 'Tier 3 (Derived/Aggregated)';
  coverageSummary: string;
  sampleEndpoint: string;
  indicatorsProvided: string[];
}

const externalApisJsonUrl = resolveLazyAssetUrl(() => new URL('./externalApisIngestion.json', import.meta.url).href);

export const EXTERNAL_API_CONNECTORS: ExternalApiConnector[] = [];
export const EXTERNAL_DATA_SOURCES: DataSource[] = [];
export const EXTERNAL_INDICATORS_CATALOG: IndicatorDefinition[] = [];

const externalApisStore = createLazyAssetStore<{
  connectors: ExternalApiConnector[];
  sources: DataSource[];
  indicators: IndicatorDefinition[];
}>(
  [externalApisJsonUrl],
  ([payload]) => {
    if (payload && Array.isArray(payload.connectors) && EXTERNAL_API_CONNECTORS.length === 0) {
      EXTERNAL_API_CONNECTORS.push(...payload.connectors);
      EXTERNAL_DATA_SOURCES.push(
        ...payload.connectors.map((connector: ExternalApiConnector) => ({
          id: connector.id,
          name: connector.name,
          organization: connector.organization,
          url: connector.docUrl,
          reliabilityTier: connector.reliabilityTier,
          coverageSummary: connector.coverageSummary,
          lastSyncDate: '2025-01-20',
          datasets: [connector.acronym.toUpperCase() + '_FEED_2025'],
          frequency: 'Annual / Semi-Annual'
        }))
      );
    }
    if (payload && Array.isArray(payload.indicators) && EXTERNAL_INDICATORS_CATALOG.length === 0) {
      EXTERNAL_INDICATORS_CATALOG.push(...payload.indicators);
    }
    return {
      connectors: EXTERNAL_API_CONNECTORS,
      sources: EXTERNAL_DATA_SOURCES,
      indicators: EXTERNAL_INDICATORS_CATALOG
    };
  },
  () => ({
    connectors: EXTERNAL_API_CONNECTORS,
    sources: EXTERNAL_DATA_SOURCES,
    indicators: EXTERNAL_INDICATORS_CATALOG
  })
);

export const ensureExternalApisLoaded = externalApisStore.ensureLoaded;
export const isExternalApisLoaded = externalApisStore.isLoaded;
export const subscribeExternalApis = externalApisStore.subscribe;
export const useExternalApisLoaded = externalApisStore.useLoaded;
export const useExternalApisStatus = externalApisStore.useStatus;
// External connector & indicator definitions are lazily hydrated from externalApisIngestion.json

// Deterministic observation generator extracted to src/data/externalApisObservations.ts (Wave 50)
// Live observation extraction & Valibot schemas extracted to src/data/externalApisPayloadParser.ts (Wave 96)

// Live Ingestion & Diagnostic Test Tool for External APIs
export interface LiveApiTestResult {
  connectorId: string;
  url: string;
  status: 'SUCCESS' | 'UPSTREAM_ERROR' | 'UNAVAILABLE';
  latencyMs: number;
  statusCode: number;
  payloadSize: number;
  transport?: 'proxy' | 'direct-cors' | 'proxy-required';
  corsSupported?: boolean;
  errorMessage?: string;
  sampleRecord: Record<string, unknown>;
  extractedObservation?: ExtractedLiveObservation;
  retrievedAt: string;
}

/**
 * Upstream institutional APIs whose public endpoints send permissive CORS headers
 * and can be probed directly from static deployments (e.g. GitHub Pages).
 */
export const CORS_DIRECT_CONNECTOR_IDS = new Set<string>([
  'wgi',
  'wb_gender',
  'spid',
  'wb_pip',
  'wb_aspire',
  'wb_ids',
  'wb_cpia',
  'who_gho',
  'unesco_uis',
]);

export function isCorsDirectConnector(connectorId: string): boolean {
  return CORS_DIRECT_CONNECTOR_IDS.has(connectorId);
}

const CorsUpstreamPayloadSchema = v.union([
  v.array(v.unknown()),
  v.record(v.string(), v.unknown()),
]);

export type StaticCorsResearchKind = 'worldbank' | 'crossref' | 'wikipedia' | 'open-meteo';

const utf8Encoder = new TextEncoder();

async function executeDirectCorsProbe(
  connectorId: string,
  targetUrl: string,
  sourceName: string,
  countryQuery: string,
  startTime: number,
  options: { extractIso3?: string; readErrBody?: boolean; fallbackCatchMsg: string }
): Promise<LiveApiTestResult> {
  try {
    const res = await fetchWithTransientRetry(targetUrl, {
      timeoutMs: 5000,
      maxRetries: 2,
      mode: 'cors',
      headers: { Accept: 'application/json' },
    });
    const latencyMs = Math.round(performance.now() - startTime);

    if (!res.ok) {
      const errText = options.readErrBody ? await res.text().catch(() => '') : '';
      return {
        connectorId,
        url: targetUrl,
        status: 'UPSTREAM_ERROR',
        latencyMs,
        statusCode: res.status,
        payloadSize: errText ? utf8Encoder.encode(errText).length : 0,
        transport: 'direct-cors',
        corsSupported: true,
        errorMessage: `Upstream HTTP ${res.status}`,
        sampleRecord: {
          error: `Upstream responded with HTTP ${res.status}`,
          source: sourceName,
          status: res.status,
          ...(options.extractIso3 ? { country: options.extractIso3 } : {}),
        },
        retrievedAt: new Date().toISOString(),
      };
    }

    const contentType = res.headers?.get?.('content-type') ?? null;
    if (!isPermittedJsonContentType(contentType)) {
      const ctMsg = `Disallowed upstream Content-Type: ${contentType || 'missing'}`;
      return {
        connectorId,
        url: targetUrl,
        status: 'UPSTREAM_ERROR',
        latencyMs,
        statusCode: res.status,
        payloadSize: 0,
        transport: 'direct-cors',
        corsSupported: true,
        errorMessage: ctMsg,
        sampleRecord: {
          error: ctMsg,
          source: sourceName,
          ...(options.extractIso3 ? { country: options.extractIso3 } : {}),
        },
        retrievedAt: new Date().toISOString(),
      };
    }

    const rawText = await res.text();
    const { sampleRecord, extractedObservation } = extractValidatedSampleRecord(
      rawText,
      sourceName,
      countryQuery,
      connectorId
    );
    return {
      connectorId,
      url: targetUrl,
      status: 'SUCCESS',
      latencyMs,
      statusCode: res.status,
      payloadSize: utf8Encoder.encode(rawText).length,
      transport: 'direct-cors',
      corsSupported: true,
      sampleRecord,
      extractedObservation,
      retrievedAt: new Date().toISOString(),
    };
  } catch (err: unknown) {
    const latency = Math.round(performance.now() - startTime);
    const errObj = err instanceof Error ? err : null;
    const isTimeout = errObj?.name === 'AbortError' || errObj?.name === 'TimeoutError';
    const errMsg = isTimeout ? 'Request timed out' : (errObj?.message || options.fallbackCatchMsg);
    return {
      connectorId,
      url: targetUrl,
      status: 'UNAVAILABLE',
      latencyMs: Math.max(1, latency),
      statusCode: isTimeout ? 504 : 0,
      payloadSize: 0,
      transport: 'direct-cors',
      corsSupported: true,
      errorMessage: errMsg,
      sampleRecord: {
        error: errMsg,
        source: sourceName,
        ...(options.extractIso3 ? { country: options.extractIso3 } : {}),
      },
      retrievedAt: new Date().toISOString(),
    };
  }
}

function extractValidatedSampleRecord(
  rawText: string,
  connectorName: string,
  countryIso3: string,
  connectorId = ''
): {
  sampleRecord: Record<string, unknown>;
  extractedObservation?: ExtractedLiveObservation;
  parsedJson: boolean;
} {
  try {
    const parsed: unknown = JSON.parse(rawText);
    const validated = v.safeParse(CorsUpstreamPayloadSchema, parsed);
    if (!validated.success) {
      return {
        sampleRecord: { rawPreview: rawText.slice(0, 240), source: connectorName, country: countryIso3 },
        parsedJson: false,
      };
    }
    const payload = validated.output;
    const extractedObservation = extractLiveObservationFromPayload(connectorId, payload, countryIso3);
    if (Array.isArray(payload)) {
      const second = Array.isArray(payload[1])
        ? payload[1].find((r) => v.safeParse(WbRowSchema, r).success) ?? payload[1][0]
        : payload[1];
      const candidate = second ?? payload[0] ?? { items: payload.length };
      return {
        sampleRecord:
          candidate && typeof candidate === 'object' && !Array.isArray(candidate)
            ? (candidate as Record<string, unknown>)
            : { value: candidate },
        extractedObservation,
        parsedJson: true,
      };
    }
    return { sampleRecord: payload, extractedObservation, parsedJson: true };
  } catch {
    return {
      sampleRecord: { rawPreview: rawText.slice(0, 240), source: connectorName, country: countryIso3 },
      parsedJson: false,
    };
  }
}

export async function testLiveApiConnection(connectorId: string, countryIso3 = 'GHA'): Promise<LiveApiTestResult> {
  await ensureExternalApisLoaded();
  const safeIso3 = String(countryIso3 || 'GHA').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 3) || 'GHA';
  const connector = EXTERNAL_API_CONNECTORS.find(c => c.id === connectorId);
  const startTime = performance.now();

  if (!connector) {
    return {
      connectorId,
      url: '',
      status: 'UNAVAILABLE',
      latencyMs: 0,
      statusCode: 404,
      payloadSize: 0,
      transport: 'proxy-required',
      corsSupported: false,
      errorMessage: `Unknown connector ID: ${connectorId}`,
      sampleRecord: { error: 'Connector not found in catalog' },
      retrievedAt: new Date().toISOString()
    };
  }

  const corsSupported = isCorsDirectConnector(connectorId);
  const staticOnly = isStaticOnlyDeployment();

  // 1. Try server-side proxy endpoint first when Node/Express backend API is present
  if (!staticOnly) {
    try {
      if (await isBackendApiAvailable()) {
        const serverRes = await fetchWithTimeout(resolveApiUrl('/api/ingest/test-connector'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ connectorId, countryIso3: safeIso3 }),
          timeoutMs: 5500
        });
        if (serverRes.ok && isPermittedJsonContentType(serverRes.headers?.get?.('content-type'))) {
          const serverResult: LiveApiTestResult = await serverRes.json();
          if (serverResult && serverResult.connectorId) {
            const extractedObservation =
              serverResult.extractedObservation ||
              extractLiveObservationFromPayload(connectorId, serverResult.sampleRecord, safeIso3);
            return {
              ...serverResult,
              extractedObservation,
              transport: serverResult.transport || 'proxy',
              corsSupported,
            };
          }
        }
      }
    } catch {
      // Fall through to CORS capability routing
    }
  }

  const targetUrl = connector.sampleEndpoint.replace(/\{iso3\}/g, encodeURIComponent(safeIso3));

  // 2. Avoid doomed browser CORS requests for proxy-only institutional endpoints
  if (!corsSupported) {
    const latency = Math.max(1, Math.round(performance.now() - startTime));
    const msg = staticOnly
      ? 'Requires Node/Express CORS proxy (/api/ingest/test-connector); skipped in static deployment.'
      : 'Requires Node/Express CORS proxy (/api/ingest/test-connector); server proxy unreachable.';
    return {
      connectorId,
      url: targetUrl,
      status: 'UNAVAILABLE',
      latencyMs: latency,
      statusCode: 0,
      payloadSize: 0,
      transport: 'proxy-required',
      corsSupported: false,
      errorMessage: msg,
      sampleRecord: {
        notice: msg,
        source: connector.name,
        country: safeIso3,
      },
      retrievedAt: new Date().toISOString(),
    };
  }

  // 3. Direct browser CORS probe for CORS-enabled public endpoints
  return executeDirectCorsProbe(connectorId, targetUrl, connector.name, safeIso3, startTime, {
    extractIso3: safeIso3,
    readErrBody: true,
    fallbackCatchMsg: 'Network / CORS error querying upstream',
  });
}

/**
 * Direct static-host browser probe for public CORS-enabled scholarly and geophysical endpoints
 * backed by Workbox runtime caching and CSP connect-src allowlist rules.
 */
export async function probeStaticCorsEndpoint(
  kind: StaticCorsResearchKind,
  query = 'GHA'
): Promise<LiveApiTestResult> {
  const startTime = performance.now();
  const safeParam = encodeURIComponent(String(query || 'GHA').trim().slice(0, 80) || 'GHA');
  const urlMap: Record<StaticCorsResearchKind, { id: string; label: string; url: string }> = {
    worldbank: {
      id: 'cors_worldbank',
      label: 'World Bank Open Data v2',
      url: `https://api.worldbank.org/v2/country/${safeParam}/indicator/NY.GDP.MKTP.CD?format=json&per_page=2`,
    },
    crossref: {
      id: 'cors_crossref',
      label: 'Crossref DOI Registry',
      url: `https://api.crossref.org/works?query=${safeParam}&rows=1`,
    },
    wikipedia: {
      id: 'cors_wikipedia',
      label: 'Wikipedia REST Summary',
      url: `https://en.wikipedia.org/api/rest_v1/page/summary/${safeParam}`,
    },
    'open-meteo': {
      id: 'cors_open_meteo',
      label: 'Open-Meteo Geophysical Forecast',
      url: 'https://api.open-meteo.com/v1/forecast?latitude=5.56&longitude=-0.2&current=temperature_2m',
    },
  };

  const spec = urlMap[kind];
  return executeDirectCorsProbe(spec.id, spec.url, spec.label, String(query || 'GHA'), startTime, {
    fallbackCatchMsg: 'CORS request failed',
  });
}

export async function syncAllCorsConnectorsForCountry(
  countryIso3 = 'GHA',
  maxConcurrency = 3
): Promise<LiveApiTestResult[]> {
  await ensureExternalApisLoaded();
  const safeIso3 = String(countryIso3 || 'GHA').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 3) || 'GHA';
  const corsConnectorIds = Array.from(CORS_DIRECT_CONNECTOR_IDS);
  const concurrency = Math.max(1, Math.min(maxConcurrency, corsConnectorIds.length || 1));
  const results = new Array<LiveApiTestResult>(corsConnectorIds.length);
  let nextIndex = 0;

  const worker = async () => {
    while (nextIndex < corsConnectorIds.length) {
      const idx = nextIndex++;
      results[idx] = await testLiveApiConnection(corsConnectorIds[idx], safeIso3);
    }
  };

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  return results;
}
