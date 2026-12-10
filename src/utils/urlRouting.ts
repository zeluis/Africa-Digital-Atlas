import type { CanonicalNavTab } from '../components/NavigationDrawer';
import type { SlaveTradeSubTab } from '../views/SlaveTradeView';
import type { CountryTabType } from '../views/CountryView';
import type { ThematicPillarId } from '../services/wikipediaService';
import type { AfricanRegion } from '../data/types';
import { resolveAppBasePath } from './assetPath';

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

export interface ParsedAtlasRoute {
  tab: CanonicalNavTab;
  entityId?: string;
  region?: AfricanRegion;
  indicator?: string;
  analyticsTab?: 'rankings' | 'timeseries' | 'correlation';
  corrX?: string;
  corrY?: string;
  countryTab?: CountryTabType;
  pillarId?: ThematicPillarId;
  mapRegion?: AfricanRegion | 'All';
  mapAdmin1?: string;
  mapFocusCountry?: boolean;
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
}

export interface SerializableAtlasRouteState {
  currentTab: CanonicalNavTab;
  selectedEntityId?: string;
  countryActiveTab?: CountryTabType;
  activePillar?: ThematicPillarId;
  activeRegion?: AfricanRegion;
  selectedIndicatorForAnalytics?: string;
  activeAnalyticsTab?: 'rankings' | 'timeseries' | 'correlation';
  analyticsCorrX?: string;
  analyticsCorrY?: string;
  compareInitialCountries?: string[];
  activeMapFocusCountryId?: string;
  activeMapAdmin1Name?: string;
  activeMapMetric?: string;
  activeMapRegion?: AfricanRegion | 'All';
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

  if (hashRoute.startsWith('regions/') || hashRoute.startsWith('region/')) {
    const rawRegion = decodeURIComponent(hashRoute.replace(/^(regions|region)\//, ''));
    if (isValidAfricanRegion(rawRegion)) {
      return { tab: 'regions', region: rawRegion };
    }
    return { tab: 'regions' };
  }

  if (hashRoute.startsWith('region-')) {
    const mapped = REGION_ID_TO_NAME[hashRoute];
    return { tab: hashRoute as CanonicalNavTab, region: mapped };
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
    const rawRegion = params.get('region');
    const mapRegion =
      rawRegion && (rawRegion === 'All' || isValidAfricanRegion(rawRegion))
        ? (rawRegion as AfricanRegion | 'All')
        : undefined;
    return {
      tab: 'map',
      entityId: country ? country.toUpperCase() : undefined,
      mapFocusCountry: Boolean(country),
      mapAdmin1: admin1,
      indicator: metric || undefined,
      mapRegion,
      ...(showCriticalMinerals ? { showCriticalMinerals: true } : {}),
      ...(akpCategory ? { akpCategory } : {}),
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

  if (currentTab === 'countries' && state.selectedEntityId) {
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
    targetHash = `regions/${encodeURIComponent(state.activeRegion)}`;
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
