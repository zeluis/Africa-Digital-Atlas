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

export {
  serializeAtlasRoute,
  resolveQueryTabStateResets,
  navigateToAtlasRoute,
} from './urlRoutingSerializer';

export type {
  SerializableAtlasRouteState,
  QueryTabStateResets,
} from './urlRoutingSerializer';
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
