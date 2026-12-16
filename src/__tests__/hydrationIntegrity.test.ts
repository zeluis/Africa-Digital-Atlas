import fs from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { atlas } from '../data/atlas-store';
import { getContinentalSummary } from '../data/atlas-selectors';

// Ensure browser shims exist in Node test runner
if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map<string, string>();
  globalThis.localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, val: string) => { store.set(key, String(val)); },
    removeItem: (key: string) => { store.delete(key); },
    clear: () => { store.clear(); },
    key: (idx: number) => Array.from(store.keys())[idx] ?? null,
    get length() { return store.size; },
  } as Storage;
}

if (typeof globalThis.window === 'undefined') {
  (globalThis as unknown as { window: unknown }).window = {
    localStorage: globalThis.localStorage,
    location: { href: 'https://afriata.org', hostname: 'afriata.org', pathname: '/' },
  };
}

const DATA_DIR = path.resolve(process.cwd(), 'src', 'data');

describe('Lazy Hydration, Heritage Registry & Stylesheet Regression Guards', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('hydrates all 156 UNESCO African sovereign heritage properties across 44 nations and clones entity details', async () => {
    const entityBeforeHydration = atlas.getEntity('NGA');
    const wasAlreadyLoaded = atlas.isExtendedCatalogLoaded();

    const jsonFiles = new Set([
      'worldBankComprehensiveData.json',
      'externalApisIngestion.json',
      'unescoHeritageSites.json',
      'unescoPhotoRegistry.json',
      'atlasRawSupplementary.json',
      'expandedIndicators.json',
    ]);

    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const cleanPath = urlStr.split('?')[0].split('#')[0];
      const fileName = path.basename(cleanPath);
      if (!jsonFiles.has(fileName)) {
        return new Response(JSON.stringify({ error: 'Not found in test fixture' }), {
          status: 404,
          headers: { 'content-type': 'application/json' },
        });
      }
      const raw = fs.readFileSync(path.join(DATA_DIR, fileName), 'utf8');
      return new Response(raw, {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }));

    await atlas.ensureExtendedCatalogLoaded();

    expect(atlas.isExtendedCatalogLoaded()).toBe(true);

    const allSites = atlas.getHeritageSites();
    expect(allSites).toHaveLength(156);

    const nationsWithHeritage = new Set(allSites.map((s) => s.entityId));
    expect(nationsWithHeritage.size).toBe(44);
    for (const site of allSites) {
      expect(atlas.getEntity(site.entityId)).toBeDefined();
    }

    expect(atlas.getManifest().totalHeritageSites).toBe(156);
    expect(getContinentalSummary().totalHeritageSites).toBe(156);

    const entityAfterHydration = atlas.getEntity('NGA');
    expect(entityAfterHydration).toBeDefined();
    expect(entityAfterHydration?.summary?.trim().length).toBeGreaterThan(20);
    expect(entityAfterHydration?.facts?.callingCode).toBeTruthy();
    if (!wasAlreadyLoaded) {
      expect(entityAfterHydration).not.toBe(entityBeforeHydration);
    }

    expect(atlas.getSubnationalUnits('NGA').length).toBeGreaterThan(0);
    expect(atlas.getIndicatorValue('NGA', 'COMTRADE.EXP.TOTL')).toBeTypeOf('number');
    expect(atlas.getIndicatorValue('GHA', 'WGI.VA.PER')).toBeTypeOf('number');
  });

  it('includes data-layer Tailwind @source directives for dynamic badge and category classes', () => {
    const css = fs.readFileSync(path.resolve(process.cwd(), 'src', 'index.css'), 'utf8');
    expect(css).toContain('@source "./data/unGeoschemeColors.ts";');
    expect(css).toContain('@source "./data/africaData.ts";');
    expect(css).toContain('@source "./utils/categoryTheme.ts";');
  });

  it('prevents hardcoded stale heritage fallbacks in Overview, Culture Pillar, and Search UI', () => {
    const overviewSrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'views', 'OverviewView.tsx'), 'utf8');
    expect(overviewSrc).toContain('useAtlasExtendedLoaded');
    expect(overviewSrc).not.toMatch(/WHC\.STAT\.104/);
    expect(overviewSrc).not.toMatch(/totalHeritageSites\s*\|\|\s*104/);
    expect(overviewSrc).not.toMatch(/heritageCountries\.size\s*\|\|\s*42/);

    const cultureSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'thematicPillars', 'CulturalEconomicPillars.tsx'),
      'utf8'
    );
    expect(cultureSrc).not.toContain('145+ UNESCO Sites Inscribed');

    const searchSrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'components', 'SearchModal.tsx'), 'utf8');
    expect(searchSrc).not.toMatch(/INITIAL_UNESCO_HERITAGE_SITES\.length\s*:\s*104/);
  });

  it('subscribes every consumer view and inspector reading atlas-store to useAtlasExtendedLoaded', () => {
    const subscribedFiles = [
      'src/views/OverviewView.tsx',
      'src/views/RegionalView.tsx',
      'src/views/ExploreView.tsx',
      'src/views/ThematicPillarsView.tsx',
      'src/views/CompareView.tsx',
      'src/components/FiftyFourNationMosaic.tsx',
      'src/components/UnifiedInspectorDrawer.tsx',
      'src/components/MobileCountryPeekSheet.tsx',
      'src/components/ThematicPillarBottomSection.tsx',
      'src/components/compare/CompareMetricMatrix.tsx',
      'src/components/MultiCountryRadarMatrix.tsx',
      'src/components/DataSourceBadge.tsx',
    ];

    for (const relPath of subscribedFiles) {
      const contents = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
      expect(contents, `${relPath} must subscribe to useAtlasExtendedLoaded()`).toContain('useAtlasExtendedLoaded(');
    }
  });

  it('hydrates compact records-index metadata first and lazily merges descriptions + sourceSha256', async () => {
    const {
      SLAVE_TRADE_ILLUSTRATIONS,
      ensureSlaveTradeIllustrationsHydrated,
      ensureSlaveTradeRecordDetailsLoaded,
      isSlaveTradeRecordDetailsLoaded,
    } = await import('../data/slaveTradeIllustrations');

    const indexJson = fs.readFileSync(path.join(DATA_DIR, 'records-index.json'), 'utf8');
    const descriptionsJson = fs.readFileSync(path.join(DATA_DIR, 'records-descriptions.json'), 'utf8');
    const baseJson = fs.readFileSync(path.join(DATA_DIR, 'slaveTradeIllustrationsBase.json'), 'utf8');
    const extJson = fs.readFileSync(path.join(DATA_DIR, 'slaveTradeIllustrationsExtended.json'), 'utf8');

    const requestedFiles: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const fileName = path.basename(urlStr.split('?')[0].split('#')[0]);
      requestedFiles.push(fileName);
      if (fileName === 'records-index.json') {
        return new Response(indexJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      if (fileName === 'records-descriptions.json') {
        return new Response(descriptionsJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      if (fileName === 'slaveTradeIllustrationsBase.json') {
        return new Response(baseJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      if (fileName === 'slaveTradeIllustrationsExtended.json') {
        return new Response(extJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      return new Response('Not found', { status: 404 });
    }));

    await ensureSlaveTradeIllustrationsHydrated();
    expect(SLAVE_TRADE_ILLUSTRATIONS.length).toBeGreaterThan(1000);
    expect(requestedFiles).not.toContain('records-descriptions.json');
    expect(isSlaveTradeRecordDetailsLoaded()).toBe(false);

    await ensureSlaveTradeRecordDetailsLoaded();
    expect(requestedFiles).toContain('records-descriptions.json');
    expect(isSlaveTradeRecordDetailsLoaded()).toBe(true);
    const enriched = SLAVE_TRADE_ILLUSTRATIONS.find(
      (item) => Boolean(item.description && item.description.trim().length > 20) && Boolean(item.sourceSha256)
    );
    expect(enriched).toBeDefined();
    expect(enriched?.sourceSha256).toMatch(/^[a-f0-9]{64}$/i);
  });
});
