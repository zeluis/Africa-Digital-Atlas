// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, cleanup, screen, fireEvent } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve as pathResolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as v from 'valibot';

import { atlas } from '../data/atlas-store';
import { resolveQueryTabStateResets } from '../utils/urlRouting';
import {
  isPermittedJsonContentType,
  fetchWithTransientRetry,
  createCachedApiFetcher,
  resetApiAvailabilityCache,
} from '../utils/apiClient';
import { probeStaticCorsEndpoint } from '../data/externalApisIngestion';
import { ensureCriticalMineralsLoaded } from '../data/criticalMineralsData';
import { ensureAkpRegistry241Loaded } from '../data/akpRegistry241';
import { ensureSlaveVoyagesPortsLoaded } from '../data/slaveVoyagesPorts';
import { ensureWikipediaRegionalAtlasLoaded } from '../data/wikipediaRegionalAtlas';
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
  resolveDatasetRoute,
} from '../components/search/searchIndexBuilder';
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
});
