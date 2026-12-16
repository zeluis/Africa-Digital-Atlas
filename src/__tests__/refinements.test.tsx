// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractCspSafeSvg } from '../utils/sanitizeSvg';
import { serializeSvgWithExportStyles, escapeXml } from '../utils/exportUtils';
import * as academicExport from '../utils/academicExport';
import { initNativeTranslationEngine, syncNativeTranslation } from '../utils/nativeTranslationBridge';
import { RegionalLivingCanvas } from '../components/regional/RegionalLivingCanvas';
import { MolecularMigrationCanvasLayer } from '../components/ethnicTree/MolecularMigrationOverlay';
import { importWithRetry, preloadSafely } from '../utils/lazyWithRetry';
import {
  getExtendedArchivePinStatus,
  unpinOfflineArchiveTier,
  OFFLINE_ARCHIVE_TIERS,
  DEFERRED_ATLAS_DATA_CACHE_NAME,
  OFFLINE_PIN_CHANGED_EVENT,
} from '../utils/offlineArchivePin';

import {
  testLiveApiConnection,
  probeStaticCorsEndpoint,
  isCorsDirectConnector,
  extractLiveObservationFromPayload,
} from '../data/externalApisIngestion';
import { atlas } from '../data/atlas-store';
import { getMultiCountryTimeSeries } from '../data/atlas-selectors';
import { SavedEntitiesProvider } from '../contexts/SavedEntitiesContext';
import { ExploreView } from '../views/ExploreView';
import { CompareView } from '../views/CompareView';
import { LANGUAGE_OPTIONS } from '../i18n/languages';
import type { SupportedLanguage } from '../i18n/types';
import {
  OFFLINE_SUMMARY_LANGUAGES,
  ensureOfflineSummariesLoaded,
  loadOfflineLanguageSummaries,
  getOfflineCountrySummary,
  __resetOfflineSummariesCacheForTest,
} from '../i18n/offlineSummariesLoader';
import { resetApiAvailabilityCache } from '../utils/apiClient';
import { BoundedTtlAudioCache, createRateLimiter } from '../server/runtimeHygiene';
import { extractInlineScriptHashesFromHtml, buildAtlasCsp } from '../server/cspPolicy';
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
import {
  buildSearchDatasetSnapshots,
  buildUnifiedSearchIndex,
  getUnfilteredSearchGroups,
} from '../components/search/searchIndexBuilder';
import { LanguageProvider } from '../i18n/LanguageContext';
import { CountryFactsheetModal } from '../components/CountryFactsheetModal';
import { AfricaMapFinalLayer } from '../components/AfricaMapFinalLayer';
import { AnalyticsView } from '../views/AnalyticsView';
import { clearAllAtlasClientStorage, ATLAS_STORAGE_KEYS } from '../utils/storageCache';
import { CountrySecondaryTabs, type CountrySecondaryTabsProps } from '../components/country/CountrySecondaryTabs';
import { getCountryMineralsProfile, getCountryTradeFlows } from '../data/criticalMineralsData';
import type { AfricaFinalCountryPath } from '../data/africaFinalGeometry';
import { UnifiedInspectorDrawer } from '../components/UnifiedInspectorDrawer';
import { NavigationDrawer } from '../components/NavigationDrawer';
import { ProvenanceQualityView } from '../views/ProvenanceQualityView';
import { CountryView } from '../views/CountryView';
import { ensureAfriataGeographyLoaded, isAfriataGeographyLoaded } from '../data/afriataGeographyData';
import { DataProvenanceModal } from '../components/DataSourceBadge';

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

  it('hydrates offline multilingual summary packs across all 15 UI languages with regional fallback', async () => {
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

    const uiLangCodes = LANGUAGE_OPTIONS.map((o) => o.code).sort();
    expect([...OFFLINE_SUMMARY_LANGUAGES].sort()).toEqual(uiLangCodes);
    expect(OFFLINE_SUMMARY_LANGUAGES).toHaveLength(15);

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

    const unsupported = await loadOfflineLanguageSummaries('zz' as SupportedLanguage);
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
      blocs: [],
      regions: [],
    });
    expect(bundle.docsById.size).toBeGreaterThan(50);
  });

  it('extracts <style> blocks and inline style attributes into CSS rules for Constructable Stylesheets', () => {
    const rawSvg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" onload="alert(1)">
        <style>
          @import url('https://evil.example/a.css');
          .cls-branch { stroke: #059669; }
        </style>
        <path class="cls-branch" style="fill: #f59e0b; background: url(https://evil.example/x.png)" d="M0 0h20v20z" />
      </svg>
    `;
    const extracted = extractCspSafeSvg(rawSvg);
    expect(extracted.svgMarkup).not.toContain('<style');
    expect(extracted.svgMarkup).not.toContain('style=');
    expect(extracted.svgMarkup).not.toContain('onload');
    expect(extracted.svgMarkup).toContain('afriata-svg-s-0');
    expect(extracted.cssText).toContain('.cls-branch { stroke: #059669; }');
    expect(extracted.cssText).toContain('fill: #f59e0b');
    expect(extracted.cssText).not.toContain('@import');
    expect(extracted.cssText).not.toContain('evil.example');
  });

  it('keeps nativeTranslationBridge 100% self-hosted without injecting Google Translate scripts or cookies (Solution C1)', () => {
    delete (window as any).__afriataTranslationInitialized;
    const events: CustomEvent[] = [];
    const listener = (ev: Event) => events.push(ev as CustomEvent);
    window.addEventListener('afriata-language-changed', listener);

    try {
      const codeEl = document.createElement('code');
      codeEl.textContent = 'NGA';
      document.body.appendChild(codeEl);

      initNativeTranslationEngine();
      syncNativeTranslation('ar');

      expect(document.getElementById('google-translate-script')).toBeNull();
      expect(document.getElementById('google_translate_element')).toBeNull();
      expect(document.documentElement.lang).toBe('ar');
      expect(document.documentElement.dir).toBe('rtl');
      expect(document.documentElement.classList.contains('rtl-mode')).toBe(true);
      expect(codeEl.classList.contains('notranslate')).toBe(true);
      expect(codeEl.getAttribute('translate')).toBe('no');
      expect(events.at(-1)?.detail).toEqual({ language: 'ar', code: 'ar', isRTL: true });

      syncNativeTranslation('en');
      expect(document.documentElement.lang).toBe('en');
      expect(document.documentElement.dir).toBe('ltr');
      expect(document.documentElement.classList.contains('rtl-mode')).toBe(false);
    } finally {
      window.removeEventListener('afriata-language-changed', listener);
      document.body.innerHTML = '';
    }
  });

  it('mounts RegionalLivingCanvas and MolecularMigrationCanvasLayer with zero inline <style> elements', () => {
    const regional = render(<RegionalLivingCanvas region="Western Africa" />);
    expect(regional.container.querySelectorAll('style').length).toBe(0);

    const molecular = render(
      <svg viewBox="0 0 100 100">
        <MolecularMigrationCanvasLayer
          isVisible={true}
          selectedNode={null}
          onSelectNode={() => {}}
          zoomToCoords={() => {}}
        />
      </svg>
    );
    expect(molecular.container.querySelectorAll('style').length).toBe(0);
    cleanup();
  });

  it('retries transient dynamic import failures in importWithRetry and suppresses preload rejections in preloadSafely', async () => {
    let attempts = 0;
    const recovered = await importWithRetry(async () => {
      attempts += 1;
      if (attempts < 3) {
        throw new TypeError('Failed to fetch dynamically imported module');
      }
      return { ok: true };
    }, 2, 1);

    expect(attempts).toBe(3);
    expect(recovered).toEqual({ ok: true });

    let failedAttempts = 0;
    await expect(
      preloadSafely(async () => {
        failedAttempts += 1;
        throw new TypeError('Failed to fetch dynamically imported module');
      }, 'test-preload')
    ).resolves.toBeUndefined();
    expect(failedAttempts).toBe(3);
  });

  it('embeds standalone export CSS rules and resolves CSS variables cleanly in serializeSvgWithExportStyles', () => {
    document.documentElement.style.setProperty('--atlas-stroke-test', '#10b981');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '400');
    svg.setAttribute('height', '200');
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('class', 'cartographic-label font-mono');
    text.setAttribute('fill', 'var(--atlas-stroke-test, #000)');
    text.textContent = 'Nigeria';
    svg.appendChild(text);
    document.body.appendChild(svg);

    try {
      const exportedLight = serializeSvgWithExportStyles(svg, {
        isDark: false,
        commentHeader: 'Test Export Header',
      });
      expect(exportedLight).toContain('<!-- Test Export Header -->');
      expect(exportedLight).toContain('xmlns="http://www.w3.org/2000/svg"');
      expect(exportedLight).toContain('viewBox="0 0 400 200"');
      expect(exportedLight).toContain('<style type="text/css">');
      expect(exportedLight).toContain('.cartographic-label');
      expect(exportedLight).toContain('.recharts-cartesian-grid');
      expect(exportedLight).toContain('fill="#10b981"');
      expect(exportedLight).toContain('fill: #18181b');

      const exportedDark = serializeSvgWithExportStyles(svg, { isDark: true });
      expect(exportedDark).toContain('fill: #f4f4f5');
      expect(svg.querySelectorAll('style').length).toBe(0);
    } finally {
      document.documentElement.style.removeProperty('--atlas-stroke-test');
      svg.remove();
    }
  });

  it('indexes Regional Economic Communities (blocs) and UN M49 regions in the unified search index', () => {
    const snapshots = buildSearchDatasetSnapshots();
    const bundle = buildUnifiedSearchIndex([], snapshots);

    const ecowasResults = bundle.mini.search('ECOWAS');
    expect(
      ecowasResults.some((hit) => {
        const doc = bundle.docsById.get(hit.id);
        return doc?.kind === 'bloc' && doc.payload.type === 'bloc' && doc.payload.data.id === 'ECOWAS';
      })
    ).toBe(true);

    const westAfricaResults = bundle.mini.search('Western Africa');
    expect(
      westAfricaResults.some((hit) => {
        const doc = bundle.docsById.get(hit.id);
        return doc?.kind === 'region';
      })
    ).toBe(true);

    const groups = getUnfilteredSearchGroups([], snapshots, 'all');
    expect(groups.blocs.length).toBeGreaterThanOrEqual(2);
    expect(groups.regions.length).toBe(5);
  });

  it('evicts deferred Workbox dataset cache entries and emits pin change events when unpinning offline tiers', async () => {
    const origCaches = window.caches;
    const pinnedDeleted: string[] = [];
    const deferredDeleted: string[] = [];
    let eventFired = false;
    const onPinChanged = () => {
      eventFired = true;
    };
    window.addEventListener(OFFLINE_PIN_CHANGED_EVENT, onPinChanged);

    Object.defineProperty(window, 'caches', {
      configurable: true,
      value: {
        open: async (name: string) => ({
          match: async () => undefined,
          keys: async () =>
            name === DEFERRED_ATLAS_DATA_CACHE_NAME
              ? [
                  { url: 'https://example.org/assets/svgMaps-123.json' } as Request,
                  { url: 'https://example.org/assets/unrelated-999.json' } as Request,
                ]
              : [],
          delete: async (req: string | Request) => {
            const u = typeof req === 'string' ? req : req.url;
            if (name === DEFERRED_ATLAS_DATA_CACHE_NAME) deferredDeleted.push(u);
            else pinnedDeleted.push(u);
            return true;
          },
        }),
        delete: async () => true,
      },
    });

    try {
      const status = await getExtendedArchivePinStatus();
      expect(status.unifiedTotalCount).toBeGreaterThanOrEqual(20);
      expect(status.totalTierCount).toBe(OFFLINE_ARCHIVE_TIERS.length);
      expect(typeof status.allTiersPinned).toBe('boolean');

      const removed = await unpinOfflineArchiveTier('cartography');
      expect(removed).toBe(true);
      expect(eventFired).toBe(true);
      expect(deferredDeleted).toEqual(['https://example.org/assets/svgMaps-123.json']);
      expect(pinnedDeleted.length).toBeGreaterThanOrEqual(1);
    } finally {
      window.removeEventListener(OFFLINE_PIN_CHANGED_EVENT, onPinChanged);
      Object.defineProperty(window, 'caches', { configurable: true, value: origCaches });
    }
  });

  it('extracts numeric observations from live API payloads and hydrates AtlasDataStore in-session', () => {
    const wbPayload = [
      { page: 1, total: 2 },
      [
        { indicator: { id: 'DT.DOD.DECT.CD' }, countryiso3code: 'GHA', date: '2024', value: null },
        { indicator: { id: 'DT.DOD.DECT.CD' }, countryiso3code: 'GHA', date: '2025', value: 45_670_000_000 },
      ],
    ];
    const extracted = extractLiveObservationFromPayload('wb_ids', wbPayload, 'GHA');
    expect(extracted).toEqual(
      expect.objectContaining({
        entityId: 'GHA',
        indicatorId: 'WB.IDS.DOD.TOTL',
        period: 2025,
        value: 45.67,
        sourceId: 'wb_ids',
      })
    );

    const pipExtracted = extractLiveObservationFromPayload(
      'wb_pip',
      [{ country_code: 'KEN', reporting_year: 2023, headcount: 0.361 }],
      'KEN'
    );
    expect(pipExtracted?.indicatorId).toBe('WB.PIP.POV215');
    expect(pipExtracted?.value).toBe(36.1);

    const beforeRev = atlas.getObservationRevision();
    let listenerCalls = 0;
    const unsub = atlas.subscribeObservations(() => {
      listenerCalls += 1;
    });

    try {
      const inserted = atlas.upsertLiveObservation({
        ...extracted!,
        status: 'observed',
      });
      expect(inserted).not.toBeNull();
      expect(atlas.getObservationRevision()).toBe(beforeRev + 1);
      expect(listenerCalls).toBe(1);
      expect(atlas.getIndicatorValue('GHA', 'WB.IDS.DOD.TOTL')).toBe(45.67);

      const series = getMultiCountryTimeSeries(['GHA'], 'WB.IDS.DOD.TOTL');
      expect(series.some((pt) => pt.year === '2025' && pt.GHA === 45.67)).toBe(true);
    } finally {
      unsub();
    }
  });

  it('connects SavedEntitiesContext and compare queue workflows across ExploreView and CompareView', () => {
    const onNavigateTab = vi.fn();
    render(
      <LanguageProvider>
        <SavedEntitiesProvider>
          <ExploreView onSelectCountry={vi.fn()} onNavigateTab={onNavigateTab} />
        </SavedEntitiesProvider>
      </LanguageProvider>
    );

    const savedFilterBtn = screen.getByRole('button', { name: /Saved \(/i });
    fireEvent.click(savedFilterBtn);
    expect(savedFilterBtn.getAttribute('aria-pressed')).toBe('true');

    const queueButtons = screen.getAllByRole('button', { name: /compare queue/i });
    fireEvent.click(queueButtons[0]);
    fireEvent.click(queueButtons[1]);

    const compareBtn = screen.getByRole('button', { name: /Compare Selected \(2\/4\)/i });
    fireEvent.click(compareBtn);
    expect(onNavigateTab).toHaveBeenCalledWith(expect.stringMatching(/^compare\?countries=/));
    cleanup();

    render(
      <LanguageProvider>
        <SavedEntitiesProvider>
          <CompareView onSelectCountry={vi.fn()} initialCountries={['MAR', 'TUN']} />
        </SavedEntitiesProvider>
      </LanguageProvider>
    );

    const loadSavedBtn = screen.getByRole('button', { name: /Load Saved \(4\)/i });
    fireEvent.click(loadSavedBtn);
    expect(screen.getAllByText(/Nigeria/i).length).toBeGreaterThanOrEqual(1);

    const metricTrigger = screen.getByRole('combobox', {
      name: /Select any multi-year indicator for convergence trajectory/i,
    });
    expect(metricTrigger).toBeTruthy();
    fireEvent.click(metricTrigger);
    const listboxId = metricTrigger.getAttribute('aria-controls');
    const metricListbox = listboxId ? document.getElementById(listboxId) : null;
    expect(metricListbox).not.toBeNull();
    expect(metricListbox!.querySelectorAll('[role="presentation"]').length).toBeGreaterThanOrEqual(2);
    expect(metricListbox!.querySelectorAll('[role="option"]').length).toBeGreaterThanOrEqual(6);
    cleanup();
  });

  it('persists live observation overrides in sessionStorage, rolls back cleanly, and parses UNESCO UIS SDMX & v1 payloads', async () => {
    window.sessionStorage.clear();
    const baselineGdp = atlas.getIndicatorValue('GHA', 'NY.GDP.MKTP.CD');

    const inserted = atlas.upsertLiveObservation({
      entityId: 'GHA',
      indicatorId: 'NY.GDP.MKTP.CD',
      period: 2024,
      value: 123.45,
      sourceId: 'imf_weo',
      status: 'observed',
    });
    expect(inserted).not.toBeNull();
    expect(atlas.isLiveObservationOverride('GHA', 'NY.GDP.MKTP.CD')).toBe(true);
    expect(atlas.getLiveObservationOverrides().length).toBeGreaterThanOrEqual(1);
    expect(atlas.getIndicatorValue('GHA', 'NY.GDP.MKTP.CD')).toBe(123.45);
    expect(window.sessionStorage.getItem('afriata_live_observations_v1')).toContain('123.45');

    vi.resetModules();
    const freshStoreMod = await import('../data/atlas-store');
    expect(freshStoreMod.atlas.isLiveObservationOverride('GHA', 'NY.GDP.MKTP.CD')).toBe(true);
    expect(freshStoreMod.atlas.getIndicatorValue('GHA', 'NY.GDP.MKTP.CD')).toBe(123.45);

    const clearedCount = freshStoreMod.atlas.clearLiveObservationOverrides();
    expect(clearedCount).toBeGreaterThanOrEqual(1);
    expect(freshStoreMod.atlas.isLiveObservationOverride('GHA', 'NY.GDP.MKTP.CD')).toBe(false);
    expect(freshStoreMod.atlas.getIndicatorValue('GHA', 'NY.GDP.MKTP.CD')).toBe(baselineGdp);
    expect(window.sessionStorage.getItem('afriata_live_observations_v1')).toBeNull();

    atlas.clearLiveObservationOverrides();

    const uisSdmx = extractLiveObservationFromPayload(
      'unesco_uis',
      {
        dataSets: [
          {
            series: {
              '0:0': { observations: { '0': [78.4], '1': [81.2] } },
            },
          },
        ],
        structure: {
          dimensions: {
            observation: [{ id: 'TIME_PERIOD', values: [{ id: '2022' }, { id: '2023' }] }],
          },
        },
      },
      'KEN'
    );
    expect(uisSdmx).toEqual(
      expect.objectContaining({
        entityId: 'KEN',
        indicatorId: 'UIS.OOS.RATE.PRIM',
        period: 2023,
        value: 81.2,
      })
    );

    const uisV1 = extractLiveObservationFromPayload(
      'unesco_uis',
      {
        records: [
          { geoUnit: 'SEN', year: 2022, value: 57.7 },
          { geoUnit: 'SEN', year: 2024, value: 60.1 },
        ],
      },
      'SEN'
    );
    expect(uisV1).toEqual(
      expect.objectContaining({
        entityId: 'SEN',
        indicatorId: 'UIS.OOS.RATE.PRIM',
        period: 2024,
        value: 60.1,
      })
    );
  });

  it('escapes XML/HTML entities in SVG/HTML factsheet exports and surfaces PDF export errors', async () => {
    expect(escapeXml(`São Tomé & Príncipe <STP> "1" '2'`)).toBe(
      'São Tomé &amp; Príncipe &lt;STP&gt; &quot;1&quot; &#39;2&#39;'
    );

    const origEntity = atlas.getEntity('STP')!;
    const getEntitySpy = vi.spyOn(atlas, 'getEntity').mockReturnValue({
      ...origEntity,
      name: 'São Tomé & Príncipe <script>alert("x")</script>',
      officialName: 'Democratic Republic <of> "São Tomé"',
      capital: 'São Tomé & Harbor',
    });

    const capturedBlobs: Blob[] = [];
    const origCreateObjectUrl = URL.createObjectURL;
    const origRevokeObjectUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((blob: Blob | MediaSource) => {
      if (blob instanceof Blob) capturedBlobs.push(blob);
      return 'blob:mock-afriata';
    });
    URL.revokeObjectURL = vi.fn();

    const pdfSpy = vi
      .spyOn(academicExport, 'exportCountryIntelligenceBriefingPDF')
      .mockRejectedValueOnce(new Error('Simulated PDF renderer error'));

    try {
      render(<CountryFactsheetModal entityId="STP" isOpen={true} onClose={vi.fn()} />);

      fireEvent.click(screen.getByRole('button', { name: /SVG Card/i }));
      fireEvent.click(screen.getByRole('button', { name: /HTML Brief/i }));

      expect(capturedBlobs.length).toBe(2);
      const svgText = await capturedBlobs[0].text();
      const htmlText = await capturedBlobs[1].text();

      expect(svgText).not.toContain('<script>');
      expect(svgText).toContain('&lt;SCRIPT&gt;ALERT(&quot;X&quot;)&lt;/SCRIPT&gt;');
      expect(svgText).toContain('&lt;of&gt;');
      expect(htmlText).not.toContain('<script>');
      expect(htmlText).toContain('São Tomé &amp; Príncipe &lt;script&gt;');

      fireEvent.click(screen.getByRole('button', { name: /2-Page Dossier \(PDF\)/i }));
      await waitFor(() => {
        expect(screen.getByRole('alert').textContent).toContain('Simulated PDF renderer error');
      });
      expect(pdfSpy).toHaveBeenCalledTimes(1);
    } finally {
      getEntitySpy.mockRestore();
      URL.createObjectURL = origCreateObjectUrl;
      URL.revokeObjectURL = origRevokeObjectUrl;
      cleanup();
    }
  });

  it('assigns single sovereign keyboard focus stops without 1,017 Admin-1 tab traps in AfricaMapFinalLayer', () => {
    const hoverSpy = vi.fn();
    const clickSpy = vi.fn();
    const admin1Mock = (prefix: string) =>
      Array.from({ length: 5 }, (_, idx) => ({
        id: `${prefix}-sub-${idx}`,
        name: `${prefix} Province ${idx}`,
        seq: `0${idx + 1}`,
        d: `M${idx * 10} 0L${idx * 10 + 5} 5Z`,
      }));

    const syntheticMap: Record<string, AfricaFinalCountryPath> = {
      NGA: {
        id: 'NGA',
        groupId: 'country-NGA',
        name: 'Nigeria',
        m49: '566',
        unRegion: 'Western Africa',
        originalColor: '#10b981',
        centroid: { x: 100, y: 100 },
        admin1: admin1Mock('nga'),
      },
      GHA: {
        id: 'GHA',
        groupId: 'country-GHA',
        name: 'Ghana',
        m49: '288',
        unRegion: 'Western Africa',
        originalColor: '#3b82f6',
        centroid: { x: 200, y: 200 },
        admin1: admin1Mock('gha'),
      },
    };

    const { container } = render(
      <svg viewBox="0 0 1000 1000">
        <AfricaMapFinalLayer
          mapData={syntheticMap}
          selectedEntityId={null}
          activeTooltipEntityId={null}
          hoveredEntityId={null}
          hoveredAdmin1={null}
          showAdmin1Borders={true}
          showGraticuleAndCompass={false}
          showCartouche={false}
          showThematicOverlays={false}
          visibleRegions={new Set(['Western Africa'])}
          activeRegionFilter="All"
          getCountryFill={(c) => c.originalColor || '#10b981'}
          handleCountryHover={hoverSpy}
          handleCountryLeave={vi.fn()}
          handleCountryClick={clickSpy}
          setHoveredAdmin1={vi.fn()}
        />
      </svg>
    );

    expect(container.querySelectorAll('path[data-admin1-id]').length).toBe(10);
    expect(container.querySelectorAll('path[data-admin1-id][tabindex]').length).toBe(0);

    const sovereignStops = container.querySelectorAll('g[id^="country-group-"][tabindex="0"][role="button"]');
    expect(sovereignStops.length).toBe(2);

    const ngaGroup = container.querySelector('#country-group-NGA')!;
    fireEvent.focus(ngaGroup);
    expect(hoverSpy).toHaveBeenCalledWith('NGA', expect.anything());

    fireEvent.keyDown(ngaGroup, { key: 'Enter' });
    expect(clickSpy).toHaveBeenCalledWith('NGA', expect.anything());
    cleanup();
  });

  it('synchronizes ExploreView hash query params and AnalyticsView mode/indicator callbacks', async () => {
    window.location.hash = '#explore?q=ghana&region=Western+Africa&layout=table';
    render(
      <LanguageProvider>
        <SavedEntitiesProvider>
          <ExploreView onSelectCountry={vi.fn()} onNavigateTab={vi.fn()} />
        </SavedEntitiesProvider>
      </LanguageProvider>
    );

    const searchInput = screen.getByPlaceholderText(/Search by country, capital or ISO code/i) as HTMLInputElement;
    expect(searchInput.value).toBe('ghana');
    fireEvent.change(searchInput, { target: { value: 'kenya' } });

    await waitFor(() => {
      expect(window.location.hash).toContain('q=kenya');
    });
    cleanup();

    const onSelectTabMode = vi.fn();
    render(
      <LanguageProvider>
        <AnalyticsView
          onSelectCountry={vi.fn()}
          initialIndicatorId="NY.GDP.MKTP.CD"
          initialTab="rankings"
          onSelectIndicator={vi.fn()}
          onSelectTabMode={onSelectTabMode}
        />
      </LanguageProvider>
    );

    fireEvent.click(screen.getByRole('tab', { name: /Correlation/i }));
    expect(onSelectTabMode).toHaveBeenCalledWith('correlation');
    cleanup();
    window.location.hash = '';
  });

  it('tracks live observation diffs, supports single-row revert, wipes all registered client storage, and formats negative/null GDP growth cleanly', async () => {
    window.sessionStorage.clear();
    const origGdp = atlas.getIndicatorValue('NGA', 'NY.GDP.MKTP.CD');
    const origPop = atlas.getIndicatorValue('GHA', 'SP.POP.TOTL');

    atlas.upsertLiveObservation({
      entityId: 'NGA',
      indicatorId: 'NY.GDP.MKTP.CD',
      period: 2024,
      value: 999.9,
      sourceId: 'wb_ids',
      status: 'observed',
    });
    atlas.upsertLiveObservation({
      entityId: 'GHA',
      indicatorId: 'SP.POP.TOTL',
      period: 2024,
      value: 44.4,
      sourceId: 'wb_ids',
      status: 'observed',
    });

    const diffs = atlas.getLiveObservationDiffs();
    expect(diffs.length).toBeGreaterThanOrEqual(2);
    const ngaDiff = diffs.find((d) => d.override.entityId === 'NGA' && d.override.indicatorId === 'NY.GDP.MKTP.CD');
    expect(ngaDiff?.override.value).toBe(999.9);
    expect(ngaDiff?.baseline?.value).toBe(origGdp);

    expect(atlas.revertLiveObservation('NGA', 'NY.GDP.MKTP.CD', 2024)).toBe(true);
    expect(atlas.getIndicatorValue('NGA', 'NY.GDP.MKTP.CD')).toBe(origGdp);
    expect(atlas.getIndicatorValue('GHA', 'SP.POP.TOTL')).toBe(44.4);
    atlas.clearLiveObservationOverrides();
    expect(atlas.getIndicatorValue('GHA', 'SP.POP.TOTL')).toBe(origPop);

    const ngaObs = atlas.getObservations('NGA', 'NY.GDP.MKTP.CD');
    for (let i = 1; i < ngaObs.length; i += 1) {
      expect(ngaObs[i].period).toBeGreaterThanOrEqual(ngaObs[i - 1].period);
    }

    expect(ATLAS_STORAGE_KEYS).toContain('atlas_language_v1');
    expect(ATLAS_STORAGE_KEYS).toContain('atlas_saved_countries');
    window.localStorage.setItem('atlas_language_v1', 'fr');
    window.localStorage.setItem('atlas_saved_countries', '["NGA"]');
    window.localStorage.setItem('afriata_crossref_v1_test_entry', '1');
    window.sessionStorage.setItem('afriata_live_observations_v1', '[]');

    const cleared = clearAllAtlasClientStorage({ clearCacheStorage: false });
    expect(cleared).toBeGreaterThanOrEqual(4);
    expect(window.localStorage.getItem('atlas_language_v1')).toBeNull();
    expect(window.localStorage.getItem('atlas_saved_countries')).toBeNull();
    expect(window.localStorage.getItem('afriata_crossref_v1_test_entry')).toBeNull();
    expect(window.sessionStorage.getItem('afriata_live_observations_v1')).toBeNull();

    const baseProps: Omit<CountrySecondaryTabsProps, 'gdpGrowth'> = {
      activeTab: 'economy' as const,
      entity: { id: 'NGA', name: 'Nigeria' },
      countryCalmBg: '#ffffff',
      inflation: 12.1,
      debtGdp: 42.0,
      life: 55.2,
      literacy: 62.0,
      electricity: 60.5,
      ibrahimScore: 48.1,
      peaceIndex: 2.7,
      gdpSeries: [],
      prefersReducedMotion: true,
      mineralsProfile: getCountryMineralsProfile('NGA', 'Nigeria'),
      tradeProfile: getCountryTradeFlows('NGA', 'Nigeria'),
      heritageSites: [],
      subnationalUnits: [],
      media: undefined,
    };

    const { rerender } = render(<CountrySecondaryTabs {...baseProps} gdpGrowth={null} />);
    const gdpGrowthCard = screen.getByText('Real GDP Growth').parentElement!;
    expect(within(gdpGrowthCard).getByText('—')).toBeTruthy();

    rerender(<CountrySecondaryTabs {...baseProps} gdpGrowth={-2.44} />);
    expect(within(gdpGrowthCard).getByText('-2.4%')).toBeTruthy();
    cleanup();
  });

  it('connects UnifiedInspectorDrawer save/compare and NavigationDrawer Saved Workspace workflows', () => {
    window.localStorage.clear();
    const onOpenCompare = vi.fn();
    const onSelectTab = vi.fn();

    render(
      <LanguageProvider>
        <SavedEntitiesProvider>
          <UnifiedInspectorDrawer
            entityId="RWA"
            isOpen={true}
            onClose={vi.fn()}
            onOpenDossier={vi.fn()}
            onOpenCompare={onOpenCompare}
          />
          <NavigationDrawer
            currentTab="overview"
            onSelectTab={onSelectTab}
            isDesktopOpen={true}
            isMobileOpen={false}
            onCloseMobile={vi.fn()}
          />
        </SavedEntitiesProvider>
      </LanguageProvider>
    );

    const saveBtn = screen.getByRole('button', { name: /Save Rwanda to Saved Workspace/i });
    fireEvent.click(saveBtn);
    expect(screen.getByRole('button', { name: /Remove Rwanda from Saved Workspace/i }).getAttribute('aria-pressed')).toBe('true');

    const workspaceToggle = screen.getByRole('button', { name: /Saved Workspace ·/i });
    fireEvent.click(workspaceToggle);

    const compareSavedBtn = screen.getByRole('button', { name: /Compare Saved \(/i });
    fireEvent.click(compareSavedBtn);
    expect(onSelectTab).toHaveBeenCalledWith(expect.stringMatching(/^compare\?countries=/));

    const rwandaItemBtn = screen.getByRole('button', { name: /Rwanda · RWA/i });
    fireEvent.click(rwandaItemBtn);
    expect(onSelectTab).toHaveBeenCalledWith('countries/RWA');

    fireEvent.click(screen.getByRole('button', { name: /^Compare$/i }));
    expect(onOpenCompare).toHaveBeenCalledWith('RWA');
    cleanup();

    // Verify UnifiedInspectorDrawer renders safely even without SavedEntitiesProvider
    render(
      <LanguageProvider>
        <UnifiedInspectorDrawer
          entityId="NGA"
          isOpen={true}
          onClose={vi.fn()}
          onOpenDossier={vi.fn()}
        />
      </LanguageProvider>
    );
    expect(screen.getByText('Nigeria')).toBeTruthy();
    cleanup();
  });

  it('surfaces Live Session Overrides diff table in ProvenanceQualityView with single-row revert and supports CountryView tab deep-linking', async () => {
    window.sessionStorage.clear();
    atlas.clearLiveObservationOverrides();
    const origGdp = atlas.getIndicatorValue('KEN', 'NY.GDP.MKTP.CD');

    atlas.upsertLiveObservation({
      entityId: 'KEN',
      indicatorId: 'NY.GDP.MKTP.CD',
      period: 2024,
      value: 777.7,
      sourceId: 'imf_weo',
      status: 'observed',
    });

    render(
      <LanguageProvider>
        <ProvenanceQualityView />
      </LanguageProvider>
    );

    expect(screen.getByText(/Active Live Session Overrides \(1\)/i)).toBeTruthy();
    expect(screen.getByText('777.7')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /^Revert$/i }));
    await waitFor(() => {
      expect(screen.queryByText(/Active Live Session Overrides/i)).toBeNull();
    });
    expect(atlas.getIndicatorValue('KEN', 'NY.GDP.MKTP.CD')).toBe(origGdp);
    cleanup();

    const onTabChange = vi.fn();
    render(
      <LanguageProvider>
        <SavedEntitiesProvider>
          <CountryView
            entityId="NGA"
            initialTab="economy"
            onTabChange={onTabChange}
            onSelectCountry={vi.fn()}
          />
        </SavedEntitiesProvider>
      </LanguageProvider>
    );

    const economyTab = screen.getByRole('tab', { name: /Economy & Trade/i });
    expect(economyTab.getAttribute('aria-selected')).toBe('true');

    fireEvent.click(screen.getByRole('tab', { name: /Infrastructure & Tech/i }));
    expect(onTabChange).toHaveBeenCalledWith('infrastructure');
    cleanup();
  });

  it('keeps Admin-1 subdivisions excluded from unified search index until afriataGeographyData is hydrated', async () => {
    const snapshots = buildSearchDatasetSnapshots();
    if (!isAfriataGeographyLoaded()) {
      const beforeBundle = buildUnifiedSearchIndex([], snapshots);
      expect(Array.from(beforeBundle.docsById.values()).some((d) => d.kind === 'admin1')).toBe(false);
    }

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

    await ensureAfriataGeographyLoaded();
    const afterBundle = buildUnifiedSearchIndex([], snapshots);
    const admin1Docs = Array.from(afterBundle.docsById.values()).filter((d) => d.kind === 'admin1');
    expect(admin1Docs.length).toBeGreaterThan(100);
    const lagosHits = afterBundle.mini.search('Lagos');
    expect(lagosHits.some((h) => afterBundle.docsById.get(h.id)?.kind === 'admin1')).toBe(true);
  });

  it('supports inline Revert to Baseline in DataProvenanceModal and Sync All CORS Feeds in ProvenanceQualityView', async () => {
    window.sessionStorage.clear();
    const baselineVal = atlas.getIndicatorValue('NGA', 'NY.GDP.MKTP.CD');

    atlas.upsertLiveObservation({
      entityId: 'NGA',
      indicatorId: 'NY.GDP.MKTP.CD',
      period: 2024,
      value: 999.9,
      sourceId: 'imf_weo',
      status: 'observed',
    });

    const onClose = vi.fn();
    render(
      <LanguageProvider>
        <DataProvenanceModal
          isOpen={true}
          onClose={onClose}
          entityId="NGA"
          indicatorId="NY.GDP.MKTP.CD"
        />
      </LanguageProvider>
    );

    expect(screen.getByText(/Session Override/i)).toBeTruthy();
    const revertBtn = screen.getByRole('button', { name: /Revert to Baseline/i });
    fireEvent.click(revertBtn);
    expect(atlas.isLiveObservationOverride('NGA', 'NY.GDP.MKTP.CD', 2024)).toBe(false);
    expect(atlas.getIndicatorValue('NGA', 'NY.GDP.MKTP.CD')).toBe(baselineVal);
    cleanup();

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const diskPath = resolveLocalAssetPath(url);
      if (diskPath) {
        return new Response(readFileSync(diskPath, 'utf8'), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('/api/health')) {
        return new Response('Not Found', { status: 404 });
      }
      return new Response(
        JSON.stringify([{ page: 1 }, [{ indicator: { id: 'NY.GDP.MKTP.CD' }, countryiso3code: 'GHA', date: '2025', value: 88_000_000_000 }]]),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    render(
      <LanguageProvider>
        <ProvenanceQualityView />
      </LanguageProvider>
    );

    const syncAllBtn = screen.getByRole('button', { name: /Sync All CORS Feeds/i });
    fireEvent.click(syncAllBtn);

    await waitFor(() => {
      expect(screen.getByText(/ok •/i)).toBeTruthy();
    });
    cleanup();
    atlas.clearLiveObservationOverrides();
  });

  it('resets offlineSummariesLoader loadPromise on HTTP and schema errors so subsequent calls retry', async () => {
    __resetOfflineSummariesCacheForTest();
    const validBundleJson = readFileSync(
      pathResolve(process.cwd(), 'src/i18n/offlineSummaries.json'),
      'utf8'
    );

    let mode: 'http-error' | 'bad-schema' | 'ok' = 'http-error';
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      if (mode === 'http-error') {
        return new Response('Service Unavailable', { status: 503 });
      }
      if (mode === 'bad-schema') {
        return new Response(JSON.stringify({ unexpected: true }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response(validBundleJson, {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const firstAttempt = await ensureOfflineSummariesLoaded();
    expect(firstAttempt).toBeNull();
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    mode = 'bad-schema';
    const secondAttempt = await ensureOfflineSummariesLoaded();
    expect(secondAttempt).toBeNull();
    expect(fetchSpy).toHaveBeenCalledTimes(2);

    mode = 'ok';
    const thirdAttempt = await ensureOfflineSummariesLoaded();
    expect(thirdAttempt).not.toBeNull();
    expect(thirdAttempt?.packs.fr.lang).toBe('fr');
    expect(fetchSpy).toHaveBeenCalledTimes(3);
  });

  it('copies observation arrays immutably on upsertLiveObservation, revertLiveObservation, and clearLiveObservationOverrides', () => {
    atlas.clearLiveObservationOverrides();
    const storeInternals = atlas as unknown as {
      observationsByEntity: Map<string, Array<{ period: number; value: number }>>;
      observationsByIndicator: Map<string, Array<{ period: number; value: number }>>;
      observationsByEntityAndIndicator: Map<string, Array<{ period: number; value: number }>>;
    };

    const entBefore = storeInternals.observationsByEntity.get('GHA')!;
    const indBefore = storeInternals.observationsByIndicator.get('NY.GDP.MKTP.CD')!;
    const pairBefore = storeInternals.observationsByEntityAndIndicator.get('GHA_NY.GDP.MKTP.CD')!;
    const entLenBefore = entBefore.length;
    const indLenBefore = indBefore.length;
    const pairLenBefore = pairBefore.length;

    const inserted = atlas.upsertLiveObservation({
      entityId: 'GHA',
      indicatorId: 'NY.GDP.MKTP.CD',
      period: 2099,
      value: 123456,
      sourceId: 'imf_weo',
      status: 'observed',
    });
    expect(inserted).not.toBeNull();

    const entAfterUpsert = storeInternals.observationsByEntity.get('GHA')!;
    const indAfterUpsert = storeInternals.observationsByIndicator.get('NY.GDP.MKTP.CD')!;
    const pairAfterUpsert = storeInternals.observationsByEntityAndIndicator.get('GHA_NY.GDP.MKTP.CD')!;

    expect(entAfterUpsert).not.toBe(entBefore);
    expect(indAfterUpsert).not.toBe(indBefore);
    expect(pairAfterUpsert).not.toBe(pairBefore);
    expect(entBefore).toHaveLength(entLenBefore);
    expect(indBefore).toHaveLength(indLenBefore);
    expect(pairBefore).toHaveLength(pairLenBefore);
    expect(pairBefore.some((o) => o.period === 2099)).toBe(false);
    expect(pairAfterUpsert.some((o) => o.period === 2099 && o.value === 123456)).toBe(true);

    expect(atlas.revertLiveObservation('GHA', 'NY.GDP.MKTP.CD', 2099)).toBe(true);
    const pairAfterRevert = storeInternals.observationsByEntityAndIndicator.get('GHA_NY.GDP.MKTP.CD')!;
    expect(pairAfterRevert).not.toBe(pairAfterUpsert);
    expect(pairAfterUpsert.some((o) => o.period === 2099)).toBe(true);
    expect(pairAfterRevert.some((o) => o.period === 2099)).toBe(false);

    atlas.upsertLiveObservation({
      entityId: 'GHA',
      indicatorId: 'NY.GDP.MKTP.CD',
      period: 2098,
      value: 654321,
      sourceId: 'imf_weo',
      status: 'observed',
    });
    const pairBeforeClear = storeInternals.observationsByEntityAndIndicator.get('GHA_NY.GDP.MKTP.CD')!;
    expect(atlas.clearLiveObservationOverrides()).toBe(1);
    const pairAfterClear = storeInternals.observationsByEntityAndIndicator.get('GHA_NY.GDP.MKTP.CD')!;
    expect(pairAfterClear).not.toBe(pairBeforeClear);
    expect(pairBeforeClear.some((o) => o.period === 2098)).toBe(true);
    expect(pairAfterClear.some((o) => o.period === 2098)).toBe(false);
  });

  it('computes deduplicated SHA-256 inline script hashes and enforces strict prod style CSP via shared cspPolicy helpers', () => {
    const html = `
      <html>
        <head>
          <script src="/assets/main.js"></script>
          <script>window.__A = 1;</script>
          <script>window.__A = 1;</script>
          <script>   </script>
        </head>
      </html>
    `;
    const hashes = extractInlineScriptHashesFromHtml(html);
    expect(hashes).toHaveLength(1);
    expect(hashes[0]).toMatch(/^'sha256-[A-Za-z0-9+/=]+'$/);

    const prodCsp = buildAtlasCsp({
      connectSrcAllowlist: ["'self'", 'https://api.worldbank.org'],
      scriptSrcTokens: ["'self'", ...hashes],
      isProd: true,
    });
    expect(prodCsp).toContain("style-src 'self'");
    expect(prodCsp).toContain("style-src-elem 'self'");
    expect(prodCsp).toContain("style-src-attr 'none'");
    expect(prodCsp).not.toContain('ws: wss:');
    expect(prodCsp).toContain(hashes[0]);

    const devCsp = buildAtlasCsp({
      connectSrcAllowlist: ["'self'"],
      scriptSrcTokens: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      isProd: false,
    });
    expect(devCsp).toContain("style-src 'self' 'unsafe-inline'");
    expect(devCsp).toContain("connect-src 'self' ws: wss:");
  });
});



