import type { CanonicalNavTab } from '../components/NavigationDrawer';
import type { MapDisplayMode } from '../components/AfricaMap';
import type { SlaveTradeSubTab } from '../views/SlaveTradeView';
import type { CountryTabType } from '../views/CountryView';
import type { ThematicPillarId } from '../services/wikipediaService';
import type { AfricanRegion } from '../data/types';
import { resolveAppBasePath } from './assetPath';
import {
  VALID_MAP_MODES,
  REGION_ID_TO_NAME,
  VALID_SLAVE_TRADE_SUBTABS,
  VALID_COUNTRY_TABS,
  VALID_PILLAR_IDS,
  VALID_OVERVIEW_PERSPECTIVES,
  VALID_REGIONAL_SECTIONS,
  VALID_APP_MODALS,
  VALID_PROVENANCE_SECTIONS,
  VALID_TAST_LAYERS,
  VALID_LANGUAGE_TABS,
  VALID_HERITAGE_REGIONS,
  VALID_HERITAGE_CATEGORIES,
  isReportScopedModal,
  isValidAfricanRegion,
  parseExploreHashQuery,
  pickValid,
  setIf,
  withQs,
} from './urlRoutingConstants';
import type { ParsedExploreQuery } from './urlRoutingConstants';

export {
  REGION_ID_TO_NAME,
  VALID_SLAVE_TRADE_SUBTABS,
  VALID_COUNTRY_TABS,
  VALID_PILLAR_IDS,
  VALID_OVERVIEW_PERSPECTIVES,
  VALID_REGIONAL_SECTIONS,
  VALID_APP_MODALS,
  VALID_PROVENANCE_SECTIONS,
  VALID_TAST_LAYERS,
  VALID_LANGUAGE_TABS,
  VALID_HERITAGE_REGIONS,
  VALID_HERITAGE_CATEGORIES,
  isReportScopedModal,
  isValidAfricanRegion,
  parseExploreHashQuery,
  buildExploreHash,
} from './urlRoutingConstants';

export type {
  ExploreTopologyFilter,
  ExploreSortField,
  ExploreSortOrder,
  ExploreViewLayout,
  ParsedExploreQuery,
} from './urlRoutingConstants';

function applyModalQueryParam(
  hash: string,
  activeModal?: string | null,
  activeModalReportId?: string | null
): string {
  const qIdx = hash.indexOf('?');
  const base = qIdx >= 0 ? hash.slice(0, qIdx) : hash;
  const qs = qIdx >= 0 ? hash.slice(qIdx + 1) : '';
  const params = new URLSearchParams(qs);
  if (activeModal && VALID_APP_MODALS.has(activeModal)) {
    params.set('modal', activeModal);
    if (isReportScopedModal(activeModal) && activeModalReportId) {
      params.set('report', activeModalReportId);
    } else {
      params.delete('report');
    }
  } else {
    params.delete('modal');
    params.delete('report');
  }
  const nextQs = params.toString();
  return nextQs ? `${base}?${nextQs}` : base;
}


export interface ParsedAtlasRoute {
  tab: CanonicalNavTab;
  entityId?: string;
  region?: AfricanRegion;
  regionalSection?: string;
  regionalMode?: 'region-dossier' | 'matrix';
  overviewPerspective?: 'mosaic' | 'pulse' | 'observatories' | 'provenance';
  indicator?: string;
  analyticsTab?: 'rankings' | 'timeseries' | 'correlation';
  corrX?: string;
  corrY?: string;
  countryTab?: CountryTabType;
  pillarId?: ThematicPillarId;
  mapRegion?: AfricanRegion | 'All';
  mapAdmin1?: string;
  mapFocusCountry?: boolean;
  mapMode?: MapDisplayMode;
  mapCartographySource?: 'authentic_final' | 'schematic';
  mapBlocId?: string;
  mapYear?: number;
  showCriticalMinerals?: boolean;
  akpCategory?: string;
  plateId?: string;
  searchQuery?: string;
  iconographyTab?: 'registry' | 'ingestion';
  iconographyCollection?: string;
  iconographyLanguage?: string;
  iconographyView?: 'grid' | 'list';
  siteId?: number;
  compareCountries?: string[];
  compareTab?: 'matrix' | 'afcfta';
  provenanceSection?: 'all' | 'pipeline' | 'connectors' | 'export' | 'flags';
  ethnicPanelOpen?: boolean;
  ethnicMolecular?: boolean;
  ethnicTastLayer?: 'all' | 'first' | 'second' | 'third';
  kingdomId?: string;
  toponymQuery?: string;
  archivalTab?: 'curtain' | 'streamlines' | 'kingdoms';
  langId?: string;
  langTab?: 'families' | 'waveforms' | 'comparator' | 'typology' | 'lingua-francas' | 'countries';
  langFamilyId?: string;
  heritageViewMode?: 'viewer' | 'directory';
  heritageRegion?: 'All' | 'Africa' | 'Arab States';
  heritageCategory?: 'All' | 'Cultural' | 'Natural' | 'Mixed' | 'Danger';
  heritageBiome?: string;
  slaveTradeSubTab?: SlaveTradeSubTab;
  portId?: string;
  ethnicGroupId?: string;
  blocId?: string;
  exploreQuery?: ParsedExploreQuery;
  modal?: string;
  modalReportId?: string;
}

export interface SerializableAtlasRouteState {
  currentTab: CanonicalNavTab;
  selectedEntityId?: string;
  overviewPerspective?: 'mosaic' | 'pulse' | 'observatories' | 'provenance';
  countryActiveTab?: CountryTabType;
  activePillar?: ThematicPillarId;
  activeRegion?: AfricanRegion;
  regionalSection?: string;
  regionalMode?: 'region-dossier' | 'matrix';
  selectedIndicatorForAnalytics?: string;
  activeAnalyticsTab?: 'rankings' | 'timeseries' | 'correlation';
  analyticsCorrX?: string;
  analyticsCorrY?: string;
  compareInitialCountries?: string[];
  compareTab?: 'matrix' | 'afcfta';
  provenanceSection?: 'all' | 'pipeline' | 'connectors' | 'export' | 'flags';
  ethnicPanelOpen?: boolean;
  ethnicMolecular?: boolean;
  ethnicTastLayer?: 'all' | 'first' | 'second' | 'third';
  activeMapFocusCountryId?: string;
  activeMapAdmin1Name?: string;
  activeMapMetric?: string;
  activeMapRegion?: AfricanRegion | 'All';
  activeMapMode?: MapDisplayMode;
  activeMapCartographySource?: 'authentic_final' | 'schematic';
  activeMapBlocId?: string;
  activeMapYear?: number;
  activeMapCorrX?: string;
  activeMapCorrY?: string;
  activeMapCriticalMinerals?: boolean;
  activeMapAkpCategory?: string;
  activeArchivalKingdomId?: string;
  activeArchivalPlateId?: string;
  activeArchivalToponym?: string;
  archivalTab?: 'curtain' | 'streamlines' | 'kingdoms';
  activeIconographyPlateId?: string;
  activeIconographySearchQuery?: string;
  iconographyTab?: 'registry' | 'ingestion';
  iconographyCollection?: string;
  iconographyLanguage?: string;
  iconographyView?: 'grid' | 'list';
  slaveTradeSubTab?: SlaveTradeSubTab;
  activeSlaveTradePortId?: string;
  activeEthnicGroupId?: string;
  activeBlocId?: string;
  selectedHeritageSiteId?: number;
  heritageViewMode?: 'viewer' | 'directory';
  heritageRegion?: 'All' | 'Africa' | 'Arab States';
  heritageCategory?: 'All' | 'Cultural' | 'Natural' | 'Mixed' | 'Danger';
  heritageBiome?: string;
  activeLanguageId?: string;
  langTab?: 'families' | 'waveforms' | 'comparator' | 'typology' | 'lingua-francas' | 'countries';
  langFamilyId?: string;
  activeModal?: string | null;
  activeModalReportId?: string | null;
  currentWindowHash?: string;
}

/**
 * Pure hash + query URL parser for Afriata SPA routing.
 */
export function parseAtlasHash(input?: {
  hash?: string;
  search?: string;
  pathname?: string;
}): ParsedAtlasRoute {
  const winHash = input?.hash ?? (typeof window !== 'undefined' ? window.location.hash : '');
  const winSearch = input?.search ?? (typeof window !== 'undefined' ? window.location.search : '');
  const winPathname = input?.pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/');

  if (typeof window === 'undefined' && !input) {
    return { tab: 'overview' };
  }

  const rawHash = winHash.replace(/^#\/?/, '').trim();
  const qIdx = rawHash.indexOf('?');
  const topParams = new URLSearchParams(qIdx >= 0 ? rawHash.slice(qIdx + 1) : winSearch.replace(/^\?/, ''));
  const rawModal = topParams.get('modal');
  const modal = rawModal && VALID_APP_MODALS.has(rawModal) ? rawModal : undefined;
  const rawReportId = isReportScopedModal(modal) ? topParams.get('report')?.trim() : undefined;
  const modalReportId = rawReportId || undefined;

  const base = parseAtlasHashRoute(rawHash, winSearch, winPathname);
  if (!modal) return base;
  return modalReportId ? { ...base, modal, modalReportId } : { ...base, modal };
}

function parseAtlasHashRoute(rawHash: string, winSearch: string, winPathname: string): ParsedAtlasRoute {
  const windowParams = new URLSearchParams(winSearch);

  let hash = rawHash;
  if (!hash || hash.startsWith('?')) {
    const hashParams = hash.startsWith('?') ? new URLSearchParams(hash.slice(1)) : null;
    const tabFromQuery = (hashParams?.get('tab') || windowParams.get('tab') || '')
      .replace(/^#\/?/, '')
      .trim();
    const queryStr = hash.startsWith('?') ? hash.slice(1) : winSearch.replace(/^\?/, '');
    if (tabFromQuery) {
      hash = queryStr ? `${tabFromQuery}?${queryStr}` : tabFromQuery;
    } else if (!hash || (hash.startsWith('?') && !tabFromQuery)) {
      const basePath = resolveAppBasePath();
      const pathname = winPathname || '/';
      const baseNoTrailing = basePath === '/' ? '' : basePath.slice(0, -1);
      let pathRoute = '';
      if (pathname.startsWith(basePath)) {
        pathRoute = pathname.slice(basePath.length);
      } else if (baseNoTrailing && pathname === baseNoTrailing) {
        pathRoute = '';
      }
      pathRoute = pathRoute.replace(/^\/+|\/+$/g, '');
      if (pathRoute === 'index.html') {
        pathRoute = '';
      }
      if (pathRoute) {
        hash = queryStr ? `${pathRoute}?${queryStr}` : pathRoute;
      } else {
        return { tab: 'overview' };
      }
    }
  }

  const [hashRouteRaw, hashQuery = ''] = hash.split('?');
  const hashRoute = hashRouteRaw.replace(/\/+$/, '');
  const getCombinedParams = () => new URLSearchParams(hashQuery || winSearch.replace(/^\?/, ''));

  if (hashRoute.startsWith('heritage')) {
    const params = getCombinedParams();
    const idParam = params.get('id');
    const siteId = idParam ? parseInt(idParam, 10) : undefined;
    const rawView = params.get('view');
    const rawRegion = params.get('region');
    const rawCat = params.get('cat') || params.get('category');
    const rawBiome = params.get('biome');
    const heritageViewMode = rawView === 'directory' || rawView === 'viewer' ? rawView : undefined;
    const heritageRegion = pickValid<'All' | 'Africa' | 'Arab States'>(rawRegion, VALID_HERITAGE_REGIONS);
    const heritageCategory = pickValid<'All' | 'Cultural' | 'Natural' | 'Mixed' | 'Danger'>(rawCat, VALID_HERITAGE_CATEGORIES);
    return {
      tab: 'heritage' as CanonicalNavTab,
      siteId: siteId && !isNaN(siteId) ? siteId : undefined,
      ...(heritageViewMode ? { heritageViewMode } : {}),
      ...(heritageRegion ? { heritageRegion } : {}),
      ...(heritageCategory ? { heritageCategory } : {}),
      ...(rawBiome && rawBiome !== 'All' ? { heritageBiome: rawBiome } : {}),
    };
  }

  if (hashRoute.startsWith('countries/') || hashRoute.startsWith('country/') || hashRoute === 'countries') {
    const parts = hashRoute.split('/');
    const params = getCombinedParams();
    const code = (parts[1] || params.get('country') || 'NGA').toUpperCase();
    const countryTab = pickValid<CountryTabType>(params.get('tab'), VALID_COUNTRY_TABS);
    return { tab: 'countries', entityId: code, countryTab };
  }

  if (hashRoute.startsWith('pillars')) {
    const params = getCombinedParams();
    const country = params.get('country') || params.get('c');
    const pillarId = pickValid<ThematicPillarId>(params.get('pillar'), VALID_PILLAR_IDS);
    return {
      tab: 'pillars',
      entityId: country ? country.toUpperCase() : undefined,
      pillarId,
    };
  }

  if (hashRoute.startsWith('regions/') || hashRoute.startsWith('region/') || hashRoute === 'regions') {
    const rawRegion = decodeURIComponent(hashRoute.replace(/^(regions\/|region\/|regions)/, ''));
    const params = getCombinedParams();
    const regionalSection = pickValid(params.get('section'), VALID_REGIONAL_SECTIONS);
    const regionalMode = params.get('view') === 'matrix' ? 'matrix' : undefined;
    return {
      tab: 'regions',
      ...(isValidAfricanRegion(rawRegion) ? { region: rawRegion } : {}),
      ...(regionalSection ? { regionalSection } : {}),
      ...(regionalMode ? { regionalMode } : {}),
    };
  }

  if (hashRoute.startsWith('region-')) {
    const mapped = REGION_ID_TO_NAME[hashRoute];
    const regionalSection = pickValid(getCombinedParams().get('section'), VALID_REGIONAL_SECTIONS);
    return {
      tab: hashRoute as CanonicalNavTab,
      region: mapped,
      ...(regionalSection ? { regionalSection } : {}),
    };
  }

  if (hashRoute.startsWith('analytics')) {
    const params = getCombinedParams();
    const ind = params.get('ind') || params.get('indicator') || 'NY.GDP.MKTP.CD';
    const rawTab = params.get('tab');
    const corrX = params.get('x') || undefined;
    const corrY = params.get('y') || undefined;
    const analyticsTab =
      rawTab === 'rankings' || rawTab === 'timeseries' || rawTab === 'correlation'
        ? rawTab
        : corrX && corrY
          ? 'correlation'
          : undefined;
    return { tab: 'analytics', indicator: ind, analyticsTab, corrX, corrY };
  }

  if (hashRoute.startsWith('iconography')) {
    const params = getCombinedParams();
    const castasParam = params.get('castas');
    const plate = params.get('plate') || castasParam || undefined;
    const q = params.get('q') || undefined;
    const rawTab = params.get('tab');
    const iconographyTab: 'registry' | 'ingestion' | undefined =
      rawTab === 'ingestion' || rawTab === 'castas'
        ? 'ingestion'
        : rawTab === 'registry'
          ? 'registry'
          : castasParam
            ? 'ingestion'
            : undefined;
    const colRaw = params.get('col')?.trim();
    const langRaw = params.get('lang')?.trim();
    const viewRaw = params.get('view');
    const iconographyView = viewRaw === 'list' || viewRaw === 'grid' ? viewRaw : undefined;
    return {
      tab: 'iconography',
      plateId: plate,
      searchQuery: q,
      ...(iconographyTab && iconographyTab !== 'registry' ? { iconographyTab } : {}),
      ...(colRaw && colRaw !== 'all' ? { iconographyCollection: colRaw } : {}),
      ...(langRaw && langRaw !== 'all' ? { iconographyLanguage: langRaw } : {}),
      ...(iconographyView && iconographyView !== 'grid' ? { iconographyView } : {}),
    };
  }

  if (hashRoute.startsWith('cartography') || hashRoute.startsWith('archival-cartography')) {
    const params = getCombinedParams();
    const plate = params.get('plate') || undefined;
    const kingdom = params.get('kingdom') || undefined;
    const toponym = params.get('toponym') || undefined;
    const rawTab = params.get('tab');
    const archivalTab: 'curtain' | 'streamlines' | 'kingdoms' | undefined =
      rawTab === 'curtain' || rawTab === 'streamlines' || rawTab === 'kingdoms'
        ? rawTab
        : kingdom
          ? 'kingdoms'
          : toponym
            ? 'curtain'
            : undefined;
    return {
      tab: 'archival-cartography',
      plateId: plate,
      kingdomId: kingdom,
      archivalTab,
      ...(toponym ? { toponymQuery: toponym } : {}),
    };
  }

  if (hashRoute.startsWith('languages')) {
    const params = getCombinedParams();
    const lang = params.get('lang') || undefined;
    const langTab =
      pickValid<ParsedAtlasRoute['langTab'] & string>(params.get('tab'), VALID_LANGUAGE_TABS) ??
      (lang ? 'waveforms' : undefined);
    const langFamilyId = params.get('family') || undefined;
    return {
      tab: 'languages',
      langId: lang,
      ...(langTab ? { langTab } : {}),
      ...(langFamilyId ? { langFamilyId } : {}),
    };
  }

  if (hashRoute.startsWith('slave-trade')) {
    const params = getCombinedParams();
    const portId = params.get('port') || undefined;
    const slaveTradeSubTab =
      pickValid<SlaveTradeSubTab>(params.get('subtab') || params.get('tab'), VALID_SLAVE_TRADE_SUBTABS) ??
      (portId ? 'ports' : undefined);
    return { tab: 'slave-trade', slaveTradeSubTab, portId };
  }

  if (hashRoute.startsWith('ethnic-tree')) {
    const params = getCombinedParams();
    const ethnicGroupId = params.get('group') || undefined;
    const ethnicPanelOpen = params.get('panel') === 'open' || params.get('panel') === '1';
    const ethnicMolecular = params.get('molecular') === '1' || params.get('molecular') === 'true';
    const ethnicTastLayer = pickValid<'all' | 'first' | 'second' | 'third'>(params.get('tast'), VALID_TAST_LAYERS);
    return {
      tab: 'ethnic-tree',
      ethnicGroupId,
      ...(ethnicPanelOpen ? { ethnicPanelOpen: true } : {}),
      ...(ethnicMolecular ? { ethnicMolecular: true } : {}),
      ...(ethnicTastLayer && ethnicTastLayer !== 'all' ? { ethnicTastLayer } : {}),
    };
  }

  if (hashRoute.startsWith('blocs')) {
    return { tab: 'blocs', blocId: getCombinedParams().get('bloc') || undefined };
  }

  if (hashRoute.startsWith('provenance')) {
    const provenanceSection = pickValid<ParsedAtlasRoute['provenanceSection'] & string>(
      getCombinedParams().get('section'),
      VALID_PROVENANCE_SECTIONS
    );
    return {
      tab: 'provenance',
      ...(provenanceSection && provenanceSection !== 'all' ? { provenanceSection } : {}),
    };
  }

  if (hashRoute.startsWith('compare')) {
    const params = getCombinedParams();
    const countriesParam = params.get('countries') || params.get('c');
    const left = params.get('left');
    const right = params.get('right');
    const rawTab = params.get('tab');
    const compareTab = rawTab === 'afcfta' || rawTab === 'matrix' ? rawTab : undefined;
    let compareCountries: string[] | undefined = undefined;
    if (countriesParam) {
      const parsed = countriesParam
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      if (parsed.length > 0) compareCountries = parsed;
    } else if (left || right) {
      const parsed = [left, right].filter(Boolean).map((s) => s!.trim().toUpperCase());
      if (parsed.length > 0) compareCountries = parsed;
    }
    return {
      tab: 'compare',
      compareCountries,
      ...(compareTab ? { compareTab } : {}),
    };
  }

  if (hashRoute.startsWith('map')) {
    const params = getCombinedParams();
    const country = params.get('country') || params.get('c');
    const metric = params.get('metric') || params.get('ind');
    const admin1 = params.get('admin1') || undefined;
    const rawMinerals = params.get('minerals');
    const showCriticalMinerals = rawMinerals === '1' || rawMinerals === 'true';
    const akpCategory = params.get('akp') || undefined;
    const corrX = params.get('corrX') || params.get('x') || undefined;
    const corrY = params.get('corrY') || params.get('y') || undefined;
    const mapMode: MapDisplayMode | undefined =
      pickValid<MapDisplayMode>(params.get('mode'), VALID_MAP_MODES) || (corrX && corrY ? 'bivariate' : undefined);
    const rawRegion = params.get('region');
    const mapRegion =
      rawRegion && (rawRegion === 'All' || isValidAfricanRegion(rawRegion))
        ? (rawRegion as AfricanRegion | 'All')
        : undefined;
    const rawSource = params.get('source');
    const mapCartographySource =
      rawSource === 'schematic' || rawSource === 'authentic_final' ? rawSource : undefined;
    const mapBlocId = params.get('bloc') || undefined;
    const rawYear = params.get('year');
    const parsedYear = rawYear ? parseInt(rawYear, 10) : NaN;
    const mapYear = Number.isFinite(parsedYear) && parsedYear >= 1960 && parsedYear <= 2035 ? parsedYear : undefined;
    return {
      tab: 'map',
      entityId: country ? country.toUpperCase() : undefined,
      mapFocusCountry: Boolean(country),
      mapAdmin1: admin1,
      indicator: metric || undefined,
      mapRegion,
      ...(mapMode ? { mapMode } : {}),
      ...(mapCartographySource ? { mapCartographySource } : {}),
      ...(mapBlocId ? { mapBlocId } : {}),
      ...(mapYear ? { mapYear } : {}),
      ...(corrX ? { corrX } : {}),
      ...(corrY ? { corrY } : {}),
      ...(showCriticalMinerals ? { showCriticalMinerals: true } : {}),
      ...(akpCategory ? { akpCategory } : {}),
    };
  }

  if (hashRoute === 'overview') {
    const overviewPerspective = pickValid<'mosaic' | 'pulse' | 'observatories' | 'provenance'>(
      getCombinedParams().get('view'),
      VALID_OVERVIEW_PERSPECTIVES
    );
    return {
      tab: 'overview',
      ...(overviewPerspective ? { overviewPerspective } : {}),
    };
  }

  if (hashRoute.startsWith('explore')) {
    const exploreQuery = parseExploreHashQuery(hash);
    return {
      tab: 'explore',
      ...(Object.keys(exploreQuery).length > 0 ? { exploreQuery } : {}),
    };
  }

  return { tab: (hashRoute || 'overview') as CanonicalNavTab };
}

/**
 * Serializes current application route state into a canonical hash route string (without leading `#`).
 * Returns `null` when the view manages its own query parameters in place (e.g. ExploreView).
 */
export function serializeAtlasRoute(state: SerializableAtlasRouteState): string | null {
  const { currentTab } = state;
  const currentHash = (state.currentWindowHash || '').replace(/^#\/?/, '').trim();
  let targetHash = currentTab as string;
  const p = new URLSearchParams();

  if (currentTab === 'overview') {
    setIf(p, 'view', state.overviewPerspective, 'mosaic');
    targetHash = withQs('overview', p);
  } else if (currentTab === 'countries' && state.selectedEntityId) {
    setIf(p, 'tab', state.countryActiveTab, 'overview');
    targetHash = withQs(`countries/${state.selectedEntityId}`, p);
  } else if (currentTab === 'pillars') {
    setIf(p, 'country', state.selectedEntityId);
    setIf(p, 'pillar', state.activePillar, 'geography');
    targetHash = withQs('pillars', p);
  } else if (currentTab === 'regions' && state.activeRegion) {
    if (state.regionalMode === 'matrix') p.set('view', 'matrix');
    else setIf(p, 'section', state.regionalSection, 'overview');
    targetHash = withQs(`regions/${encodeURIComponent(state.activeRegion)}`, p);
  } else if (currentTab === 'analytics' && state.selectedIndicatorForAnalytics) {
    p.set('ind', state.selectedIndicatorForAnalytics);
    setIf(p, 'tab', state.activeAnalyticsTab, 'rankings');
    if (state.activeAnalyticsTab === 'correlation') {
      setIf(p, 'x', state.analyticsCorrX);
      setIf(p, 'y', state.analyticsCorrY);
    }
    targetHash = withQs('analytics', p);
  } else if (currentTab === 'compare') {
    if (state.compareInitialCountries?.length) p.set('countries', state.compareInitialCountries.join(','));
    setIf(p, 'tab', state.compareTab, 'matrix');
    targetHash = withQs('compare', p);
  } else if (currentTab === 'provenance') {
    setIf(p, 'section', state.provenanceSection, 'all');
    targetHash = withQs('provenance', p);
  } else if (currentTab === 'map') {
    setIf(p, 'country', state.activeMapFocusCountryId);
    setIf(p, 'admin1', state.activeMapAdmin1Name);
    setIf(p, 'metric', state.activeMapMetric, 'NY.GDP.MKTP.CD');
    setIf(p, 'mode', state.activeMapMode, 'authentic_palette');
    setIf(p, 'source', state.activeMapCartographySource, 'authentic_final');
    setIf(p, 'bloc', state.activeMapBlocId);
    setIf(p, 'year', state.activeMapYear);
    if (state.activeMapMode === 'bivariate') {
      setIf(p, 'corrX', state.activeMapCorrX);
      setIf(p, 'corrY', state.activeMapCorrY);
    }
    setIf(p, 'region', state.activeMapRegion, 'All');
    setIf(p, 'minerals', state.activeMapCriticalMinerals);
    setIf(p, 'akp', state.activeMapAkpCategory, 'all');
    targetHash = withQs('map', p);
  } else if (currentTab === 'explore') {
    if (currentHash === 'explore' || currentHash.startsWith('explore?')) {
      const withModal = applyModalQueryParam(currentHash, state.activeModal, state.activeModalReportId);
      return withModal === currentHash ? null : withModal;
    }
  } else if (currentTab === 'archival-cartography') {
    if (state.activeArchivalKingdomId) {
      targetHash = `archival-cartography?tab=kingdoms&kingdom=${state.activeArchivalKingdomId}`;
    } else if (state.archivalTab === 'kingdoms' || state.archivalTab === 'streamlines') {
      targetHash = `archival-cartography?tab=${state.archivalTab}`;
    } else if (state.activeArchivalToponym) {
      p.set('tab', 'curtain');
      setIf(p, 'plate', state.activeArchivalPlateId);
      p.set('toponym', state.activeArchivalToponym);
      targetHash = withQs('archival-cartography', p);
    } else if (state.activeArchivalPlateId) {
      targetHash = `archival-cartography?plate=${state.activeArchivalPlateId}`;
    } else if (
      (currentHash.startsWith('cartography') || currentHash.startsWith('archival-cartography')) &&
      !currentHash.includes('tab=kingdoms') &&
      !currentHash.includes('tab=streamlines') &&
      !currentHash.includes('toponym=')
    ) {
      const withModal = applyModalQueryParam(currentHash, state.activeModal, state.activeModalReportId);
      return withModal === currentHash ? null : withModal;
    }
  } else if (currentTab === 'slave-trade') {
    const existingQuery = currentHash.startsWith('slave-trade?')
      ? currentHash.slice('slave-trade?'.length)
      : '';
    const existingParams = new URLSearchParams(existingQuery);
    if (state.activeSlaveTradePortId) {
      targetHash = `slave-trade?subtab=ports&port=${encodeURIComponent(state.activeSlaveTradePortId)}`;
    } else if (state.slaveTradeSubTab && state.slaveTradeSubTab !== 'overview') {
      targetHash = `slave-trade?subtab=${encodeURIComponent(state.slaveTradeSubTab)}`;
    } else if (existingQuery && !existingParams.has('subtab') && !existingParams.has('port')) {
      targetHash = currentHash;
    } else {
      existingParams.delete('subtab');
      existingParams.delete('tab');
      existingParams.delete('port');
      targetHash = withQs('slave-trade', existingParams);
    }
  } else if (currentTab === 'ethnic-tree') {
    setIf(p, 'group', state.activeEthnicGroupId);
    if (state.ethnicPanelOpen) p.set('panel', 'open');
    setIf(p, 'molecular', state.ethnicMolecular);
    setIf(p, 'tast', state.ethnicTastLayer, 'all');
    targetHash = withQs('ethnic-tree', p);
  } else if (currentTab === 'blocs') {
    setIf(p, 'bloc', state.activeBlocId);
    targetHash = withQs('blocs', p);
  } else if (currentTab === 'heritage') {
    setIf(p, 'id', state.selectedHeritageSiteId);
    setIf(p, 'view', state.heritageViewMode, 'viewer');
    setIf(p, 'region', state.heritageRegion, 'All');
    setIf(p, 'cat', state.heritageCategory, 'All');
    setIf(p, 'biome', state.heritageBiome, 'All');
    targetHash = withQs('heritage', p);
  } else if (currentTab === 'iconography') {
    setIf(p, 'tab', state.iconographyTab, 'registry');
    setIf(p, 'plate', state.activeIconographyPlateId);
    setIf(p, 'q', state.activeIconographySearchQuery?.trim());
    setIf(p, 'col', state.iconographyCollection, 'all');
    setIf(p, 'lang', state.iconographyLanguage, 'all');
    setIf(p, 'view', state.iconographyView, 'grid');
    targetHash = withQs('iconography', p);
  } else if (currentTab === 'languages') {
    setIf(p, 'lang', state.activeLanguageId);
    if (state.langTab && state.langTab !== 'families' && !(state.activeLanguageId && state.langTab === 'waveforms')) {
      p.set('tab', state.langTab);
    }
    setIf(p, 'family', state.langFamilyId);
    targetHash = withQs('languages', p);
  }

  return applyModalQueryParam(targetHash, state.activeModal, state.activeModalReportId);
}

export interface QueryTabStateResets {
  resetIconographyPlate: boolean;
  resetIconographyQuery: boolean;
  resetArchivalPlate: boolean;
  resetArchivalKingdom: boolean;
  resetLanguageId: boolean;
}

/**
 * Determines which sub-view URL parameters must be cleared when navigating via a
 * parameterized route so stale iconography, archival cartography, or language IDs
 * do not leak across unrelated tabs.
 */
export function resolveQueryTabStateResets(
  targetTab: CanonicalNavTab | string,
  params: URLSearchParams
): QueryTabStateResets {
  const hasPlate = Boolean(params.get('plate') || params.get('castas'));
  const hasQuery = Boolean(params.get('q'));
  const hasKingdom = Boolean(params.get('kingdom'));
  const hasLang = Boolean(params.get('lang'));

  return {
    resetIconographyPlate: targetTab !== 'iconography' || !hasPlate,
    resetIconographyQuery: targetTab !== 'iconography' || !hasQuery,
    resetArchivalPlate: targetTab !== 'archival-cartography' || !hasPlate,
    resetArchivalKingdom: targetTab !== 'archival-cartography' || !hasKingdom,
    resetLanguageId: targetTab !== 'languages' || !hasLang,
  };
}

/**
 * Normalizes a canonical route string and dispatches via `onNavigateTab` when available,
 * falling back cleanly to `#${normalizedRoute}` hash navigation.
 */
export function navigateToAtlasRoute(
  rawRoute: string,
  onNavigateTab?: (tab: CanonicalNavTab | string) => void
): void {
  const cleanRoute = String(rawRoute || '').replace(/^#\/?/, '').trim();
  if (!cleanRoute) return;
  if (onNavigateTab) {
    onNavigateTab(cleanRoute);
  } else if (typeof window !== 'undefined') {
    window.location.hash = `#${cleanRoute}`;
  }
}
