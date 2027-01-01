import crypto from 'node:crypto';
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

  it('hydrates historicalEntityPronunciations & seasonalHydroMetrics lazily and verifies 15-locale government, Sahel & mineral app parity', async () => {
    const pronMod = await import('../data/historicalEntityPronunciations');
    const hydroMod = await import('../services/oceanHydrodynamicsService');
    const pronJson = fs.readFileSync(path.join(DATA_DIR, 'historicalEntityPronunciations.json'), 'utf8');
    const hydroJson = fs.readFileSync(path.join(DATA_DIR, 'seasonalHydroMetrics.json'), 'utf8');

    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const fileName = path.basename(urlStr.split('?')[0].split('#')[0]);
      if (fileName === 'historicalEntityPronunciations.json') {
        return new Response(pronJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      if (fileName === 'seasonalHydroMetrics.json') {
        return new Response(hydroJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      return new Response('Not found', { status: 404 });
    }));

    expect(Object.keys(hydroMod.HYDRO_SEASON_PHYSICS)).toEqual(['q1', 'q2', 'q3', 'q4']);

    await Promise.all([
      pronMod.ensureHistoricalPronunciationsLoaded(),
      hydroMod.ensureSeasonalHydroMetricsLoaded(),
    ]);

    expect(pronMod.isHistoricalPronunciationsLoaded()).toBe(true);
    expect(Object.keys(pronMod.HISTORICAL_ENTITY_PRONUNCIATIONS)).toHaveLength(12);
    expect(pronMod.HISTORICAL_ENTITY_PRONUNCIATIONS['mansa-musa']?.name).toBe('Mansa Musa');

    expect(hydroMod.isSeasonalHydroMetricsLoaded()).toBe(true);
    expect(Object.keys(hydroMod.SEASONAL_HYDRO_METRICS)).toEqual(['q1', 'q2', 'q3', 'q4']);
    for (const q of ['q1', 'q2', 'q3', 'q4'] as const) {
      expect(hydroMod.SEASONAL_HYDRO_METRICS[q]?.speedFactor).toBe(hydroMod.HYDRO_SEASON_PHYSICS[q].speedFactor);
      expect(hydroMod.SEASONAL_HYDRO_METRICS[q]?.tastCorrelations.windSpeedDisplay).toBeTruthy();
    }

    const editorialDir = path.resolve(process.cwd(), 'src', 'i18n', 'content', 'editorial');
    const editorialFiles = fs.readdirSync(editorialDir).filter((f) => f.endsWith('.json')).sort();
    expect(editorialFiles).toHaveLength(15);

    const wave47Keys = [
      'cm_layer.app_cod_co',
      'cm_layer.app_cod_cu',
      'cm_layer.app_cod_li',
      'cm_layer.app_gin_al',
      'cm_layer.app_mar_co',
      'cm_layer.app_mdg_ni',
      'cm_layer.app_moz_c',
      'cm_layer.app_nam_u',
      'cm_layer.app_zaf_mn',
      'cm_layer.app_zaf_pt',
      'cm_layer.app_zmb_cu',
      'cm_layer.app_zwe_li',
      'country_meta.gov_abs_monarchy',
      'country_meta.gov_const_monarchy',
      'country_meta.gov_disputed_sadr',
      'country_meta.gov_fed_parl_rep',
      'country_meta.gov_fed_pres_rep',
      'country_meta.gov_islamic_rep',
      'country_meta.gov_parl_rep',
      'country_meta.gov_parl_rep_trans',
      'country_meta.gov_pres_rep',
      'country_meta.gov_semi_pres_rep',
      'country_meta.gov_trans_pres_rep',
      'country_meta.gov_trans_rep',
      'country_meta.gov_trans_sov_council',
      'country_meta.gov_unitary_pres_rep',
      'sahel.rain_aug_sep',
      'sahel.rain_jul_sep',
      'sahel.rain_jun_oct',
      'sahel.rain_jun_sep',
      'sahel.rain_jun_sep_kiremt',
      'sahel.rain_may_sep',
      'sahel.rain_oct_feb_sporadic',
      'sahel.vuln_aridity',
      'sahel.vuln_erosion',
      'sahel.vuln_rainfall',
      'sahel.vuln_transhumance',
    ];

    for (const file of editorialFiles) {
      const dict = JSON.parse(fs.readFileSync(path.join(editorialDir, file), 'utf8')) as Record<string, string>;
      for (const key of wave47Keys) {
        expect(dict[key]?.trim().length, `${file} missing ${key}`).toBeGreaterThan(0);
      }
    }

    const overviewSrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'components', 'country', 'CountryOverviewTab.tsx'), 'utf8');
    expect(overviewSrc).toContain('GOVERNMENT_TYPE_KEY');

    const sahelSrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'components', 'heritage', 'SahelCorridorSimulator.tsx'), 'utf8');
    expect(sahelSrc).toContain('RAINY_SEASON_KEY');
    expect(sahelSrc).toContain('VULNERABILITY_FACTOR_KEY');

    const cmSrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'components', 'cartography', 'CriticalMineralsMapLayer.tsx'), 'utf8');
    expect(cmSrc).toContain('STRATEGIC_APP_KEY');
  });

  it('hydrates COASTAL_ANCHORS lazily, subscribes BlocMemberStatesGrid, and verifies 15-locale Wave 48 editorial keys and lookup helpers', async () => {
    const geomDir = path.resolve(process.cwd(), 'src', 'components', 'slaveVoyages');
    const geoJson = fs.readFileSync(path.join(geomDir, 'atlanticMapGeometryData.json'), 'utf8');
    const neJson = fs.readFileSync(path.join(geomDir, 'atlanticNaturalEarthPaths.json'), 'utf8');

    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const fileName = path.basename(urlStr.split('?')[0].split('#')[0]);
      if (fileName === 'atlanticMapGeometryData.json') {
        return new Response(geoJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      if (fileName === 'atlanticNaturalEarthPaths.json') {
        return new Response(neJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      return new Response('Not found', { status: 404 });
    }));

    const geomMod = await import('../components/slaveVoyages/atlanticMapGeometry');
    const flowCfg = await import('../components/slaveVoyages/atlanticFlowMapConfig');
    const metaI18n = await import('../data/countryMetadataI18n');
    const weatherMod = await import('../services/weatherService');
    const presetsMod = await import('../components/africaMap/africaMapPresets');

    await geomMod.ensureAtlanticPathsLoaded();
    expect(geomMod.COASTAL_ANCHORS).toHaveLength(20);
    expect(flowCfg.COASTAL_ANCHORS).toBe(geomMod.COASTAL_ANCHORS);

    const blocGridSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'blocs', 'BlocMemberStatesGrid.tsx'),
      'utf8'
    );
    expect(blocGridSrc).toContain('useCountryHeaderDataLoaded()');
    expect(blocGridSrc).toContain('GOVERNMENT_TYPE_KEY');

    // Verify all 131 Wave 48 editorial keys are non-empty across all 15 locales
    const wave48Keys = [
      'cm_layer.cat_battery_ev',
      'cm_layer.cat_precious',
      ...Object.values(metaI18n.MINERAL_STRATEGIC_APP_KEY).filter((k) => k.startsWith('cm_layer.min_app_')),
      ...Object.values(metaI18n.GOVERNMENT_TYPE_KEY),
      ...Object.values(metaI18n.UN_STATUS_KEY),
      ...Object.values(metaI18n.HARMATTAN_INTENSITY_KEY),
      ...Object.values(weatherMod.WMO_CODE_KEY),
      'weather_wmo.unknown',
      ...Array.from(
        new Set(
          Object.values(flowCfg.FLOW_REGION_KEY).map((k) => `flw.${k}`)
        )
      ),
      'flw.vol_arrivals',
      'flw.vol_captives',
      'flw.vol_casa_dos_escravos',
      'flw.vol_primary_british_port',
      'flw.vol_primary_french_port',
      'thematic_card.badge_campus',
      'thematic_card.badge_hospital',
      'thematic_card.badge_infra_artery',
      'thematic_card.badge_landing_hub',
      'thematic_card.badge_security',
      'thematic_card.badge_subsea_cable',
      'thematic_card.cat_biosphere',
      'thematic_card.cat_campus',
      'thematic_card.cat_hospital',
      'thematic_card.cat_peace_security',
      'thematic_card.cat_telecom_gateway',
      'thematic_card.cat_telecom_optics',
      'thematic_card.cat_unesco_cultural',
      'thematic_card.name_landing_station',
      'thematic_card.stat_bandwidth',
      'thematic_card.stat_conflict_intensity',
      'thematic_card.stat_event_count_12m',
      'thematic_card.stat_fatalities_12m',
      'thematic_card.stat_humanitarian_impact',
      'thematic_card.stat_key_actors',
      'thematic_card.stat_key_operator',
      'thematic_card.stat_peacekeeping_mission',
      'thematic_card.stat_protected_area',
      'thematic_card.stat_status',
      'thematic_card.stat_subsea_systems',
      'thematic_card.stat_unesco_criteria',
      'thematic_card.sub_bandwidth_cap',
      'thematic_card.sub_cable_route',
      'thematic_card.sub_inscribed',
      'thematic_card.val_armed_events',
      'thematic_card.val_reported',
    ];

    const editorialDir = path.resolve(process.cwd(), 'src', 'i18n', 'content', 'editorial');
    const editorialFiles = fs.readdirSync(editorialDir).filter((f) => f.endsWith('.json')).sort();
    expect(editorialFiles).toHaveLength(15);
    for (const file of editorialFiles) {
      const dict = JSON.parse(fs.readFileSync(path.join(editorialDir, file), 'utf8')) as Record<string, string>;
      for (const key of wave48Keys) {
        expect(dict[key]?.trim().length, `${file} missing ${key}`).toBeGreaterThan(0);
      }
    }

    // Verify WMO lookup, coastal localization, and thematic card translator behavior
    expect(weatherMod.resolveWmoConditionTranslationKey(2, 'Partly Cloudy')).toBe('weather_wmo.2');
    expect(weatherMod.resolveWmoConditionTranslationKey(999, undefined)).toBe('weather_wmo.unknown');

    const mockFl = (k: string) => {
      if (k === 'reg_gold_coast') return 'Côte de l’Or';
      if (k === 'vol_captives') return '{count} captifs';
      if (k === 'vol_primary_french_port') return 'Principal port négrier français';
      return `flw.${k}`;
    };
    expect(flowCfg.localizeFlowRegion('Gold Coast', mockFl)).toBe('Côte de l’Or');
    expect(flowCfg.localizeCoastalVolume('1.21M captives', mockFl)).toBe('1.21M captifs');
    expect(flowCfg.localizeCoastalVolume('Primary French Slave Port', mockFl)).toBe('Principal port négrier français');

    const mockThematicEd = (k: string) => {
      if (k === 'thematic_card.badge_landing_hub') return 'FR Hub';
      if (k === 'thematic_card.cat_telecom_gateway') return 'Passerelle';
      if (k === 'thematic_card.name_landing_station') return 'Station {city}';
      if (k === 'thematic_card.sub_bandwidth_cap') return '{iso} • {tbps} Tbps';
      return k;
    };
    const landingCard = presetsMod.getThematicItemDisplay(
      {
        city: 'Lagos',
        countryIso3: 'NGA',
        totalBandwidthTbps: 340,
        cablesConnected: ['Equiano'],
        status: 'Operational',
        operator: 'MainOne',
        description: 'Gateway',
        lat: 6.45,
        lng: 3.39,
      } as never,
      (v) => String(v),
      mockThematicEd
    );
    expect(landingCard.badge).toBe('FR Hub');
    expect(landingCard.category).toBe('Passerelle');
    expect(landingCard.name).toBe('Station Lagos');
  });

  it('hydrates entityBlocsDetails lazily, enforces inline exclusion and offline pinning, and verifies 15-locale Wave 49 keys and helpers', async () => {
    const detailsJson = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'data', 'entityBlocsDetails.json'),
      'utf8'
    );

    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const fileName = path.basename(urlStr.split('?')[0].split('#')[0]);
      if (fileName === 'entityBlocsDetails.json') {
        return new Response(detailsJson, { status: 200, headers: { 'content-type': 'application/json' } });
      }
      return new Response('Not found', { status: 404 });
    }));

    const blocsMod = await import('../data/entityBlocs');
    const flowCfg = await import('../components/slaveVoyages/atlanticFlowMapConfig');
    const metaI18n = await import('../data/countryMetadataI18n');
    const presetsMod = await import('../components/africaMap/africaMapPresets');

    // Structural metadata is synchronously present before hydration
    expect(Object.keys(blocsMod.ENTITY_BLOCS)).toHaveLength(21);
    expect(blocsMod.ENTITY_BLOCS.ECOWAS.memberIso3s).toHaveLength(15);

    await blocsMod.ensureEntityBlocsLoaded();
    expect(blocsMod.isEntityBlocsLoaded()).toBe(true);
    expect(blocsMod.ENTITY_BLOCS.ECOWAS.description.length).toBeGreaterThan(20);
    expect(blocsMod.ENTITY_BLOCS.ECOWAS.headquarters).toBeTruthy();
    expect(blocsMod.ENTITY_BLOCS.ECOWAS.establishedYear).toBeTypeOf('number');

    const viteCfg = fs.readFileSync(path.resolve(process.cwd(), 'vite.config.ts'), 'utf8');
    expect(viteCfg).toContain("endsWith('/data/entityBlocsDetails.json')");

    const offlinePinSrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'utils', 'offlineArchivePin.ts'), 'utf8');
    expect(offlinePinSrc).toContain("'entityBlocsDetails'");
    expect(offlinePinSrc).toContain('ensureEntityBlocsLoaded()');

    // Trade wind localization + empty string fallback guard
    const mockWindFl = (k: string) => {
      if (k === 'wind_northeast_trades_name') return 'Alizés du Nord-Est';
      if (k === 'wind_northeast_trades_desc') return 'Soufflant vers les Caraïbes';
      if (k === 'wind_canaries_current_name') return '';
      return `flw.${k}`;
    };
    expect(
      flowCfg.localizeTradeWindName({ id: 'northeast_trades', name: 'Northeast Trade Winds' }, mockWindFl)
    ).toBe('Alizés du Nord-Est');
    expect(
      flowCfg.localizeTradeWindDesc({ id: 'northeast_trades', description: 'Fallback desc' }, mockWindFl)
    ).toBe('Soufflant vers les Caraïbes');
    expect(
      flowCfg.localizeTradeWindName({ id: 'canaries_current', name: 'Canaries Current' }, mockWindFl)
    ).toBe('Canaries Current');

    // All 9 thematic deck items carry labelKey & badgeKey
    expect(presetsMod.THEMATIC_DECK_ITEMS).toHaveLength(9);
    for (const item of presetsMod.THEMATIC_DECK_ITEMS) {
      expect(item.labelKey).toMatch(/^thematic_deck\.[^.]+_label$/);
      expect(item.badgeKey).toMatch(/^thematic_deck\.[^.]+_badge$/);
    }

    // getThematicItemDisplay localizes conflict intensity, landing station status, and node category
    const mockCardEd = (k: string, fallback?: string) => {
      if (k === 'thematic_card.intensity_critical') return 'CRITIQUE';
      if (k === 'thematic_card.status_operational') return 'Opérationnel';
      if (k === 'thematic_card.cat_energy_infra') return 'Énergie & Infrastructures';
      return fallback ?? k;
    };
    const conflictCard = presetsMod.getThematicItemDisplay(
      {
        name: 'Test Front',
        countryName: 'Sudan',
        category: 'battle',
        categoryLabel: 'Armed Battles',
        intensity: 'critical',
        fatalities12M: 100,
        eventCount12M: 10,
        actorsInvolved: ['Actor A'],
        humanitarianImpact: 'High',
        description: 'Desc',
        source: 'ACLED',
        color: '#ef4444',
      } as never,
      (v) => String(v),
      mockCardEd
    );
    expect(conflictCard.badge).toContain('[CRITIQUE]');
    expect(conflictCard.stats[0].value).toBe('CRITIQUE');

    const landingCard = presetsMod.getThematicItemDisplay(
      {
        city: 'Lagos',
        countryIso3: 'NGA',
        totalBandwidthTbps: 340,
        cablesConnected: ['Equiano'],
        status: 'Operational',
        operator: 'MainOne',
        description: 'Gateway',
        lat: 6.45,
        lng: 3.39,
      } as never,
      (v) => String(v),
      mockCardEd
    );
    expect(landingCard.stats[2].value).toBe('Opérationnel');

    const pulseCard = presetsMod.getThematicItemDisplay(
      {
        badge: 'Energy',
        subtitle: 'Ethiopia',
        category: 'energy_infra',
        name: 'GERD',
        description: 'Hydro',
        stats: [],
        source: 'AKP',
        color: '#0284c7',
      } as never,
      (v) => String(v),
      mockCardEd
    );
    expect(pulseCard.category).toBe('ÉNERGIE & INFRASTRUCTURES');

    // Verify all 10 mineral refining ambition keys and all 71 Wave 49 editorial keys across 15 locales
    expect(Object.keys(metaI18n.MINERAL_REFINING_AMBITION_KEY)).toHaveLength(10);
    const wave49Keys = [
      ...Object.values(metaI18n.MINERAL_REFINING_AMBITION_KEY),
      ...Object.values(metaI18n.THEMATIC_INTENSITY_KEY),
      ...Object.values(metaI18n.THEMATIC_CATEGORY_KEY),
      ...Object.values(metaI18n.AKP_INFRA_TYPE_KEY),
      ...Object.values(metaI18n.AKP_PROT_DESIGNATION_KEY),
      ...Object.values(metaI18n.AKP_PROT_CATEGORY_KEY),
      ...Object.values(metaI18n.UNESCO_CATEGORY_KEY),
      'thematic_card.status_operational',
      ...presetsMod.THEMATIC_DECK_ITEMS.flatMap((i) => [i.labelKey, i.badgeKey]),
      'flw.reg_windward_coast',
      ...Object.values(flowCfg.TRADE_WIND_KEY).flatMap((base) => [`flw.${base}_name`, `flw.${base}_desc`]),
      'ports_map.graticule_equator',
      'ports_map.graticule_prime_meridian',
      'ports_map.vec_agulhas',
      'ports_map.vec_benguela',
      'ports_map.vec_canary',
      'ports_map.vec_guinea',
      'ports_map.vec_ne_trades',
    ];
    expect(new Set(wave49Keys).size).toBe(71);

    const editorialDir = path.resolve(process.cwd(), 'src', 'i18n', 'content', 'editorial');
    const editorialFiles = fs.readdirSync(editorialDir).filter((f) => f.endsWith('.json')).sort();
    expect(editorialFiles).toHaveLength(15);
    for (const file of editorialFiles) {
      const dict = JSON.parse(fs.readFileSync(path.join(editorialDir, file), 'utf8')) as Record<string, string>;
      for (const key of wave49Keys) {
        expect(dict[key]?.trim().length, `${file} missing ${key}`).toBeGreaterThan(0);
      }
    }
  });

  it('Wave 50: splits observation generators, dynamically imports expandedIndicators, and lazy-loads heavy map overlays', async () => {
    const extObsMod = await import('../data/externalApisObservations');
    const wbObsMod = await import('../data/worldBankObservations');
    const extMod = await import('../data/externalApisIngestion');
    const wbMod = await import('../data/worldBankComprehensiveData');
    const typesMod = await import('../components/thematic/thematicOverlayTypes');

    expect(typeof extObsMod.generateExternalApisObservations).toBe('function');
    expect(typeof wbObsMod.generateAllWorldBankObservations).toBe('function');
    expect('generateExternalApisObservations' in extMod).toBe(false);
    expect('generateAllWorldBankObservations' in wbMod).toBe(false);
    expect(typesMod.DEFAULT_LAYER_VISIBILITY.subseaCables).toBe(true);

    // Deterministic generator sanity check (no observed default leakage)
    const extSample = extObsMod.generateExternalApisObservations([{ id: 'GHA', name: 'Ghana' }], new Set());
    expect(extSample.length).toBeGreaterThan(50);
    expect(extSample.every((o) => o.status !== 'observed')).toBe(true);

    const wbSample = wbObsMod.generateAllWorldBankObservations([{ id: 'ZZZ' }], new Set());
    expect(wbSample.length).toBeGreaterThan(40);
    expect(wbSample.every((o) => o.status === 'derived')).toBe(true);

    const storeSrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'data', 'atlas-store.ts'), 'utf8');
    expect(storeSrc).toContain("import('./worldBankObservations')");
    expect(storeSrc).toContain("import('./externalApisObservations')");
    expect(storeSrc).toContain("import('./expandedIndicators')");
    expect(storeSrc).not.toMatch(/from\s+['"]\.\/expandedIndicators['"]/);

    const canvasSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'africaMap', 'AfricaMapSvgCanvas.tsx'),
      'utf8'
    );
    const mapSrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'components', 'AfricaMap.tsx'), 'utf8');
    const overlaysSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'map', 'AfricaMapFinalOverlays.tsx'),
      'utf8'
    );
    const cmSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'cartography', 'CriticalMineralsMapLayer.tsx'),
      'utf8'
    );

    expect(canvasSrc).toContain('lazyWithRetry(');
    expect(canvasSrc).toContain('CriticalMineralsMapLayer');
    expect(mapSrc).toContain("lazyWithRetry(\n  () => import('./cartography/CriticalMineralsMapLayer')");
    expect(overlaysSrc).toContain('lazyWithRetry(');
    expect(overlaysSrc).toContain('ThematicOverlaysLayer');
    expect(cmSrc).toContain('export default CriticalMineralsMapLayer;');
  });

  it('Wave 51: defers atlas source/indicator prose into atlasRawSupplementary.json and lazy-loads ClimateEcologySection', async () => {
    const sup = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'src', 'data', 'atlasRawSupplementary.json'), 'utf8')
    ) as {
      sourceCoverageSummaries?: Record<string, string>;
      indicatorDefinitions?: Record<string, string>;
    };
    const rawMod = await import('../data/atlas-raw-data');

    expect(Object.keys(sup.sourceCoverageSummaries || {})).toHaveLength(10);
    expect(Object.keys(sup.indicatorDefinitions || {})).toHaveLength(61);
    expect(rawMod.DATA_SOURCES).toHaveLength(10);
    expect(rawMod.INDICATOR_CATALOG).toHaveLength(61);

    for (const src of rawMod.DATA_SOURCES) {
      expect(sup.sourceCoverageSummaries?.[src.id]?.trim().length, `missing coverageSummary for ${src.id}`).toBeGreaterThan(0);
    }
    for (const ind of rawMod.INDICATOR_CATALOG) {
      expect(sup.indicatorDefinitions?.[ind.id]?.trim().length, `missing definition for ${ind.id}`).toBeGreaterThan(0);
    }

    const rawSrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'data', 'atlas-raw-data.ts'), 'utf8');
    expect(rawSrc).toContain('sourceCoverageSummaries');
    expect(rawSrc).toContain('indicatorDefinitions');
    expect(rawSrc).toContain("definition: ''");

    const climateSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'ClimateEcologySection.tsx'),
      'utf8'
    );
    const countrySrc = fs.readFileSync(path.resolve(process.cwd(), 'src', 'views', 'CountryView.tsx'), 'utf8');
    expect(climateSrc).toContain('export default ClimateEcologySection;');
    expect(countrySrc).not.toMatch(/^import\s+\{\s*ClimateEcologySection\s*\}\s+from/m);
    expect(countrySrc).toContain("import('../components/ClimateEcologySection')");
    expect(countrySrc).toContain('lazyWithRetry(');
  });

  it('Wave 52: defers AKP metric prose, lazy-loads CulturalEconomicPillars heavy sections, guards empty hydration prose, and tightens JS ceiling', () => {
    const akpJson = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'src', 'data', 'akpDatasetsData.json'), 'utf8')
    ) as { metricProse?: Record<string, { source?: string; description?: string }> };
    const entries = Object.entries(akpJson.metricProse || {});
    expect(entries).toHaveLength(21);
    for (const [id, prose] of entries) {
      expect(prose.source?.trim().length, `missing AKP source for ${id}`).toBeGreaterThan(0);
      expect(prose.description?.trim().length, `missing AKP description for ${id}`).toBeGreaterThan(0);
    }

    const culturalSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'thematicPillars', 'CulturalEconomicPillars.tsx'),
      'utf8'
    );
    expect(culturalSrc).toContain('lazyWithRetry(');
    expect(culturalSrc).toContain("import('../EntityBlocsBrowser')");
    expect(culturalSrc).toContain("import('../RegionalAfcftaTradeSection')");
    expect(culturalSrc).toContain("import('../RegionalEcologySection')");
    expect(culturalSrc).toContain("import('../RegionalPowerPoolsSection')");
    expect(culturalSrc).toContain("import('../ClimateEcologySection')");

    const badgeSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'DataSourceBadge.tsx'),
      'utf8'
    );
    const analyticsSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'views', 'AnalyticsView.tsx'),
      'utf8'
    );
    expect(badgeSrc).toContain('return coverageText ? (');
    expect(analyticsSrc).toContain('return defText ? (');

    const budget = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'perf', 'budget.json'), 'utf8')
    ) as { ceilings: { totalJsRawMB: number } };
    expect(budget.ceilings.totalJsRawMB).toBeLessThanOrEqual(4.6);
  });

  it('Wave 53: splits PhysicalHumanPillars and CulturalEconomicPillars lazily and guards AKP tooltip hydration', () => {
    const bottomSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'ThematicPillarBottomSection.tsx'),
      'utf8'
    );
    const physSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'thematicPillars', 'PhysicalHumanPillars.tsx'),
      'utf8'
    );
    const cultSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'thematicPillars', 'CulturalEconomicPillars.tsx'),
      'utf8'
    );
    const toolbarSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src', 'components', 'africaMap', 'AfricaMapHeaderToolbar.tsx'),
      'utf8'
    );

    expect(bottomSrc).toContain('lazyWithRetry(');
    expect(bottomSrc).toContain("import('./thematicPillars/PhysicalHumanPillars')");
    expect(bottomSrc).toContain("import('./thematicPillars/CulturalEconomicPillars')");
    expect(physSrc).toContain('export default PhysicalHumanPillarSwitch;');
    expect(cultSrc).toContain('export default CulturalEconomicPillarSwitch;');
    expect(toolbarSrc).toContain("title={m.source ? `${m.label} — ${mht('src_label')} ${m.source}` : m.label}");
  });

  it('Wave 54: lazy-splits non-default view panels, guards HeritageView empty state, and pins remaining deferred JSONs', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const slaveSrc = read('src', 'views', 'SlaveTradeView.tsx');
    expect(slaveSrc).toContain('lazyWithRetry(');
    expect(slaveSrc).toContain("import('../components/slaveVoyages/SlaveTradeScholarshipSection')");

    const heritageSrc = read('src', 'views', 'HeritageView.tsx');
    expect(heritageSrc).toContain("import('../components/heritage/EcologicalBiomeSlidePanel')");
    expect(heritageSrc).toContain("import('../components/heritage/HeritageDirectoryGrid')");
    expect(heritageSrc).toContain("import('../components/heritage/HeritageXmlModal')");
    expect(heritageSrc).toContain('useUnescoHeritageSitesLoaded()');
    expect(heritageSrc).toContain('!hasCustomXml && !unescoLoaded && unescoSites.length === 0');
    expect(read('src', 'components', 'heritage', 'EcologicalBiomeSlidePanel.tsx')).toContain(
      'export default EcologicalBiomeSlidePanel;'
    );

    const langSrc = read('src', 'views', 'LanguagesView.tsx');
    expect(langSrc).toContain("import('../components/languages/LinguisticTypologyComparator')");
    expect(langSrc).toContain("import('../components/languages/LanguagesCountriesMatrix')");
    expect(langSrc).toContain("import('../components/languages/LanguagesTypologyLab')");
    expect(read('src', 'components', 'languages', 'LinguisticTypologyComparator.tsx')).toContain(
      'export default LinguisticTypologyComparator;'
    );

    const pinSrc = read('src', 'utils', 'offlineArchivePin.ts');
    for (const pat of [
      'nauticalPortsData',
      'afriataExplorerMaps',
      'languagesCatalogData',
      'staticAfricanAudioClips',
      'reportsDataSummaries',
      'markdownReportsManifestExtras',
      'methodologyDossierDetails',
      'organizationMetadata',
      'storytellingGallerySlides',
      'notebookSampleTemplates',
    ]) {
      expect(pinSrc).toContain(pat);
    }
    expect(read('src', 'data', 'reportsDataLoader.ts')).toContain('export async function ensureManifestExtrasLoaded');
    expect(read('src', 'components', 'OrganizationLogo.tsx')).toContain('export const ensureOrgMetadataLoaded');
  });

  it('Wave 55: lazy-loads AnalyticsView non-default tabs, guards LanguagesView empty states, and verifies res.ok in warmDeferredJson', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const analyticsSrc = read('src', 'views', 'AnalyticsView.tsx');
    expect(analyticsSrc).toContain('lazyWithRetry(');
    expect(analyticsSrc).toContain("import('../components/analytics/AnalyticsTimeSeriesTab')");
    expect(analyticsSrc).toContain("import('../components/analytics/AnalyticsCorrelationTab')");

    const langSrc = read('src', 'views', 'LanguagesView.tsx');
    expect(langSrc).toContain('const languagesCatalogLoaded = useLanguagesCatalogLoaded();');
    expect(langSrc).toContain('!languagesCatalogLoaded && LANGUAGE_FAMILIES.length === 0');
    expect(langSrc).toContain('!languagesCatalogLoaded && INDIGENOUS_LINGUA_FRANCAS.length === 0');

    const pinHelpersSrc = read('src', 'utils', 'offlineArchiveHelpers.ts');
    expect(pinHelpersSrc).toContain('export async function warmDeferredJson(');
    expect(pinHelpersSrc).toContain('if (!res.ok)');
    const pinSrc = read('src', 'utils', 'offlineArchivePin.ts');
    expect(pinSrc).toContain('warmDeferredJson(');
  });

  it('Wave 56: consolidates tiny data-* Rollup chunks, guards CountryView language/ethnic hydration & CountrySecondaryTabs null metrics, and lazy-splits XML parser', async () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const viteCfg = read('vite.config.ts');
    for (const chunkName of [
      'data-akp-overlays',
      'data-regional-atlas',
      'data-cartography-stores',
      'data-culture-stores',
    ]) {
      expect(viteCfg).toContain(`return '${chunkName}';`);
    }

    const countrySrc = read('src', 'views', 'CountryView.tsx');
    expect(countrySrc).toContain('void ensureMotherTonguesAudioLoaded();');
    expect(countrySrc).toContain('void ensureEthnicToCountryMapLoaded();');

    const tabsSrc = read('src', 'components', 'country', 'CountrySecondaryTabs.tsx');
    expect(tabsSrc).not.toMatch(/\|\|\s*(?:4\.2|-0\.8|63|38\.5|98\.4)\b/);
    expect(tabsSrc).toContain("Number.isFinite(val) ? '—'");

    const akpMod = await import('../data/akpThematicOverlays');
    expect(Object.keys(akpMod.METRIC_COLOR_PALETTES)).toHaveLength(21);
    expect(akpMod.METRIC_COLOR_PALETTES['NY.GDP.MKTP.CD'].stops).toHaveLength(4);

    const heritageSrc = read('src', 'views', 'HeritageView.tsx');
    expect(heritageSrc).not.toMatch(
      /import\s*\{[^}]*parseUnescoXmlRows[^}]*\}\s*from\s*['"]\.\.\/data\/unescoHeritageRegistry['"]/
    );
    expect(heritageSrc).toContain("import('../data/unescoXmlParser')");
  });

  it('Wave 57: lazy-splits OverviewView perspectives & LanguagesView lingua francas, eliminates null/pre-hydration flashes, and deduplicates REGION_KEY_MAP', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const overviewPerspSrc = read('src', 'components', 'overview', 'OverviewPerspectivesTabs.tsx');
    expect(overviewPerspSrc).toContain('export const OverviewPerspectivesTabs');
    expect(overviewPerspSrc).toContain('export default OverviewPerspectivesTabs;');

    const overviewSrc = read('src', 'views', 'OverviewView.tsx');
    expect(overviewSrc).toContain('lazyWithRetry(');
    expect(overviewSrc).toContain("import('../components/overview/OverviewPerspectivesTabs')");
    expect(overviewSrc).not.toContain('+3.8% Real');

    const linguaSrc = read('src', 'components', 'languages', 'LanguagesLinguaFrancasTab.tsx');
    expect(linguaSrc).toContain('export const LanguagesLinguaFrancasTab');
    expect(linguaSrc).toContain('export default LanguagesLinguaFrancasTab;');

    const langSrc = read('src', 'views', 'LanguagesView.tsx');
    expect(langSrc).toContain("import('../components/languages/LanguagesLinguaFrancasTab')");

    const heroSrc = read('src', 'components', 'country', 'CountryHeroMetrics.tsx');
    expect(heroSrc).toContain("hdi !== null && Number.isFinite(hdi)");
    expect(heroSrc).toContain("tOr('country.data_unavailable', 'Data Unavailable')");

    const countryOvSrc = read('src', 'components', 'country', 'CountryOverviewTab.tsx');
    expect(countryOvSrc).toContain('useAtlasExtendedLoaded');
    expect(countryOvSrc).toContain("hdi !== null && Number.isFinite(hdi)");
    expect(countryOvSrc).toContain("!extendedLoaded");
    expect(countryOvSrc).toContain("tOr('country.loading_short', 'Loading…')");

    for (const rel of [
      ['src', 'views', 'CountryView.tsx'],
      ['src', 'components', 'regional', 'RegionalHeaderPanel.tsx'],
      ['src', 'components', 'compare', 'CompareLineupRibbon.tsx'],
      ['src', 'views', 'ExploreView.tsx'],
      ['src', 'components', 'regional', 'RegionalCoreSections.tsx'],
    ]) {
      const src = read(...rel);
      expect(src).toContain('countryMetadataI18n');
      expect(src).not.toMatch(/REGION_KEY_MAP\s*[:=]/);
    }
    expect(read('src', 'views', 'RegionalView.tsx')).not.toMatch(/REGION_KEY_MAP\s*[:=]/);
    expect(read('src', 'views', 'CompareView.tsx')).not.toMatch(/REGION_KEY_MAP\s*[:=]/);
  });

  it('Wave 58: eliminates report load waterfalls/false-positive readiness, wires DeferredDataIndicator, and pins markdown reports offline', async () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const indicatorSrc = read('src', 'components', 'common', 'DeferredDataIndicator.tsx');
    expect(indicatorSrc).toContain('export const DEFERRED_LOAD_DELAY_MS = 150;');
    expect(indicatorSrc).toContain('export const DEFERRED_LOAD_SLOW_MS = 2500;');
    expect(indicatorSrc).toContain('export function useDelayedLoading(');
    expect(indicatorSrc).toContain('export const DeferredDataIndicator');
    expect(indicatorSrc).toContain('export default DeferredDataIndicator;');

    const loaderSrc = read('src', 'data', 'reportsDataLoader.ts');
    expect(loaderSrc).toContain("query: '?url'");
    expect(loaderSrc).toContain('eager: true');
    expect(loaderSrc).toContain('export function useReportContentStatus(');
    expect(loaderSrc).toContain('export async function ensureAllMarkdownReportsLoaded(');
    expect(loaderSrc).toContain('export function retryReportLoad(');
    expect(loaderSrc).toContain("import('./notebookIngestionPipeline')");
    expect(loaderSrc).not.toMatch(/isReportsBodiesLoaded\(\)\s*\|\|\s*tick\s*>\s*0/);
    expect(loaderSrc).not.toContain('isReportsBodiesLoaded');

    const appSrc = read('src', 'App.tsx');
    expect(appSrc).toContain('ensureReportLoaded(baseTab)');

    const articleSrc = read('src', 'views', 'ResearchReportArticleView.tsx');
    expect(articleSrc).toContain('useReportContentStatus(');
    expect(articleSrc).toContain('DeferredDataIndicator');
    expect(articleSrc).toContain('variant="report-skeleton"');

    const dirSrc = read('src', 'views', 'ResearchReportsDirectoryView.tsx');
    expect(dirSrc).toContain('const reportsBodiesLoaded = useReportsBodiesLoaded();');
    expect(dirSrc).toContain('[refreshTick, reportsBodiesLoaded]');
    expect(dirSrc).toContain('ensureReportLoaded(rep.id)');
    expect(dirSrc).toContain('subscribeReportContent');

    const wpModalSrc = read('src', 'components', 'WorkingPapersModal.tsx');
    expect(wpModalSrc).toContain('subscribeReportContent');
    expect(wpModalSrc).toContain('ensureReportLoaded(baseSelectedPaper.reportId)');

    const mlArticleSrc = read('src', 'views', 'MolecularLegaciesArticleView.tsx');
    expect(mlArticleSrc).toContain('useMolecularLegaciesStatus()');
    expect(mlArticleSrc).toContain('DeferredDataIndicator');

    const mlViewSrc = read('src', 'components', 'slaveVoyages', 'MolecularLegaciesView.tsx');
    expect(mlViewSrc).toContain('useMolecularLegaciesStatus()');
    expect(mlViewSrc).toContain('DeferredDataIndicator');

    const masterSrc = read('src', 'views', 'AfricanDevelopmentMasterReportView.tsx');
    expect(masterSrc).toContain('DeferredDataIndicator');

    const regionalSrc = read('src', 'views', 'RegionalView.tsx');
    expect(regionalSrc).toContain('DeferredDataIndicator');

    const pinSrc = read('src', 'utils', 'offlineArchivePin.ts');
    expect(pinSrc).toContain('ensureAllMarkdownReportsLoaded()');
    expect(pinSrc).toContain('economics-europe-atlantic');
    expect(pinSrc).toContain('bantu-expansion-genomics');
    expect(pinSrc).toContain('trans-saharan-jurisprudence');

    // Verify Working Paper No. 8 ID alias resolution without throwing
    const loaderMod = await import('../data/reportsDataLoader');
    for (const alias of [
      'wkp-economics-europe-atlantic-2026',
      'wp-economics-europe-atlantic-2026',
      'rep-economics-europe-atlantic-2026',
      'report-economics-europe-atlantic-2026',
    ]) {
      const entry = loaderMod.getReportById(alias);
      expect(entry, `alias ${alias} should resolve WP8`).toBeDefined();
      expect(entry?.id).toBe('wkp-economics-europe-atlantic-2026');
    }
  });

  it('Wave 59: localizes deferred.* and regional.loading_dossiers across 15 locales, eliminates App mount waterfalls, and adopts DeferredDataIndicator in 5 views', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const localesDir = path.resolve(process.cwd(), 'src', 'i18n', 'locales');
    const localeFiles = fs.readdirSync(localesDir).filter((f) => f.endsWith('.json')).sort();
    expect(localeFiles).toHaveLength(15);

    const wave59Keys = [
      'deferred.loading_label',
      'deferred.loading_slow',
      'deferred.retry_btn',
      'deferred.load_error_title',
      'regional.loading_dossiers',
    ];
    for (const file of localeFiles) {
      const dict = JSON.parse(fs.readFileSync(path.join(localesDir, file), 'utf8')) as Record<string, string>;
      expect(Object.keys(dict), `${file} UI key count`).toHaveLength(2361);
      for (const key of wave59Keys) {
        expect(dict[key]?.trim().length, `${file} missing ${key}`).toBeGreaterThan(0);
      }
    }

    const appSrc = read('src', 'App.tsx');
    for (const token of [
      'loadKingdoms',
      'loadMotherTongues',
      'loadEthnicMap',
      'languagesCatalog',
      'africanLinguisticTypology',
      'seasonalHydroMetrics',
      'afriataExplorerMaps',
      'wikipediaEthnicAtlas',
      'afriataGeographyData',
    ]) {
      expect(appSrc, `App.tsx missing preload helper/import ${token}`).toContain(token);
    }

    for (const viewFile of [
      'ArchivalCartographyView.tsx',
      'CountryView.tsx',
      'HeritageView.tsx',
      'LanguagesView.tsx',
      'SlaveTradeView.tsx',
    ]) {
      const viewSrc = read('src', 'views', viewFile);
      expect(viewSrc, `${viewFile} should import DeferredDataIndicator`).toContain('DeferredDataIndicator');
      expect(viewSrc, `${viewFile} should render <DeferredDataIndicator`).toContain('<DeferredDataIndicator');
    }
  });

  it('Wave 60: preserves SHA-256-locked atlas-observations-seed, groups App TAB_DATA_PRELOAD, finishes DeferredDataIndicator adoption, and localizes 12 missing fallback keys', async () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    // Verify atlas-observations-seed remains untouched (SHA-256 locked in research/hashes.json)
    const seedMod = await import('../data/atlas-observations-seed');
    expect(seedMod.SEED_OBSERVATIONS.length).toBeGreaterThanOrEqual(150);
    expect(Object.keys(seedMod.NATION_PROFILES_ESTIMATES)).toHaveLength(55);
    expect(Object.keys(seedMod.MEDIA_REGISTRY)).toHaveLength(15);
    expect(seedMod.generateFullObservations().length).toBeGreaterThan(seedMod.SEED_OBSERVATIONS.length);

    // Verify grouped TAB_DATA_PRELOAD table in App.tsx
    const appSrc = read('src', 'App.tsx');
    expect(appSrc).toContain('const TAB_DATA_PRELOAD:');
    expect(appSrc).toContain('for (const run of loaders) run();');

    // Verify remaining views & scholarship sub-tabs use DeferredDataIndicator
    for (const rel of [
      ['src', 'views', 'CompareView.tsx'],
      ['src', 'views', 'ThematicPillarsView.tsx'],
      ['src', 'views', 'RegionalView.tsx'],
      ['src', 'views', 'AnalyticsView.tsx'],
      ['src', 'views', 'SlaveTradeView.tsx'],
      ['src', 'views', 'OverviewView.tsx'],
      ['src', 'components', 'slaveVoyages', 'SlaveTradeScholarshipSection.tsx'],
    ]) {
      const src = read(...rel);
      expect(src, `${rel.join('/')} should import DeferredDataIndicator`).toContain('DeferredDataIndicator');
      expect(src, `${rel.join('/')} should render <DeferredDataIndicator`).toContain('<DeferredDataIndicator');
      expect(src, `${rel.join('/')} should not retain ad-hoc text-xs font-mono text-zinc-400 Suspense fallback`).not.toContain('fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">');
    }

    // Verify all 12 newly localized fallback keys across all 15 UI locales
    const localesDir = path.resolve(process.cwd(), 'src', 'i18n', 'locales');
    const localeFiles = fs.readdirSync(localesDir).filter((f) => f.endsWith('.json')).sort();
    expect(localeFiles).toHaveLength(15);
    const wave60Keys = [
      'analytics.loading_timeseries',
      'analytics.loading_correlation',
      'heritage.loading_registry',
      'heritage.loading_directory',
      'languages.loading_comparator',
      'languages.loading_families',
      'languages.loading_lingua_francas',
      'languages.loading_countries',
      'languages.loading_typology',
      'slave_trade.loading_scholarship',
      'country.data_unavailable',
      'country.loading_short',
    ];
    for (const file of localeFiles) {
      const dict = JSON.parse(fs.readFileSync(path.join(localesDir, file), 'utf8')) as Record<string, string>;
      for (const key of wave60Keys) {
        expect(dict[key]?.trim().length, `${file} missing ${key}`).toBeGreaterThan(0);
      }
    }
  });

  it('Wave 61: consolidates shared Rollup chunk dynamic imports in App.tsx, removes dead cartography aliases/helpers, and localizes report.title.research-directory', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const appSrc = read('src', 'App.tsx');
    for (const helper of [
      'const importAtlasChunk =',
      'const importCartographyChunk =',
      'const importCultureChunk =',
      'const importAfricanDevChunk =',
      'const importSlaveVoyagesChunk =',
      'const importRegionalAtlasChunk =',
      'const importReportsChunk =',
    ]) {
      expect(appSrc, `App.tsx missing ${helper}`).toContain(helper);
    }
    for (const dedupedPath of [
      "import('./data/countryHeaderData')",
      "import('./data/countryLandmarkImages')",
      "import('./data/preColonialKingdomsDetailed')",
      "import('./data/motherTonguesAudioData')",
      "import('./components/languages/languagesCatalog')",
      "import('./data/africanLinguisticTypology')",
      "import('./data/castasArchive')",
      "import('./data/countryHistoricalDevelopmentData')",
      "import('./data/slaveVoyagesEssays')",
      "import('./data/wikipediaBlocAtlas')",
      "import('./data/reportsData')",
    ]) {
      expect(appSrc, `App.tsx should reuse chunk hub instead of ${dedupedPath}`).not.toContain(dedupedPath);
    }

    const hubExports: Array<[string[], string[]]> = [
      [['src', 'data', 'atlas-store.ts'], ['ensureCountryHeaderDataLoaded']],
      [['src', 'data', 'reportsDataLoader.ts'], ['ensureReportsBodiesLoaded']],
      [['src', 'data', 'ethnicToCountryMap.ts'], ['ensureMotherTonguesAudioLoaded', 'ensureLanguagesCatalogLoaded', 'ensureAfricanTypologyLoaded', 'ensureCastasArchiveLoaded']],
      [['src', 'data', 'archivalCartographyData.ts'], ['ensureCountryLandmarkImagesLoaded', 'ensureDetailedKingdomsLoaded']],
      [['src', 'data', 'africanDevelopmentMasterData.ts'], ['ensureCountryHistoricalLoaded']],
      [['src', 'data', 'slaveVoyagesPorts.ts'], ['ensureSlaveVoyagesEssaysLoaded']],
      [['src', 'data', 'wikipediaRegionalAtlas.ts'], ['ensureWikipediaBlocAtlasLoaded']],
    ];
    for (const [rel, syms] of hubExports) {
      const src = read(...rel);
      for (const sym of syms) {
        expect(src, `${rel.join('/')} missing re-export ${sym}`).toContain(`export { ${sym} }`);
      }
    }

    const portsSrc = read('src', 'components', 'slaveVoyages', 'AfricanPortsMap.tsx');
    expect(portsSrc).not.toContain('CONTINENTAL_100_VIEWBOX');
    expect(portsSrc).not.toContain('ATLANTIC_CORRIDOR_250_VIEWBOX');
    expect(portsSrc).not.toContain('ATLANTIC_CORRIDOR_200_VIEWBOX');

    const geomSrc = read('src', 'components', 'slaveVoyages', 'atlanticMapGeometry.ts');
    expect(geomSrc).not.toContain('coordsToSmoothPath');
    expect(geomSrc).not.toContain('coordsToPath');
    expect(geomSrc).not.toContain('directPointsToSmoothPath');

    const localesDir = path.resolve(process.cwd(), 'src', 'i18n', 'locales');
    const localeFiles = fs.readdirSync(localesDir).filter((f) => f.endsWith('.json')).sort();
    expect(localeFiles).toHaveLength(15);
    for (const file of localeFiles) {
      const dict = JSON.parse(fs.readFileSync(path.join(localesDir, file), 'utf8')) as Record<string, string>;
      expect(dict['report.title.research-directory']?.trim().length, `${file} missing report.title.research-directory`).toBeGreaterThan(0);
    }
  });

  it('Wave 62: consolidates non-entry duplicate dynamic imports via chunk hubs and removes verified dead exports while preserving public API', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const hubExports: Array<[string[], string[]]> = [
      [['src', 'data', 'atlas-store.ts'], ['ensureAtlasRawSupplementaryLoaded']],
      [['src', 'data', 'ethnicToCountryMap.ts'], ['ensureStaticAudioClipsLoaded']],
      [
        ['src', 'data', 'archivalCartographyData.ts'],
        [
          'ensureHistoricalToponymsLoaded',
          'ensureNauticalPortsLoaded',
          'ensureCountryPillarImagesLoaded',
          'ensureHistoricalPronunciationsLoaded',
        ],
      ],
      [
        ['src', 'data', 'wikipediaRegionalAtlas.ts'],
        ['ensureRegionalSpecializedAtlasLoaded', 'ensureAfcftaSimulatorDataLoaded'],
      ],
      [
        ['src', 'data', 'akpThematicOverlays.ts'],
        [
          'ensureAkpTelecomCablesLoaded',
          'ensureAkpConflictSecurityLoaded',
          'ensureAkpSocialInfrastructureLoaded',
          'ensureAkpCulturalReservesLoaded',
        ],
      ],
    ];
    for (const [rel, syms] of hubExports) {
      const src = read(...rel);
      for (const sym of syms) {
        expect(src, `${rel.join('/')} missing re-export ${sym}`).toContain(sym);
      }
    }

    const pinSrc = read('src', 'utils', 'offlineArchivePin.ts');
    for (const helper of [
      'const importCartographyChunk =',
      'const importCultureChunk =',
      'const importRegionalAtlasChunk =',
      'const importAkpOverlaysChunk =',
      'const importReportsChunk =',
      'const importSlaveVoyagesChunk =',
      'const importAfricanDevChunk =',
    ]) {
      expect(pinSrc, `offlineArchivePin.ts missing ${helper}`).toContain(helper);
    }
    for (const dedupedPath of [
      "import('../data/atlas-raw-data')",
      "import('../data/historicalToponymsData')",
      "import('../components/cartography/nauticalPortsData')",
      "import('../data/countryLandmarkImages')",
      "import('../data/countryPillarImages')",
      "import('../data/preColonialKingdomsDetailed')",
      "import('../data/historicalEntityPronunciations')",
      "import('../data/regionalSpecializedAtlas')",
      "import('../data/wikipediaBlocAtlas')",
      "import('../data/afcftaSimulatorData')",
      "import('../data/africanLinguisticTypology')",
      "import('../data/motherTonguesAudioData')",
      "import('../components/languages/languagesCatalog')",
      "import('../data/staticAfricanAudioClips')",
      "import('../data/castasArchive')",
      "import('../data/countryHistoricalDevelopmentData')",
      "import('../data/slaveVoyagesEssays')",
      "import('../data/reportsData')",
      "import('../data/akpTelecomCables')",
      "import('../data/akpConflictSecurity')",
      "import('../data/akpSocialInfrastructure')",
      "import('../data/akpCulturalReserves')",
    ]) {
      expect(pinSrc, `offlineArchivePin.ts should reuse chunk hub instead of ${dedupedPath}`).not.toContain(dedupedPath);
    }

    const academicSrc = read('src', 'utils', 'academicExport.ts');
    expect(academicSrc).toContain('const loadPdfExport = () => import(\'./academicPdfExport\');');
    expect(academicSrc.match(/import\('\.\/academicPdfExport'\)/g) || []).toHaveLength(1);
    expect(academicSrc).toContain('export const exportDatasetSliceCSLJSON =');

    expect(read('src', 'utils', 'historicalVoiceNarrations.ts')).toContain('export function speakHistoricalEntity');

    const syncSrc = read('src', 'hooks', 'useLiveObservationSync.ts');
    expect(syncSrc.match(/import\('\.\.\/data\/externalApisIngestion'\)/g) || []).toHaveLength(1);

    const storeSrc = read('src', 'data', 'atlas-store.ts');
    expect(storeSrc.match(/import\('\.\/externalApisIngestion'\)/g) || []).toHaveLength(1);

    const heritageSrc = read('src', 'views', 'HeritageView.tsx');
    expect(heritageSrc.match(/import\('\.\.\/data\/unescoXmlParser'\)/g) || []).toHaveLength(1);

    const slaveSrc = read('src', 'views', 'SlaveTradeView.tsx');
    expect(slaveSrc).toContain('const openSlaveTradeExportModal =');
    expect(slaveSrc.match(/import\('\.\.\/stores\/useAtlasModalStore'\)/g) || []).toHaveLength(1);

    const removedExports: Array<[string[], string[]]> = [
      [['src', 'utils', 'a11y.ts'], ['useIsDarkTheme']],
      [['src', 'utils', 'apiSchemas.ts'], ['parseCrossrefSearchResponse']],
      [['src', 'utils', 'citationFormatter.ts'], ['copyTextToClipboard']],
      [['src', 'utils', 'countryClassification.ts'], ['getCountryTopologyType', 'CountryTopologyType']],
      [
        ['src', 'utils', 'motion.tsx'],
        [
          'SPRING_GENTLE',
          'SPRING_BOUNCE',
          'TRANSITION_SMOOTH',
          'TRANSITION_FAST',
          'VARIANTS_SECTION_ENTRANCE',
          'VARIANTS_FADE_SCALE',
          'TACTILE_CARD_INTERACTIONS',
          'TACTILE_BUTTON_INTERACTIONS',
        ],
      ],
      [['src', 'utils', 'svgMapLoader.ts'], ['parseAfricaFinalSvg', 'ParsedSvgFeature', 'ParsedAfricaMapData']],
      [['src', 'components', 'AfricaMap.tsx'], ['CHOROPLETH_METRICS']],
      [['src', 'components', 'CardTaxonomy.tsx'], ['DataCard']],
      [['src', 'components', 'ProgressiveDisclosure.tsx'], ['ProgressiveAccordion', 'ReadMore']],
      [['src', 'components', 'africaMap', 'africaMapPresets.ts'], ['deriveChoroplethTone']],
      [['src', 'components', 'africaMap', 'africaMapViewport.ts'], ['computeFitToElementTransform']],
      [['src', 'components', 'common', 'SplitViewerShell.tsx'], ['getSplitViewerMinimapBottomClass']],
      [['src', 'components', 'navigation', 'navigationDrawerConfig.ts'], ['getSelectedLinkColor']],
      [['src', 'hooks', 'useAtlasExtendedLoaded.ts'], ['useAtlasIndicators']],
      [['src', 'hooks', 'useCopyToClipboard.ts'], ['writeTextToClipboard']],
      [['src', 'services', 'oceanHydrodynamicsService.ts'], ['mapHydroToCalendarSeason']],
    ];
    for (const [rel, syms] of removedExports) {
      const src = read(...rel);
      for (const sym of syms) {
        expect(src, `${rel.join('/')} should not contain dead symbol ${sym}`).not.toMatch(new RegExp(`\\b${sym}\\b`));
      }
    }
  });

  it('Wave 63: deduplicates PDF/overlay dynamic imports and removes verified unused data/i18n exports', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const academicSrc = read('src', 'utils', 'academicExport.ts');
    expect(academicSrc.match(/import\('\.\/academicPdfExport'\)/g) || []).toHaveLength(1);

    const syncSrc = read('src', 'hooks', 'useLiveObservationSync.ts');
    expect(syncSrc.match(/import\('\.\.\/data\/externalApisIngestion'\)/g) || []).toHaveLength(1);

    const pdfHelpersSrc = read('src', 'utils', 'pdfSharedHelpers.ts');
    expect(pdfHelpersSrc).toContain("export const loadJsPDF = () => import('jspdf');");
    expect(pdfHelpersSrc).toContain("export const loadAtlasFormatters = () => import('../data/atlas-formatters');");
    expect(pdfHelpersSrc.match(/import\('\.\.\/data\/atlas-formatters'\)/g) || []).toHaveLength(1);

    for (const builder of ['pdfBriefingBuilders.ts', 'pdfMonographBuilders.ts', 'pdfPlateBuilders.ts']) {
      const builderSrc = read('src', 'utils', builder);
      expect(builderSrc, `${builder} should reuse loadJsPDF`).not.toContain("import('jspdf')");
      expect(builderSrc, `${builder} should reuse loadAtlasFormatters`).not.toContain("import('../data/atlas-formatters')");
    }

    for (const overlayFile of ['AfriataCanvasOverlays.tsx', 'EthnicTreeCanvas.tsx']) {
      const overlaySrc = read('src', 'components', 'ethnicTree', overlayFile);
      expect(overlaySrc).toContain("const loadMolecularMigrationOverlay = () => import('./MolecularMigrationOverlay');");
      expect(overlaySrc.match(/import\('\.\/MolecularMigrationOverlay'\)/g) || []).toHaveLength(1);
    }

    const removedWave63: Array<[string[], string[]]> = [
      [['src', 'data', 'atlas-cache.ts'], ['clearAtlasCache', 'removeStorageKey']],
      [['src', 'data', 'atlas-formatters.ts'], ['formatNumber']],
      [['src', 'data', 'entityBlocs.ts'], ['getCountryBlocs', 'getBlocMembers', 'getBlocsByCategory']],
      [['src', 'data', 'externalLinksRegistry.ts'], ['ExternalLinkEntry', 'getWaybackArchiveUrl', 'INSTITUTIONAL_EXTERNAL_REGISTRY']],
      [['src', 'data', 'platformMetadata.ts'], ['ATLAS_PHYLA_COUNT', 'ATLAS_LANGUAGE_COUNT']],
      [['src', 'data', 'preColonialKingdomsDetailed.ts'], ['getTradeCorridorById']],
      [['src', 'data', 'reportsDataLoader.ts'], ['AfriataReport', 'useReportContentLoaded', 'getAllAfriataReports']],
      [['src', 'data', 'svgGeographySystem.ts'], ['getRegionalSilhouette']],
      [['src', 'data', 'unGeoschemeColors.ts'], ['getRegionContrastColor', 'getCountryRegionCalmColor', 'getCountrySilhouettePalette']],
      [['src', 'data', 'externalApisIngestion.ts'], ['EXTERNAL_API_CONNECTOR_COUNT']],
      [['src', 'i18n', 'contentLoader.ts'], ['registerContentNamespaceUrl']],
      [['src', 'i18n', 'paperTranslationLoader.ts'], ['hasPaperTranslationBundle']],
    ];
    for (const [rel, syms] of removedWave63) {
      const src = read(...rel);
      for (const sym of syms) {
        expect(src, `${rel.join('/')} should not contain dead symbol ${sym}`).not.toMatch(new RegExp(`\\b${sym}\\b`));
      }
    }

    expect(read('src', 'data', 'atlas-cache.ts')).toContain('export function getCacheStatus');
    expect(read('src', 'data', 'unGeoschemeColors.ts')).toContain('export function getRegionCalmColor');
    expect(read('src', 'data', 'reportsDataLoader.ts')).toContain('export function getAllWorkingPapers');
  });

  it('Wave 64: eliminates final offlineArchivePin duplicate chunk-hub imports and privatizes internal hook/service helpers', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    expect(read('src', 'data', 'wikipediaRegionalAtlas.ts')).toContain(
      "export { ensureEntityBlocsLoaded } from './entityBlocs';"
    );
    expect(read('src', 'data', 'reportsDataLoader.ts')).toContain(
      "export { ensureMethodologyDetailsLoaded } from './methodologyDossierData';"
    );

    const pinSrc = read('src', 'utils', 'offlineArchivePin.ts');
    expect(pinSrc).not.toContain("import('../data/entityBlocs')");
    expect(pinSrc).not.toContain("import('../data/methodologyDossierData')");
    expect(pinSrc).toContain('m.ensureEntityBlocsLoaded()');
    expect(pinSrc).toContain('m.ensureMethodologyDetailsLoaded()');

    expect(read('src', 'hooks', 'useCopyToClipboard.ts')).not.toContain('export async function writeTextWithFallback');
    expect(read('src', 'services', 'crossrefService.ts')).not.toContain('export function calculateTitleSimilarity');
    expect(read('src', 'services', 'weatherService.ts')).not.toContain('export function degreesToCardinal');
  });

  it('Wave 65: eliminates the last duplicate data-regional-atlas import in offlineArchivePin and privatizes particle helpers', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    expect(read('src', 'data', 'wikipediaRegionalAtlas.ts')).toContain(
      "export { ensureSahelCorridorStationsLoaded } from './sahelCorridorStations';"
    );

    const pinSrc = read('src', 'utils', 'offlineArchivePin.ts');
    expect(pinSrc).not.toContain("import('../data/sahelCorridorStations')");
    expect(pinSrc).toContain('importRegionalAtlasChunk().then((m) => m.ensureSahelCorridorStationsLoaded())');

    const physicsSrc = read('src', 'components', 'cartography', 'oceanParticlePhysics.ts');
    expect(physicsSrc).not.toContain('export function getRandomOceanCoord');
    expect(physicsSrc).not.toContain('export function getRandomWindCoord');
  });

  it('Wave 66: removes unused tooltip CSS custom properties, aligns geo generator template, and verifies 15x54 offline briefs', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const indexCss = read('src', 'index.css');
    expect(indexCss).not.toContain('--tooltip-bg:');
    expect(indexCss).not.toContain('--tooltip-text-title:');
    expect(indexCss).not.toContain('--tooltip-border:');
    expect(indexCss).toContain('--tooltip-shadow:');

    const geoGen = read('scripts', 'generate_geo_data.cjs');
    expect(geoGen).not.toContain('getRegionalSilhouette');
    expect(geoGen).not.toMatch(new RegExp(`\\b${['Author', 'itative'].join('')}\\b`, 'i'));

    const briefFiles = fs
      .readdirSync(path.resolve(process.cwd(), 'src', 'i18n'))
      .filter((f) => f.startsWith('offlineCountryBriefs') && f.endsWith('.json'));
    expect(briefFiles).toHaveLength(15);
    for (const file of briefFiles) {
      const parsed = JSON.parse(read('src', 'i18n', file));
      expect(Object.keys(parsed.briefs || {}), `${file} should hold 54 states`).toHaveLength(54);
    }
  });

  it('Wave 67: hardens Express API error handling, excludes /assets/ from SW navigateFallback, adds ethnicTree focus-within parity, and records Section 10 in AGENTS.md', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const serverSrc = read('server.ts');
    expect(serverSrc).toContain('err.type === "entity.parse.failed"');
    expect(serverSrc).toContain('err.type === "entity.too.large"');
    expect(serverSrc).toContain('typeof req.query.file === "string"');
    expect((serverSrc.match(/res\.setHeader\("Cache-Control", "no-store"\);/g) || []).length).toBeGreaterThanOrEqual(4);

    const viteSrc = read('vite.config.ts');
    expect(viteSrc).toContain('/^\\/(?:[^/]+\\/)*assets\\//');

    const svgOverlay = read('src', 'components', 'ethnicTree', 'ActualSvgOverlayViewer.tsx');
    expect(svgOverlay).toContain('focus-within:ring-2 focus-within:ring-amber-400');
    expect(svgOverlay).toContain("aria-label={tOr('svg_overlay.search_placeholder'");

    const leftDock = read('src', 'components', 'ethnicTree', 'AfriataExplorerLeftDock.tsx');
    expect(leftDock).toContain('focus-within:ring-2 focus-within:ring-amber-500');

    const treeCanvas = read('src', 'components', 'ethnicTree', 'EthnicTreeCanvas.tsx');
    expect(treeCanvas).toContain('<EthnicTreeHudBar');
    const treeHudBar = read('src', 'components', 'ethnicTree', 'EthnicTreeHudBar.tsx');
    expect(treeHudBar).toContain('focus-within:ring-2 focus-within:ring-amber-400');

    const agentsMd = read('AGENTS.md');
    expect(agentsMd).toContain('## 10. Insights & Sustainable Implementation Techniques');
  });

  it('Wave 68: preserves canonical atlas-observations-seed.ts, enforces tracked-edit restore rule, and labels all audited modal/drawer inputs', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const seedSrc = read('src', 'data', 'atlas-observations-seed.ts');
    expect(seedSrc).toContain('export const SEED_OBSERVATIONS: Observation[] = [');
    expect(seedSrc).toContain("africanUnionUrl: 'https://au.int/en/member_states/egypt'");
    expect(seedSrc).not.toContain("africanUnionUrl: 'https://au.int/en/member_states/egypt-arab-rep'");

    const agentsMd = read('AGENTS.md');
    expect(agentsMd).toContain('Never restore drifted tracked files using out-of-band shell overwrites');

    expect(read('src', 'components', 'AkpCatalogueModal.tsx')).toContain("aria-label={akp('search_ph')}");
    expect(read('src', 'components', 'DoiVerificationModal.tsx')).toContain('htmlFor="doi-upload-json-textarea"');
    expect(read('src', 'components', 'MultiSourceApiHubModal.tsx')).toContain("aria-label={tOr('api_hub.search_placeholder'");
    expect(read('src', 'components', 'NotebookIngestionModal.tsx')).toContain("aria-label={nb('ed_ph')}");
    expect(read('src', 'components', 'SearchModal.tsx')).toContain('focus-within:ring-2 focus-within:ring-inset');
    expect(read('src', 'components', 'cartography', 'DeckInspectorAndLayersTabs.tsx')).toContain("aria-label={tOr('map.search_admin1'");
    expect(read('src', 'components', 'cartography', 'ToponymConcordanceModal.tsx')).toContain("aria-label={e('topo_search_ph')}");
    expect(read('src', 'components', 'compare', 'CompareCountrySelectorModal.tsx')).toContain("aria-label={d('search_ph')}");
    expect(read('src', 'components', 'heritage', 'HeritageXmlModal.tsx')).toContain("aria-label={tOr('heritage.xml_upload_prompt'");
    expect(read('src', 'components', 'slaveVoyages', 'PortsFloatingLegendDeck.tsx')).toContain('focus-visible:ring-2 focus-visible:ring-amber-500');
  });

  it('Wave 69: keeps README TOC anchor slugs aligned, labels DeckInspectorTab clear-search button, and preserves canonical seed data', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const readme = read('README.md');
    expect(readme).toContain('](#1-interactive-vector-cartography-stage--54-nation-mosaic)');
    expect(readme).toContain('](#12-visual-identity-modern-css-baseline--information-density-system)');
    expect(readme).toContain('](#-official-scalable-svg-vectors--institutional-logos-catalog)');

    const deckTabs = read('src', 'components', 'cartography', 'DeckInspectorAndLayersTabs.tsx');
    expect(deckTabs).toContain("aria-label={tOr('search.clear_aria', 'Clear search query')}");

    const seedSrc = read('src', 'data', 'atlas-observations-seed.ts');
    expect(seedSrc).toContain('export const SEED_OBSERVATIONS: Observation[] = [');
    expect(seedSrc).toContain("africanUnionUrl: 'https://au.int/en/member_states/egypt'");
  });

  it('Wave 70: enforces keyboard/ARIA parity on clickable non-button controls and preserves canonical seed data', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    expect(read('src', 'components', 'IndicatorQuickSearch.tsx')).toContain('role="listbox"');
    expect(read('src', 'components', 'IndicatorQuickSearch.tsx')).toContain('role="option"');
    expect(read('src', 'components', 'KeyboardShortcutsModal.tsx')).toContain("role={item.action ? 'button' : undefined}");
    expect(read('src', 'components', 'MultiCountryRadarMatrix.tsx')).toContain("role={onSelectCountry ? 'button' : undefined}");
    expect(read('src', 'components', 'cartography', 'CurtainInspectorDrawer.tsx')).toContain("aria-label={e('tap_to_close')}");
    const deckTabs = read('src', 'components', 'cartography', 'DeckInspectorAndLayersTabs.tsx');
    expect(deckTabs).toContain('aria-pressed={isAdmSelected}');
    expect(deckTabs).toContain('aria-pressed={active}');
    expect(read('src', 'components', 'explore', 'ExploreResultsViews.tsx')).toContain('focus-visible:ring-inset focus-visible:ring-emerald-500');
    expect(read('src', 'components', 'slaveVoyages', 'AfricanPortInspectorDrawer.tsx')).toContain('focus-visible:ring-2 focus-visible:ring-amber-500');
    expect(read('src', 'components', 'slaveVoyages', 'IconographyListAndPagination.tsx')).toContain('focus-visible:ring-inset focus-visible:ring-amber-500');
    expect(read('src', 'components', 'slaveVoyages', 'MolecularSynthesisSections.tsx')).toContain('focus-visible:ring-2 focus-visible:ring-indigo-500');

    const seedSrc = read('src', 'data', 'atlas-observations-seed.ts');
    expect(seedSrc).toContain('export const SEED_OBSERVATIONS: Observation[] = [');
    expect(seedSrc).toContain("africanUnionUrl: 'https://au.int/en/member_states/egypt'");
  });

  it('Wave 71: shares svgButtonProps & regionalHubGroupProps across 24 regional hub nodes and thematic/kingdom SVG beacons', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    expect(read('src', 'utils', 'a11y.ts')).toContain('export function svgButtonProps(');

    for (const file of [
      'WesternAfricaLivingOverlay.tsx',
      'CentralAfricaLivingOverlay.tsx',
      'EasternAfricaLivingOverlay.tsx',
      'NorthernAfricaLivingOverlay.tsx',
      'SouthernAfricaLivingOverlay.tsx',
    ]) {
      const src = read('src', 'components', 'regional', 'overlays', file);
      expect(src).toContain('regionalHubGroupProps');
      expect(src).not.toContain('onClick={() => onSelectHub?.(');
    }

    const thematicSrc = read('src', 'components', 'thematic', 'ThematicPointOverlaysGroup.tsx');
    expect((thematicSrc.match(/\.\.\.svgButtonProps\(/g) || []).length).toBe(5);

    const beaconsSrc = read('src', 'components', 'cartography', 'PreColonialKingdomBeaconsLayer.tsx');
    expect(beaconsSrc).toContain('...svgButtonProps(entity.name,');

    const seedSrc = read('src', 'data', 'atlas-observations-seed.ts');
    expect(seedSrc).toContain('export const SEED_OBSERVATIONS: Observation[] = [');
    expect(seedSrc).toContain("africanUnionUrl: 'https://au.int/en/member_states/egypt'");
  });

  it('Wave 72: fixes migration beacon fill-box drift, sync-adopts SVG CSS before reveal, and completes remaining SVG hotspot keyboard parity', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const canvasCss = read('src', 'components', 'ethnicTree', 'ethnicTreeCanvas.css');
    expect(canvasCss).toContain('@keyframes migrationBeaconPulse');
    expect(canvasCss).toContain('transform-box: fill-box;');
    expect(canvasCss).toContain('transform-origin: center;');
    expect(canvasCss).toContain('@media (prefers-reduced-motion: reduce)');
    expect(canvasCss).not.toContain('animation: ping 2.5s');

    const adoptedSrc = read('src', 'hooks', 'useAdoptedCssStyleSheet.ts');
    expect(adoptedSrc).toContain('useLayoutEffect');
    expect(adoptedSrc).toContain('): boolean');

    const svgAssetsSrc = read('src', 'components', 'ethnicTree', 'useAfriataSvgAssets.ts');
    expect(svgAssetsSrc).toContain('isSvgReady');
    expect(svgAssetsSrc).not.toContain('}, 450);');

    const explorerSrc = read('src', 'components', 'ethnicTree', 'AfriataExplorer.tsx');
    expect(explorerSrc).toContain("isSvgReady ? 'opacity-100' : 'opacity-0'");

    const thematicSrc = read('src', 'components', 'ThematicOverlaysLayer.tsx');
    expect((thematicSrc.match(/\.\.\.svgButtonProps\(/g) || []).length).toBe(5);

    const tradeSrc = read('src', 'components', 'cartography', 'TradeCorridorParticleCanvas.tsx');
    expect((tradeSrc.match(/svgButtonProps\(/g) || []).length).toBe(1);

    const unescoSrc = read('src', 'components', 'cartography', 'UnescoHeritageMapLayer.tsx');
    expect((unescoSrc.match(/\.\.\.svgButtonProps\(/g) || []).length).toBe(1);

    const ethnicCanvasSrc = read('src', 'components', 'ethnicTree', 'EthnicTreeCanvas.tsx');
    expect((ethnicCanvasSrc.match(/svgButtonProps\(/g) || []).length).toBe(2);

    const branchesSrc = read('src', 'components', 'ethnicTree', 'EthnicTreeCountryBranches.tsx');
    expect((branchesSrc.match(/svgButtonProps\(/g) || []).length).toBe(1);

    const molSrc = read('src', 'components', 'ethnicTree', 'MolecularMigrationOverlay.tsx');
    expect((molSrc.match(/\.\.\.svgButtonProps\(/g) || []).length).toBe(1);
    expect(molSrc).toContain('migration-node-core');

    const oceanSrc = read('src', 'components', 'cartography', 'OceanCurrentParticleCanvas.tsx');
    expect((oceanSrc.match(/\.\.\.svgButtonProps\(/g) || []).length).toBe(1);

    const finalMapSrc = read('src', 'components', 'AfricaMapFinalLayer.tsx');
    expect(finalMapSrc).not.toContain('svgButtonProps');

    const seedSrc = read('src', 'data', 'atlas-observations-seed.ts');
    expect(seedSrc).toContain('export const SEED_OBSERVATIONS: Observation[] = [');
    expect(seedSrc).toContain("africanUnionUrl: 'https://au.int/en/member_states/egypt'");
  });

  it('Wave 73: aligns ActualSvgOverlayViewer fade-in/hotspots, pins non-origin SVG CSS transforms to fill-box center, and wires conditional cartouche keyboard parity', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const overlaySrc = read('src', 'components', 'ethnicTree', 'ActualSvgOverlayViewer.tsx');
    expect(overlaySrc).toContain('const isCssReady = useAdoptedCssStyleSheet(showBaseSvg ? svgCssText : \'\');');
    expect(overlaySrc).toContain("isSvgReady ? 'opacity-100' : 'opacity-0'");
    expect((overlaySrc.match(/\.\.\.svgButtonProps\(/g) || []).length).toBe(1);
    expect((overlaySrc.match(/\[transform-box:fill-box\] origin-center/g) || []).length).toBe(2);

    const ethnicCanvasSrc = read('src', 'components', 'ethnicTree', 'EthnicTreeCanvas.tsx');
    expect((ethnicCanvasSrc.match(/\[transform-box:fill-box\] origin-center/g) || []).length).toBe(2);

    const branchesSrc = read('src', 'components', 'ethnicTree', 'EthnicTreeCountryBranches.tsx');
    expect(branchesSrc).toContain('[transform-box:fill-box] origin-center');

    const oceanSrc = read('src', 'components', 'cartography', 'OceanCurrentParticleCanvas.tsx');
    expect(oceanSrc).toContain('[transform-box:fill-box] origin-center');

    const flowSrc = read('src', 'components', 'slaveVoyages', 'AtlanticFlowMapSvgLayers.tsx');
    expect(flowSrc).toContain('[transform-box:fill-box] origin-center');

    const cartoucheSrc = read('src', 'components', 'CartographicCartouche.tsx');
    expect(cartoucheSrc).toContain('onOpenModal ? svgButtonProps(');
    expect(cartoucheSrc).not.toContain('onOpenModal?.()');

    const finalMapSrc = read('src', 'components', 'AfricaMapFinalLayer.tsx');
    expect(finalMapSrc).not.toContain('svgButtonProps');

    const seedSrc = read('src', 'data', 'atlas-observations-seed.ts');
    expect(seedSrc).toContain('export const SEED_OBSERVATIONS: Observation[] = [');
    expect(seedSrc).toContain("africanUnionUrl: 'https://au.int/en/member_states/egypt'");
  });

  it('Wave 74: removes nested double tab stop on PortsMapBeaconLayer and redundant outline-none on SVG hotspots', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const portsSrc = read('src', 'components', 'slaveVoyages', 'PortsMapBeaconLayer.tsx');
    expect((portsSrc.match(/tabIndex=\{0\}/g) || []).length).toBe(1);
    expect((portsSrc.match(/role="button"/g) || []).length).toBe(1);
    expect(portsSrc).not.toContain('focus:outline-none');

    const overlaySrc = read('src', 'components', 'ethnicTree', 'ActualSvgOverlayViewer.tsx');
    expect((overlaySrc.match(/focus-visible:outline-none/g) || []).length).toBe(1);
    expect(overlaySrc).toContain('focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400');

    const toponymSrc = read('src', 'components', 'cartography', 'CurtainToponymLayer.tsx');
    const toponymSvgSection = toponymSrc.slice(0, toponymSrc.indexOf('export const CurtainToponymPlacard'));
    expect(toponymSvgSection).not.toContain('focus-visible:outline-none');
    expect(toponymSvgSection).not.toContain('focus:outline-none');

    const mineralsSrc = read('src', 'components', 'cartography', 'CriticalMineralsMapLayer.tsx');
    expect(mineralsSrc).not.toContain('focus:outline-none');

    const flowSrc = read('src', 'components', 'slaveVoyages', 'AtlanticFlowMapSvgLayers.tsx');
    expect(flowSrc).not.toContain('focus:outline-none');

    const indexCss = read('src', 'index.css');
    expect(indexCss).toContain(':focus-visible {');
    expect(indexCss).toContain(':focus:not(:focus-visible)');

    const seedSrc = read('src', 'data', 'atlas-observations-seed.ts');
    expect(seedSrc).toContain('export const SEED_OBSERVATIONS: Observation[] = [');
    expect(seedSrc).toContain("africanUnionUrl: 'https://au.int/en/member_states/egypt'");
  });

  it('Wave 75: enforces OnboardingEntryScreen native buttons, map focus cleanup, modal hash routing, and JS trims', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');
    const onboardingSrc = read('src', 'components', 'onboarding', 'OnboardingEntryScreen.tsx');
    expect(onboardingSrc).not.toMatch(/<div\s+onClick=\{\(\) => onChooseDestination/);
    expect((onboardingSrc.match(/<button\s+type="button"\s+onClick=\{\(\) => onChooseDestination/g) || []).length).toBe(2);

    const mapFinalSrc = read('src', 'components', 'AfricaMapFinalLayer.tsx');
    expect(mapFinalSrc).not.toContain('focus:outline-none');
    expect(mapFinalSrc).toContain('isFocused');

    const routingSrc = read('src', 'utils', 'urlRouting.ts');
    expect(routingSrc).toContain('VALID_APP_MODALS');
    const routingSerializerSrc = read('src', 'utils', 'urlRoutingSerializer.ts');
    expect(routingSerializerSrc).toContain('applyModalQueryParam');

    const routerSrc = read('src', 'hooks', 'useAtlasRouter.ts');
    expect(routerSrc).toContain('pushHistory?: boolean');
    expect(routerSrc).toContain('fromUrlNavigationRef');

    const modalStoreSrc = read('src', 'stores', 'useAtlasModalStore.ts');
    expect(modalStoreSrc).toContain("source: 'auto'");

    const manifestSrc = read('src', 'data', 'markdownReportsManifest.ts');
    expect(manifestSrc).toContain('"keyFindings": []');
    expect(manifestSrc).toContain('"executiveSummary": ""');

    const manifestExtras = JSON.parse(read('src', 'data', 'markdownReportsManifestExtras.json'));
    expect(manifestExtras['rep-bantu-expansion-genomics']?.executiveSummary?.length).toBeGreaterThan(80);
    expect(manifestExtras['rep-trans-saharan-jurisprudence']?.executiveSummary?.length).toBeGreaterThan(80);
    expect(manifestExtras['wkp-economics-europe-atlantic-2026']?.executiveSummary?.length).toBeGreaterThan(80);

    const seedSrc = read('src', 'data', 'atlas-observations-seed.ts');
    expect(seedSrc).toContain('export const SEED_OBSERVATIONS: Observation[] = [');
    expect(seedSrc).toContain("africanUnionUrl: 'https://au.int/en/member_states/egypt'");
  });

  it('Wave 76: hydrates manifest extras on open, shares tuple observation emitter, wires ActiveFocus synergies and SlaveTrade cross-links', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const workingPapersSrc = read('src', 'components', 'WorkingPapersModal.tsx');
    expect(workingPapersSrc).toContain('ensureManifestExtrasLoaded');
    expect(workingPapersSrc).toContain('if (!isOpen) return;');

    const reportsDirSrc = read('src', 'views', 'ResearchReportsDirectoryView.tsx');
    expect(reportsDirSrc).toContain('ensureManifestExtrasLoaded');

    const emitterSrc = read('src', 'data', 'observationEmitter.ts');
    expect(emitterSrc).toContain('export function createTupleObservationEmitter');
    expect(read('src', 'data', 'externalApisObservations.ts')).toContain('createTupleObservationEmitter');
    expect(read('src', 'data', 'worldBankObservations.ts')).toContain('createTupleObservationEmitter');

    const modalContainerSrc = read('src', 'components', 'AtlasModalContainer.tsx');
    expect(modalContainerSrc).toContain('CitePublicationModalHost');
    expect(modalContainerSrc).toContain('ensureReportLoaded(targetId)');

    const modalStoreSrc = read('src', 'stores', 'useAtlasModalStore.ts');
    expect(modalStoreSrc).toContain('reportId: report.id');

    expect(read('src', 'views', 'AnalyticsView.tsx')).toContain('useOptionalActiveFocus');
    expect(read('src', 'components', 'analytics', 'AnalyticsRankingsTable.tsx')).toContain('focusedCountryId');
    expect(read('src', 'views', 'CompareView.tsx')).toContain('useOptionalActiveFocus');
    expect(read('src', 'views', 'HeritageView.tsx')).toContain('useOptionalActiveFocus');

    const provSrc = read('src', 'views', 'ProvenanceQualityView.tsx');
    expect(provSrc).toContain('ProvenanceSectionId');
    expect(provSrc).toContain('atlasModalStore.openApiHub()');
    expect(provSrc).toContain('map?country=');
    expect(read('src', 'components', 'provenance', 'ApiConnectorsSection.tsx')).toContain('map?mode=choropleth&metric=');

    const regSrc = read('src', 'components', 'slaveVoyages', 'SlaveTradeRegistriesSection.tsx');
    expect(regSrc).toContain('ethnic-tree?group=');
    expect(regSrc).toContain('resolveMotherTongueAudioMatch');
    expect(regSrc).toContain('buildEntityKingdomsRoute');
    expect(read('src', 'components', 'slaveVoyages', 'AfricanPortInspectorDrawer.tsx')).toContain('buildEntityLanguagesRoute');

    const seedSrc = read('src', 'data', 'atlas-observations-seed.ts');
    expect(seedSrc).toContain('export const SEED_OBSERVATIONS: Observation[] = [');
    expect(seedSrc).toContain("africanUnionUrl: 'https://au.int/en/member_states/egypt'");
  });

  it('Wave 77: deduplicates onboardingConfig copy with static Tailwind tokens and wires Explore/Iconography hash back/forward parity', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const onbCfg = read('src', 'components', 'onboarding', 'onboardingConfig.ts');
    expect(onbCfg).toContain('const makeScreen');
    expect(onbCfg).toContain('const CTA_BASE_BG');
    expect(onbCfg).not.toContain('bg-${tone}-50');
    expect(onbCfg).toContain('bg-amber-50 dark:bg-amber-950/70');
    expect(onbCfg).toContain('bg-emerald-50 dark:bg-emerald-950/70');
    expect(onbCfg).toContain('bg-indigo-50 dark:bg-indigo-950/70');
    expect(onbCfg).toContain('bg-stone-100 dark:bg-zinc-800');
    expect(onbCfg).not.toContain('Welcome to Afriata, a curated gateway');

    const exploreSrc = read('src', 'views', 'ExploreView.tsx');
    expect(exploreSrc).toContain("initialHashState.screener");
    expect(exploreSrc).toContain("addEventListener('popstate', syncFromHash)");
    expect(exploreSrc).toContain('fromUrlNavRef');

    const iconSrc = read('src', 'views', 'IconographyView.tsx');
    expect(iconSrc).toContain('initialTab');
    expect(iconSrc).toContain('initialCollection');
    expect(iconSrc).toContain('initialLanguage');
    expect(iconSrc).toContain('initialViewMode');
    expect(read('src', 'components', 'slaveVoyages', 'SlaveTradeIconography.tsx')).toContain('handleSelectViewMode');

    const regSrc = read('src', 'views', 'RegionalView.tsx');
    expect(regSrc).toContain('onSectionChange');
    expect(regSrc).toContain('onViewModeChange');

    const seedSrc = read('src', 'data', 'atlas-observations-seed.ts');
    expect(seedSrc).toContain('export const SEED_OBSERVATIONS: Observation[] = [');
    expect(seedSrc).toContain("africanUnionUrl: 'https://au.int/en/member_states/egypt'");
  });

  it('Wave 83: trims entry chunk via canonicalReportId split & lazy @floating-ui/dom, drops redundant restoreFocusRef, and narrows 6 any sites', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');
    const navTitles = read('src', 'utils', 'navigationTitles.ts');
    expect(navTitles).toContain("from './canonicalReportId'");
    expect(navTitles).not.toContain("from './reportLocalization'");
    expect(read('src', 'utils', 'reportLocalization.ts')).toContain("export { toCanonicalReportId } from './canonicalReportId'");
    const tooltipSrc = read('src', 'components', 'JapandiTooltip.tsx');
    expect(tooltipSrc).toContain("import('@floating-ui/dom')");
    expect(tooltipSrc).toContain("import type { Placement } from '@floating-ui/dom'");
    expect(tooltipSrc).toContain('if (!active) return;');
    const prefsSrc = read('src', 'components', 'PreferencesDropdown.tsx');
    expect(prefsSrc).not.toContain('restoreFocusRef: triggerRef');
    expect(read('src', 'services', 'crossrefService.ts')).toContain('catch (err: unknown)');
    expect(read('src', 'data', 'externalApisIngestion.ts')).toContain('catch (err: unknown)');
    expect(read('src', 'data', 'reportDoiConcordance.ts')).toContain('catch (err: unknown)');
    expect(read('src', 'components', 'DoiVerificationModal.tsx')).toContain('catch (e: unknown)');
    expect(read('src', 'utils', 'pdfSharedHelpers.ts')).toContain('export interface CountryHeaderCanvasInput');
    expect(read('src', 'utils', 'academicExport.ts')).toContain('Parameters<typeof composeCountryHeaderCanvas>[0]');
  });

  it('Wave 84: narrows unlocked any sites across data/services/server, dedupes SW globPatterns, and tightens startup ceilings', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');
    expect(read('src', 'data', 'akpDatasets.ts')).toContain('icon: LucideIcon;');
    expect(read('src', 'data', 'africaData.ts')).toContain('export const parseNumberString = (val: unknown): number');
    expect(read('src', 'data', 'notebookFrontmatter.ts')).toContain('function parseYamlValue(valStr: string): string | number | boolean | null | string[]');
    expect(read('src', 'data', 'atlas-selectors.ts')).toContain('Array<{ year: string } & Record<string, string | number>>');
    expect(read('src', 'data', 'worldBankComprehensiveData.ts')).toContain('baseEstimated?: Partial<{');
    expect(read('src', 'services', 'wikipediaService.ts')).toContain("langlinks?: Array<{ '*'?: string }>");
    expect(read('server.ts')).toContain('let data: unknown = rawText;');
    expect(read('server.ts')).toContain('catch (err: unknown)');
    const viteCfg = read('vite.config.ts');
    const globBlock = viteCfg.slice(viteCfg.indexOf('globPatterns:'), viteCfg.indexOf('globIgnores:'));
    expect(globBlock).not.toContain("'manifest.webmanifest'");
    expect(globBlock).not.toContain("'favicon.svg'");
    expect(globBlock).not.toContain("'icon.svg'");
    const budget = JSON.parse(read('perf', 'budget.json'));
    expect(budget.ceilings.entryRawKB).toBeLessThanOrEqual(135);
    expect(budget.ceilings.startupJsGzipKB).toBeLessThanOrEqual(156);
  });

  it('Wave 85: patches transitive es-toolkit, standardizes on package-lock.json, excludes dist/docs/ images in offline-audit, and narrows remaining unlocked any sites', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.overrides['es-toolkit']).toBe('^1.53.1');
    expect(fs.existsSync(path.resolve(process.cwd(), 'package-lock.json'))).toBe(true);
    expect(fs.existsSync(path.resolve(process.cwd(), 'bun.lock'))).toBe(false);
    expect(read('scripts', 'offline-audit.mjs')).toContain("!f.startsWith('docs/')");
    expect(read('src', 'data', 'slaveTradeIllustrationsExtended.ts')).toContain('): SlaveTradeIllustration');
    expect(read('src', 'data', 'unescoHeritageRegistry.ts')).toContain('interface UnescoPhotoEntry');
    expect(read('src', 'components', 'JapandiTooltip.tsx')).toContain('React.ReactElement<{ tabIndex?: number }>');
    expect(read('src', 'utils', 'lazyWithRetry.tsx')).toContain('preload: () => Promise<unknown>');
    expect(read('server.ts')).toContain('Awaited<ReturnType<typeof import("vite").createServer>> | null');
  });

  it('Wave 86: refines 3 locked datasets with re-locked SHA-256 hashes and decomposes notebookIngestionPipeline and urlRouting', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const treeSvg = read('src', 'data', 'authenticEthnicTreeSvg.ts');
    expect(treeSvg).toContain('viewBox=\\"0 0 4331.2 4326.1\\"');
    expect(treeSvg.length).toBeLessThan(610_000);

    const seedSrc = read('src', 'data', 'atlas-observations-seed.ts');
    expect(seedSrc).toContain('status: ObservationStatus');
    expect(seedSrc).not.toContain('status: any');
    expect(seedSrc).toContain("const WB_COUNTRY_URL = 'https://data.worldbank.org/country/';");

    const wikiEntries = JSON.parse(read('src', 'data', 'wikipediaTableEntries.json')) as Array<Record<string, unknown>>;
    expect(wikiEntries).toHaveLength(310);
    expect(wikiEntries.filter((e) => e.religion === '' || e.religion === null)).toHaveLength(0);
    expect(read('src', 'data', 'wikipediaEthnicAtlas.ts')).toContain('religion?: string;');

    expect(read('src', 'data', 'notebookTaxonomy.ts')).toContain('export function normalizePillarKey');
    expect(read('src', 'data', 'notebookIngestionPipeline.ts')).toContain("from './notebookTaxonomy'");
    expect(read('src', 'utils', 'urlRoutingConstants.ts')).toContain('export function parseExploreHashQuery');
    expect(read('src', 'utils', 'urlRouting.ts')).toContain("from './urlRoutingConstants'");
  });

  it('Wave 87: narrows LiveCountryData index signatures, decomposes SlaveTradeRegistriesSection & HeritageView, and verifies ethnic tree SVG parity', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');
    const typesSrc = read('src', 'data', 'types.ts');
    const liveBlock = typesSrc.match(/export interface LiveCountryData\s*\{[\s\S]*?\n\}/)?.[0] || '';
    expect(liveBlock).toContain('[key: string]: unknown;');
    expect(liveBlock).not.toMatch(/:\s*any\b/);

    expect(read('src', 'components', 'slaveVoyages', 'SlaveTradeVoyagesPanel.tsx')).toContain(
      'export const SlaveTradeVoyagesPanel'
    );
    expect(read('src', 'components', 'slaveVoyages', 'SlaveTradeVoyagesPanel.tsx')).toContain(
      'export default SlaveTradeVoyagesPanel;'
    );
    expect(read('src', 'components', 'slaveVoyages', 'SlaveTradeRegistriesSection.tsx')).toContain(
      "from './SlaveTradeVoyagesPanel'"
    );

    expect(read('src', 'components', 'heritage', 'HeritageWorkbenchHeader.tsx')).toContain(
      'export const HeritageWorkbenchHeader'
    );
    expect(read('src', 'components', 'heritage', 'HeritageWorkbenchHeader.tsx')).toContain(
      'export default HeritageWorkbenchHeader;'
    );
    expect(read('src', 'views', 'HeritageView.tsx')).toContain(
      "from '../components/heritage/HeritageWorkbenchHeader'"
    );

    // Structural parity check between embedded ethnic tree SVG module and public asset
    const embeddedSvg = read('src', 'data', 'authenticEthnicTreeSvg.ts').replace(/\\"/g, '"');
    const publicSvg = read('public', 'afriata-ethnic-tree.svg');
    for (const [label, src] of [
      ['authenticEthnicTreeSvg.ts', embeddedSvg],
      ['public/afriata-ethnic-tree.svg', publicSvg],
    ] as const) {
      expect(src, `${label} viewBox`).toContain('viewBox="0 0 4331.2 4326.1"');
      expect((src.match(/<path\b/g) || []).length, `${label} path count`).toBe(952);
      expect((src.match(/<text\b/g) || []).length, `${label} text count`).toBe(695);
      expect((src.match(/\bid="/g) || []).length, `${label} id count`).toBe(1935);
      expect((src.match(/<g\b/g) || []).length, `${label} balanced <g>`).toBe(
        (src.match(/<\/g>/g) || []).length
      );
      expect(src, `${label} NaN guard`).not.toMatch(/\bNaN\b/);
    }
  });

  it('Wave 88: decomposes ThematicPillarsView & ResearchReportArticleView and enforces strict SVG path syntax across ethnic tree SVGs', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');
    expect(read('src', 'components', 'thematicPillars', 'buildPillarIndicators.ts')).toContain(
      'export function buildPillarIndicators('
    );
    expect(read('src', 'views', 'ThematicPillarsView.tsx')).toContain(
      "from '../components/thematicPillars/buildPillarIndicators'"
    );
    expect(read('src', 'components', 'reports', 'ResearchReportArticleHeader.tsx')).toContain(
      'export const ResearchReportArticleHeader'
    );
    expect(read('src', 'components', 'reports', 'ResearchReportArticleHeader.tsx')).toContain(
      'export default ResearchReportArticleHeader;'
    );
    expect(read('src', 'views', 'ResearchReportArticleView.tsx')).toContain(
      "from '../components/reports/ResearchReportArticleHeader'"
    );

    // Spec-compliant SVG 1.1/2 path syntax check to prevent decimal-fusion or arc-flag regressions
    const ARITY: Record<string, number> = {
      M: 2, m: 2, L: 2, l: 2, H: 1, h: 1, V: 1, v: 1,
      C: 6, c: 6, S: 4, s: 4, Q: 4, q: 4, T: 2, t: 2, A: 7, a: 7, Z: 0, z: 0,
    };
    const validatePathD = (d: string): { cmds: number; arcs: number } => {
      let i = 0;
      const n = d.length;
      const skipWsp = () => { while (i < n && /[\s]/.test(d[i])) i++; };
      const skipSep = () => { skipWsp(); if (i < n && d[i] === ',') { i++; skipWsp(); } };
      const readFlag = () => {
        skipSep();
        if (i >= n || (d[i] !== '0' && d[i] !== '1')) throw new Error(`Bad arc flag at ${i}: ${d.slice(Math.max(0, i - 10), i + 10)}`);
        i++;
      };
      const readNum = () => {
        skipSep();
        const start = i;
        if (i < n && (d[i] === '+' || d[i] === '-')) i++;
        let digits = false;
        while (i < n && d[i] >= '0' && d[i] <= '9') { digits = true; i++; }
        if (i < n && d[i] === '.') { i++; while (i < n && d[i] >= '0' && d[i] <= '9') { digits = true; i++; } }
        if (!digits) throw new Error(`Bad number at ${start}: ${d.slice(Math.max(0, start - 10), start + 10)}`);
        if (i < n && (d[i] === 'e' || d[i] === 'E')) {
          const ePos = i++;
          if (i < n && (d[i] === '+' || d[i] === '-')) i++;
          let eDig = false;
          while (i < n && d[i] >= '0' && d[i] <= '9') { eDig = true; i++; }
          if (!eDig) i = ePos;
        }
        if (!Number.isFinite(Number(d.slice(start, i)))) throw new Error(`Non-finite number at ${start}`);
      };
      let cmd: string | null = null;
      let cmds = 0;
      let arcs = 0;
      skipWsp();
      while (i < n) {
        skipWsp();
        if (i >= n) break;
        const ch = d[i];
        if ((ch >= 'A' && ch <= 'Z') || (ch >= 'a' && ch <= 'z')) {
          if (!(ch in ARITY)) throw new Error(`Unknown SVG command '${ch}' at ${i}`);
          cmd = ch;
          i++;
        } else if (cmd === null) {
          throw new Error('SVG path missing leading command');
        } else if (cmd === 'M') cmd = 'L';
        else if (cmd === 'm') cmd = 'l';
        else if (cmd === 'Z' || cmd === 'z') throw new Error(`Unexpected token after Z at ${i}`);
        if (cmd === 'A' || cmd === 'a') {
          readNum(); readNum(); readNum(); readFlag(); readFlag(); readNum(); readNum();
          arcs++;
        } else {
          for (let k = 0; k < ARITY[cmd]; k++) readNum();
        }
        cmds++;
      }
      return { cmds, arcs };
    };

    const embeddedRaw = read('src', 'data', 'authenticEthnicTreeSvg.ts');
    const embeddedMatch = embeddedRaw.match(/export const AUTHENTIC_ETHNIC_TREE_RAW_SVG = ("[\s\S]*");\s*$/);
    expect(embeddedMatch).not.toBeNull();
    const embeddedSvg = JSON.parse(embeddedMatch![1]) as string;
    const publicSvg = read('public', 'afriata-ethnic-tree.svg');

    for (const [label, svg, expectedCmds, expectedArcs] of [
      ['authenticEthnicTreeSvg.ts', embeddedSvg, 13987, 5148],
      ['public/afriata-ethnic-tree.svg', publicSvg, -1, -1],
    ] as const) {
      const ds = [...svg.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1]);
      expect(ds.length, `${label} path count`).toBe(952);
      let cmds = 0;
      let arcs = 0;
      for (const d of ds) {
        const res = validatePathD(d);
        cmds += res.cmds;
        arcs += res.arcs;
      }
      if (expectedCmds >= 0) expect(cmds, `${label} command count`).toBe(expectedCmds);
      if (expectedArcs >= 0) expect(arcs, `${label} arc count`).toBe(expectedArcs);
    }
  });

  it('keeps Wave 89 RegionalHeaderPanel and CountryDossierHeader decompositions dual-exported and wired', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');
    const regionalHeader = read('src', 'components', 'regional', 'RegionalHeaderPanel.tsx');
    expect(regionalHeader).toContain('export const RegionalSelectorPanel');
    expect(regionalHeader).toContain('export const RegionalHeaderPanel');
    expect(regionalHeader).toContain('export default RegionalHeaderPanel;');

    const regionalView = read('src', 'views', 'RegionalView.tsx');
    expect(regionalView).toContain("from '../components/regional/RegionalHeaderPanel'");

    const countryHeader = read('src', 'components', 'country', 'CountryDossierHeader.tsx');
    expect(countryHeader).toContain('export const CountryDossierHeader');
    expect(countryHeader).toContain('export default CountryDossierHeader;');

    const countryView = read('src', 'views', 'CountryView.tsx');
    expect(countryView).toContain("from '../components/country/CountryDossierHeader'");
  });

  it('keeps Wave 90 PeoplePillarSection and DoiAuditReportCard decompositions dual-exported and typed', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');
    const peoplePillar = read('src', 'components', 'thematicPillars', 'PeoplePillarSection.tsx');
    expect(peoplePillar).toContain('export const PeoplePillarSection');
    expect(peoplePillar).toContain('export default PeoplePillarSection;');

    const physPillars = read('src', 'components', 'thematicPillars', 'PhysicalHumanPillars.tsx');
    expect(physPillars).toContain("from './PeoplePillarSection'");
    expect(physPillars).toContain("from './pillarSectionShared'");

    const doiCard = read('src', 'components', 'doi', 'DoiAuditReportCard.tsx');
    expect(doiCard).toContain('export const DoiAuditReportCard');
    expect(doiCard).toContain('export default DoiAuditReportCard;');

    const doiModal = read('src', 'components', 'DoiVerificationModal.tsx');
    expect(doiModal).toContain("from './doi/DoiAuditReportCard'");
    expect(doiModal).not.toContain('Record<string, any>');
    expect(doiModal).toContain('Record<string, DoiTemplateEntry>');
  });

  it('keeps Wave 91 PortsFloatingLegendDeck and ArchivalViewerHeader decompositions dual-exported and Record<string, any> narrowings intact', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const legendDeck = read('src', 'components', 'slaveVoyages', 'PortsFloatingLegendDeck.tsx');
    expect(legendDeck).toContain('export const PortsFloatingLegendDeck');
    expect(legendDeck).toContain('export default PortsFloatingLegendDeck;');

    const portsMap = read('src', 'components', 'slaveVoyages', 'AfricanPortsMap.tsx');
    expect(portsMap).toContain("from './PortsFloatingLegendDeck'");

    const viewerHeader = read('src', 'components', 'common', 'ArchivalViewerHeader.tsx');
    expect(viewerHeader).toContain('export const ArchivalViewerHeader');
    expect(viewerHeader).toContain('export default ArchivalViewerHeader;');

    const viewer = read('src', 'components', 'common', 'ArchivalImageViewer.tsx');
    expect(viewer).toContain("from './ArchivalViewerHeader'");

    for (const rel of [
      ['src', 'utils', 'apiClient.ts'],
      ['src', 'components', 'MultiCountryRadarMatrix.tsx'],
      ['src', 'data', 'externalApisIngestion.ts'],
      ['src', 'data', 'notebookIngestionPipeline.ts'],
    ]) {
      expect(read(...rel)).not.toContain('Record<string, any>');
    }
  });

  it('keeps Wave 92 AtlasEntityFacts narrowing and notebookFrontmatter / ExplorerDockCohortsPanel decompositions intact', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const typesSrc = read('src', 'data', 'types.ts');
    expect(typesSrc).toContain('export interface AtlasEntityFacts');
    expect(typesSrc).toContain('facts: AtlasEntityFacts;');
    expect(typesSrc).not.toContain('Record<string, any>');

    const storeSrc = read('src', 'data', 'atlas-store.ts');
    expect(storeSrc).toContain('public getFacts(entityId: string): AtlasEntityFacts');
    expect(storeSrc).not.toContain('Record<string, any>');

    const frontmatterSrc = read('src', 'data', 'notebookFrontmatter.ts');
    expect(frontmatterSrc).toContain('export interface NotebookMetadataHeader');
    expect(frontmatterSrc).toContain('export function parseFrontmatter');
    expect(frontmatterSrc).not.toContain('Record<string, any>');

    const pipelineSrc = read('src', 'data', 'notebookIngestionPipeline.ts');
    expect(pipelineSrc).toContain("from './notebookFrontmatter'");

    const cohortsPanel = read('src', 'components', 'ethnicTree', 'ExplorerDockCohortsPanel.tsx');
    expect(cohortsPanel).toContain('export const ExplorerDockCohortsPanel');
    expect(cohortsPanel).toContain('export default ExplorerDockCohortsPanel;');

    const leftDock = read('src', 'components', 'ethnicTree', 'AfriataExplorerLeftDock.tsx');
    expect(leftDock).toContain("from './ExplorerDockCohortsPanel'");
  });

  it('keeps Wave 93 MolecularStructuralSections and FuturePillarSection decompositions dual-exported and wired', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const molStruct = read('src', 'components', 'slaveVoyages', 'MolecularStructuralSections.tsx');
    expect(molStruct).toContain('export const MolecularUnderdevelopmentSection');
    expect(molStruct).toContain('export const MolecularBioarchaeologySection');
    expect(molStruct).toContain('export default MolecularBioarchaeologySection;');

    const molView = read('src', 'components', 'slaveVoyages', 'MolecularLegaciesView.tsx');
    expect(molView).toContain("from './MolecularStructuralSections'");

    const futurePillar = read('src', 'components', 'thematicPillars', 'FuturePillarSection.tsx');
    expect(futurePillar).toContain('export const FuturePillarSection');
    expect(futurePillar).toContain('export default FuturePillarSection;');

    const cePillars = read('src', 'components', 'thematicPillars', 'CulturalEconomicPillars.tsx');
    expect(cePillars).toContain("from './FuturePillarSection'");
  });

  it('keeps Wave 94 IconographyThemeDrawer and executeSearchSelection decompositions exported and wired', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const themeDrawer = read('src', 'components', 'slaveVoyages', 'IconographyThemeDrawer.tsx');
    expect(themeDrawer).toContain('export const IconographyThemeDrawer');
    expect(themeDrawer).toContain('export default IconographyThemeDrawer;');

    const iconography = read('src', 'components', 'slaveVoyages', 'SlaveTradeIconography.tsx');
    expect(iconography).toContain("from './IconographyThemeDrawer'");
    expect(iconography).not.toContain("from 'motion/react'");

    const searchExec = read('src', 'components', 'search', 'executeSearchSelection.ts');
    expect(searchExec).toContain('export function executeSearchSelection');
    expect(searchExec).toContain('export interface ExecuteSearchSelectionParams');

    const searchModal = read('src', 'components', 'SearchModal.tsx');
    expect(searchModal).toContain("from './search/executeSearchSelection'");
    expect(searchModal).not.toContain("from '../utils/urlRouting'");
    expect(searchModal).not.toContain("from '../stores/useAtlasModalStore'");
  });

  it('keeps Wave 95 NavigationRegionsSection and urlRoutingSerializer decompositions exported and wired', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const regionsSec = read('src', 'components', 'navigation', 'NavigationRegionsSection.tsx');
    expect(regionsSec).toContain('export const NavigationRegionsSection');
    expect(regionsSec).toContain('export default NavigationRegionsSection;');

    const drawer = read('src', 'components', 'NavigationDrawer.tsx');
    expect(drawer).toContain("from './navigation/NavigationRegionsSection'");
    expect(drawer).not.toContain("from '../data/svgGeographySystem'");
    expect(drawer).not.toContain("from '../data/unGeoschemeColors'");

    const serializer = read('src', 'utils', 'urlRoutingSerializer.ts');
    expect(serializer).toContain('export function serializeAtlasRoute');
    expect(serializer).toContain('export function resolveQueryTabStateResets');
    expect(serializer).toContain('export function navigateToAtlasRoute');

    const routing = read('src', 'utils', 'urlRouting.ts');
    expect(routing).toContain("from './urlRoutingSerializer'");
  });

  it('keeps Wave 96 CompareLineupRibbon, externalApisPayloadParser, kingdomArtifactShapes, and atlasRouterCodecs decompositions exported and wired', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const ribbon = read('src', 'components', 'compare', 'CompareLineupRibbon.tsx');
    expect(ribbon).toContain('export const CompareLineupRibbon');
    expect(ribbon).toContain('export default CompareLineupRibbon;');

    const compareView = read('src', 'views', 'CompareView.tsx');
    expect(compareView).toContain("from '../components/compare/CompareLineupRibbon'");

    const payloadParser = read('src', 'data', 'externalApisPayloadParser.ts');
    expect(payloadParser).toContain('export interface ExtractedLiveObservation');
    expect(payloadParser).toContain('export const WbRowSchema');
    expect(payloadParser).toContain('export function extractLiveObservationFromPayload');

    const ingestion = read('src', 'data', 'externalApisIngestion.ts');
    expect(ingestion).toContain("from './externalApisPayloadParser'");
    expect(ingestion).toContain('export { extractLiveObservationFromPayload');

    const artifactShapes = read('src', 'components', 'cartography', 'kingdomArtifactShapes.ts');
    expect(artifactShapes).toContain('export function drawExtendedKingdomArtifactShape');

    const artifactRenderer = read('src', 'components', 'cartography', 'kingdomArtifact3DRenderer.ts');
    expect(artifactRenderer).toContain("from './kingdomArtifactShapes'");

    const routerCodecs = read('src', 'hooks', 'atlasRouterCodecs.ts');
    expect(routerCodecs).toContain('export interface AtlasRouteState');
    expect(routerCodecs).toContain('export const TAB_QUERY_CODECS');

    const router = read('src', 'hooks', 'useAtlasRouter.ts');
    expect(router).toContain("from './atlasRouterCodecs'");
  });

  it('keeps Wave 97 MotherTonguesGreetingBanner, PrivacyStorageInspector, AfcftaOutcomesDashboard, and compareMetricGroups decompositions exported and wired', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const greetingBanner = read('src', 'components', 'MotherTonguesGreetingBanner.tsx');
    expect(greetingBanner).toContain('export const MotherTonguesGreetingBanner');
    expect(greetingBanner).toContain('export default MotherTonguesGreetingBanner;');

    const scrubber = read('src', 'components', 'MotherTonguesWaveformScrubber.tsx');
    expect(scrubber).toContain("from './MotherTonguesGreetingBanner'");

    const storageInspector = read('src', 'components', 'privacy', 'PrivacyStorageInspector.tsx');
    expect(storageInspector).toContain('export const PrivacyStorageInspector');
    expect(storageInspector).toContain('export default PrivacyStorageInspector;');

    const privacyView = read('src', 'views', 'PrivacySectionView.tsx');
    expect(privacyView).toContain("from '../components/privacy/PrivacyStorageInspector'");

    const outcomesDash = read('src', 'components', 'afcfta', 'AfcftaOutcomesDashboard.tsx');
    expect(outcomesDash).toContain('export const AfcftaOutcomesDashboard');
    expect(outcomesDash).toContain('export default AfcftaOutcomesDashboard;');

    const simulator = read('src', 'components', 'afcfta', 'AfcftaTradeCorridorSimulator.tsx');
    expect(simulator).toContain("from './AfcftaOutcomesDashboard'");

    const metricGroups = read('src', 'components', 'compare', 'compareMetricGroups.ts');
    expect(metricGroups).toContain('export const PPP_PRICE_LEVEL_FACTORS');
    expect(metricGroups).toContain('export function buildCompareMetricGroups');

    const matrix = read('src', 'components', 'compare', 'CompareMetricMatrix.tsx');
    expect(matrix).toContain("from './compareMetricGroups'");
    expect(matrix).toContain('export { PPP_PRICE_LEVEL_FACTORS };');
  });

  it('keeps Wave 98 defaultAuthenticSvg, resolveInitialEthnicGroup, EthnicTreeHudBar, and useFocalCanvasNativeGestures decompositions exported and wired', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const defaultSvg = read('src', 'components', 'ethnicTree', 'defaultAuthenticSvg.ts');
    expect(defaultSvg).toContain('export const escapeSvgXml');
    expect(defaultSvg).toContain('export function buildDefaultAuthenticSvg');

    const overlayViewer = read('src', 'components', 'ethnicTree', 'ActualSvgOverlayViewer.tsx');
    expect(overlayViewer).toContain("from './defaultAuthenticSvg'");

    const initialGroup = read('src', 'components', 'ethnicTree', 'resolveInitialEthnicGroup.ts');
    expect(initialGroup).toContain('export interface InitialEthnicGroupResolution');
    expect(initialGroup).toContain('export function resolveInitialEthnicGroup');

    const explorer = read('src', 'components', 'ethnicTree', 'AfriataExplorer.tsx');
    expect(explorer).toContain("from './resolveInitialEthnicGroup'");

    const hudBar = read('src', 'components', 'ethnicTree', 'EthnicTreeHudBar.tsx');
    expect(hudBar).toContain('export const EthnicTreeHudBar');
    expect(hudBar).toContain('export default EthnicTreeHudBar;');

    const canvas = read('src', 'components', 'ethnicTree', 'EthnicTreeCanvas.tsx');
    expect(canvas).toContain("from './EthnicTreeHudBar'");

    const nativeGestures = read('src', 'hooks', 'useFocalCanvasNativeGestures.ts');
    expect(nativeGestures).toContain('export function useFocalCanvasNativeGestures');

    const panZoom = read('src', 'hooks', 'useFocalCanvasPanZoom.ts');
    expect(panZoom).toContain("from './useFocalCanvasNativeGestures'");
  });

  it('keeps Wave 99 atlas-store, offlineArchivePin, AfricaMap decompositions wired and composite-lock data barrels bit-identical', async () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    expect(read('src', 'data', 'atlasStoreHelpers.ts')).toContain('export function indexObservationsIntoMaps');
    expect(read('src', 'data', 'atlas-store.ts')).toContain("from './atlasStoreHelpers'");

    expect(read('src', 'utils', 'offlineArchiveHelpers.ts')).toContain('export async function warmDeferredJson');
    expect(read('src', 'utils', 'offlineArchivePin.ts')).toContain("from './offlineArchiveHelpers'");

    const overlayPanels = read('src', 'components', 'africaMap', 'AfricaMapOverlayPanels.tsx');
    expect(overlayPanels).toContain('export const AfricaMapOverlayPanels');
    expect(overlayPanels).toContain('export default AfricaMapOverlayPanels;');
    expect(read('src', 'components', 'africaMap', 'africaMapTypes.ts')).toContain('export interface AfricaMapProps');
    expect(read('src', 'components', 'africaMap', 'useAfricaMapCursorAndTouchHud.ts')).toContain('export function useAfricaMapCursorHud');

    const mapSrc = read('src', 'components', 'AfricaMap.tsx');
    expect(mapSrc).toContain("from './africaMap/AfricaMapOverlayPanels'");
    expect(mapSrc).toContain("from './africaMap/africaMapTypes'");
    expect(mapSrc).toContain("from './africaMap/useAfricaMapCursorAndTouchHud'");

    const datasets = JSON.parse(read('research', 'datasets.json')) as string[];
    expect(datasets).toHaveLength(8);
    const hashes = JSON.parse(read('research', 'hashes.json')) as Record<string, { composite?: boolean; sha256: string; parts?: Array<{ path: string; sha256: string }> }>;
    const checksums = JSON.parse(read('research', 'checksums.json')) as { datasets: Record<string, { composite?: boolean; sha256: string; parts?: Array<{ path: string; sha256: string }> }> };
    for (const ds of ['src/data/afriataMasterTreeData.ts', 'src/data/slaveVoyagesData.ts']) {
      expect(hashes[ds]?.composite).toBe(true);
      expect(checksums.datasets[ds]?.composite).toBe(true);
      expect(hashes[ds]?.parts).toHaveLength(5);
      expect(checksums.datasets[ds]?.sha256).toBe(hashes[ds]?.sha256);
    }

    const sv = await import('../data/slaveVoyagesData');
    const mt = await import('../data/afriataMasterTreeData');
    const digest = (v: unknown) => crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');

    const expected: Record<string, string> = {
      AFRICAN_ORIGINS_PEOPLE: '29cc41d1dfc82f5a0354ba1c9a5b84fca6c76f21a97970b53eec46471958ebdf',
      CANONICAL_VOYAGES: '61efde0ad01e3f0f4f4f5d1f783add41dfd19b22744862c3756991b75d6bf422',
      CARRIER_BREAKDOWN: '2c9aa32950ca6c60ddae1f74a2f29f2ac7d8392e4901fedf350bce99c0794131',
      CENTURY_TIME_SERIES: 'dd7f9d4903e208ee3ad0bd87bd6e5b0a8c43a0899685b5178c9e4509eda492b3',
      DISEMBARKATION_REGION_TOTALS: '3cf47189524218f642d67a79157eed63152058107a4b463cebfe07d3235ad86a',
      EMBARKATION_REGION_TOTALS: '9f34e900a174748a308d79c9fe404fd02a8ce4dd7cb3381d373be2c435596ca9',
      ENSLAVERS_REGISTRY: 'fb500a1347b6352619aea6e625ac575eb3e7ad92ea9eaeffc56d0c411a2586d5',
      REGIONAL_ROUTE_FLOWS: 'fbc6ad89c41a8866abe82bb809a5eeb0a8a6a4be87693aab7770fc18d0ff8fdb',
      SLAVEVOYAGES_METADATA: '0e0f74575535a750fcb19cf6bdbfed4bebff3cacb903d9a554fbd38527f1363c',
      TIMELINE_MILESTONES: '0a078bf14f4fca83a4e823c130b90457b8e7ddcff28ffbf4f97d5e403253822d',
      AFRIATA_COUNTRY_CONDUITS: '2ae6dfb8fe6e67e5228eabd4f08ce18b1e5e03df6429b8a6c2515a915a3730ff',
      CENTRAL_LOBE_NODES: '93a9114285441e4a92880867fedbeda54b061565251ad454d9466e1f6c366d33',
      CX: 'a95003b45be93384dd5ed925347c23b51c4d549800d45d4b45b45498ea97bf64',
      CY: '7bdfc0f5426e3a8799bf691c6abee3a7cddd5784b78a5901e5b892101ee1da26',
      TAST_COHORTS: '2e2d5270aece7c799f8a13accaf1b79f61ad9d05b901434ee96631b6be8956c9',
      VBH: 'df05080baf2f932bff731feb5558835698b48d564ad4a6b3c9e58c36f206a851',
      VBW: '3737bef87b956b3fc24a110ff21308293ebe5cb4f15ed5d501aac5a3bd9876c6',
    };
    const combined: Record<string, unknown> = { ...sv, ...mt };
    for (const [key, expectedSha] of Object.entries(expected)) {
      expect(digest(combined[key]), key).toBe(expectedSha);
    }
  });

  it('keeps Wave 100 App.tsx decomposition wired, dual-exported, free of duplicate lazy imports, and maintains 0 non-test modules >=700 LOC', async () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');

    const shortcutsSrc = read('src', 'hooks', 'useAtlasKeyboardShortcuts.ts');
    expect(shortcutsSrc).toContain('export interface UseAtlasKeyboardShortcutsParams');
    expect(shortcutsSrc).toContain('export function useAtlasKeyboardShortcuts');
    expect(shortcutsSrc).toContain('atlasModalStore.openSearch()');
    expect(shortcutsSrc).toContain('atlasModalStore.openShortcuts()');
    expect(shortcutsSrc).toContain('isImeComposingEvent(e)');
    expect(shortcutsSrc).toContain('isFormOrEditableTarget(e.target)');

    const switchSrc = read('src', 'components', 'AtlasRouteViewSwitch.tsx');
    expect(switchSrc).toContain('export interface AtlasViewComponents');
    expect(switchSrc).toContain('export interface AtlasRouteViewSwitchProps');
    expect(switchSrc).toContain('export function isFullBleedAtlasTab');
    expect(switchSrc).toContain('export const AtlasRouteViewSwitch');
    expect(switchSrc).toContain('export default AtlasRouteViewSwitch;');
    expect(switchSrc).not.toMatch(/\bimport\s*\(/);

    const appSrc = read('src', 'App.tsx');
    expect(appSrc).toContain("from './hooks/useAtlasKeyboardShortcuts'");
    expect(appSrc).toContain("from './components/AtlasRouteViewSwitch'");
    expect(appSrc).toContain('const ATLAS_VIEW_COMPONENTS: AtlasViewComponents');
    expect(appSrc).toContain('useAtlasKeyboardShortcuts({');
    expect(appSrc).toContain('isFullBleedAtlasTab(currentTab, isIconographyIngestion, slaveTradeSubTab)');
    expect(appSrc).toContain('<AtlasRouteViewSwitch');

    const { isFullBleedAtlasTab } = await import('../components/AtlasRouteViewSwitch');
    expect(isFullBleedAtlasTab('map', false)).toBe(true);
    expect(isFullBleedAtlasTab('ethnic-tree', false)).toBe(true);
    expect(isFullBleedAtlasTab('archival-cartography', false)).toBe(true);
    expect(isFullBleedAtlasTab('heritage', false)).toBe(true);
    expect(isFullBleedAtlasTab('iconography', false)).toBe(false);
    expect(isFullBleedAtlasTab('iconography', true)).toBe(true);
    expect(isFullBleedAtlasTab('slave-trade', false, 'overview')).toBe(false);
    expect(isFullBleedAtlasTab('slave-trade', false, 'flow-map')).toBe(true);
    expect(isFullBleedAtlasTab('slave-trade', false, 'ports')).toBe(true);
    expect(isFullBleedAtlasTab('overview', false)).toBe(false);

    // Codebase-wide modularity invariant: 0 non-test .ts/.tsx modules >= 700 LOC
    const walkSrc = (dir: string): string[] => {
      const out: string[] = [];
      for (const entry of fs.readdirSync(dir)) {
        const full = path.join(dir, entry);
        if (fs.statSync(full).isDirectory()) {
          out.push(...walkSrc(full));
        } else if (/\.(ts|tsx)$/.test(entry) && !full.includes(`${path.sep}__tests__${path.sep}`) && !/\.test\./.test(entry)) {
          out.push(full);
        }
      }
      return out;
    };
    const oversized = walkSrc(path.resolve(process.cwd(), 'src'))
      .map((f) => {
        const raw = fs.readFileSync(f, 'utf8');
        const loc = raw.split(/\r?\n/).length - (raw.endsWith('\n') ? 1 : 0);
        return { file: path.relative(process.cwd(), f), loc };
      })
      .filter((x) => x.loc >= 700);
    expect(oversized).toEqual([]);
  });

  it('keeps Wave 101 AGENTS.md Section 11 ceilings, shared-reuse mandate, and <=500 LOC helper compliance locked', () => {
    const read = (...p: string[]) => fs.readFileSync(path.resolve(process.cwd(), ...p), 'utf8');
    const agents = read('AGENTS.md');

    expect(agents).toContain('## 11. Module Size Ceilings, Shared-Consolidation Reuse & Waves 76–100 Synthesis Directive');
    expect(agents).toContain('<=700 LOC');
    expect(agents).toContain('<=500 LOC');
    expect(agents).toContain('explicit user approval');
    expect(agents).toContain('### 11.2 Mandatory Reuse of Existing Shared Consolidations');
    expect(agents).toContain('### 11.3 Consolidated Insights from Waves 76–100');

    for (const helper of [
      ['src', 'hooks', 'useAtlasKeyboardShortcuts.ts'],
      ['src', 'components', 'AtlasRouteViewSwitch.tsx'],
    ]) {
      const raw = read(...helper);
      const loc = raw.split(/\r?\n/).length - (raw.endsWith('\n') ? 1 : 0);
      expect(loc, `${helper.join('/')} must remain <= 500 LOC`).toBeLessThanOrEqual(500);
    }
  });
});
