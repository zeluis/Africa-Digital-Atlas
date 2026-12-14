// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, screen, fireEvent, within, act } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as v from 'valibot';

import { atlas } from '../data/atlas-store';
import {
  resolveQueryTabStateResets,
  parseAtlasHash,
  serializeAtlasRoute,
} from '../utils/urlRouting';
import {
  isPermittedJsonContentType,
  fetchWithTransientRetry,
  createCachedApiFetcher,
  resetApiAvailabilityCache,
} from '../utils/apiClient';
import { createLazyAssetStore } from '../utils/lazyDataLoader';
import { OFFLINE_ARCHIVE_TIERS } from '../utils/offlineArchivePin';
import {
  CountrySecondaryTabs,
  type CountrySecondaryTabsProps,
} from '../components/country/CountrySecondaryTabs';
import { probeStaticCorsEndpoint } from '../data/externalApisIngestion';
import {
  ensureCriticalMineralsLoaded,
  getCountryMineralsProfile,
  getCountryTradeFlows,
} from '../data/criticalMineralsData';
import { ensureAkpRegistry241Loaded } from '../data/akpRegistry241';
import { ensureSlaveVoyagesPortsLoaded } from '../data/slaveVoyagesPorts';
import { ensureWikipediaRegionalAtlasLoaded } from '../data/wikipediaRegionalAtlas';
import { ensureEthnicToCountryMapLoaded } from '../data/ethnicToCountryMap';
import { ensureArchivalCartographyLoaded } from '../data/archivalCartographyData';
import { ensureDetailedKingdomsLoaded } from '../data/preColonialKingdomsDetailed';
import { ensureMotherTonguesAudioLoaded } from '../data/motherTonguesAudioData';
import {
  buildEntityEthnicTreeRoute,
  buildEntityLanguagesRoute,
  buildEntityKingdomsRoute,
  buildEntityToponymsRoute,
  getCountryToponymMatches,
  resolveModernCountryIso3,
  resolveMotherTongueAudioMatch,
} from '../data/atlasCrossLinks';
import {
  ensureM49EntitiesLoaded,
  getEntityGeographyMetadata,
  getSvgGeographySystemStats,
} from '../data/svgGeographySystem';
import {
  AFRICAN_TYPOLOGICAL_FEATURES,
  ensureAfricanTypologyLoaded,
} from '../data/africanLinguisticTypology';
import {
  TOPONYM_LOCATIONS,
  CHRONOLOGY_MILESTONES,
  ensureHistoricalToponymsLoaded,
} from '../data/historicalToponymsData';
import {
  EMBARKATION_ZONES,
  HISTORIC_RIVERS,
  ensureAtlanticPathsLoaded,
} from '../components/slaveVoyages/atlanticMapGeometry';
import {
  buildSearchDatasetSnapshots,
  buildUnifiedSearchIndex,
  getUnfilteredSearchGroups,
  resolveDatasetRoute,
} from '../components/search/searchIndexBuilder';
import SearchModalDefault, { SearchModal } from '../components/SearchModal';
import ArchivalImageViewerDefault, { ArchivalImageViewer } from '../components/common/ArchivalImageViewer';
import ArchivalPlateInspectorDefault, { ArchivalPlateInspector } from '../components/common/ArchivalPlateInspector';
import AfricanPortsMapDefault, { AfricanPortsMap } from '../components/slaveVoyages/AfricanPortsMap';
import AfricanPortInspectorDrawerDefault, {
  AfricanPortInspectorDrawer,
} from '../components/slaveVoyages/AfricanPortInspectorDrawer';
import AfricanDevelopmentMasterReportViewDefault, {
  AfricanDevelopmentMasterReportView,
} from '../views/AfricanDevelopmentMasterReportView';
import MasterEpochTrajectoryFigureDefault, {
  MasterEpochTrajectoryFigure,
  AshrafGalorTradeoffFigure,
} from '../components/reports/MasterReportTrajectoryCharts';
import MasterReportInstitutionalChaptersDefault, {
  MasterReportInstitutionalChapters,
} from '../components/reports/MasterReportInstitutionalChapters';
import MasterReportGeopoliticsBibliographyDefault, {
  MasterReportGeopoliticsBibliography,
} from '../components/reports/MasterReportGeopoliticsBibliography';
import HistoricalMapCurtainViewerDefault, {
  HistoricalMapCurtainViewer,
} from '../components/cartography/HistoricalMapCurtainViewer';
import CurtainSideBySideViewportDefault, {
  CurtainSideBySideViewport,
} from '../components/cartography/CurtainSideBySideViewport';
import { HISTORICAL_MAP_PLATES } from '../data/archivalCartographyData';
import { ensureAfricanDevelopmentMasterLoaded } from '../data/africanDevelopmentMasterData';
import { CountryView } from '../views/CountryView';
import { EntityBlocsBrowser } from '../components/EntityBlocsBrowser';
import { RegionalView } from '../views/RegionalView';
import { LanguageProvider } from '../i18n/LanguageContext';
import { SavedEntitiesProvider } from '../contexts/SavedEntitiesContext';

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

import type { Observation } from '../data/types';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  resetApiAvailabilityCache();
  atlas.clearLiveObservationOverrides();
  if (typeof window !== 'undefined') {
    window.sessionStorage.clear();
  }
});

describe('Wave D Refinements & Hardening', () => {
  it('keeps previously read observation lists immutable when indexObservations updates store buckets', () => {
    const entMap = Reflect.get(atlas, 'observationsByEntity') as Map<string, Observation[]>;
    const indMap = Reflect.get(atlas, 'observationsByIndicator') as Map<string, Observation[]>;
    const pairMap = Reflect.get(atlas, 'observationsByEntityAndIndicator') as Map<string, Observation[]>;

    const beforeEntBucket = entMap.get('NGA')!;
    const beforeIndBucket = indMap.get('NY.GDP.MKTP.CD')!;
    const beforePairBucket = pairMap.get('NGA_NY.GDP.MKTP.CD')!;
    const entSnapshot = [...beforeEntBucket];
    const indSnapshot = [...beforeIndBucket];
    const pairSnapshot = [...beforePairBucket];

    const inserted = atlas.upsertLiveObservation({
      entityId: 'NGA',
      indicatorId: 'NY.GDP.MKTP.CD',
      period: 1989,
      value: 44.2,
      sourceId: 'imf_weo',
      status: 'observed',
    });

    expect(inserted).not.toBeNull();
    // Previously obtained bucket array references must never be mutated in place
    expect(beforeEntBucket).toEqual(entSnapshot);
    expect(beforeIndBucket).toEqual(indSnapshot);
    expect(beforePairBucket).toEqual(pairSnapshot);

    const afterEntBucket = entMap.get('NGA')!;
    const afterPairBucket = pairMap.get('NGA_NY.GDP.MKTP.CD')!;
    expect(afterEntBucket).not.toBe(beforeEntBucket);
    expect(afterPairBucket).not.toBe(beforePairBucket);
    expect(afterPairBucket.some((o) => o.period === 1989 && o.value === 44.2)).toBe(true);
  });

  it('resets stale iconography, archival cartography, and language state on parameterized tab navigation', () => {
    // Navigating to map with country query param clears all unrelated sub-view state
    expect(
      resolveQueryTabStateResets('map', new URLSearchParams('country=NGA'))
    ).toEqual({
      resetIconographyPlate: true,
      resetIconographyQuery: true,
      resetArchivalPlate: true,
      resetArchivalKingdom: true,
      resetLanguageId: true,
    });

    // Navigating to iconography with ?plate=... preserves plate but clears query & unrelated tabs
    expect(
      resolveQueryTabStateResets('iconography', new URLSearchParams('plate=slaver-01'))
    ).toEqual({
      resetIconographyPlate: false,
      resetIconographyQuery: true,
      resetArchivalPlate: true,
      resetArchivalKingdom: true,
      resetLanguageId: true,
    });

    // Navigating to archival-cartography with ?kingdom=... preserves kingdom only
    expect(
      resolveQueryTabStateResets('archival-cartography', new URLSearchParams('kingdom=mali'))
    ).toEqual({
      resetIconographyPlate: true,
      resetIconographyQuery: true,
      resetArchivalPlate: true,
      resetArchivalKingdom: false,
      resetLanguageId: true,
    });

    // Navigating to languages with ?lang=... preserves languageId and clears archival/iconography state
    expect(
      resolveQueryTabStateResets('languages', new URLSearchParams('lang=yoruba'))
    ).toEqual({
      resetIconographyPlate: true,
      resetIconographyQuery: true,
      resetArchivalPlate: true,
      resetArchivalKingdom: true,
      resetLanguageId: false,
    });
  });

  it('validates Content-Type before JSON parsing and bounds retries on transient 429/503 responses', async () => {
    expect(isPermittedJsonContentType('application/json')).toBe(true);
    expect(isPermittedJsonContentType('application/vnd.api+json; charset=utf-8')).toBe(true);
    expect(isPermittedJsonContentType('text/plain; charset=utf-8')).toBe(true);
    expect(isPermittedJsonContentType('text/html; charset=utf-8')).toBe(false);
    expect(isPermittedJsonContentType('application/xml')).toBe(false);
    expect(isPermittedJsonContentType(null)).toBe(false);
    expect(isPermittedJsonContentType('')).toBe(false);

    // 1. Direct HTML 200 response must be rejected without invoking res.json()
    const htmlJsonSpy = vi.fn();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      headers: new Headers({ 'Content-Type': 'text/html; charset=utf-8' }),
      json: htmlJsonSpy,
    } as unknown as Response);

    const fetcher = createCachedApiFetcher<{ q: string }, { ok: boolean } | null>({
      getCacheKey: (p) => `test:${p.q}`,
      fetcher: async (p, helpers) => {
        const res = await helpers.fetchJson(`https://api.example.org/${p.q}`, {
          schema: v.object({ ok: v.boolean() }),
        });
        return {
          value: res.ok ? res.data : null,
          cacheable: res.ok,
        };
      },
    });

    const htmlResult = await fetcher.fetch({ q: 'html-gate' });
    expect(htmlResult).toBeNull();
    expect(htmlJsonSpy).not.toHaveBeenCalled();

    // 2. Transient 429 and 503 responses recover cleanly within bounded retries
    vi.restoreAllMocks();
    let attempt = 0;
    const retrySpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      attempt += 1;
      if (attempt === 1) {
        return new Response('rate limited', { status: 429, headers: { 'Retry-After': '0' } });
      }
      if (attempt === 2) {
        return new Response('unavailable', { status: 503, headers: { 'Retry-After': '0' } });
      }
      return new Response(JSON.stringify({ status: 'ok' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const recoveredRes = await fetchWithTransientRetry('https://api.example.org/retry', {
      maxRetries: 2,
      baseDelayMs: 1,
      maxDelayMs: 5,
    });
    expect(recoveredRes.status).toBe(200);
    expect(retrySpy).toHaveBeenCalledTimes(3);

    // 3. Persistent 503 stops after 1 + maxRetries attempts
    retrySpy.mockClear();
    retrySpy.mockImplementation(async () =>
      new Response('down', { status: 503, headers: { 'Retry-After': '0' } })
    );
    const exhaustedRes = await fetchWithTransientRetry('https://api.example.org/down', {
      maxRetries: 2,
      baseDelayMs: 1,
      maxDelayMs: 5,
    });
    expect(exhaustedRes.status).toBe(503);
    expect(retrySpy).toHaveBeenCalledTimes(3);

    // 4. Static CORS probe rejects 200 text/html error page
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('<html>Gateway Page</html>', {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      })
    );
    const probeRes = await probeStaticCorsEndpoint('worldbank', 'GHA');
    expect(probeRes.status).toBe('UPSTREAM_ERROR');
    expect(probeRes.errorMessage).toMatch(/Disallowed upstream Content-Type/i);
  });

  it('indexes hydrated critical minerals and AKP datasets into unified search and resolves deep-link routes', async () => {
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

    await Promise.all([ensureCriticalMineralsLoaded(), ensureAkpRegistry241Loaded()]);

    const snapshots = buildSearchDatasetSnapshots();
    expect((snapshots.minerals || []).length).toBeGreaterThan(0);
    expect((snapshots.datasets || []).length).toBeGreaterThan(0);

    const bundle = buildUnifiedSearchIndex([], snapshots);
    const cobaltResults = bundle.mini.search('Cobalt', { prefix: true, fuzzy: 0.2 });
    const hasMineralHit = cobaltResults.some((hit) => bundle.docsById.get(hit.id)?.kind === 'mineral');
    expect(hasMineralHit).toBe(true);

    const sampleDataset = snapshots.datasets![0];
    const akpResults = bundle.mini.search(sampleDataset.code, { prefix: true, fuzzy: 0.2 });
    const hasDatasetHit = akpResults.some((hit) => bundle.docsById.get(hit.id)?.kind === 'dataset');
    expect(hasDatasetHit).toBe(true);

    expect(
      resolveDatasetRoute({
        id: 'ds-1',
        code: 'AKP-01',
        title: 'Metric Dataset',
        pillar: 'economic',
        subDomain: 'Macro',
        leadAgency: 'World Bank',
        updateFrequency: 'Annual',
        unit: 'USD',
        spatialResolution: 'Country',
        coverage: 'Africa',
        description: 'Test',
        tags: [],
        choroplethMetricId: 'NY.GDP.MKTP.CD',
        downloadFormats: ['CSV'],
      })
    ).toBe('map?metric=NY.GDP.MKTP.CD');

    expect(
      resolveDatasetRoute({
        id: 'ds-2',
        code: 'AKP-02',
        title: 'Energy Grid',
        pillar: 'energy_infra',
        subDomain: 'Power',
        leadAgency: 'AfDB',
        updateFrequency: 'Annual',
        unit: 'MW',
        spatialResolution: 'Grid (1km)',
        coverage: 'Africa',
        description: 'Test',
        tags: [],
        downloadFormats: ['GeoJSON'],
      })
    ).toBe('pillars?pillar=energy');
  });

  it('provides contextual dataset cross-links in CountryView, EntityBlocsBrowser, and RegionalView', async () => {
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
    await Promise.all([
      ensureSlaveVoyagesPortsLoaded(),
      ensureWikipediaRegionalAtlasLoaded(),
      ensureEthnicToCountryMapLoaded(),
    ]);

    const onNavigateTab = vi.fn();

    // 1. CountryView (Nigeria) dispatches parameterized routes to Voyages Ports & Ethnic Tree
    render(
      <LanguageProvider>
        <SavedEntitiesProvider>
          <CountryView
            entityId="NGA"
            initialTab="overview"
            onSelectCountry={vi.fn()}
            onNavigateTab={onNavigateTab}
          />
        </SavedEntitiesProvider>
      </LanguageProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Open Voyages Observatory/i }));
    expect(onNavigateTab).toHaveBeenCalledWith(expect.stringMatching(/^slave-trade\?subtab=ports&port=/));

    fireEvent.click(screen.getByRole('button', { name: /Open Ethnic Tree/i }));
    expect(onNavigateTab).toHaveBeenCalledWith(expect.stringMatching(/^ethnic-tree\?group=/));
    cleanup();

    // 2. EntityBlocsBrowser dispatches Compare Top & GDP vs HDI correlation routes
    onNavigateTab.mockClear();
    render(
      <LanguageProvider>
        <EntityBlocsBrowser
          initialBlocId="ECOWAS"
          onSelectCountry={vi.fn()}
          onNavigateTab={onNavigateTab}
        />
      </LanguageProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /Compare Top/i }));
    expect(onNavigateTab).toHaveBeenCalledWith(expect.stringMatching(/^compare\?countries=/));

    fireEvent.click(screen.getByRole('button', { name: /^GDP vs HDI$/i }));
    expect(onNavigateTab).toHaveBeenCalledWith(
      'analytics?tab=correlation&x=NY.GDP.MKTP.CD&y=UNDP.HDI.INDEX'
    );
    cleanup();

    // 3. RegionalView dispatches Compare Top Regional Economies & GDP vs HDI Correlation routes
    onNavigateTab.mockClear();
    render(
      <LanguageProvider>
        <RegionalView
          initialRegion="Western Africa"
          onSelectCountry={vi.fn()}
          onNavigateTab={onNavigateTab}
        />
      </LanguageProvider>
    );

    fireEvent.click(
      await screen.findByRole('button', { name: /Compare Top \d+ Regional Economies/i })
    );
    expect(onNavigateTab).toHaveBeenCalledWith(expect.stringMatching(/^compare\?countries=/));

    fireEvent.click(screen.getByRole('button', { name: /GDP vs HDI Correlation/i }));
    expect(onNavigateTab).toHaveBeenCalledWith(
      'analytics?tab=correlation&x=NY.GDP.MKTP.CD&y=UNDP.HDI.INDEX'
    );
    cleanup();
  });

  it('safely hydrates deferred cartographic and typology JSON stores without pre-hydration NaN errors', async () => {
    const preStats = getSvgGeographySystemStats();
    expect(Number.isNaN(preStats.avgVerticesPerCountry)).toBe(false);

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

    await Promise.all([
      ensureM49EntitiesLoaded(),
      ensureAfricanTypologyLoaded(),
      ensureHistoricalToponymsLoaded(),
      ensureAtlanticPathsLoaded(),
    ]);

    const postStats = getSvgGeographySystemStats();
    expect(postStats.totalEntities).toBe(55);
    expect(getEntityGeographyMetadata('NGA')?.m49Code).toBe('566');
    expect(AFRICAN_TYPOLOGICAL_FEATURES.length).toBe(5);
    expect(Object.keys(TOPONYM_LOCATIONS).length).toBeGreaterThan(40);
    expect(CHRONOLOGY_MILESTONES.length).toBeGreaterThan(0);
    expect(EMBARKATION_ZONES.length).toBe(7);
    expect(HISTORIC_RIVERS.length).toBeGreaterThan(10);
  });

  it('includes complete cartography and typology deferred patterns in OFFLINE_ARCHIVE_TIERS', () => {
    const cartography = OFFLINE_ARCHIVE_TIERS.find((t) => t.id === 'cartography');
    const scholarly = OFFLINE_ARCHIVE_TIERS.find((t) => t.id === 'scholarly');
    expect(cartography).toBeDefined();
    expect(scholarly).toBeDefined();

    const cartoPatterns = cartography!.chunkLoaders.map((c) => c.cachePattern);
    expect(cartoPatterns).toContain('atlanticMapGeometryData');
    expect(cartoPatterns).toContain('historicalToponymsData');
    expect(cartoPatterns).toContain('m49Entities');
    expect(cartoPatterns).toContain('africaCanonicalColors');

    const cartoAllPatterns = cartography!.chunkLoaders.flatMap((c) => [
      ...(c.cachePattern ? [c.cachePattern] : []),
      ...(c.cachePatterns ?? []),
    ]);
    expect(cartoAllPatterns).toEqual(
      expect.arrayContaining(['africaSvgMap', 'unRegionalSilhouettes', 'africaCanonicalColors'])
    );

    const scholarlyPatterns = scholarly!.chunkLoaders.map((c) => c.cachePattern);
    expect(scholarlyPatterns).toContain('africanLinguisticTypology');

    const scholarlyAllPatterns = scholarly!.chunkLoaders.flatMap((c) => [
      ...(c.cachePattern ? [c.cachePattern] : []),
      ...(c.cachePatterns ?? []),
    ]);
    expect(scholarlyAllPatterns).toEqual(
      expect.arrayContaining([
        'records-with-descriptions',
        'unescoHeritageSites',
        'wikipediaPreCache',
        'afcftaSimulatorData',
        'akp',
      ])
    );

    const macroEntry = scholarly!.chunkLoaders.find((c) => c.label === 'Extended macroeconomic catalog');
    expect(macroEntry?.cachePatterns).toEqual(
      expect.arrayContaining([
        'atlas',
        'expandedIndicators',
        'externalApisIngestion',
        'worldBankComprehensiveData',
      ])
    );
  });

  it('round-trips archival cartography ?tab= and ?kingdom= routes via parseAtlasHash and serializeAtlasRoute', () => {
    const parsedKingdoms = parseAtlasHash({ hash: '#archival-cartography?tab=kingdoms' });
    expect(parsedKingdoms).toEqual({
      tab: 'archival-cartography',
      plateId: undefined,
      kingdomId: undefined,
      archivalTab: 'kingdoms',
    });
    expect(
      serializeAtlasRoute({
        currentTab: 'archival-cartography',
        archivalTab: 'kingdoms',
      })
    ).toBe('archival-cartography?tab=kingdoms');

    const parsedStreamlines = parseAtlasHash({ hash: '#archival-cartography?tab=streamlines' });
    expect(parsedStreamlines).toEqual({
      tab: 'archival-cartography',
      plateId: undefined,
      kingdomId: undefined,
      archivalTab: 'streamlines',
    });
    expect(
      serializeAtlasRoute({
        currentTab: 'archival-cartography',
        archivalTab: 'streamlines',
      })
    ).toBe('archival-cartography?tab=streamlines');

    const parsedKingdomDetail = parseAtlasHash({
      hash: '#archival-cartography?tab=kingdoms&kingdom=mali-empire',
    });
    expect(parsedKingdomDetail).toEqual({
      tab: 'archival-cartography',
      plateId: undefined,
      kingdomId: 'mali-empire',
      archivalTab: 'kingdoms',
    });
    expect(
      serializeAtlasRoute({
        currentTab: 'archival-cartography',
        archivalTab: 'kingdoms',
        activeArchivalKingdomId: 'mali-empire',
      })
    ).toBe('archival-cartography?tab=kingdoms&kingdom=mali-empire');

    expect(
      serializeAtlasRoute({
        currentTab: 'archival-cartography',
        archivalTab: 'curtain',
        activeArchivalPlateId: 'coronelli-1688',
      })
    ).toBe('archival-cartography?plate=coronelli-1688');
  });

  it('builds parameterized entity cross-links for ethnic lineages, languages, and kingdoms after store hydration', async () => {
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

    await Promise.all([
      ensureArchivalCartographyLoaded(),
      ensureDetailedKingdomsLoaded(),
      ensureMotherTonguesAudioLoaded(),
      ensureEthnicToCountryMapLoaded(),
    ]);

    const nigeria = { id: 'NGA', name: 'Nigeria', officialName: 'Federal Republic of Nigeria' };
    expect(buildEntityEthnicTreeRoute(nigeria)).toMatch(/^ethnic-tree\?group=/);
    expect(buildEntityLanguagesRoute(nigeria)).toMatch(/^languages\?lang=/);
    expect(buildEntityKingdomsRoute(nigeria)).toMatch(/^archival-cartography\?tab=kingdoms&kingdom=/);
  });

  it('rejects disallowed Content-Type responses in createLazyAssetStore without invoking json()', async () => {
    const jsonSpy = vi.fn(async () => ({ ok: true }));
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      headers: new Headers({ 'content-type': 'text/html; charset=utf-8' }),
      json: jsonSpy,
    } as unknown as Response);

    let state = { items: [] as string[] };
    const store = createLazyAssetStore(
      ['https://example.test/data.json'],
      (payloads) => {
        state = { items: payloads as string[] };
        return state;
      },
      () => state
    );

    const res = await store.ensureLoaded();
    expect(res.items).toEqual([]);
    expect(jsonSpy).not.toHaveBeenCalled();
    expect(store.isLoaded()).toBe(false);
    expect(store.getError()?.message).toContain('Content-Type');
  });

  it('reactively updates CountrySecondaryTabs Trade Openness when atlas observations update', () => {
    vi.spyOn(atlas, 'ensureExtendedCatalogLoaded').mockResolvedValue(undefined);
    const props: CountrySecondaryTabsProps = {
      activeTab: 'economy',
      entity: { id: 'NGA', name: 'Nigeria' },
      countryCalmBg: '#ffffff',
      gdpGrowth: 3.1,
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

    render(<CountrySecondaryTabs {...props} />);
    const tradeCard = screen.getByText('Trade Openness (% GDP)').parentElement!;
    expect(within(tradeCard).queryByText('38.4%')).toBeNull();

    act(() => {
      atlas.upsertLiveObservation({
        entityId: 'NGA',
        indicatorId: 'NE.TRD.GNFS.ZS',
        period: 2025,
        value: 38.4,
        sourceId: 'world_bank',
        status: 'observed',
      });
    });

    expect(within(tradeCard).getByText('38.4%')).toBeTruthy();

    act(() => {
      atlas.clearLiveObservationOverrides();
    });

    expect(within(tradeCard).queryByText('38.4%')).toBeNull();
  });

  it('round-trips critical minerals, AKP overlay, and archival toponym deep-link routes and cross-link resolvers', async () => {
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

    const parsedMineralsMap = parseAtlasHash({
      hash: '#map?country=COD&minerals=1&akp=energy_infra',
    });
    expect(parsedMineralsMap).toEqual({
      tab: 'map',
      entityId: 'COD',
      indicator: undefined,
      mapRegion: undefined,
      mapAdmin1: undefined,
      mapFocusCountry: true,
      showCriticalMinerals: true,
      akpCategory: 'energy_infra',
    });
    expect(
      serializeAtlasRoute({
        currentTab: 'map',
        activeMapFocusCountryId: 'COD',
        activeMapCriticalMinerals: true,
        activeMapAkpCategory: 'energy_infra',
      })
    ).toBe('map?country=COD&minerals=1&akp=energy_infra');

    const parsedToponym = parseAtlasHash({
      hash: '#archival-cartography?tab=curtain&toponym=Kingdom%20of%20Kongo',
    });
    expect(parsedToponym).toEqual({
      tab: 'archival-cartography',
      plateId: undefined,
      kingdomId: undefined,
      archivalTab: 'curtain',
      toponymQuery: 'Kingdom of Kongo',
    });
    expect(
      serializeAtlasRoute({
        currentTab: 'archival-cartography',
        archivalTab: 'curtain',
        activeArchivalToponym: 'Kingdom of Kongo',
      })
    ).toBe('archival-cartography?tab=curtain&toponym=Kingdom+of+Kongo');

    await Promise.all([
      ensureDetailedKingdomsLoaded(),
      ensureMotherTonguesAudioLoaded(),
    ]);

    expect(resolveModernCountryIso3('DR Congo / Angola')).toBe('COD');
    expect(resolveModernCountryIso3('Mali / Niger')).toBe('MLI');

    const drc = { id: 'COD', name: 'DR Congo', officialName: 'Democratic Republic of the Congo' };
    const toponymMatches = getCountryToponymMatches(drc);
    expect(toponymMatches.length).toBeGreaterThan(0);
    expect(buildEntityToponymsRoute(drc)).toMatch(/^archival-cartography\?tab=curtain&toponym=/);

    const matchedYoruba = resolveMotherTongueAudioMatch('Yoruba (Standard)');
    expect(matchedYoruba?.id).toBe('yoruba');
    const matchedClickLang = resolveMotherTongueAudioMatch('isiZulu / Nguni');
    expect(matchedClickLang?.id).toBe('zulu');
  });

  it('indexes historical toponyms in unified search and dispatches curtain toponym routes from SearchModal', async () => {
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

    await ensureDetailedKingdomsLoaded();
    const snapshots = buildSearchDatasetSnapshots();
    const toponyms = snapshots.toponyms || [];
    expect(toponyms.length).toBeGreaterThan(0);

    const bundle = buildUnifiedSearchIndex([], snapshots);
    const sampleToponym = toponyms[0];
    const searchHits = bundle.mini.search(sampleToponym.antiqueName, { prefix: true, fuzzy: 0.2 });
    expect(searchHits.some((hit) => bundle.docsById.get(hit.id)?.kind === 'toponym')).toBe(true);

    const unfilteredGroups = getUnfilteredSearchGroups([], snapshots, 'toponyms');
    expect(unfilteredGroups.toponyms.length).toBeGreaterThan(0);

    expect(SearchModalDefault).toBe(SearchModal);
    const onClose = vi.fn();
    const onSelectTab = vi.fn();
    render(
      <SavedEntitiesProvider>
        <SearchModal
          isOpen={true}
          onClose={onClose}
          onSelectCountry={vi.fn()}
          onSelectIndicator={vi.fn()}
          onSelectTab={onSelectTab}
        />
      </SavedEntitiesProvider>
    );

    const toponymsFilterBtn = await screen.findByRole('button', { name: /Toponyms/i });
    fireEvent.click(toponymsFilterBtn);

    const optionBtn = await screen.findByRole('option', {
      name: new RegExp(sampleToponym.antiqueName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'),
    });
    fireEvent.click(optionBtn);

    expect(onSelectTab).toHaveBeenCalledWith(
      `archival-cartography?tab=curtain&toponym=${encodeURIComponent(sampleToponym.antiqueName)}`
    );
    expect(onClose).toHaveBeenCalled();
  });

  it('exposes dual exports and WAI-ARIA tablist switching across ArchivalPlateInspector and AfricanPortInspectorDrawer', () => {
    expect(ArchivalImageViewerDefault).toBe(ArchivalImageViewer);
    expect(ArchivalPlateInspectorDefault).toBe(ArchivalPlateInspector);
    expect(AfricanPortsMapDefault).toBe(AfricanPortsMap);
    expect(AfricanPortInspectorDrawerDefault).toBe(AfricanPortInspectorDrawer);

    render(
      <ArchivalImageViewer
        mode="embedded"
        onClose={vi.fn()}
        illustration={{
          objectId: 101,
          sourceFile: 'test-plate.jpg',
          sourceSha256: 'abc123',
          title: 'Plan of Cape Coast Castle',
          regId: 'SLV-101',
          date: '1727',
          source: 'Slavery Images Archive',
          itemSets: ['Forts & Embarkation Zones'],
          researchers: ['W. Smith'],
          identifier: 'slv-101',
          imageUrls: ['/placeholder.jpg'],
          collectionIds: [1],
          collectionNames: ['Coastal Forts'],
          description: 'Historical architectural survey of Cape Coast.',
        }}
      />
    );

    const archivalTablist = screen.getByRole('tablist', { name: /Archival plate dossier sections/i });
    expect(archivalTablist).toBeTruthy();
    expect(screen.getByRole('tabpanel').id).toBe('panel-archival-metadata');

    fireEvent.click(within(archivalTablist).getByRole('tab', { name: /Citation/i }));
    expect(screen.getByRole('tabpanel').id).toBe('panel-archival-citation');

    fireEvent.click(within(archivalTablist).getByRole('tab', { name: /Academia/i }));
    expect(screen.getByRole('tabpanel').id).toBe('panel-archival-academia');
    cleanup();

    const onTabChange = vi.fn();
    const onSelectCountry = vi.fn();
    const onNavigateTab = vi.fn();

    render(
      <AfricanPortInspectorDrawer
        activePort={{
          id: 'port-cape-coast',
          name: 'Cape Coast Castle',
          historicalAliases: ['Cabo Corso'],
          region: 'Gold Coast',
          countryModern: 'Ghana',
          coordinates: { lat: 5.1036, lng: -1.2414 },
          fortOrType: 'Masonry Castle / Fort',
          europeanPowers: ['Great Britain'],
          indigenousPolity: 'Fetu Kingdom',
          activeCentury: ['17th', '18th'],
          estimatedEmbarkations: 215000,
          primaryEthnicGroups: ['Fante', 'Akan'],
          primaryDestinations: ['Jamaica', 'Barbados'],
          historicalDescription: 'Major coastal fortress along the Gold Coast.',
          unescoWorldHeritage: true,
        }}
        activeTab="dossier"
        onTabChange={onTabChange}
        onCloseDossier={vi.fn()}
        onSelectCountry={onSelectCountry}
        onNavigateTab={onNavigateTab}
        activeCitationStyle="chicago"
        onCitationStyleChange={vi.fn()}
        generateCitation={() => 'African Embarkation Ports Registry (Cape Coast Castle).'}
        hasCopiedCitation={false}
        onCopyCitation={vi.fn()}
        nearbyPorts={[]}
        onSelectPort={vi.fn()}
        onHoverRegion={vi.fn()}
        getRegionColor={() => '#d97706'}
      />
    );

    const portTablist = screen.getByRole('tablist', { name: /Port dossier sections/i });
    expect(portTablist).toBeTruthy();
    expect(screen.getByRole('tabpanel').id).toBe('panel-port-dossier');

    fireEvent.click(screen.getByTitle(/Open Ghana \(GHA\) Country Dossier/i));
    expect(onSelectCountry).toHaveBeenCalledWith('GHA');

    fireEvent.click(screen.getByRole('button', { name: /UNESCO World Heritage Site/i }));
    expect(onNavigateTab).toHaveBeenCalledWith('heritage?id=34');

    fireEvent.click(within(portTablist).getByRole('tab', { name: /Cite/i }));
    expect(onTabChange).toHaveBeenCalledWith('citation');
  });

  it('exposes dual exports and interactive Tadei/Geopolitics rendering across MasterReport sub-panels', async () => {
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

    expect(AfricanDevelopmentMasterReportViewDefault).toBe(AfricanDevelopmentMasterReportView);
    expect(MasterEpochTrajectoryFigureDefault).toBe(MasterEpochTrajectoryFigure);
    expect(typeof AshrafGalorTradeoffFigure).toBe('function');
    expect(MasterReportInstitutionalChaptersDefault).toBe(MasterReportInstitutionalChapters);
    expect(MasterReportGeopoliticsBibliographyDefault).toBe(MasterReportGeopoliticsBibliography);

    await ensureAfricanDevelopmentMasterLoaded();

    render(
      <>
        <MasterReportInstitutionalChapters prefersReducedMotion={true} />
        <MasterReportGeopoliticsBibliography />
      </>
    );

    expect(screen.getByText(/Extractive Institutions, Indirect Rule & Tadei’s Monopsony/i)).toBeTruthy();
    expect(screen.getByText(/UN General Assembly Resolution \/\/ March 25, 2026/i)).toBeTruthy();
    expect(screen.getByText(/Academic Citations, DOIs & Working Papers/i)).toBeTruthy();

    const cocoaBtn = screen.getByRole('button', { name: /Cocoa & Palm Oil/i });
    fireEvent.click(cocoaBtn);
    expect(screen.getByText(/John Holt, UAC & CFAO Oligopsony/i)).toBeTruthy();
  });

  it('migrates HistoricalMapCurtainViewer onto usePanZoomViewport while keeping the curtain separator isolated', async () => {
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

    expect(HistoricalMapCurtainViewerDefault).toBe(HistoricalMapCurtainViewer);
    expect(CurtainSideBySideViewportDefault).toBe(CurtainSideBySideViewport);

    await ensureArchivalCartographyLoaded();
    const firstPlate = HISTORICAL_MAP_PLATES[0];
    expect(firstPlate).toBeTruthy();

    render(<HistoricalMapCurtainViewer selectedPlate={firstPlate} />);

    expect(screen.getByText('100%')).toBeTruthy();

    const zoomInBtn = screen.getByRole('button', { name: /^Zoom In$/i });
    fireEvent.click(zoomInBtn);
    expect(screen.getByText('115%')).toBeTruthy();

    const separator = screen.getByRole('separator', { name: /Split curtain map divider/i });
    expect(separator.getAttribute('data-curtain-handle')).toBe('true');
    expect(separator.getAttribute('aria-valuenow')).toBe('50');

    // Dragging/nudging the curtain separator should never drift the zoomed viewport
    fireEvent.mouseDown(separator, { button: 0, clientX: 250 });
    fireEvent.keyDown(separator, { key: 'ArrowRight', shiftKey: true });
    expect(separator.getAttribute('aria-valuenow')).toBe('60');
    expect(screen.getByText('115%')).toBeTruthy();

    const resetBtn = screen.getByRole('button', { name: /Reset View to 100%/i });
    fireEvent.click(resetBtn);
    expect(screen.getByText('100%')).toBeTruthy();
  });
});


