// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import * as v from 'valibot';
import { readFileSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import apiRegistry from '../data/apiRegistry.json';
import {
  API_FAILURE_RETRY_TTL_MS,
  createCachedApiFetcher,
  isBackendApiAvailable,
  resetApiAvailabilityCache,
} from '../utils/apiClient';
import {
  CORS_DIRECT_CONNECTOR_IDS,
  syncAllCorsConnectorsForCountry,
  extractLiveObservationFromPayload,
} from '../data/externalApisIngestion';
import {
  parseAtlasHash,
  serializeAtlasRoute,
  navigateToAtlasRoute,
} from '../utils/urlRouting';
import {
  createCompressionMiddleware,
  createRateLimiter,
  negotiateContentEncoding,
  normalizeClientIp,
  resolveTrustProxySetting,
} from '../server/runtimeHygiene';

describe('Unified API Registry & Shared Client Transport', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    localStorage.clear();
    resetApiAvailabilityCache();
  });

  it('keeps apiRegistry.json consistent across CORS connectors, CSP allowlist, and Workbox runtime rules', () => {
    expect(apiRegistry.corsDirectConnectorIds.length).toBe(9);
    expect(CORS_DIRECT_CONNECTOR_IDS.size).toBe(apiRegistry.corsDirectConnectorIds.length);
    for (const id of apiRegistry.corsDirectConnectorIds) {
      expect(CORS_DIRECT_CONNECTOR_IDS.has(id)).toBe(true);
    }

    expect(apiRegistry.connectSrcAllowlist).toContain("'self'");
    expect(apiRegistry.connectSrcAllowlist).toContain('https://api.crossref.org');
    expect(apiRegistry.connectSrcAllowlist).toContain('https://api.open-meteo.com');

    const hosts = apiRegistry.runtimeCachingRules.map((r) => r.host);
    expect(new Set(hosts).size).toBe(hosts.length);
    expect(hosts).toContain('api.crossref.org');
    expect(hosts).toContain('api.open-meteo.com');
    expect(hosts).toContain('en.wikipedia.org');
    expect(hosts).toContain('api.worldbank.org');
  });

  it('re-probes isBackendApiAvailable after 60s failure TTL instead of permanently latching false', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));

    let calls = 0;
    let shouldSucceed = false;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      calls += 1;
      if (!shouldSucceed) {
        return new Response('Service Unavailable', {
          status: 503,
          headers: { 'Content-Type': 'text/plain' },
        });
      }
      return new Response(JSON.stringify({ status: 'ok' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    expect(await isBackendApiAvailable()).toBe(false);
    expect(calls).toBe(1);

    // Within the 60s failure cooldown window, no extra network probe fires
    vi.advanceTimersByTime(API_FAILURE_RETRY_TTL_MS - 5000);
    expect(await isBackendApiAvailable()).toBe(false);
    expect(calls).toBe(1);

    // Once >= 60s elapses, re-probe runs and succeeds
    shouldSucceed = true;
    vi.advanceTimersByTime(5001);
    expect(await isBackendApiAvailable()).toBe(true);
    expect(calls).toBe(2);

    // Once confirmed true, subsequent calls stay memoized
    expect(await isBackendApiAvailable()).toBe(true);
    expect(calls).toBe(2);
  });

  it('deduplicates concurrent createCachedApiFetcher requests, validates Valibot schema, and persists via LRU storage', async () => {
    const TestSchema = v.object({ count: v.number(), label: v.string() });
    let fetchCount = 0;

    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      fetchCount += 1;
      await new Promise((r) => setTimeout(r, 15));
      return new Response(JSON.stringify({ count: 42, label: 'Ghana' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const fetcher = createCachedApiFetcher<{ iso3: string }, { count: number; title: string }, v.InferOutput<typeof TestSchema>>({
      getCacheKey: (p) => p.iso3,
      ttlMs: 1000,
      maxMemoryEntries: 4,
      storage: {
        prefix: 'test_api_cache_v1_',
        indexKey: 'test_api_cache_index_v1',
        maxEntries: 4,
      },
      getUrl: (p) => `https://api.worldbank.org/v2/country/${p.iso3}`,
      schema: TestSchema,
      transform: (parsed) => ({ count: parsed.count, title: parsed.label }),
    });

    const [a, b] = await Promise.all([
      fetcher.fetchWithMeta({ iso3: 'GHA' }),
      fetcher.fetchWithMeta({ iso3: 'GHA' }),
    ]);

    expect(fetchCount).toBe(1);
    expect(a.value).toEqual({ count: 42, title: 'Ghana' });
    expect(b.value).toEqual({ count: 42, title: 'Ghana' });

    // Memory hit
    const memHit = await fetcher.fetchWithMeta({ iso3: 'GHA' });
    expect(fetchCount).toBe(1);
    expect(memHit.source).toBe('memory');

    // Storage hit after memory clear
    fetcher.clearMemory();
    const storageHit = await fetcher.fetchWithMeta({ iso3: 'GHA' });
    expect(fetchCount).toBe(1);
    expect(storageHit.source).toBe('storage');
  });

  it('bounds syncAllCorsConnectorsForCountry to max 3 concurrent requests and preserves connector ordering', async () => {
    let active = 0;
    let peakActive = 0;
    const extJson = readFileSync(pathResolve(process.cwd(), 'src/data/externalApisIngestion.json'), 'utf8');

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (url.includes('externalApisIngestion.json')) {
        return new Response(extJson, {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('/api/health')) {
        return new Response('Not Found', { status: 404, headers: { 'Content-Type': 'text/plain' } });
      }
      active += 1;
      peakActive = Math.max(peakActive, active);
      await new Promise((r) => setTimeout(r, 10));
      active -= 1;
      return new Response(JSON.stringify([{ page: 1 }, [{ value: 12.3, date: '2024' }]]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const results = await syncAllCorsConnectorsForCountry('GHA', 3);
    expect(results).toHaveLength(apiRegistry.corsDirectConnectorIds.length);
    expect(results.map((r) => r.connectorId)).toEqual(apiRegistry.corsDirectConnectorIds);
    expect(peakActive).toBeGreaterThanOrEqual(1);
    expect(peakActive).toBeLessThanOrEqual(3);
  });

  it('parses and serializes deep-linked Atlas routes via urlRouting pure helpers', () => {
    expect(parseAtlasHash({ hash: '' })).toEqual({ tab: 'overview' });

    expect(
      parseAtlasHash({
        hash: '#analytics?tab=correlation&x=NY.GDP.MKTP.CD&y=SP.DYN.LE00.IN&indicator=UNDP.HDI.INDEX',
      })
    ).toEqual({
      tab: 'analytics',
      indicator: 'UNDP.HDI.INDEX',
      analyticsTab: 'correlation',
      corrX: 'NY.GDP.MKTP.CD',
      corrY: 'SP.DYN.LE00.IN',
    });

    expect(
      parseAtlasHash({
        hash: '#map?country=nga&admin1=Lagos&metric=SP.POP.TOTL&region=Western%20Africa',
      })
    ).toEqual({
      tab: 'map',
      entityId: 'NGA',
      mapFocusCountry: true,
      mapAdmin1: 'Lagos',
      indicator: 'SP.POP.TOTL',
      mapRegion: 'Western Africa',
    });

    expect(
      serializeAtlasRoute({
        currentTab: 'analytics',
        selectedIndicatorForAnalytics: 'NY.GDP.MKTP.CD',
        activeAnalyticsTab: 'correlation',
        analyticsCorrX: 'A',
        analyticsCorrY: 'B',
      })
    ).toBe('analytics?ind=NY.GDP.MKTP.CD&tab=correlation&x=A&y=B');

    const navSpy = vi.fn();
    navigateToAtlasRoute('#/analytics?tab=correlation&x=A&y=B', navSpy);
    expect(navSpy).toHaveBeenCalledWith('analytics?tab=correlation&x=A&y=B');
  });

  it('validates WHO GHO, IMF DataMapper, World Bank, and malformed upstream payloads strictly via Valibot', () => {
    const whoObs = extractLiveObservationFromPayload(
      'who_gho',
      {
        value: [
          { NumericValue: null, TimeDim: 2021, SpatialDim: 'GHA' },
          { NumericValue: 68.44, TimeDim: 2023, SpatialDim: 'GHA' },
        ],
      },
      'GHA'
    );
    expect(whoObs).toEqual(
      expect.objectContaining({
        entityId: 'GHA',
        indicatorId: 'WHO.GHO.UHC.SCI',
        period: 2023,
        value: 68.4,
      })
    );

    const imfObs = extractLiveObservationFromPayload(
      'imf_weo',
      {
        values: {
          NGDP_RPCH: {
            MAR: { '2024': 3.456, '2025': 4.129 },
          },
        },
      },
      'MAR'
    );
    expect(imfObs).toEqual(
      expect.objectContaining({
        entityId: 'MAR',
        indicatorId: 'IMF.WEO.NGDP_RPCH_F25',
        period: 2025,
        value: 4.13,
      })
    );

    // Malformed payloads return undefined safely without throwing
    expect(extractLiveObservationFromPayload('who_gho', { value: 'invalid' }, 'GHA')).toBeUndefined();
    expect(extractLiveObservationFromPayload('imf_weo', { values: { NGDP_RPCH: { GHA: { '2025': 'NaN' } } } }, 'GHA')).toBeUndefined();
    expect(extractLiveObservationFromPayload('unesco_uis', { dataSets: [] }, 'KEN')).toBeUndefined();
    expect(extractLiveObservationFromPayload('wb_ids', null, 'GHA')).toBeUndefined();
  });

  it('resolves safe Express trust proxy settings and normalizes dual-stack IPv4-mapped client IPs', () => {
    // Default / empty / ambiguous 'true' resolves strictly to local/private subnets (never wildcard true)
    expect(resolveTrustProxySetting(undefined)).toEqual(['loopback', 'linklocal', 'uniquelocal']);
    expect(resolveTrustProxySetting('')).toEqual(['loopback', 'linklocal', 'uniquelocal']);
    expect(resolveTrustProxySetting('true')).toEqual(['loopback', 'linklocal', 'uniquelocal']);
    expect(resolveTrustProxySetting('private')).toEqual(['loopback', 'linklocal', 'uniquelocal']);

    // Explicit opt-out
    expect(resolveTrustProxySetting('false')).toBe(false);
    expect(resolveTrustProxySetting('0')).toBe(false);
    expect(resolveTrustProxySetting('off')).toBe(false);

    // Bounded positive hop count for multi-hop CDN chains
    expect(resolveTrustProxySetting('1')).toBe(1);
    expect(resolveTrustProxySetting('2')).toBe(2);
    expect(resolveTrustProxySetting('99')).toEqual(['loopback', 'linklocal', 'uniquelocal']);

    // Explicit CIDR/IP/subnet allowlist filtering
    expect(resolveTrustProxySetting('173.245.48.0/20, loopback, invalid-token!')).toEqual([
      '173.245.48.0/20',
      'loopback',
    ]);

    // Dual-stack IP normalization
    expect(normalizeClientIp('::ffff:203.0.113.42')).toBe('203.0.113.42');
    expect(normalizeClientIp('2001:db8::1')).toBe('2001:db8::1');
    expect(normalizeClientIp(undefined)).toBe('unknown');

    // Rate limiter coalesces ::ffff:IPv4 and IPv4 into the same bucket
    const limiter = createRateLimiter({ windowMs: 60_000, max: 2, sweepIntervalMs: 0 });
    let nextCalls = 0;
    const makeRes = () => {
      const headers = new Map<string, string>();
      let statusCode = 200;
      let body: unknown = null;
      return {
        setHeader: (k: string, v: string) => headers.set(k, v),
        status: (code: number) => {
          statusCode = code;
          return {
            json: (payload: unknown) => {
              body = payload;
            },
          };
        },
        getStatus: () => statusCode,
        getBody: () => body,
      };
    };

    const res1 = makeRes();
    limiter({ ip: '203.0.113.42' } as never, res1 as never, () => {
      nextCalls += 1;
    });
    const res2 = makeRes();
    limiter({ ip: '::ffff:203.0.113.42' } as never, res2 as never, () => {
      nextCalls += 1;
    });
    const res3 = makeRes();
    limiter({ ip: '203.0.113.42' } as never, res3 as never, () => {
      nextCalls += 1;
    });

    expect(nextCalls).toBe(2);
    expect(limiter.getBucketCount()).toBe(1);
    expect(res3.getStatus()).toBe(429);
    limiter.stop();
  });

  it('negotiates br/gzip compression, enforces minimum threshold, skips binary media, and emits Vary: Accept-Encoding', async () => {
    expect(negotiateContentEncoding('gzip, deflate, br')).toBe('br');
    expect(negotiateContentEncoding('gzip;q=0.9, br;q=0')).toBe('gzip');
    expect(negotiateContentEncoding('identity')).toBeNull();
    expect(negotiateContentEncoding(undefined)).toBeNull();

    const { EventEmitter } = await import('node:events');
    const zlib = await import('node:zlib');
    const middleware = createCompressionMiddleware({ thresholdBytes: 1024 });

    const runRequest = async (opts: {
      acceptEncoding?: string;
      path?: string;
      contentType: string;
      payload: string | Buffer;
    }) => {
      const emitter = new EventEmitter();
      const headers = new Map<string, string>();
      headers.set('content-type', opts.contentType);
      const chunks: Buffer[] = [];
      let finishPromiseResolve!: () => void;
      const finishPromise = new Promise<void>((r) => {
        finishPromiseResolve = r;
      });

      const res = Object.assign(emitter, {
        statusCode: 200,
        headersSent: false,
        getHeader: (k: string) => headers.get(k.toLowerCase()),
        setHeader: (k: string, v: string) => {
          headers.set(k.toLowerCase(), String(v));
        },
        removeHeader: (k: string) => {
          headers.delete(k.toLowerCase());
        },
        write: (chunk: string | Buffer) => {
          if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          return true;
        },
        end: (chunk?: string | Buffer, cb?: () => void) => {
          if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          res.emit('finish');
          if (typeof cb === 'function') cb();
          finishPromiseResolve();
          return res;
        },
      });

      const req = {
        method: 'GET',
        path: opts.path || '/api/sample',
        originalUrl: opts.path || '/api/sample',
        headers: opts.acceptEncoding ? { 'accept-encoding': opts.acceptEncoding } : {},
      };

      await new Promise<void>((resolve) => {
        middleware(req as never, res as never, () => resolve());
      });
      (res.end as (data: string | Buffer) => void)(opts.payload);
      await finishPromise;
      return { headers, body: Buffer.concat(chunks) };
    };

    // 1. Compressible JSON > 1024 B negotiates Brotli
    const largeJson = JSON.stringify({ rows: Array.from({ length: 80 }, (_, i) => ({ id: i, region: 'Western Africa' })) });
    const brRes = await runRequest({
      acceptEncoding: 'gzip, br',
      contentType: 'application/json; charset=utf-8',
      payload: largeJson,
    });
    expect(brRes.headers.get('vary')).toContain('Accept-Encoding');
    expect(brRes.headers.get('content-encoding')).toBe('br');
    expect(zlib.brotliDecompressSync(brRes.body).toString('utf8')).toBe(largeJson);

    // 2. Small JSON < 1024 B stays uncompressed
    const smallJson = JSON.stringify({ status: 'ok' });
    const smallRes = await runRequest({
      acceptEncoding: 'gzip, br',
      contentType: 'application/json',
      payload: smallJson,
    });
    expect(smallRes.headers.get('vary')).toContain('Accept-Encoding');
    expect(smallRes.headers.get('content-encoding')).toBeUndefined();
    expect(smallRes.body.toString('utf8')).toBe(smallJson);

    // 3. Binary MIME media skips compression
    const pngBytes = Buffer.alloc(2048, 0x42);
    const pngRes = await runRequest({
      acceptEncoding: 'gzip, br',
      path: '/assets/tile.png',
      contentType: 'image/png',
      payload: pngBytes,
    });
    expect(pngRes.headers.get('content-encoding')).toBeUndefined();
    expect(pngRes.body).toEqual(pngBytes);
  });
});
