import type { CanonicalNavTab } from '../components/NavigationDrawer';
import type { MapDisplayMode } from '../components/AfricaMap';
import type { SlaveTradeSubTab } from '../views/SlaveTradeView';
import type { CountryTabType } from '../views/CountryView';
import type { ThematicPillarId } from '../services/wikipediaService';
import type { AfricanRegion } from '../data/types';
import { resolveAppBasePath } from './assetPath';

const VALID_MAP_MODES = new Set<string>([
  'authentic_palette',
  'un_geoscheme',
  'choropleth',
  'bivariate',
  'antique_parchment',
]);

export const REGION_ID_TO_NAME: Record<string, AfricanRegion> = {
  'region-northern': 'Northern Africa',
  'region-western': 'Western Africa',
  'region-central': 'Central Africa',
  'region-eastern': 'Eastern Africa',
  'region-southern': 'Southern Africa',
};

const VALID_AFRICAN_REGIONS: ReadonlyArray<AfricanRegion> = [
  'Northern Africa',
  'Western Africa',
  'Central Africa',
  'Eastern Africa',
  'Southern Africa',
];

export const VALID_SLAVE_TRADE_SUBTABS = new Set<string>([
  'overview',
  'flow-map',
  'ports',
  'essays',
  'voyages',
  'routes',
  'people',
  'enslavers',
  'analytics',
  'query',
  'methodology',
  'molecular',
  'foundations',
  'iconography',
  'cartography',
]);

export const VALID_COUNTRY_TABS = new Set<string>([
  'overview',
  'climate',
  'economy',
  'demographics',
  'health_edu',
  'infrastructure',
  'governance',
  'heritage',
  'subnational',
  'provenance',
]);

export const VALID_PILLAR_IDS = new Set<string>([
  'people',
  'climate',
  'future',
  'history',
  'culture',
  'economy',
  'languages',
  'geography',
]);

export const VALID_OVERVIEW_PERSPECTIVES = new Set<string>([
  'mosaic',
  'pulse',
  'observatories',
  'provenance',
]);

export const VALID_REGIONAL_SECTIONS = new Set<string>([
  'overview',
  'economy',
  'afcfta',
  'historic-routes',
  'ecology',
  'power-pools',
  'demographics',
  'politics',
  'languages',
  'tast',
  'climate',
]);

export type ExploreTopologyFilter = 'all' | 'coastal' | 'landlocked' | 'sids';
export type ExploreSortField = 'name' | 'population' | 'gdp' | 'hdi' | 'area';
export type ExploreSortOrder = 'asc' | 'desc';
export type ExploreViewLayout = 'grid' | 'table' | 'matrix';

export interface ParsedExploreQuery {
  q?: string;
  region?: AfricanRegion | 'All';
  topology?: ExploreTopologyFilter;
  savedOnly?: boolean;
  sort?: ExploreSortField;
  order?: ExploreSortOrder;
  view?: ExploreViewLayout;
  queue?: string[];
}

const VALID_EXPLORE_TOPOLOGIES = new Set<ExploreTopologyFilter>(['all', 'coastal', 'landlocked', 'sids']);
const VALID_EXPLORE_SORT_FIELDS = new Set<ExploreSortField>(['name', 'population', 'gdp', 'hdi', 'area']);
const VALID_EXPLORE_LAYOUTS = new Set<ExploreViewLayout>(['grid', 'table', 'matrix']);

export function parseExploreHashQuery(rawHashInput?: string): ParsedExploreQuery {
  const rawHash = (
    rawHashInput ?? (typeof window !== 'undefined' ? window.location.hash : '')
  )
    .replace(/^#\/?/, '')
    .trim();
  if (!rawHash.startsWith('explore')) return {};
  const qIdx = rawHash.indexOf('?');
  const queryStr = qIdx >= 0 ? rawHash.slice(qIdx + 1) : '';
  if (!queryStr) return {};
  const params = new URLSearchParams(queryStr);
  const regionRaw = params.get('region');
  const topoRaw = params.get('topology') as ExploreTopologyFilter | null;
  const sortRaw = params.get('sort') as ExploreSortField | null;
  const orderRaw = params.get('order') as ExploreSortOrder | null;
  const viewRaw = params.get('view') as ExploreViewLayout | null;
  const queueRaw = params.get('queue');
  return {
    q: params.get('q') || '',
    region:
      regionRaw && (regionRaw === 'All' || isValidAfricanRegion(regionRaw))
        ? (regionRaw as AfricanRegion | 'All')
        : undefined,
    topology: topoRaw && VALID_EXPLORE_TOPOLOGIES.has(topoRaw) ? topoRaw : undefined,
    savedOnly: params.get('saved') === '1',
    sort: sortRaw && VALID_EXPLORE_SORT_FIELDS.has(sortRaw) ? sortRaw : undefined,
    order: orderRaw === 'asc' || orderRaw === 'desc' ? orderRaw : undefined,
    view: viewRaw && VALID_EXPLORE_LAYOUTS.has(viewRaw) ? viewRaw : undefined,
    queue: queueRaw
      ? queueRaw
          .split(',')
          .map((s) => s.trim().toUpperCase())
          .filter(Boolean)
          .slice(0, 4)
      : undefined,
  };
}

export function buildExploreHash(state: ParsedExploreQuery): string {
  const params = new URLSearchParams();
  if (state.q && state.q.trim()) params.set('q', state.q.trim());
  if (state.region && state.region !== 'All') params.set('region', state.region);
  if (state.topology && state.topology !== 'all') params.set('topology', state.topology);
  if (state.savedOnly) params.set('saved', '1');
  if (state.queue && state.queue.length > 0) params.set('queue', state.queue.join(','));
  if (state.sort && state.sort !== 'population') params.set('sort', state.sort);
  if (state.order && state.order !== 'desc') params.set('order', state.order);
  if (state.view && state.view !== 'grid') params.set('view', state.view);
  const qs = params.toString();
  return qs ? `explore?${qs}` : 'explore';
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
  siteId?: number;
  compareCountries?: string[];
  kingdomId?: string;
  toponymQuery?: string;
  archivalTab?: 'curtain' | 'streamlines' | 'kingdoms';
  langId?: string;
  slaveTradeSubTab?: SlaveTradeSubTab;
  portId?: string;
  ethnicGroupId?: string;
  blocId?: string;
  exploreQuery?: ParsedExploreQuery;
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
  slaveTradeSubTab?: SlaveTradeSubTab;
  activeSlaveTradePortId?: string;
  activeEthnicGroupId?: string;
  activeBlocId?: string;
  selectedHeritageSiteId?: number;
  activeLanguageId?: string;
  currentWindowHash?: string;
}

export function isValidAfricanRegion(value: string): value is AfricanRegion {
  return (VALID_AFRICAN_REGIONS as ReadonlyArray<string>).includes(value);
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
    } else if (!hash) {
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
    return {
      tab: 'heritage' as CanonicalNavTab,
      siteId: siteId && !isNaN(siteId) ? siteId : undefined,
    };
  }

  if (hashRoute.startsWith('countries/') || hashRoute.startsWith('country/') || hashRoute === 'countries') {
    const parts = hashRoute.split('/');
    const params = getCombinedParams();
    const code = (parts[1] || params.get('country') || 'NGA').toUpperCase();
    const rawCountryTab = params.get('tab');
    const countryTab =
      rawCountryTab && VALID_COUNTRY_TABS.has(rawCountryTab)
        ? (rawCountryTab as CountryTabType)
        : undefined;
    return { tab: 'countries', entityId: code, countryTab };
  }

  if (hashRoute.startsWith('pillars')) {
    const params = getCombinedParams();
    const country = params.get('country') || params.get('c');
    const rawPillar = params.get('pillar');
    const pillarId =
      rawPillar && VALID_PILLAR_IDS.has(rawPillar)
        ? (rawPillar as ThematicPillarId)
        : undefined;
    return {
      tab: 'pillars',
      entityId: country ? country.toUpperCase() : undefined,
      pillarId,
    };
  }

  if (hashRoute.startsWith('regions/') || hashRoute.startsWith('region/') || hashRoute === 'regions') {
    const rawRegion = decodeURIComponent(hashRoute.replace(/^(regions\/|region\/|regions)/, ''));
    const params = getCombinedParams();
    const rawSection = params.get('section');
    const rawView = params.get('view');
    const regionalSection =
      rawSection && VALID_REGIONAL_SECTIONS.has(rawSection) ? rawSection : undefined;
    const regionalMode = rawView === 'matrix' ? 'matrix' : undefined;
    return {
      tab: 'regions',
      ...(isValidAfricanRegion(rawRegion) ? { region: rawRegion } : {}),
      ...(regionalSection ? { regionalSection } : {}),
      ...(regionalMode ? { regionalMode } : {}),
    };
  }

  if (hashRoute.startsWith('region-')) {
    const mapped = REGION_ID_TO_NAME[hashRoute];
    const params = getCombinedParams();
    const rawSection = params.get('section');
    const regionalSection =
      rawSection && VALID_REGIONAL_SECTIONS.has(rawSection) ? rawSection : undefined;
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
    const plate = params.get('plate') || params.get('castas') || undefined;
    const q = params.get('q') || undefined;
    return { tab: 'iconography', plateId: plate, searchQuery: q };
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
    return { tab: 'languages', langId: lang };
  }

  if (hashRoute.startsWith('slave-trade')) {
    const params = getCombinedParams();
    const rawSubtab = params.get('subtab') || params.get('tab');
    const portId = params.get('port') || undefined;
    const slaveTradeSubTab =
      rawSubtab && VALID_SLAVE_TRADE_SUBTABS.has(rawSubtab)
        ? (rawSubtab as SlaveTradeSubTab)
        : portId
          ? 'ports'
          : undefined;
    return { tab: 'slave-trade', slaveTradeSubTab, portId };
  }

  if (hashRoute.startsWith('ethnic-tree')) {
    const params = getCombinedParams();
    const ethnicGroupId = params.get('group') || undefined;
    return { tab: 'ethnic-tree', ethnicGroupId };
  }

  if (hashRoute.startsWith('blocs')) {
    const params = getCombinedParams();
    const blocId = params.get('bloc') || undefined;
    return { tab: 'blocs', blocId };
  }

  if (hashRoute.startsWith('compare')) {
    const params = getCombinedParams();
    const countriesParam = params.get('countries') || params.get('c');
    const left = params.get('left');
    const right = params.get('right');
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
    return { tab: 'compare', compareCountries };
  }

  if (hashRoute.startsWith('map')) {
    const params = getCombinedParams();
    const country = params.get('country') || params.get('c');
    const metric = params.get('metric') || params.get('ind');
    const admin1 = params.get('admin1') || undefined;
    const rawMinerals = params.get('minerals');
    const showCriticalMinerals = rawMinerals === '1' || rawMinerals === 'true';
    const akpCategory = params.get('akp') || undefined;
    const rawMode = params.get('mode');
    const corrX = params.get('corrX') || params.get('x') || undefined;
    const corrY = params.get('corrY') || params.get('y') || undefined;
    const parsedMode = rawMode && VALID_MAP_MODES.has(rawMode) ? (rawMode as MapDisplayMode) : undefined;
    const mapMode: MapDisplayMode | undefined = parsedMode || (corrX && corrY ? 'bivariate' : undefined);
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
    const params = getCombinedParams();
    const rawView = params.get('view');
    const overviewPerspective =
      rawView && VALID_OVERVIEW_PERSPECTIVES.has(rawView)
        ? (rawView as 'mosaic' | 'pulse' | 'observatories' | 'provenance')
        : undefined;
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

  if (currentTab === 'overview') {
    targetHash =
      state.overviewPerspective && state.overviewPerspective !== 'mosaic'
        ? `overview?view=${state.overviewPerspective}`
        : 'overview';
  } else if (currentTab === 'countries' && state.selectedEntityId) {
    targetHash =
      state.countryActiveTab && state.countryActiveTab !== 'overview'
        ? `countries/${state.selectedEntityId}?tab=${state.countryActiveTab}`
        : `countries/${state.selectedEntityId}`;
  } else if (currentTab === 'pillars') {
    const pillarParams = new URLSearchParams();
    if (state.selectedEntityId) pillarParams.set('country', state.selectedEntityId);
    if (state.activePillar && state.activePillar !== 'geography') {
      pillarParams.set('pillar', state.activePillar);
    }
    const pillarQs = pillarParams.toString();
    targetHash = pillarQs ? `pillars?${pillarQs}` : 'pillars';
  } else if (currentTab === 'regions' && state.activeRegion) {
    const regParams = new URLSearchParams();
    if (state.regionalMode === 'matrix') {
      regParams.set('view', 'matrix');
    } else if (state.regionalSection && state.regionalSection !== 'overview') {
      regParams.set('section', state.regionalSection);
    }
    const regQs = regParams.toString();
    const baseRegion = `regions/${encodeURIComponent(state.activeRegion)}`;
    targetHash = regQs ? `${baseRegion}?${regQs}` : baseRegion;
  } else if (currentTab === 'analytics' && state.selectedIndicatorForAnalytics) {
    const analyticsParams = new URLSearchParams();
    analyticsParams.set('ind', state.selectedIndicatorForAnalytics);
    if (state.activeAnalyticsTab && state.activeAnalyticsTab !== 'rankings') {
      analyticsParams.set('tab', state.activeAnalyticsTab);
    }
    if (state.activeAnalyticsTab === 'correlation') {
      if (state.analyticsCorrX) analyticsParams.set('x', state.analyticsCorrX);
      if (state.analyticsCorrY) analyticsParams.set('y', state.analyticsCorrY);
    }
    targetHash = `analytics?${analyticsParams.toString()}`;
  } else if (currentTab === 'compare') {
    targetHash =
      state.compareInitialCountries && state.compareInitialCountries.length > 0
        ? `compare?countries=${state.compareInitialCountries.join(',')}`
        : 'compare';
  } else if (currentTab === 'map') {
    const mapParams = new URLSearchParams();
    if (state.activeMapFocusCountryId) {
      mapParams.set('country', state.activeMapFocusCountryId);
    }
    if (state.activeMapAdmin1Name) {
      mapParams.set('admin1', state.activeMapAdmin1Name);
    }
    if (state.activeMapMetric && state.activeMapMetric !== 'NY.GDP.MKTP.CD') {
      mapParams.set('metric', state.activeMapMetric);
    }
    if (state.activeMapMode && state.activeMapMode !== 'authentic_palette') {
      mapParams.set('mode', state.activeMapMode);
    }
    if (state.activeMapCartographySource && state.activeMapCartographySource !== 'authentic_final') {
      mapParams.set('source', state.activeMapCartographySource);
    }
    if (state.activeMapBlocId) {
      mapParams.set('bloc', state.activeMapBlocId);
    }
    if (state.activeMapYear) {
      mapParams.set('year', String(state.activeMapYear));
    }
    if (state.activeMapMode === 'bivariate') {
      if (state.activeMapCorrX) mapParams.set('corrX', state.activeMapCorrX);
      if (state.activeMapCorrY) mapParams.set('corrY', state.activeMapCorrY);
    }
    if (state.activeMapRegion && state.activeMapRegion !== 'All') {
      mapParams.set('region', state.activeMapRegion);
    }
    if (state.activeMapCriticalMinerals) {
      mapParams.set('minerals', '1');
    }
    if (state.activeMapAkpCategory && state.activeMapAkpCategory !== 'all') {
      mapParams.set('akp', state.activeMapAkpCategory);
    }
    const mapQs = mapParams.toString();
    targetHash = mapQs ? `map?${mapQs}` : 'map';
  } else if (currentTab === 'explore') {
    if (currentHash === 'explore' || currentHash.startsWith('explore?')) {
      return null;
    }
  } else if (currentTab === 'archival-cartography') {
    if (state.activeArchivalKingdomId) {
      targetHash = `archival-cartography?tab=kingdoms&kingdom=${state.activeArchivalKingdomId}`;
    } else if (state.archivalTab === 'kingdoms' || state.archivalTab === 'streamlines') {
      targetHash = `archival-cartography?tab=${state.archivalTab}`;
    } else if (state.activeArchivalToponym) {
      const archParams = new URLSearchParams();
      archParams.set('tab', 'curtain');
      if (state.activeArchivalPlateId) archParams.set('plate', state.activeArchivalPlateId);
      archParams.set('toponym', state.activeArchivalToponym);
      targetHash = `archival-cartography?${archParams.toString()}`;
    } else if (state.activeArchivalPlateId) {
      targetHash = `archival-cartography?plate=${state.activeArchivalPlateId}`;
    } else if (
      (currentHash.startsWith('cartography') || currentHash.startsWith('archival-cartography')) &&
      !currentHash.includes('tab=kingdoms') &&
      !currentHash.includes('tab=streamlines') &&
      !currentHash.includes('toponym=')
    ) {
      return null;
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
      const remaining = existingParams.toString();
      targetHash = remaining ? `slave-trade?${remaining}` : 'slave-trade';
    }
  } else if (currentTab === 'ethnic-tree') {
    targetHash = state.activeEthnicGroupId
      ? `ethnic-tree?group=${encodeURIComponent(state.activeEthnicGroupId)}`
      : 'ethnic-tree';
  } else if (currentTab === 'blocs') {
    targetHash = state.activeBlocId ? `blocs?bloc=${encodeURIComponent(state.activeBlocId)}` : 'blocs';
  } else if (currentTab === 'heritage') {
    targetHash = state.selectedHeritageSiteId ? `heritage?id=${state.selectedHeritageSiteId}` : 'heritage';
  } else if (currentTab === 'languages') {
    targetHash = state.activeLanguageId ? `languages?lang=${state.activeLanguageId}` : 'languages';
  }

  return targetHash;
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
