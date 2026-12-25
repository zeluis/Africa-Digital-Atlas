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

export const EXTERNAL_API_CONNECTOR_COUNT = 17;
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

export interface ExtractedLiveObservation {
  entityId: string;
  indicatorId: string;
  period: number;
  value: number;
  unit?: string;
  sourceId: string;
  datasetId?: string;
  notes?: string;
}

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
  sampleRecord: Record<string, any>;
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

const WB_SOURCE_TO_ATLAS_MAP: Record<
  string,
  { indicatorId: string; sourceId: string; scale?: number; unit?: string }
> = {
  'VA.PER.RNK': { indicatorId: 'WGI.VA.PER', sourceId: 'wgi', unit: '%' },
  'SG.LAW.INDX': { indicatorId: 'WB.GEN.WBL', sourceId: 'wb_gender', unit: 'Score (0-100)' },
  'SP.SPL.COV.TOTL': { indicatorId: 'SPID.SSN.COV', sourceId: 'spid', unit: '%' },
  'per_sa_allsa.adq_pop_tot': { indicatorId: 'ASPIRE.ASST.ADEQ', sourceId: 'wb_aspire', unit: '%' },
  'DT.DOD.DECT.CD': { indicatorId: 'WB.IDS.DOD.TOTL', sourceId: 'wb_ids', scale: 1e-9, unit: 'USD Billion' },
  'IQ.CPA.OVRL.XQ': { indicatorId: 'WB.CPIA.OVERALL', sourceId: 'wb_cpia', unit: 'Score (1-6)' },
  'NY.GDP.MKTP.CD': { indicatorId: 'NY.GDP.MKTP.CD', sourceId: 'world_bank', scale: 1e-9, unit: 'USD Billion' },
};

const CONNECTOR_FALLBACK_INDICATOR: Record<
  string,
  { indicatorId: string; sourceId: string; scale?: number; unit?: string }
> = {
  wgi: { indicatorId: 'WGI.VA.PER', sourceId: 'wgi', unit: '%' },
  wb_gender: { indicatorId: 'WB.GEN.WBL', sourceId: 'wb_gender', unit: 'Score (0-100)' },
  spid: { indicatorId: 'SPID.SSN.COV', sourceId: 'spid', unit: '%' },
  wb_aspire: { indicatorId: 'ASPIRE.ASST.ADEQ', sourceId: 'wb_aspire', unit: '%' },
  wb_ids: { indicatorId: 'WB.IDS.DOD.TOTL', sourceId: 'wb_ids', scale: 1e-9, unit: 'USD Billion' },
  wb_cpia: { indicatorId: 'WB.CPIA.OVERALL', sourceId: 'wb_cpia', unit: 'Score (1-6)' },
  cors_worldbank: { indicatorId: 'NY.GDP.MKTP.CD', sourceId: 'world_bank', scale: 1e-9, unit: 'USD Billion' },
};

const FiniteNumberSchema = v.pipe(v.number(), v.finite());

const WbEnvelopeTupleSchema = v.tuple([v.unknown(), v.array(v.unknown())]);
const WbRowSchema = v.object({
  value: FiniteNumberSchema,
  indicator: v.optional(v.nullable(v.object({ id: v.optional(v.unknown()) }))),
  date: v.optional(v.unknown()),
  countryiso3code: v.optional(v.unknown()),
});

const PipRowSchema = v.object({
  headcount: FiniteNumberSchema,
  reporting_year: v.optional(v.unknown()),
  year: v.optional(v.unknown()),
});

const WhoGhoEnvelopeSchema = v.object({
  value: v.array(v.unknown()),
});
const WhoGhoRowSchema = v.object({
  NumericValue: FiniteNumberSchema,
  TimeDim: v.optional(v.unknown()),
  SpatialDim: v.optional(v.unknown()),
});

const ImfDataMapperEnvelopeSchema = v.object({
  values: v.object({
    NGDP_RPCH: v.record(v.string(), v.record(v.string(), v.unknown())),
  }),
});

const UisRecordsEnvelopeSchema = v.object({
  records: v.array(v.unknown()),
});
const UisRecordRowSchema = v.object({
  value: FiniteNumberSchema,
  year: v.optional(v.unknown()),
  geoUnit: v.optional(v.unknown()),
});

const UisSdmxSeriesSchema = v.object({
  observations: v.record(v.string(), v.unknown()),
});
const UisSdmxTimeValueSchema = v.object({
  id: v.optional(v.unknown()),
  name: v.optional(v.unknown()),
});
const UisSdmxObsDimSchema = v.object({
  id: v.optional(v.string()),
  values: v.optional(v.array(v.unknown())),
});
const UisSdmxEnvelopeSchema = v.object({
  dataSets: v.tupleWithRest(
    [v.object({ series: v.record(v.string(), v.unknown()) })],
    v.unknown()
  ),
  structure: v.optional(
    v.object({
      dimensions: v.optional(
        v.object({
          observation: v.optional(v.array(v.unknown())),
        })
      ),
    })
  ),
});

export function extractLiveObservationFromPayload(
  connectorId: string,
  payload: unknown,
  countryIso3: string
): ExtractedLiveObservation | undefined {
  const iso3 = String(countryIso3 || '').trim().toUpperCase();
  if (!iso3 || !payload || typeof payload !== 'object') return undefined;

  // 1. World Bank Open Data v2 envelope: [meta, records[]] (or pre-unwrapped records[] / single row)
  const wbTuple = v.safeParse(WbEnvelopeTupleSchema, payload);
  const wbRows: unknown[] = wbTuple.success
    ? wbTuple.output[1]
    : Array.isArray(payload)
      ? payload
      : [payload];

  for (const rawRow of wbRows) {
    const parsedRow = v.safeParse(WbRowSchema, rawRow);
    if (!parsedRow.success) continue;
    const row = parsedRow.output;
    const sourceCode = String(row.indicator?.id || '');
    const mapping = WB_SOURCE_TO_ATLAS_MAP[sourceCode] || CONNECTOR_FALLBACK_INDICATOR[connectorId];
    if (!mapping) continue;
    const period = parseInt(String(row.date || new Date().getFullYear()), 10) || new Date().getFullYear();
    const scaled = mapping.scale ? Math.round(row.value * mapping.scale * 100) / 100 : Math.round(row.value * 100) / 100;
    const entity = String(row.countryiso3code || iso3).toUpperCase();
    return {
      entityId: entity.length === 3 ? entity : iso3,
      indicatorId: mapping.indicatorId,
      period,
      value: scaled,
      unit: mapping.unit,
      sourceId: mapping.sourceId,
      datasetId: `LIVE_${connectorId.toUpperCase()}_${period}`,
      notes: `Live-verified upstream reading (${sourceCode || connectorId}) synced during current browser session.`,
    };
  }

  // 2. World Bank PIP v1 response: [{ country_code, reporting_year, headcount, ... }]
  if (connectorId === 'wb_pip' && Array.isArray(payload)) {
    for (const rawRow of payload) {
      const parsedRow = v.safeParse(PipRowSchema, rawRow);
      if (!parsedRow.success) continue;
      const row = parsedRow.output;
      const pct = row.headcount <= 1 ? Math.round(row.headcount * 1000) / 10 : Math.round(row.headcount * 10) / 10;
      const period = parseInt(String(row.reporting_year || row.year || 2022), 10) || 2022;
      return {
        entityId: iso3,
        indicatorId: 'WB.PIP.POV215',
        period,
        value: pct,
        unit: '% of population',
        sourceId: 'wb_pip',
        datasetId: `LIVE_WB_PIP_${period}`,
        notes: 'Live-verified World Bank PIP $2.15/day headcount reading synced during current session.',
      };
    }
  }

  // 3. WHO GHO OData response: { value: [{ NumericValue, TimeDim, SpatialDim, IndicatorCode }] }
  if (!Array.isArray(payload)) {
    const ghoEnvelope = v.safeParse(WhoGhoEnvelopeSchema, payload);
    if (ghoEnvelope.success) {
      const ghoRows = ghoEnvelope.output.value
        .map((r) => v.safeParse(WhoGhoRowSchema, r))
        .filter((res): res is { typed: true; success: true; output: v.InferOutput<typeof WhoGhoRowSchema>; issues: undefined } => res.success)
        .map((res) => res.output)
        .sort((a, b) => Number(b.TimeDim || 0) - Number(a.TimeDim || 0));
      if (ghoRows.length > 0) {
        const top = ghoRows[0];
        const period = parseInt(String(top.TimeDim || new Date().getFullYear()), 10) || new Date().getFullYear();
        return {
          entityId: String(top.SpatialDim || iso3).toUpperCase().slice(0, 3),
          indicatorId: 'WHO.GHO.UHC.SCI',
          period,
          value: Math.round(top.NumericValue * 10) / 10,
          unit: 'Score (0-100)',
          sourceId: 'who_gho',
          datasetId: `LIVE_WHO_GHO_${period}`,
          notes: 'Live-verified WHO Global Health Observatory reading synced during current session.',
        };
      }
    }
  }

  // 4. IMF DataMapper response: { values: { NGDP_RPCH: { [iso3]: { "2024": 3.5, "2025": 4.1 } } } }
  if (!Array.isArray(payload)) {
    const imfParsed = v.safeParse(ImfDataMapperEnvelopeSchema, payload);
    const yearMap = imfParsed.success ? imfParsed.output.values.NGDP_RPCH[iso3] : undefined;
    if (yearMap) {
      const numericYears = Object.keys(yearMap)
        .map((y) => parseInt(y, 10))
        .filter((y) => {
          const vRaw = yearMap[String(y)];
          return !Number.isNaN(y) && typeof vRaw === 'number' && Number.isFinite(vRaw);
        })
        .sort((a, b) => b - a);
      if (numericYears.length > 0) {
        const latestYr = numericYears[0];
        const val = Number(yearMap[String(latestYr)]);
        return {
          entityId: iso3,
          indicatorId: 'IMF.WEO.NGDP_RPCH_F25',
          period: latestYr,
          value: Math.round(val * 100) / 100,
          unit: '%',
          sourceId: 'imf_weo',
          datasetId: `LIVE_IMF_WEO_${latestYr}`,
          notes: 'Live-verified IMF DataMapper real GDP growth series synced during current session.',
        };
      }
    }
  }

  // 5. UNESCO UIS SDMX 2.1 JSON or UIS API v1 records response
  if (connectorId === 'unesco_uis' && !Array.isArray(payload)) {
    const uisRecordsEnvelope = v.safeParse(UisRecordsEnvelopeSchema, payload);
    if (uisRecordsEnvelope.success) {
      const valid = uisRecordsEnvelope.output.records
        .map((r) => v.safeParse(UisRecordRowSchema, r))
        .filter((res): res is { typed: true; success: true; output: v.InferOutput<typeof UisRecordRowSchema>; issues: undefined } => res.success)
        .map((res) => res.output)
        .sort((a, b) => Number(b.year || 0) - Number(a.year || 0));
      if (valid.length > 0) {
        const top = valid[0];
        const period = parseInt(String(top.year || new Date().getFullYear()), 10) || new Date().getFullYear();
        return {
          entityId: String(top.geoUnit || iso3).toUpperCase().slice(0, 3),
          indicatorId: 'UIS.OOS.RATE.PRIM',
          period,
          value: Math.round(top.value * 10) / 10,
          unit: '%',
          sourceId: 'unesco_uis',
          datasetId: `LIVE_UIS_API_${period}`,
          notes: 'Live-verified UNESCO UIS API reading synced during current session.',
        };
      }
    }

    const sdmxEnvelope = v.safeParse(UisSdmxEnvelopeSchema, payload);
    if (sdmxEnvelope.success) {
      const seriesValues = Object.values(sdmxEnvelope.output.dataSets[0].series);
      const rawObsDims = sdmxEnvelope.output.structure?.dimensions?.observation ?? [];
      const obsDims = rawObsDims
        .map((d) => v.safeParse(UisSdmxObsDimSchema, d))
        .filter((res): res is { typed: true; success: true; output: v.InferOutput<typeof UisSdmxObsDimSchema>; issues: undefined } => res.success)
        .map((res) => res.output);
      const timeDim = obsDims.find((d) => d.id === 'TIME_PERIOD') || obsDims[obsDims.length - 1] || null;
      const timeValues = (timeDim?.values ?? []).map((tv) => {
        const parsedTv = v.safeParse(UisSdmxTimeValueSchema, tv);
        return parsedTv.success ? parsedTv.output : null;
      });
      let bestPeriod = 0;
      let bestValue: number | null = null;
      for (const rawSeries of seriesValues) {
        const parsedSeries = v.safeParse(UisSdmxSeriesSchema, rawSeries);
        if (!parsedSeries.success) continue;
        for (const [idxStr, tuple] of Object.entries(parsedSeries.output.observations)) {
          const val = Array.isArray(tuple) ? tuple[0] : tuple;
          if (typeof val !== 'number' || !Number.isFinite(val)) continue;
          const idx = parseInt(idxStr, 10);
          const timeEntry = timeValues[idx];
          const yrRaw = timeEntry?.id ?? timeEntry?.name ?? new Date().getFullYear();
          const yr = parseInt(String(yrRaw), 10) || 2024;
          if (yr >= bestPeriod) {
            bestPeriod = yr;
            bestValue = val;
          }
        }
      }
      if (bestValue !== null && bestPeriod > 0) {
        return {
          entityId: iso3,
          indicatorId: 'UIS.OOS.RATE.PRIM',
          period: bestPeriod,
          value: Math.round(bestValue * 10) / 10,
          unit: '%',
          sourceId: 'unesco_uis',
          datasetId: `LIVE_UIS_SDMX_${bestPeriod}`,
          notes: 'Live-verified UNESCO UIS SDMX 2.1 observation synced during current session.',
        };
      }
    }
  }

  return undefined;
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
  try {
    const res = await fetchWithTransientRetry(targetUrl, {
      timeoutMs: 5000,
      maxRetries: 2,
      mode: 'cors',
      headers: { Accept: 'application/json' },
    });
    const latency = Math.round(performance.now() - startTime);

    if (res.ok) {
      const contentType = res.headers?.get?.('content-type') ?? null;
      if (!isPermittedJsonContentType(contentType)) {
        return {
          connectorId,
          url: targetUrl,
          status: 'UPSTREAM_ERROR',
          latencyMs: latency,
          statusCode: res.status,
          payloadSize: 0,
          transport: 'direct-cors',
          corsSupported: true,
          errorMessage: `Disallowed upstream Content-Type: ${contentType || 'missing'}`,
          sampleRecord: {
            error: `Disallowed upstream Content-Type: ${contentType || 'missing'}`,
            source: connector.name,
            country: safeIso3,
          },
          retrievedAt: new Date().toISOString(),
        };
      }
      const rawText = await res.text();
      const { sampleRecord, extractedObservation } = extractValidatedSampleRecord(
        rawText,
        connector.name,
        safeIso3,
        connectorId
      );
      return {
        connectorId,
        url: targetUrl,
        status: 'SUCCESS',
        latencyMs: latency,
        statusCode: res.status,
        payloadSize: new TextEncoder().encode(rawText).length,
        transport: 'direct-cors',
        corsSupported: true,
        sampleRecord,
        extractedObservation,
        retrievedAt: new Date().toISOString()
      };
    }

    const errText = await res.text().catch(() => '');
    return {
      connectorId,
      url: targetUrl,
      status: 'UPSTREAM_ERROR',
      latencyMs: latency,
      statusCode: res.status,
      payloadSize: new TextEncoder().encode(errText).length,
      transport: 'direct-cors',
      corsSupported: true,
      errorMessage: `Upstream HTTP ${res.status}`,
      sampleRecord: {
        error: `Upstream responded with HTTP ${res.status}`,
        source: connector.name,
        country: safeIso3
      },
      retrievedAt: new Date().toISOString()
    };
  } catch (err: any) {
    const latency = Math.round(performance.now() - startTime);
    const isTimeout = err?.name === 'AbortError' || err?.name === 'TimeoutError';
    const errMsg = isTimeout ? 'Request timed out' : (err?.message || 'Network / CORS error querying upstream');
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
        source: connector.name,
        country: safeIso3
      },
      retrievedAt: new Date().toISOString()
    };
  }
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
  try {
    const res = await fetchWithTransientRetry(spec.url, {
      timeoutMs: 5000,
      maxRetries: 2,
      mode: 'cors',
      headers: { Accept: 'application/json' },
    });
    const latencyMs = Math.round(performance.now() - startTime);
    if (!res.ok) {
      return {
        connectorId: spec.id,
        url: spec.url,
        status: 'UPSTREAM_ERROR',
        latencyMs,
        statusCode: res.status,
        payloadSize: 0,
        transport: 'direct-cors',
        corsSupported: true,
        errorMessage: `Upstream HTTP ${res.status}`,
        sampleRecord: { source: spec.label, status: res.status },
        retrievedAt: new Date().toISOString(),
      };
    }
    const contentType = res.headers?.get?.('content-type') ?? null;
    if (!isPermittedJsonContentType(contentType)) {
      return {
        connectorId: spec.id,
        url: spec.url,
        status: 'UPSTREAM_ERROR',
        latencyMs,
        statusCode: res.status,
        payloadSize: 0,
        transport: 'direct-cors',
        corsSupported: true,
        errorMessage: `Disallowed upstream Content-Type: ${contentType || 'missing'}`,
        sampleRecord: { source: spec.label, error: `Disallowed Content-Type: ${contentType || 'missing'}` },
        retrievedAt: new Date().toISOString(),
      };
    }
    const rawText = await res.text();
    const { sampleRecord, extractedObservation } = extractValidatedSampleRecord(
      rawText,
      spec.label,
      String(query || 'GHA'),
      spec.id
    );
    return {
      connectorId: spec.id,
      url: spec.url,
      status: 'SUCCESS',
      latencyMs,
      statusCode: res.status,
      payloadSize: new TextEncoder().encode(rawText).length,
      transport: 'direct-cors',
      corsSupported: true,
      sampleRecord,
      extractedObservation,
      retrievedAt: new Date().toISOString(),
    };
  } catch (err: any) {
    const latencyMs = Math.max(1, Math.round(performance.now() - startTime));
    const isTimeout = err?.name === 'AbortError' || err?.name === 'TimeoutError';
    return {
      connectorId: spec.id,
      url: spec.url,
      status: 'UNAVAILABLE',
      latencyMs,
      statusCode: isTimeout ? 504 : 0,
      payloadSize: 0,
      transport: 'direct-cors',
      corsSupported: true,
      errorMessage: isTimeout ? 'Request timed out' : (err?.message || 'CORS request failed'),
      sampleRecord: { source: spec.label },
      retrievedAt: new Date().toISOString(),
    };
  }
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
