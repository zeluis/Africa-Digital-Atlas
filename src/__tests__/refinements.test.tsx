// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  testLiveApiConnection,
  probeStaticCorsEndpoint,
  isCorsDirectConnector,
} from '../data/externalApisIngestion';
import {
  OFFLINE_SUMMARY_LANGUAGES,
  loadOfflineLanguageSummaries,
  getOfflineCountrySummary,
  __resetOfflineSummariesCacheForTest,
} from '../i18n/offlineSummariesLoader';
import { resetApiAvailabilityCache } from '../utils/apiClient';
import { BoundedTtlAudioCache, createRateLimiter } from '../server/runtimeHygiene';
import SlaveTradeRegistriesSectionDefault, {
  SlaveTradeRegistriesSection,
} from '../components/slaveVoyages/SlaveTradeRegistriesSection';
import SlaveTradeAnalyticsPanelDefault, {
  SlaveTradeAnalyticsPanel,
} from '../components/slaveVoyages/SlaveTradeAnalyticsPanel';
import SlaveTradeMethodologyPanelDefault, {
  SlaveTradeMethodologyPanel,
} from '../components/slaveVoyages/SlaveTradeMethodologyPanel';
import RegionalMatrixSectionDefault, {
  RegionalMatrixSection,
} from '../components/regional/RegionalMatrixSection';
import CompareCountrySelectorModalDefault, {
  CompareCountrySelectorModal,
} from '../components/compare/CompareCountrySelectorModal';
import { buildUnifiedSearchIndex } from '../components/search/searchIndexBuilder';

function resolveLocalAssetPath(rawUrl: string): string | null {
  const cleanUrl = rawUrl.split('?')[0].split('#')[0];
  if (!cleanUrl.endsWith('.json')) return null;
  if (cleanUrl.startsWith('file://')) return fileURLToPath(cleanUrl);
  if (cleanUrl.startsWith('/@fs/')) return cleanUrl.slice(4);
  if (cleanUrl.startsWith('/src/')) return pathResolve(process.cwd(), cleanUrl.slice(1));
  if (/^https?:\/\/[^/]+\/@fs\//.test(cleanUrl)) return new URL(cleanUrl).pathname.slice(4);
  if (/^https?:\/\/[^/]+\/src\//.test(cleanUrl)) {
    return pathResolve(process.cwd(), new URL(cleanUrl).pathname.slice(1));
  }
  return null;
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  resetApiAvailabilityCache();
  __resetOfflineSummariesCacheForTest();
});

describe('High-Impact Refinements Verification', () => {
  it('loads 1,017 Admin-1 geometries from sidecar JSON without SVG parsing and supports attribute-order-agnostic fallback', async () => {
    vi.resetModules();

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const diskPath = resolveLocalAssetPath(url);
      if (diskPath) {
        return new Response(readFileSync(diskPath, 'utf8'), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('not found', { status: 404 });
    });

    const { loadAfricaFinalCountryMap } = await import('../utils/svgMapLoader');
    const loadedMap = await loadAfricaFinalCountryMap();
    const totalPaths = Object.values(loadedMap).reduce((sum, c) => sum + (c.admin1?.length || 0), 0);

    expect(Object.keys(loadedMap).length).toBeGreaterThanOrEqual(54);
    expect(totalPaths).toBe(1017);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(String(fetchSpy.mock.calls[0][0])).toContain('africaFinalAdmin1Paths.json');

    vi.resetModules();
    const origDomParser = globalThis.DOMParser;
    (globalThis as any).DOMParser = undefined;
    try {
      const { parseAfricaFinalCountryMap } = await import('../utils/svgMapLoader');
      const syntheticSvg = `
        <svg viewBox="0 0 100 100">
          <path d="M0 0L10 10Z" data-label="Greater Accra" data-admin1-seq="01" id="adm_gha_1" data-iso3="GHA" data-level="admin1" />
        </svg>
      `;
      const parsed = parseAfricaFinalCountryMap(syntheticSvg);
      expect(parsed.GHA?.admin1?.some((p) => p.id === 'adm_gha_1' && p.name === 'Greater Accra')).toBe(true);
    } finally {
      globalThis.DOMParser = origDomParser;
    }
  });

  it('routes static-host live API tests between direct CORS probes and proxy-required endpoints cleanly', async () => {
    vi.stubEnv('VITE_STATIC_ONLY', 'true');
    resetApiAvailabilityCache();

    expect(isCorsDirectConnector('wgi')).toBe(true);
    expect(isCorsDirectConnector('fh_fiw')).toBe(false);

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const diskPath = resolveLocalAssetPath(url);
      if (diskPath) {
        return new Response(readFileSync(diskPath, 'utf8'), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.startsWith('https://api.worldbank.org/')) {
        return new Response(
          JSON.stringify([{ page: 1 }, [{ indicator: { id: 'VA.PER.RNK' }, countryiso3code: 'GHA', value: 62.4 }]]),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.startsWith('https://api.crossref.org/')) {
        return new Response(
          JSON.stringify({ status: 'ok', message: { 'total-results': 42 } }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      throw new Error(`Unexpected network fetch in test: ${url}`);
    });

    const proxyBlockedResult = await testLiveApiConnection('fh_fiw', 'GHA');
    expect(proxyBlockedResult.status).toBe('UNAVAILABLE');
    expect(proxyBlockedResult.transport).toBe('proxy-required');
    expect(proxyBlockedResult.corsSupported).toBe(false);
    expect(proxyBlockedResult.errorMessage).toMatch(/proxy/i);
    expect(fetchSpy.mock.calls.some(([u]) => String(u).includes('freedomhouse.org'))).toBe(false);

    const corsDirectResult = await testLiveApiConnection('wgi', 'GHA');
    expect(corsDirectResult.status).toBe('SUCCESS');
    expect(corsDirectResult.transport).toBe('direct-cors');
    expect(corsDirectResult.corsSupported).toBe(true);
    expect(corsDirectResult.statusCode).toBe(200);

    const crossrefResult = await probeStaticCorsEndpoint('crossref', 'AfCFTA');
    expect(crossrefResult.status).toBe('SUCCESS');
    expect(crossrefResult.transport).toBe('direct-cors');
  });

  it('hydrates offline multilingual summary packs across fr, ar, pt, am, ha, yo with regional fallback', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const diskPath = resolveLocalAssetPath(url);
      if (diskPath) {
        return new Response(readFileSync(diskPath, 'utf8'), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('not found', { status: 404 });
    });

    for (const lang of OFFLINE_SUMMARY_LANGUAGES) {
      const pack = await loadOfflineLanguageSummaries(lang);
      expect(pack).toBeTruthy();
      expect(pack?.continental.summary.length).toBeGreaterThan(30);

      const fallbackBrief = getOfflineCountrySummary(pack, {
        id: 'RWA',
        name: 'Rwanda',
        region: 'Eastern Africa',
        capital: 'Kigali',
      });
      expect(fallbackBrief).toBeTruthy();
      expect(fallbackBrief?.headline).toContain('Rwanda');
      expect(fallbackBrief?.narrative).toBe(pack?.regions['Eastern Africa']);
    }

    const unsupported = await loadOfflineLanguageSummaries('de');
    expect(unsupported).toBeNull();
  });

  it('enforces bounded LRU/TTL sweeps in BoundedTtlAudioCache and createRateLimiter', () => {
    const cache = new BoundedTtlAudioCache({ maxEntries: 2, ttlMs: 1000, sweepIntervalMs: 0 });
    cache.set('a', { base64Audio: 'QQ==', mimeType: 'audio/wav', timestamp: 100 }, 100);
    cache.set('b', { base64Audio: 'Qg==', mimeType: 'audio/wav', timestamp: 200 }, 200);
    expect(cache.get('a', 250)?.base64Audio).toBe('QQ==');
    cache.set('c', { base64Audio: 'Qw==', mimeType: 'audio/wav', timestamp: 300 }, 300);
    expect(cache.size).toBe(2);
    expect(cache.get('b', 350)).toBeNull();
    expect(cache.sweepExpired(2000)).toBe(2);
    expect(cache.size).toBe(0);
    cache.stop();

    const limiter = createRateLimiter({ windowMs: 1000, max: 2, sweepIntervalMs: 60_000 });
    const req = { ip: '127.0.0.1' } as any;
    let statusCode = 200;
    const res = {
      setHeader: vi.fn(),
      status(code: number) {
        statusCode = code;
        return this;
      },
      json: vi.fn(),
    } as any;
    const next = vi.fn();

    limiter(req, res, next);
    limiter(req, res, next);
    limiter(req, res, next);

    expect(next).toHaveBeenCalledTimes(2);
    expect(statusCode).toBe(429);
    expect(limiter.getBucketCount()).toBe(1);
    expect(limiter.sweepExpired(Date.now() + 5000)).toBe(1);
    expect(limiter.getBucketCount()).toBe(0);
    limiter.stop();
  });

  it('exposes dual named + default exports on Step 2 split components and builds unified search index cleanly', () => {
    expect(SlaveTradeRegistriesSectionDefault).toBe(SlaveTradeRegistriesSection);
    expect(SlaveTradeAnalyticsPanelDefault).toBe(SlaveTradeAnalyticsPanel);
    expect(SlaveTradeMethodologyPanelDefault).toBe(SlaveTradeMethodologyPanel);
    expect(RegionalMatrixSectionDefault).toBe(RegionalMatrixSection);
    expect(CompareCountrySelectorModalDefault).toBe(CompareCountrySelectorModal);

    const bundle = buildUnifiedSearchIndex([], {
      kingdoms: [],
      heritage: [],
      languages: [],
      reports: [],
    });
    expect(bundle.docsById.size).toBeGreaterThan(50);
  });
});
