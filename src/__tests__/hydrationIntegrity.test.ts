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

  it('loads deferred 54-country offline briefs across all 15 UI locales and preserves getOfflineCountrySummary fallback ordering', async () => {
    const {
      __resetOfflineSummariesCacheForTest,
      OFFLINE_COUNTRY_BRIEF_LOCALES,
      ensureOfflineCountryBriefsLoaded,
      ensureOfflineSummariesLoaded,
      getOfflineCountryBriefsSync,
      getOfflineCountrySummary,
      resolveOfflineCountryBriefLocale,
    } = await import('../i18n/offlineSummariesLoader');

    const i18nDir = path.resolve(process.cwd(), 'src', 'i18n');
    const summariesJson = fs.readFileSync(path.join(i18nDir, 'offlineSummaries.json'), 'utf8');
    const briefFiles: Record<string, string> = {};
    for (const loc of OFFLINE_COUNTRY_BRIEF_LOCALES) {
      const fileName = loc === 'en' ? 'offlineCountryBriefs.json' : `offlineCountryBriefs.${loc}.json`;
      briefFiles[fileName] = fs.readFileSync(path.join(i18nDir, fileName), 'utf8');
    }

    __resetOfflineSummariesCacheForTest();
    expect(getOfflineCountryBriefsSync()).toBeNull();
    expect(OFFLINE_COUNTRY_BRIEF_LOCALES).toHaveLength(15);
    for (const loc of OFFLINE_COUNTRY_BRIEF_LOCALES) {
      expect(resolveOfflineCountryBriefLocale(loc)).toBe(loc);
    }
    expect(resolveOfflineCountryBriefLocale('xx')).toBe('en');

    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const fileName = path.basename(urlStr.split('?')[0].split('#')[0]);
      if (fileName === 'offlineSummaries.json') {
        return new Response(summariesJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      if (fileName in briefFiles) {
        return new Response(briefFiles[fileName], { status: 200, headers: { 'content-type': 'application/json' } });
      }
      return new Response('Not found', { status: 404 });
    }));

    const [summariesBundle, ...loadedBriefs] = await Promise.all([
      ensureOfflineSummariesLoaded(),
      ...OFFLINE_COUNTRY_BRIEF_LOCALES.map((loc) => ensureOfflineCountryBriefsLoaded(loc)),
    ]);

    expect(summariesBundle).not.toBeNull();
    const briefsByLocale = Object.fromEntries(
      OFFLINE_COUNTRY_BRIEF_LOCALES.map((loc, idx) => [loc, loadedBriefs[idx]])
    );
    const enBriefs = briefsByLocale.en;
    const frBriefs = briefsByLocale.fr;
    const arBriefs = briefsByLocale.ar;
    const deBriefs = briefsByLocale.de;
    expect(enBriefs).not.toBeNull();
    const enKeys = Object.keys(enBriefs!.briefs).sort();
    expect(enKeys).toHaveLength(54);
    for (const loc of OFFLINE_COUNTRY_BRIEF_LOCALES) {
      const bundle = briefsByLocale[loc];
      expect(bundle, `brief bundle for ${loc}`).not.toBeNull();
      expect(bundle!.lang).toBe(loc);
      expect(bundle!.count).toBe(54);
      expect(Object.keys(bundle!.briefs).sort()).toEqual(enKeys);
      expect(getOfflineCountryBriefsSync(loc)?.BWA).toBe(bundle!.briefs.BWA);
    }

    const frPack = summariesBundle!.packs.fr;
    const arPack = summariesBundle!.packs.ar;
    const dePack = summariesBundle!.packs.de;
    expect(frPack).toBeDefined();

    // 1. Flagship localized entry takes priority over localized 54-country brief
    const ngaSummary = getOfflineCountrySummary(
      frPack,
      { id: 'NGA', name: 'Nigeria', region: 'Western Africa', capital: 'Abuja' },
      enBriefs!.briefs
    );
    expect(ngaSummary?.narrative).toBe(frPack.countries.NGA);
    expect(ngaSummary?.narrative).not.toBe(frBriefs!.briefs.NGA);

    // 2. Explicit extendedBriefs argument overrides cached brief for non-flagship states
    const overrideText = 'Custom override brief for Botswana.';
    const bwaOverride = getOfflineCountrySummary(
      frPack,
      { id: 'BWA', name: 'Botswana', region: 'Southern Africa', capital: 'Gaborone' },
      { BWA: overrideText }
    );
    expect(bwaOverride?.narrative).toBe(overrideText);

    // 3. Cached localized briefs override English brief and regional fallback across all 15 locales
    const bwaFr = getOfflineCountrySummary(frPack, {
      id: 'BWA',
      name: 'Botswana',
      region: 'Southern Africa',
      capital: 'Gaborone',
    });
    expect(bwaFr?.narrative).toBe(frBriefs!.briefs.BWA);
    expect(bwaFr?.narrative).not.toBe(enBriefs!.briefs.BWA);
    expect(bwaFr?.narrative).not.toBe(frPack.regions['Southern Africa']);

    const bwaAr = getOfflineCountrySummary(arPack, {
      id: 'BWA',
      name: 'Botswana',
      region: 'Southern Africa',
      capital: 'Gaborone',
    });
    expect(bwaAr?.narrative).toBe(arBriefs!.briefs.BWA);

    const bwaDe = getOfflineCountrySummary(dePack, {
      id: 'BWA',
      name: 'Botswana',
      region: 'Southern Africa',
      capital: 'Gaborone',
    });
    expect(bwaDe?.narrative).toBe(deBriefs!.briefs.BWA);
    expect(bwaDe?.narrative).not.toBe(enBriefs!.briefs.BWA);

    // 4. Unlisted territory falls back to regional context, then continental summary
    const eshSummary = getOfflineCountrySummary(frPack, {
      id: 'ESH',
      name: 'Western Sahara',
      region: 'Northern Africa',
    });
    expect(eshSummary?.narrative).toBe(frPack.regions['Northern Africa']);

    const unknownRegionSummary = getOfflineCountrySummary(frPack, {
      id: 'XXX',
      name: 'Unknown',
      region: 'Unmapped',
    });
    expect(unknownRegionSummary?.narrative).toBe(frPack.continental.summary);

    __resetOfflineSummariesCacheForTest();
    expect(getOfflineCountryBriefsSync('en')).toBeNull();
    expect(getOfflineCountryBriefsSync('fr')).toBeNull();
    expect(getOfflineCountryBriefsSync('xh')).toBeNull();
  });

  it('hydrates languagesCatalog and afriataExplorerMaps lazily from deferred JSON assets', async () => {
    const langMod = await import('../components/languages/languagesCatalog');
    const mapsMod = await import('../components/ethnicTree/afriataExplorerMaps');

    const langJson = fs.readFileSync(path.join(DATA_DIR, 'languagesCatalogData.json'), 'utf8');
    const mapsJson = fs.readFileSync(path.join(DATA_DIR, 'afriataExplorerMaps.json'), 'utf8');

    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const fileName = path.basename(urlStr.split('?')[0].split('#')[0]);
      if (fileName === 'languagesCatalogData.json') {
        return new Response(langJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      if (fileName === 'afriataExplorerMaps.json') {
        return new Response(mapsJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      return new Response('Not found', { status: 404 });
    }));

    await Promise.all([
      langMod.ensureLanguagesCatalogLoaded(),
      mapsMod.ensureAfriataExplorerMapsLoaded(),
    ]);

    expect(langMod.isLanguagesCatalogLoaded()).toBe(true);
    expect(langMod.LANGUAGE_FAMILIES).toHaveLength(6);
    expect(langMod.INDIGENOUS_LINGUA_FRANCAS).toHaveLength(8);
    expect(langMod.COMPARATIVE_LANGUAGES).toHaveLength(8);
    expect(langMod.LANGUAGE_FAMILIES.some((f) => f.id === 'niger-congo')).toBe(true);
    expect(langMod.INDIGENOUS_LINGUA_FRANCAS.find((l) => l.motherTongueId === 'oromo')?.nativeName).toBe('Afaan Oromoo');
    expect(langMod.COMPARATIVE_LANGUAGES.some((l) => l.id === 'swahili')).toBe(true);

    expect(mapsMod.isAfriataExplorerMapsLoaded()).toBe(true);
    expect(Object.keys(mapsMod.RAW_SVG_ENTITY_MAP)).toHaveLength(16);
    expect(Object.keys(mapsMod.COUNTRY_TO_GEO_ID_MAP)).toHaveLength(65);
    expect(Object.keys(mapsMod.HISTORICAL_REGION_COUNTRY_MAP)).toHaveLength(8);
    expect(mapsMod.getGeoCountryId('Nigeria')).toBe('geo--country--Nigeria--ng');
    expect(mapsMod.getGeoCountryId('Côte d’Ivoire')).toBe('geo--country--Cote-Divoire--ci');
  });

  it('hydrates spatialMineralNodes lazily and verifies 15-locale offline brief labels & src.*.coverage parity', async () => {
    const mineralMod = await import('../data/spatialMineralNodes');
    const mineralJson = fs.readFileSync(path.join(DATA_DIR, 'spatialMineralNodes.json'), 'utf8');

    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const fileName = path.basename(urlStr.split('?')[0].split('#')[0]);
      if (fileName === 'spatialMineralNodes.json') {
        return new Response(mineralJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      return new Response('Not found', { status: 404 });
    }));

    await mineralMod.ensureSpatialMineralNodesLoaded();
    expect(mineralMod.isSpatialMineralNodesLoaded()).toBe(true);
    expect(mineralMod.SPATIAL_MINERAL_NODES).toHaveLength(12);
    for (const node of mineralMod.SPATIAL_MINERAL_NODES) {
      expect(node.svgX).toBeGreaterThan(0);
      expect(node.svgX).toBeLessThan(5796);
      expect(node.svgY).toBeGreaterThan(0);
      expect(node.svgY).toBeLessThan(5867);
    }

    const localesDir = path.resolve(process.cwd(), 'src', 'i18n', 'locales');
    const localeFiles = fs.readdirSync(localesDir).filter((f) => f.endsWith('.json')).sort();
    expect(localeFiles).toHaveLength(15);
    for (const file of localeFiles) {
      const dict = JSON.parse(fs.readFileSync(path.join(localesDir, file), 'utf8')) as Record<string, string>;
      expect(dict['country.offline_brief_label']?.trim().length, `${file} missing country.offline_brief_label`).toBeGreaterThan(0);
    }

    const indEn = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'src', 'i18n', 'content', 'indicators', 'en.json'), 'utf8')
    ) as Record<string, string>;
    const srcCoverageKeys = Object.keys(indEn).filter((k) => k.startsWith('src.') && k.endsWith('.coverage'));
    expect(srcCoverageKeys).toHaveLength(10);
    const dataSourceBadgeSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'DataSourceBadge.tsx'),
      'utf8'
    );
    expect(dataSourceBadgeSrc).toContain("useLocaleNamespace('indicators')");
    expect(dataSourceBadgeSrc).toContain('indNs(`src.${source.id}.coverage`');
  });

  it('hydrates sahelCorridorStations & molecularDivergenceNodes lazily and verifies 15-locale metadata label parity', async () => {
    const sahelMod = await import('../data/sahelCorridorStations');
    const molMod = await import('../data/molecularDivergenceNodes');
    const sahelJson = fs.readFileSync(path.join(DATA_DIR, 'sahelCorridorStations.json'), 'utf8');
    const molJson = fs.readFileSync(path.join(DATA_DIR, 'molecularDivergenceNodes.json'), 'utf8');

    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const fileName = path.basename(urlStr.split('?')[0].split('#')[0]);
      if (fileName === 'sahelCorridorStations.json') {
        return new Response(sahelJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      if (fileName === 'molecularDivergenceNodes.json') {
        return new Response(molJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      return new Response('Not found', { status: 404 });
    }));

    await Promise.all([
      sahelMod.ensureSahelCorridorStationsLoaded(),
      molMod.ensureMolecularDivergenceNodesLoaded(),
    ]);

    expect(sahelMod.isSahelCorridorStationsLoaded()).toBe(true);
    expect(sahelMod.SAHEL_CORRIDOR_STATIONS).toHaveLength(10);
    expect(molMod.isMolecularDivergenceNodesLoaded()).toBe(true);
    expect(molMod.MOLECULAR_DIVERGENCE_NODES).toHaveLength(5);

    const editorialDir = path.resolve(process.cwd(), 'src', 'i18n', 'content', 'editorial');
    const editorialFiles = fs.readdirSync(editorialDir).filter((f) => f.endsWith('.json')).sort();
    expect(editorialFiles).toHaveLength(15);

    const requiredKeys = [
      'cm_layer.rank_1_africa',
      'cm_layer.rank_1_global',
      'cm_layer.rank_1_global3',
      'cm_layer.rank_1_hardrock',
      'cm_layer.rank_1_lithium',
      'cm_layer.rank_1_res2',
      'cm_layer.rank_2_africa',
      'cm_layer.rank_2_cobalt',
      'cm_layer.rank_top5',
      'country_meta.geo_coastal',
      'country_meta.geo_island',
      'country_meta.geo_landlocked',
      'country_meta.income_high',
      'country_meta.income_low',
      'country_meta.income_lower_mid',
      'country_meta.income_upper_mid',
      'provenance_ui.obs_conflicting',
      'provenance_ui.obs_derived',
      'provenance_ui.obs_disputed',
      'provenance_ui.obs_estimated',
      'provenance_ui.obs_forecast',
      'provenance_ui.obs_imputed',
      'provenance_ui.obs_not_available',
      'provenance_ui.obs_not_covered',
      'provenance_ui.obs_observed',
      'provenance_ui.obs_suppressed',
      'provenance_ui.tier_1',
      'provenance_ui.tier_2',
      'provenance_ui.tier_3',
    ];

    for (const file of editorialFiles) {
      const dict = JSON.parse(fs.readFileSync(path.join(editorialDir, file), 'utf8')) as Record<string, string>;
      for (const key of requiredKeys) {
        expect(dict[key]?.trim().length, `${file} missing ${key}`).toBeGreaterThan(0);
      }
    }

    const cmSrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'components', 'cartography', 'CriticalMineralsMapLayer.tsx'), 'utf8');
    expect(cmSrc).toContain('AFRICAN_RANK_KEY');
    expect(cmSrc).toContain("<title>{e('cm_layer.node_aria'");

    const badgeSrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'components', 'DataSourceBadge.tsx'), 'utf8');
    expect(badgeSrc).toContain('RELIABILITY_TIER_KEY');
    expect(badgeSrc).toContain('OBSERVATION_STATUS_KEY');

    const overviewSrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'components', 'country', 'CountryOverviewTab.tsx'), 'utf8');
    expect(overviewSrc).toContain('INCOME_LEVEL_KEY');
    expect(overviewSrc).toContain('GEO_TYPE_KEY');
  });
});
