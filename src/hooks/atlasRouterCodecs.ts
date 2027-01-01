import type { CanonicalNavTab } from '../components/NavigationDrawer';
import type { MapDisplayMode } from '../components/AfricaMap';
import type { SlaveTradeSubTab } from '../views/SlaveTradeView';
import type { CountryTabType } from '../views/CountryView';
import type { ThematicPillarId } from '../services/wikipediaService';
import type { OverviewPerspective } from '../views/OverviewView';
import type { AfricanRegion } from '../data/types';
import type { ParsedAtlasRoute } from '../utils/urlRouting';

export interface AtlasRouteState {
  currentTab: CanonicalNavTab;
  selectedEntityId: string;
  overviewPerspective: OverviewPerspective;
  countryActiveTab: CountryTabType;
  activePillar: ThematicPillarId;
  activeRegion?: AfricanRegion;
  regionalSection?: string;
  regionalMode?: 'region-dossier' | 'matrix';
  selectedIndicatorForAnalytics: string;
  activeAnalyticsTab: 'rankings' | 'timeseries' | 'correlation';
  analyticsCorrX: string;
  analyticsCorrY: string;
  activeMapMetric?: string;
  activeMapRegion?: AfricanRegion | 'All';
  activeMapMode?: MapDisplayMode;
  activeMapCartographySource?: 'authentic_final' | 'schematic';
  activeMapBlocId?: string;
  activeMapYear?: number;
  activeMapCorrX?: string;
  activeMapCorrY?: string;
  activeMapFocusCountryId?: string;
  activeMapAdmin1Name?: string;
  activeMapCriticalMinerals: boolean;
  activeMapAkpCategory?: string;
  activeIconographyPlateId?: string;
  iconographyTab?: 'registry' | 'ingestion';
  iconographyCollection?: string;
  iconographyLanguage?: string;
  iconographyView?: 'grid' | 'list';
  activeArchivalPlateId?: string;
  activeArchivalKingdomId?: string;
  activeArchivalToponym?: string;
  activeArchivalTab?: 'curtain' | 'streamlines' | 'kingdoms';
  activeLanguageId?: string;
  langTab?: 'families' | 'waveforms' | 'comparator' | 'typology' | 'lingua-francas' | 'countries';
  langFamilyId?: string;
  activeIconographySearchQuery?: string;
  compareInitialCountries?: string[];
  compareTab?: 'matrix' | 'afcfta';
  provenanceSection?: 'all' | 'pipeline' | 'connectors' | 'export' | 'flags';
  ethnicPanelOpen?: boolean;
  ethnicMolecular?: boolean;
  ethnicTastLayer?: 'all' | 'first' | 'second' | 'third';
  selectedHeritageSiteId?: number;
  heritageViewMode?: 'viewer' | 'directory';
  heritageRegion?: 'All' | 'Africa' | 'Arab States';
  heritageCategory?: 'All' | 'Cultural' | 'Natural' | 'Mixed' | 'Danger';
  heritageBiome?: string;
  slaveTradeSubTab: SlaveTradeSubTab;
  activeSlaveTradePortId?: string;
  activeEthnicGroupId?: string;
  activeBlocId?: string;
}

export type RouteApplyMode = 'url' | 'tab';

export interface RouteApplyContext {
  parsed: ParsedAtlasRoute;
  prev: AtlasRouteState;
  mode: RouteApplyMode;
  hasQuery: boolean;
  hasIndParam: boolean;
  isNoOp: boolean;
  routeEntityOverride?: string;
  routeRegionOverride?: AfricanRegion;
}

export type RouteTabCodec = (ctx: RouteApplyContext) => Partial<AtlasRouteState>;

export const TAB_QUERY_CODECS: Record<string, RouteTabCodec> = {
  overview: ({ parsed, mode }) => ({
    overviewPerspective: parsed.overviewPerspective || 'mosaic',
    ...(mode === 'tab' ? { activeArchivalTab: undefined } : {}),
  }),
  countries: ({ parsed }) => ({
    countryActiveTab: parsed.countryTab || 'overview',
  }),
  pillars: ({ parsed, prev, mode, hasQuery }) => ({
    activePillar: mode === 'url' || hasQuery ? parsed.pillarId || 'geography' : prev.activePillar,
  }),
  regions: ({ parsed, prev, mode, hasQuery, isNoOp, routeRegionOverride }) => ({
    activeRegion:
      mode === 'url'
        ? parsed.region
        : !isNoOp
          ? routeRegionOverride ?? undefined
          : prev.activeRegion,
    regionalSection: mode === 'url' || hasQuery ? parsed.regionalSection : prev.regionalSection,
    regionalMode: mode === 'url' || hasQuery ? parsed.regionalMode : undefined,
  }),
  analytics: ({ parsed, prev, mode, hasQuery, hasIndParam }) => ({
    selectedIndicatorForAnalytics:
      (mode === 'url' ? Boolean(parsed.indicator) : hasIndParam && Boolean(parsed.indicator))
        ? parsed.indicator!
        : prev.selectedIndicatorForAnalytics,
    activeAnalyticsTab:
      mode === 'url'
        ? parsed.analyticsTab || 'rankings'
        : hasQuery
          ? parsed.analyticsTab || prev.activeAnalyticsTab
          : prev.activeAnalyticsTab,
    analyticsCorrX: (mode === 'url' || hasQuery) && parsed.corrX ? parsed.corrX : prev.analyticsCorrX,
    analyticsCorrY: (mode === 'url' || hasQuery) && parsed.corrY ? parsed.corrY : prev.analyticsCorrY,
  }),
  map: ({ parsed, prev, mode, hasQuery }) => {
    const apply = mode === 'url' || hasQuery;
    return {
      activeMapMetric: apply && parsed.indicator ? parsed.indicator : prev.activeMapMetric,
      activeMapRegion:
        mode === 'url'
          ? parsed.mapRegion || 'All'
          : hasQuery && parsed.mapRegion
            ? parsed.mapRegion
            : prev.activeMapRegion,
      activeMapMode: apply ? parsed.mapMode : undefined,
      activeMapCartographySource: apply ? parsed.mapCartographySource : undefined,
      activeMapBlocId: apply ? parsed.mapBlocId : undefined,
      activeMapYear: apply ? parsed.mapYear : undefined,
      activeMapCorrX: apply ? parsed.corrX : undefined,
      activeMapCorrY: apply ? parsed.corrY : undefined,
      activeMapFocusCountryId: apply && parsed.mapFocusCountry ? parsed.entityId : undefined,
      activeMapAdmin1Name: apply ? parsed.mapAdmin1 : undefined,
      activeMapCriticalMinerals: apply ? Boolean(parsed.showCriticalMinerals) : false,
      activeMapAkpCategory: apply ? parsed.akpCategory : undefined,
    };
  },
  iconography: ({ parsed, prev, mode, hasQuery }) =>
    mode === 'url'
      ? {
          activeIconographyPlateId: parsed.plateId,
          activeIconographySearchQuery: parsed.searchQuery,
          iconographyTab: parsed.iconographyTab,
          iconographyCollection: parsed.iconographyCollection,
          iconographyLanguage: parsed.iconographyLanguage,
          iconographyView: parsed.iconographyView,
        }
      : {
          activeIconographyPlateId: hasQuery ? parsed.plateId : prev.activeIconographyPlateId,
          activeIconographySearchQuery: hasQuery ? parsed.searchQuery : prev.activeIconographySearchQuery,
          iconographyTab: hasQuery ? parsed.iconographyTab : undefined,
          iconographyCollection: hasQuery ? parsed.iconographyCollection : undefined,
          iconographyLanguage: hasQuery ? parsed.iconographyLanguage : undefined,
          iconographyView: hasQuery ? parsed.iconographyView : undefined,
        },
  'archival-cartography': ({ parsed, mode, hasQuery }) =>
    mode === 'url'
      ? {
          activeArchivalPlateId: parsed.plateId,
          activeArchivalKingdomId: parsed.kingdomId,
          activeArchivalTab: parsed.archivalTab,
          activeArchivalToponym: parsed.toponymQuery,
        }
      : {
          activeArchivalPlateId: hasQuery ? parsed.plateId : undefined,
          activeArchivalKingdomId: hasQuery ? parsed.kingdomId : undefined,
          activeArchivalToponym: hasQuery ? parsed.toponymQuery : undefined,
          activeArchivalTab: hasQuery ? parsed.archivalTab : 'curtain',
        },
  languages: ({ parsed, prev, mode, hasQuery }) => ({
    activeLanguageId: mode === 'url' ? parsed.langId : hasQuery ? parsed.langId : prev.activeLanguageId,
    langTab: mode === 'url' || hasQuery ? parsed.langTab : prev.langTab,
    langFamilyId: mode === 'url' || hasQuery ? parsed.langFamilyId : prev.langFamilyId,
  }),
  heritage: ({ parsed, prev, mode, hasQuery }) => ({
    selectedHeritageSiteId: mode === 'url' ? parsed.siteId : hasQuery && parsed.siteId !== undefined ? parsed.siteId : prev.selectedHeritageSiteId,
    heritageViewMode: mode === 'url' || hasQuery ? parsed.heritageViewMode : prev.heritageViewMode,
    heritageRegion: mode === 'url' || hasQuery ? parsed.heritageRegion : prev.heritageRegion,
    heritageCategory: mode === 'url' || hasQuery ? parsed.heritageCategory : prev.heritageCategory,
    heritageBiome: mode === 'url' || hasQuery ? parsed.heritageBiome : prev.heritageBiome,
  }),
  compare: ({ parsed, prev, mode, hasQuery }) => ({
    compareInitialCountries:
      mode === 'url'
        ? parsed.compareCountries
        : hasQuery && parsed.compareCountries
          ? parsed.compareCountries
          : prev.compareInitialCountries,
    compareTab: mode === 'url' || hasQuery ? parsed.compareTab : prev.compareTab,
  }),
  provenance: ({ parsed, mode, hasQuery }) => ({
    provenanceSection: mode === 'url' || hasQuery ? parsed.provenanceSection : undefined,
  }),
  'slave-trade': ({ parsed, mode, hasQuery }) => ({
    slaveTradeSubTab:
      mode === 'url' || hasQuery ? parsed.slaveTradeSubTab || (parsed.portId ? 'ports' : 'overview') : 'overview',
    activeSlaveTradePortId: mode === 'url' || hasQuery ? parsed.portId : undefined,
  }),
  'ethnic-tree': ({ parsed, mode, hasQuery }) => ({
    activeEthnicGroupId: mode === 'url' || hasQuery ? parsed.ethnicGroupId : undefined,
    ethnicPanelOpen: mode === 'url' || hasQuery ? Boolean(parsed.ethnicPanelOpen) : false,
    ethnicMolecular: mode === 'url' || hasQuery ? Boolean(parsed.ethnicMolecular) : false,
    ethnicTastLayer: mode === 'url' || hasQuery ? parsed.ethnicTastLayer : undefined,
  }),
  blocs: ({ parsed, mode, hasQuery }) => ({
    activeBlocId: mode === 'url' || hasQuery ? parsed.blocId : undefined,
  }),
};
