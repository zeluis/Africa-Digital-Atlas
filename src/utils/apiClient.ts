import type * as v from 'valibot';
import { resolveAppBasePath } from './assetPath';
import { BoundedStorageLru, createBoundedStorageLru } from './storageCache';

const STATIC_HOST_SUFFIXES = ['.github.io', '.pages.dev', '.netlify.app'];

export const API_FAILURE_RETRY_TTL_MS = 60_000;

let backendAvailableConfirmed = false;
let lastFailureProbeAt = 0;
let inflightAvailabilityPromise: Promise<boolean> | null = null;

/**
 * Resolves a backend `/api/*` endpoint relative to the mounted application base path,
 * enabling Node/Express deployments mounted behind subpath reverse proxies (e.g. `/atlas/api/...`).
 */
export function resolveApiUrl(apiPath: string): string {
  const cleanPath = apiPath.trim().replace(/^\/+/, '');
  const basePath = resolveAppBasePath();
  return `${basePath}${cleanPath}`;
}

export function isStaticHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return STATIC_HOST_SUFFIXES.some((suffix) => host === suffix.slice(1) || host.endsWith(suffix));
}

/**
 * Determines whether this build or runtime host is a static-only host with no Express API backend.
 */
export function isStaticOnlyDeployment(): boolean {
  const env = typeof import.meta !== 'undefined' ? (import.meta.env as Record<string, unknown> | undefined) : undefined;
  if (env?.VITE_ENABLE_API === 'true' || env?.VITE_ENABLE_API === '1') {
    return false;
  }
  if (env?.VITE_STATIC_ONLY === 'true' || env?.VITE_STATIC_ONLY === '1') {
    return true;
  }
  if (typeof window !== 'undefined' && window.location && !env?.DEV) {
    if (isStaticHost(window.location.hostname)) {
      return true;
    }
  }
  return false;
}

/**
 * Fetch wrapper with guaranteed AbortController timeout cleanup and optional caller signal chaining.
 */
export async function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeoutMs?: number } = {}
): Promise<Response> {
  const { timeoutMs = 6000, signal: callerSignal, ...fetchOptions } = options;

  if (typeof AbortController === 'undefined') {
    return fetch(url, {
      ...fetchOptions,
      ...(callerSignal ? { signal: callerSignal } : {}),
    });
  }

  const controller = new AbortController();
  let onCallerAbort: (() => void) | undefined;

  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort(callerSignal.reason);
    } else {
      onCallerAbort = () => {
        if (callerSignal.reason !== undefined) {
          controller.abort(callerSignal.reason);
        } else {
          controller.abort();
        }
      };
      callerSignal.addEventListener('abort', onCallerAbort, { once: true });
    }
  }

  const timer = timeoutMs > 0 ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    return await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
    });
  } finally {
    if (timer !== null) {
      clearTimeout(timer);
    }
    if (callerSignal && onCallerAbort) {
      callerSignal.removeEventListener('abort', onCallerAbort);
    }
  }
}

/**
 * Validates that a response Content-Type header represents JSON or plain-text JSON fallback
 * (application/json, *+json, or text/plain), rejecting HTML/XML error pages before res.json().
 */
export function isPermittedJsonContentType(contentType: string | null | undefined): boolean {
  if (!contentType) return false;
  const mediaType = String(contentType).split(';')[0].trim().toLowerCase();
  if (!mediaType) return false;
  return mediaType === 'application/json' || mediaType === 'text/plain' || mediaType.endsWith('+json');
}

function parseRetryAfterMs(headerVal: string | null, maxDelayMs: number): number | null {
  if (!headerVal) return null;
  const asSeconds = Number(headerVal.trim());
  if (Number.isFinite(asSeconds) && asSeconds >= 0) {
    return Math.min(maxDelayMs, Math.round(asSeconds * 1000));
  }
  const asDateMs = Date.parse(headerVal);
  if (Number.isFinite(asDateMs)) {
    const delta = asDateMs - Date.now();
    if (delta > 0) return Math.min(maxDelayMs, delta);
  }
  return null;
}

function sleepWithSignal(ms: number, signal?: AbortSignal | null): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason instanceof Error ? signal.reason : new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      if (signal && onAbort) {
        signal.removeEventListener('abort', onAbort);
      }
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason instanceof Error ? signal.reason : new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Wraps fetchWithTimeout with bounded exponential backoff retries on transient 429 and 503 responses.
 */
export async function fetchWithTransientRetry(
  url: string,
  options: RequestInit & {
    timeoutMs?: number;
    maxRetries?: number;
    baseDelayMs?: number;
    maxDelayMs?: number;
  } = {}
): Promise<Response> {
  const {
    maxRetries = 2,
    baseDelayMs = 150,
    maxDelayMs = 800,
    ...fetchOpts
  } = options;
  const boundedRetries = Math.max(0, Math.min(3, Math.floor(maxRetries)));

  let attempt = 0;
  while (true) {
    const res = await fetchWithTimeout(url, fetchOpts);
    if ((res.status !== 429 && res.status !== 503) || attempt >= boundedRetries) {
      return res;
    }
    const retryAfter = parseRetryAfterMs(res.headers?.get?.('retry-after') ?? null, maxDelayMs);
    const backoff = retryAfter ?? Math.min(maxDelayMs, baseDelayMs * Math.pow(2, attempt));
    attempt += 1;
    await sleepWithSignal(backoff, fetchOpts.signal);
  }
}

/**
 * Capability probe for the optional Express backend (`/api/health`).
 * Memoizes `true` for the session and caches `false` for 60s (`API_FAILURE_RETRY_TTL_MS`)
 * before permitting a re-probe if the backend recovers.
 */
export async function isBackendApiAvailable(): Promise<boolean> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    return false;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  if (isStaticOnlyDeployment()) {
    return false;
  }
  if (backendAvailableConfirmed) {
    return true;
  }
  if (lastFailureProbeAt > 0 && Date.now() - lastFailureProbeAt < API_FAILURE_RETRY_TTL_MS) {
    return false;
  }
  if (inflightAvailabilityPromise) {
    return inflightAvailabilityPromise;
  }

  let probePromise!: Promise<boolean>;
  probePromise = (async () => {
    try {
      const res = await fetchWithTimeout(resolveApiUrl('/api/health'), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        timeoutMs: 1500,
      });
      if (!res.ok) {
        lastFailureProbeAt = Date.now();
        return false;
      }
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        lastFailureProbeAt = Date.now();
        return false;
      }
      const payload = await res.json();
      if (payload?.status === 'ok') {
        backendAvailableConfirmed = true;
        lastFailureProbeAt = 0;
        return true;
      }
      lastFailureProbeAt = Date.now();
      return false;
    } catch {
      lastFailureProbeAt = Date.now();
      return false;
    } finally {
      if (inflightAvailabilityPromise === probePromise) {
        inflightAvailabilityPromise = null;
      }
    }
  })();

  inflightAvailabilityPromise = probePromise;
  return probePromise;
}

/**
 * Resets cached backend capability probe (primarily for automated tests).
 */
export function resetApiAvailabilityCache(): void {
  backendAvailableConfirmed = false;
  lastFailureProbeAt = 0;
  inflightAvailabilityPromise = null;
}

export interface CachedApiEnvelope<TValue> {
  __afriataCacheV: 1;
  value: TValue;
  timestamp: number;
}

export interface CachedApiStorageOptions<TValue> {
  prefix: string;
  indexKey: string;
  maxEntries: number;
  legacyPrefix?: string;
  parseLegacyEntry?: (raw: unknown, now: number) => { value: TValue; timestamp: number } | null;
}

export interface FetchJsonHelpers {
  fetchJson: <TParsed = unknown>(
    url: string,
    options?: RequestInit & {
      timeoutMs?: number;
      schema?: v.GenericSchema<unknown, TParsed>;
    }
  ) => Promise<
    | { ok: true; status: number; data: TParsed }
    | { ok: false; status: number; data: null; schemaInvalid?: boolean; contentTypeInvalid?: boolean }
  >;
}

export interface CreateCachedApiFetcherOptions<TParams, TValue, TSchemaOutput = unknown> {
  getCacheKey: (params: TParams) => string;
  getStorageKey?: (params: TParams) => string;
  ttlMs?: number;
  maxMemoryEntries?: number;
  storage?: CachedApiStorageOptions<TValue>;
  timeoutMs?: number;
  getUrl?: (params: TParams) => string;
  fetchOptions?: RequestInit | ((params: TParams) => RequestInit);
  schema?: v.GenericSchema<unknown, TSchemaOutput>;
  transform?: (parsed: TSchemaOutput, params: TParams) => TValue;
  fetcher?: (
    params: TParams,
    helpers: FetchJsonHelpers
  ) => Promise<{ value: TValue; cacheable?: boolean }>;
  shouldCache?: (value: TValue) => boolean;
}

export interface CachedApiFetchMetaResult<TValue> {
  value: TValue;
  cached: boolean;
  source: 'memory' | 'storage' | 'network';
  timestamp: number;
}

export interface CachedApiHit<TValue> {
  value: TValue;
  timestamp: number;
  isStale: boolean;
  source: 'memory' | 'storage';
}

export interface CachedApiFetcher<TParams, TValue> {
  fetch: (params: TParams, options?: { skipCache?: boolean }) => Promise<TValue>;
  fetchWithMeta: (
    params: TParams,
    options?: { skipCache?: boolean }
  ) => Promise<CachedApiFetchMetaResult<TValue>>;
  getCached: (params: TParams, options?: { allowStale?: boolean }) => CachedApiHit<TValue> | null;
  clearMemory: () => void;
}

function isEnvelope<TValue>(raw: unknown): raw is CachedApiEnvelope<TValue> {
  return Boolean(
    raw &&
      typeof raw === 'object' &&
      (raw as CachedApiEnvelope<TValue>).__afriataCacheV === 1 &&
      'value' in (raw as Record<string, unknown>) &&
      typeof (raw as CachedApiEnvelope<TValue>).timestamp === 'number'
  );
}

/**
 * Shared client transport factory combining `fetchWithTimeout`, optional Valibot schema parsing,
 * in-flight Promise deduplication, bounded in-memory LRU, and optional `createBoundedStorageLru` persistence.
 */
export function createCachedApiFetcher<TParams, TValue, TSchemaOutput = unknown>(
  options: CreateCachedApiFetcherOptions<TParams, TValue, TSchemaOutput>
): CachedApiFetcher<TParams, TValue> {
  const {
    getCacheKey,
    getStorageKey,
    ttlMs,
    maxMemoryEntries = 200,
    storage: storageOptions,
    timeoutMs: defaultTimeoutMs = 6000,
    getUrl,
    fetchOptions,
    schema,
    transform,
    fetcher,
    shouldCache,
  } = options;

  const memoryLimit = Math.max(1, Math.floor(maxMemoryEntries));
  const memoryCache = new Map<string, { value: TValue; timestamp: number }>();
  const inflightMap = new Map<string, Promise<{ value: TValue; cacheable: boolean; timestamp: number }>>();
  const storageLru: BoundedStorageLru<CachedApiEnvelope<TValue> | unknown> | null = storageOptions
    ? createBoundedStorageLru<CachedApiEnvelope<TValue> | unknown>({
        prefix: storageOptions.prefix,
        indexKey: storageOptions.indexKey,
        maxEntries: storageOptions.maxEntries,
        legacyPrefix: storageOptions.legacyPrefix,
      })
    : null;

  const setMemory = (key: string, value: TValue, timestamp: number) => {
    if (memoryCache.has(key)) {
      memoryCache.delete(key);
    }
    while (memoryCache.size >= memoryLimit) {
      const oldestKey = memoryCache.keys().next().value;
      if (oldestKey === undefined) break;
      memoryCache.delete(oldestKey);
    }
    memoryCache.set(key, { value, timestamp });
  };

  const isExpired = (timestamp: number, now: number): boolean => {
    if (ttlMs === undefined || ttlMs <= 0) return false;
    return now - timestamp >= ttlMs;
  };

  const persistEntry = (params: TParams, memKey: string, value: TValue, timestamp: number) => {
    setMemory(memKey, value, timestamp);
    if (storageLru) {
      const sKey = getStorageKey ? getStorageKey(params) : memKey;
      storageLru.set(sKey, {
        __afriataCacheV: 1,
        value,
        timestamp,
      });
    }
  };

  const getCached = (params: TParams, opts?: { allowStale?: boolean }): CachedApiHit<TValue> | null => {
    const allowStale = Boolean(opts?.allowStale);
    const now = Date.now();
    const memKey = getCacheKey(params);

    const memHit = memoryCache.get(memKey);
    if (memHit) {
      const stale = isExpired(memHit.timestamp, now);
      if (!stale || allowStale) {
        if (!stale) {
          memoryCache.delete(memKey);
          memoryCache.set(memKey, memHit);
        }
        return {
          value: memHit.value,
          timestamp: memHit.timestamp,
          isStale: stale,
          source: 'memory',
        };
      }
    }

    if (storageLru) {
      const sKey = getStorageKey ? getStorageKey(params) : memKey;
      const raw = storageLru.get(sKey);
      if (raw !== null && raw !== undefined) {
        let entry: { value: TValue; timestamp: number } | null = null;
        if (isEnvelope<TValue>(raw)) {
          entry = { value: raw.value, timestamp: raw.timestamp };
        } else if (storageOptions?.parseLegacyEntry) {
          entry = storageOptions.parseLegacyEntry(raw, now);
        } else {
          entry = { value: raw as TValue, timestamp: now };
        }

        if (entry) {
          const stale = isExpired(entry.timestamp, now);
          if (!stale || allowStale) {
            if (!stale) {
              setMemory(memKey, entry.value, entry.timestamp);
            }
            return {
              value: entry.value,
              timestamp: entry.timestamp,
              isStale: stale,
              source: 'storage',
            };
          }
          storageLru.remove(sKey);
        }
      }
    }

    return null;
  };

  const helpers: FetchJsonHelpers = {
    async fetchJson<TParsed = unknown>(
      url: string,
      opts?: RequestInit & {
        timeoutMs?: number;
        schema?: v.GenericSchema<unknown, TParsed>;
      }
    ) {
      const { schema: callSchema, timeoutMs = defaultTimeoutMs, ...rest } = opts || {};
      const res = await fetchWithTransientRetry(url, { timeoutMs, ...rest });
      if (!res.ok) {
        return { ok: false as const, status: res.status, data: null };
      }
      const contentType = res.headers?.get?.('content-type') ?? null;
      if (!isPermittedJsonContentType(contentType)) {
        return { ok: false as const, status: res.status, data: null, contentTypeInvalid: true };
      }
      const rawJson = await res.json();
      if (callSchema) {
        const standard = (callSchema as unknown as {
          '~standard'?: {
            validate: (input: unknown) =>
              | { value?: TParsed; issues?: readonly unknown[] }
              | Promise<{ value?: TParsed; issues?: readonly unknown[] }>;
          };
        })['~standard'];
        if (standard && typeof standard.validate === 'function') {
          const parsed = await standard.validate(rawJson);
          if (parsed.issues && parsed.issues.length > 0) {
            return { ok: false as const, status: res.status, data: null, schemaInvalid: true };
          }
          return { ok: true as const, status: res.status, data: parsed.value as TParsed };
        }
      }
      return { ok: true as const, status: res.status, data: rawJson as TParsed };
    },
  };

  const executeNetworkFetch = async (params: TParams): Promise<{ value: TValue; cacheable: boolean; timestamp: number }> => {
    if (fetcher) {
      const result = await fetcher(params, helpers);
      const cacheable = result.cacheable ?? (shouldCache ? shouldCache(result.value) : true);
      return {
        value: result.value,
        cacheable,
        timestamp: Date.now(),
      };
    }

    if (!getUrl) {
      throw new Error('createCachedApiFetcher requires either `getUrl` or `fetcher`.');
    }

    const url = getUrl(params);
    const resolvedReqInit =
      typeof fetchOptions === 'function' ? fetchOptions(params) : fetchOptions;
    const jsonRes = await helpers.fetchJson<TSchemaOutput>(url, {
      timeoutMs: defaultTimeoutMs,
      ...(resolvedReqInit || {}),
      ...(schema ? { schema } : {}),
    });

    if (!jsonRes.ok) {
      const err = new Error(
        jsonRes.contentTypeInvalid
          ? `Disallowed API response Content-Type for ${url}`
          : jsonRes.schemaInvalid
          ? `Invalid API response payload for ${url}`
          : `Upstream HTTP ${jsonRes.status}`
      );
      (err as Error & { status?: number }).status = jsonRes.status;
      throw err;
    }

    const value = transform ? transform(jsonRes.data, params) : (jsonRes.data as unknown as TValue);
    const cacheable = shouldCache ? shouldCache(value) : true;
    return {
      value,
      cacheable,
      timestamp: Date.now(),
    };
  };

  const fetchWithMeta = async (
    params: TParams,
    opts?: { skipCache?: boolean }
  ): Promise<CachedApiFetchMetaResult<TValue>> => {
    const skipCache = Boolean(opts?.skipCache);
    const memKey = getCacheKey(params);

    if (!skipCache) {
      const hit = getCached(params, { allowStale: false });
      if (hit) {
        return {
          value: hit.value,
          cached: true,
          source: hit.source,
          timestamp: hit.timestamp,
        };
      }

      const inflight = inflightMap.get(memKey);
      if (inflight) {
        const shared = await inflight;
        return {
          value: shared.value,
          cached: false,
          source: 'network',
          timestamp: shared.timestamp,
        };
      }
    }

    const runPromise = (async () => {
      const outcome = await executeNetworkFetch(params);
      if (outcome.cacheable) {
        persistEntry(params, memKey, outcome.value, outcome.timestamp);
      }
      return outcome;
    })();

    if (!skipCache) {
      inflightMap.set(memKey, runPromise);
    }

    try {
      const result = await runPromise;
      return {
        value: result.value,
        cached: false,
        source: 'network',
        timestamp: result.timestamp,
      };
    } finally {
      if (!skipCache && inflightMap.get(memKey) === runPromise) {
        inflightMap.delete(memKey);
      }
    }
  };

  return {
    async fetch(params: TParams, opts?: { skipCache?: boolean }): Promise<TValue> {
      const res = await fetchWithMeta(params, opts);
      return res.value;
    },
    fetchWithMeta,
    getCached,
    clearMemory() {
      memoryCache.clear();
    },
  };
}

