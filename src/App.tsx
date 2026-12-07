import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';
import { Navbar } from './components/Navbar';
import type { CanonicalNavTab } from './components/NavigationDrawer';
import type { SlaveTradeSubTab } from './views/SlaveTradeView';
import type { CountryTabType } from './views/CountryView';
import type { ThematicPillarId } from './services/wikipediaService';
import { MainContentSkeleton } from './components/MainContentSkeleton';
import { DensityProvider } from './contexts/DensityContext';
import { SavedEntitiesProvider } from './contexts/SavedEntitiesContext';
import { LanguageProvider } from './i18n/LanguageContext';
import { AfricanRegion } from './data/types';
import { lazyWithRetry, preloadSafely, ViewErrorBoundary } from './utils/lazyWithRetry';
import { runViewTransition } from './utils/motion';
import { PanelLeftOpen } from 'lucide-react';
import { getPageInfo, isReportOrPaperTab } from './utils/navigationTitles';
import { MobileBottomNav } from './components/MobileBottomNav';
import { resolveAppBasePath } from './utils/assetPath';
import { readStorageString, writeStorageString } from './utils/storageCache';

const NavigationDrawer = lazyWithRetry(() => import('./components/NavigationDrawer').then(m => ({ default: m.NavigationDrawer })), 'NavigationDrawer');
const Footer = lazyWithRetry(() => import('./components/Footer').then(m => ({ default: m.Footer })), 'Footer');
const OverviewView = lazyWithRetry(() => import('./views/OverviewView').then(m => ({ default: m.OverviewView })), 'OverviewView');
const OfflineIndicator = lazyWithRetry(() => import('./components/OfflineIndicator').then(m => ({ default: m.OfflineIndicator })), 'OfflineIndicator');

// Centralized Modal Orchestration (lazy-loaded only when a modal opens)
const AtlasModalContainer = lazyWithRetry(
  () => import('./components/AtlasModalContainer').then(m => ({ default: m.AtlasModalContainer })),
  'AtlasModalContainer'
);
import { atlasModalStore, useAtlasModalStore } from './stores/useAtlasModalStore';

// Lazy-load heavier views with automatic chunk recovery and cache resilience for GitHub Pages
const CountryView = lazyWithRetry(() => import('./views/CountryView').then(m => ({ default: m.CountryView || (m as any).default })), 'CountryView');
const RegionalView = lazyWithRetry(() => import('./views/RegionalView').then(m => ({ default: m.RegionalView || (m as any).default })), 'RegionalView');
const AnalyticsView = lazyWithRetry(() => import('./views/AnalyticsView').then(m => ({ default: m.AnalyticsView || (m as any).default })), 'AnalyticsView');
const HeritageView = lazyWithRetry(() => import('./views/HeritageView').then(m => ({ default: m.HeritageView || (m as any).default })), 'HeritageView');
const CompareView = lazyWithRetry(() => import('./views/CompareView').then(m => ({ default: m.CompareView || (m as any).default })), 'CompareView');
const ProvenanceQualityView = lazyWithRetry(() => import('./views/ProvenanceQualityView').then(m => ({ default: m.ProvenanceQualityView || (m as any).default })), 'ProvenanceQualityView');
const MapView = lazyWithRetry(() => import('./views/MapView').then(m => ({ default: m.MapView || (m as any).default })), 'MapView');
const LanguagesView = lazyWithRetry(() => import('./views/LanguagesView').then(m => ({ default: m.LanguagesView || (m as any).default })), 'LanguagesView');
const ExploreView = lazyWithRetry(() => import('./views/ExploreView').then(m => ({ default: m.ExploreView || (m as any).default })), 'ExploreView');
const SlaveTradeView = lazyWithRetry(() => import('./views/SlaveTradeView').then(m => ({ default: m.SlaveTradeView || (m as any).default })), 'SlaveTradeView');
const IconographyView = lazyWithRetry(() => import('./views/IconographyView').then(m => ({ default: m.IconographyView || (m as any).default })), 'IconographyView');
const ArchivalCartographyView = lazyWithRetry(() => import('./views/ArchivalCartographyView').then(m => ({ default: m.ArchivalCartographyView || (m as any).default })), 'ArchivalCartographyView');
const MolecularLegaciesArticleView = lazyWithRetry(() => import('./views/MolecularLegaciesArticleView').then(m => ({ default: m.MolecularLegaciesArticleView || (m as any).default })), 'MolecularLegaciesArticleView');
const AfricanDevelopmentMasterReportView = lazyWithRetry(() => import('./views/AfricanDevelopmentMasterReportView').then(m => ({ default: m.AfricanDevelopmentMasterReportView || (m as any).default })), 'AfricanDevelopmentMasterReportView');
const ThematicPillarsView = lazyWithRetry(() => import('./views/ThematicPillarsView').then(m => ({ default: m.ThematicPillarsView || (m as any).default })), 'ThematicPillarsView');
const EntityBlocsBrowser = lazyWithRetry(() => import('./components/EntityBlocsBrowser').then(m => ({ default: m.EntityBlocsBrowser || (m as any).default })), 'EntityBlocsBrowser');
const EthnicTreeOfLifeView = lazyWithRetry(() => import('./views/EthnicTreeOfLifeView').then(m => ({ default: m.EthnicTreeOfLifeView || (m as any).default })), 'EthnicTreeOfLifeView');
const UniversalStyleGuideView = lazyWithRetry(() => import('./views/UniversalStyleGuideView').then(m => ({ default: m.UniversalStyleGuideView || (m as any).default })), 'UniversalStyleGuideView');
const ResearchReportsDirectoryView = lazyWithRetry(() => import('./views/ResearchReportsDirectoryView').then(m => ({ default: m.ResearchReportsDirectoryView || (m as any).default })), 'ResearchReportsDirectoryView');
const ResearchReportArticleView = lazyWithRetry(() => import('./views/ResearchReportArticleView').then(m => ({ default: m.ResearchReportArticleView || (m as any).default })), 'ResearchReportArticleView');
const PrivacySectionView = lazyWithRetry(() => import('./views/PrivacySectionView').then(m => ({ default: m.PrivacySectionView || (m as any).default })), 'PrivacySectionView');

const preloadTabView = (rawTab: CanonicalNavTab | string): void => {
  const baseTab = String(rawTab).split('?')[0];
  if (!baseTab) return;
  if (baseTab === 'regions' || baseTab.startsWith('region-')) {
    RegionalView.preload();
    void preloadSafely(() => import('./data/wikipediaRegionalAtlas').then(m => m.ensureWikipediaRegionalAtlasLoaded()), 'wikipediaRegionalAtlas');
    return;
  }
  if (isReportOrPaperTab(baseTab)) {
    ResearchReportArticleView.preload();
    void preloadSafely(() => import('./data/reportsData').then(m => m.ensureReportsBodiesLoaded()), 'reportsData');
    return;
  }
  switch (baseTab) {
    case 'overview':
      OverviewView.preload();
      void preloadSafely(() => import('./data/svgMaps').then(m => m.ensureAfricaSvgMapLoaded()), 'svgMaps');
      break;
    case 'explore':
      ExploreView.preload();
      void preloadSafely(() => import('./data/countryLandmarkImages').then(m => m.ensureCountryLandmarkImagesLoaded()), 'countryLandmarkImages');
      break;
    case 'countries':
      CountryView.preload();
      void preloadSafely(() => import('./data/atlas-store').then(m => m.atlas.ensureExtendedCatalogLoaded()), 'atlas-store');
      void preloadSafely(() => import('./data/countryHeaderData').then(m => m.ensureCountryHeaderDataLoaded()), 'countryHeaderData');
      void preloadSafely(() => import('./data/countryHistoricalDevelopmentData').then(m => m.ensureCountryHistoricalLoaded()), 'countryHistoricalDevelopmentData');
      void preloadSafely(() => import('./data/countryLandmarkImages').then(m => m.ensureCountryLandmarkImagesLoaded()), 'countryLandmarkImages');
      void preloadSafely(() => import('./data/countrySilhouettes').then(m => m.ensureCountrySilhouettesLoaded()), 'countrySilhouettes');
      void preloadSafely(() => import('./data/climateData').then(m => m.ensureClimateDataLoaded()), 'climateData');
      void preloadSafely(() => import('./data/criticalMineralsData').then(m => m.ensureCriticalMineralsLoaded()), 'criticalMineralsData');
      break;
    case 'analytics':
      AnalyticsView.preload();
      void preloadSafely(() => import('./data/atlas-store').then(m => m.atlas.ensureExtendedCatalogLoaded()), 'atlas-store');
      void preloadSafely(() => import('./data/countryHeaderData').then(m => m.ensureCountryHeaderDataLoaded()), 'countryHeaderData');
      break;
    case 'heritage':
      HeritageView.preload();
      void preloadSafely(() => import('./data/unescoHeritageRegistry').then(m => m.ensureUnescoHeritageSitesLoaded()), 'unescoHeritageRegistry');
      break;
    case 'compare':
      CompareView.preload();
      void preloadSafely(() => import('./data/atlas-store').then(m => m.atlas.ensureExtendedCatalogLoaded()), 'atlas-store');
      void preloadSafely(() => import('./data/countryHeaderData').then(m => m.ensureCountryHeaderDataLoaded()), 'countryHeaderData');
      void preloadSafely(() => import('./data/countrySilhouettes').then(m => m.ensureCountrySilhouettesLoaded()), 'countrySilhouettes');
      break;
    case 'provenance':
      ProvenanceQualityView.preload();
      void preloadSafely(() => import('./data/atlas-store').then(m => m.atlas.ensureExtendedCatalogLoaded()), 'atlas-store');
      break;
    case 'map':
      MapView.preload();
      void preloadSafely(() => import('./data/atlas-store').then(m => m.atlas.ensureExtendedCatalogLoaded()), 'atlas-store');
      void preloadSafely(() => import('./data/countryHeaderData').then(m => m.ensureCountryHeaderDataLoaded()), 'countryHeaderData');
      void preloadSafely(() => import('./data/svgMaps').then(m => m.ensureAfricaSvgMapLoaded()), 'svgMaps');
      break;
    case 'languages':
      LanguagesView.preload();
      void preloadSafely(() => import('./data/countrySilhouettes').then(m => m.ensureCountrySilhouettesLoaded()), 'countrySilhouettes');
      break;
    case 'slave-trade':
      SlaveTradeView.preload();
      void preloadSafely(() => import('./data/slaveVoyagesPorts').then(m => m.ensureSlaveVoyagesPortsLoaded()), 'slaveVoyagesPorts');
      void preloadSafely(() => import('./data/slaveVoyagesEssays').then(m => m.ensureSlaveVoyagesEssaysLoaded()), 'slaveVoyagesEssays');
      void preloadSafely(() => import('./components/slaveVoyages/atlanticNaturalEarthPaths').then(m => m.ensureAtlanticPathsLoaded()), 'atlanticNaturalEarthPaths');
      void preloadSafely(() => import('./data/slaveTradeIllustrations').then(m => m.ensureSlaveTradeIllustrationsHydrated()), 'slaveTradeIllustrations');
      break;
    case 'iconography':
      IconographyView.preload();
      void preloadSafely(() => import('./data/castasArchive').then(m => m.ensureCastasArchiveLoaded()), 'castasArchive');
      void preloadSafely(() => import('./data/slaveTradeIllustrations').then(m => m.ensureSlaveTradeIllustrationsHydrated()), 'slaveTradeIllustrations');
      break;
    case 'archival-cartography':
      ArchivalCartographyView.preload();
      void preloadSafely(() => import('./components/cartography/HistoricalMapCurtainViewer'), 'HistoricalMapCurtainViewer');
      void preloadSafely(() => import('./data/archivalCartographyData').then(m => m.ensureArchivalCartographyLoaded()), 'archivalCartographyData');
      void preloadSafely(() => import('./data/preColonialKingdomsDetailed').then(m => m.ensureDetailedKingdomsLoaded()), 'preColonialKingdomsDetailed');
      break;
    case 'molecular-legacies': MolecularLegaciesArticleView.preload(); break;
    case 'african-development-foundations':
      AfricanDevelopmentMasterReportView.preload();
      void preloadSafely(() => import('./data/africanDevelopmentMasterData').then(m => m.ensureAfricanDevelopmentMasterLoaded()), 'africanDevelopmentMasterData');
      break;
    case 'pillars': ThematicPillarsView.preload(); break;
    case 'blocs':
      EntityBlocsBrowser.preload();
      void preloadSafely(() => import('./data/wikipediaBlocAtlas').then(m => m.ensureWikipediaBlocAtlasLoaded()), 'wikipediaBlocAtlas');
      break;
    case 'ethnic-tree':
      EthnicTreeOfLifeView.preload();
      void preloadSafely(() => import('./data/ethnicTreeData').then(m => m.ensureEthnicTreeDataLoaded()), 'ethnicTreeData');
      break;
    case 'style-guide': UniversalStyleGuideView.preload(); break;
    case 'research-directory': ResearchReportsDirectoryView.preload(); break;
    case 'privacy': PrivacySectionView.preload(); break;
  }
};

const REGION_ID_TO_NAME: Record<string, AfricanRegion> = {
  'region-northern': 'Northern Africa',
  'region-western': 'Western Africa',
  'region-central': 'Central Africa',
  'region-eastern': 'Eastern Africa',
  'region-southern': 'Southern Africa'
};

const VALID_SLAVE_TRADE_SUBTABS = new Set<string>([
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

const VALID_COUNTRY_TABS = new Set<string>([
  'overview', 'climate', 'economy', 'demographics', 'health_edu',
  'infrastructure', 'governance', 'heritage', 'subnational', 'provenance'
]);

const VALID_PILLAR_IDS = new Set<string>([
  'people', 'climate', 'future', 'history', 'culture', 'economy', 'languages', 'geography'
]);

const parseUrlHash = (): { 
  tab: CanonicalNavTab; 
  entityId?: string; 
  region?: AfricanRegion; 
  indicator?: string;
  analyticsTab?: 'rankings' | 'timeseries' | 'correlation';
  countryTab?: CountryTabType;
  pillarId?: ThematicPillarId;
  mapRegion?: AfricanRegion | 'All';
  mapAdmin1?: string;
  mapFocusCountry?: boolean;
  plateId?: string;
  searchQuery?: string;
  siteId?: number;
  compareCountries?: string[];
  kingdomId?: string;
  langId?: string;
  slaveTradeSubTab?: SlaveTradeSubTab;
  portId?: string;
  ethnicGroupId?: string;
  blocId?: string;
} => {
  if (typeof window === 'undefined') return { tab: 'overview' };
  const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
  const windowParams = new URLSearchParams(window.location.search);

  let hash = rawHash;
  if (!hash || hash.startsWith('?')) {
    const hashParams = hash.startsWith('?') ? new URLSearchParams(hash.slice(1)) : null;
    const tabFromQuery = (hashParams?.get('tab') || windowParams.get('tab') || '').replace(/^#\/?/, '').trim();
    const queryStr = hash.startsWith('?') ? hash.slice(1) : window.location.search.replace(/^\?/, '');
    if (tabFromQuery) {
      hash = queryStr ? `${tabFromQuery}?${queryStr}` : tabFromQuery;
    } else if (!hash) {
      const basePath = resolveAppBasePath();
      const pathname = window.location.pathname || '/';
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
  const getCombinedParams = () => new URLSearchParams(hashQuery || window.location.search.replace(/^\?/, ''));

  if (hashRoute.startsWith('heritage')) {
    const params = getCombinedParams();
    const idParam = params.get('id');
    const siteId = idParam ? parseInt(idParam, 10) : undefined;
    return { tab: 'heritage' as CanonicalNavTab, siteId: siteId && !isNaN(siteId) ? siteId : undefined };
  }

  if (hashRoute.startsWith('countries/') || hashRoute.startsWith('country/') || hashRoute === 'countries') {
    const parts = hashRoute.split('/');
    const params = getCombinedParams();
    const code = (parts[1] || params.get('country') || 'NGA').toUpperCase();
    const rawCountryTab = params.get('tab');
    const countryTab = rawCountryTab && VALID_COUNTRY_TABS.has(rawCountryTab)
      ? (rawCountryTab as CountryTabType)
      : undefined;
    return { tab: 'countries', entityId: code, countryTab };
  }

  if (hashRoute.startsWith('pillars')) {
    const params = getCombinedParams();
    const country = params.get('country') || params.get('c');
    const rawPillar = params.get('pillar');
    const pillarId = rawPillar && VALID_PILLAR_IDS.has(rawPillar)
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
    if (['Northern Africa', 'Western Africa', 'Central Africa', 'Eastern Africa', 'Southern Africa'].includes(rawRegion)) {
      return { tab: 'regions', region: rawRegion as AfricanRegion };
    }
    return { tab: 'regions' };
  }

  if (hashRoute.startsWith('region-')) {
    const mapped = REGION_ID_TO_NAME[hashRoute];
    return { tab: hashRoute as CanonicalNavTab, region: mapped };
  }

  if (hashRoute.startsWith('analytics')) {
    const params = getCombinedParams();
    const ind = params.get('ind') || 'NY.GDP.MKTP.CD';
    const rawTab = params.get('tab');
    const analyticsTab = rawTab === 'rankings' || rawTab === 'timeseries' || rawTab === 'correlation'
      ? rawTab
      : undefined;
    return { tab: 'analytics', indicator: ind, analyticsTab };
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
    return { tab: 'archival-cartography', plateId: plate, kingdomId: kingdom };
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
    const slaveTradeSubTab = rawSubtab && VALID_SLAVE_TRADE_SUBTABS.has(rawSubtab)
      ? (rawSubtab as SlaveTradeSubTab)
      : (portId ? 'ports' : undefined);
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
      const parsed = countriesParam.split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
      if (parsed.length > 0) compareCountries = parsed;
    } else if (left || right) {
      const parsed = [left, right].filter(Boolean).map(s => s!.trim().toUpperCase());
      if (parsed.length > 0) compareCountries = parsed;
    }
    return { tab: 'compare', compareCountries };
  }

  if (hashRoute.startsWith('map')) {
    const params = getCombinedParams();
    const country = params.get('country') || params.get('c');
    const metric = params.get('metric') || params.get('ind');
    const admin1 = params.get('admin1') || undefined;
    const rawRegion = params.get('region');
    const validRegions = ['Northern Africa', 'Western Africa', 'Central Africa', 'Eastern Africa', 'Southern Africa'];
    const mapRegion = rawRegion && (rawRegion === 'All' || validRegions.includes(rawRegion))
      ? (rawRegion as AfricanRegion | 'All')
      : undefined;
    return { 
      tab: 'map', 
      entityId: country ? country.toUpperCase() : undefined,
      mapFocusCountry: Boolean(country),
      mapAdmin1: admin1,
      indicator: metric || undefined,
      mapRegion
    };
  }

  return { tab: (hashRoute || 'overview') as CanonicalNavTab };
};

if (typeof window !== 'undefined') {
  preloadTabView(parseUrlHash().tab);
  NavigationDrawer.preload();
}

function AppContent() {
  const { activeModal } = useAtlasModalStore();
  const initialRoute = useMemo(() => parseUrlHash(), []);

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return readStorageString('atlas_theme') === 'dark' ? 'dark' : 'light';
  });

  // Canonical Navigation Tab State (starts at URL route or 'overview')
  const [currentTab, setCurrentTab] = useState<CanonicalNavTab>(initialRoute.tab || 'overview');
  
  // Active selected country
  const [selectedEntityId, setSelectedEntityId] = useState<string>(initialRoute.entityId || 'NGA');
  const [countryActiveTab, setCountryActiveTab] = useState<CountryTabType>(initialRoute.countryTab || 'overview');
  const [activePillar, setActivePillar] = useState<ThematicPillarId>(initialRoute.pillarId || 'geography');
  
  // Deep-linked region for RegionalView
  const [activeRegion, setActiveRegion] = useState<AfricanRegion | undefined>(initialRoute.region);
  

  
  // Analytics selected indicator & mode tab
  const [selectedIndicatorForAnalytics, setSelectedIndicatorForAnalytics] = useState<string>(initialRoute.indicator || 'NY.GDP.MKTP.CD');
  const [activeAnalyticsTab, setActiveAnalyticsTab] = useState<'rankings' | 'timeseries' | 'correlation'>(
    initialRoute.analyticsTab || 'rankings'
  );
  // Vector Map metric, region & deep-link focus state
  const [activeMapMetric, setActiveMapMetric] = useState<string | undefined>(
    initialRoute.tab === 'map' ? initialRoute.indicator : undefined
  );
  const [activeMapRegion, setActiveMapRegion] = useState<AfricanRegion | 'All' | undefined>(
    initialRoute.tab === 'map' ? initialRoute.mapRegion : undefined
  );
  const [activeMapFocusCountryId, setActiveMapFocusCountryId] = useState<string | undefined>(
    initialRoute.tab === 'map' && initialRoute.mapFocusCountry ? initialRoute.entityId : undefined
  );
  const [activeMapAdmin1Name, setActiveMapAdmin1Name] = useState<string | undefined>(
    initialRoute.tab === 'map' ? initialRoute.mapAdmin1 : undefined
  );

  // Universal Search & Deep link target for Iconography and Archival Cartography
  const [activeIconographyPlateId, setActiveIconographyPlateId] = useState<string | undefined>(initialRoute.plateId);
  const [activeArchivalPlateId, setActiveArchivalPlateId] = useState<string | undefined>(initialRoute.plateId);
  const [activeArchivalKingdomId, setActiveArchivalKingdomId] = useState<string | undefined>(initialRoute.kingdomId);
  const [activeLanguageId, setActiveLanguageId] = useState<string | undefined>(initialRoute.langId);
  const [activeIconographySearchQuery, setActiveIconographySearchQuery] = useState<string | undefined>(initialRoute.searchQuery);
  const [isIconographyIngestion, setIsIconographyIngestion] = useState(false);

  // Compare Initial Countries deep link target
  const [compareInitialCountries, setCompareInitialCountries] = useState<string[] | undefined>(initialRoute.compareCountries);

  // UNESCO Heritage Archive deep link target
  const [selectedHeritageSiteId, setSelectedHeritageSiteId] = useState<number | undefined>(initialRoute.siteId);

  // Slave Trade Active Sub-tab & Port Deep-link (also hides footer when standalone flow map or ports map is active)
  const [slaveTradeSubTab, setSlaveTradeSubTab] = useState<SlaveTradeSubTab>(
    initialRoute.slaveTradeSubTab || (initialRoute.portId ? 'ports' : 'overview')
  );
  const [activeSlaveTradePortId, setActiveSlaveTradePortId] = useState<string | undefined>(initialRoute.portId);
  // Ethnic Tree of Life Deep-link target
  const [activeEthnicGroupId, setActiveEthnicGroupId] = useState<string | undefined>(initialRoute.ethnicGroupId);
  // Regional Economic Bloc Deep-link target
  const [activeBlocId, setActiveBlocId] = useState<string | undefined>(initialRoute.blocId);

  // Desktop Drawer starts open by default. It remains open on nav clicks; only Menu toggles it.
  const [isDesktopDrawerOpen, setIsDesktopDrawerOpen] = useState<boolean>(true);
  
  // Mobile Bottom Navigation Sheet
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);

  // Navigation History Stack for Top Bar Back Button & Alt+Left Shortcut
  interface NavSnapshot {
    tab: CanonicalNavTab;
    entityId?: string;
    region?: AfricanRegion;
    indicator?: string;
    analyticsTab?: 'rankings' | 'timeseries' | 'correlation';
    countryTab?: CountryTabType;
    pillarId?: ThematicPillarId;
    slaveTradeSubTab?: SlaveTradeSubTab;
    slaveTradePortId?: string;
    activeBlocId?: string;
    activeEthnicGroupId?: string;
    activeMapMetric?: string;
    activeMapRegion?: AfricanRegion | 'All';
    activeMapFocusCountryId?: string;
    activeMapAdmin1Name?: string;
    compareInitialCountries?: string[];
    selectedHeritageSiteId?: number;
    activeLanguageId?: string;
  }
  const [navHistory, setNavHistory] = useState<NavSnapshot[]>([]);
  const shouldPushHistoryRef = useRef<boolean>(false);

  // Active Typographic & Conceptual Core: Economics, Archival, or Academic
  const activeCore = useMemo<'economics' | 'archival' | 'academic'>(() => {
    if (['slave-trade', 'iconography', 'archival-cartography', 'heritage'].includes(currentTab)) {
      return 'archival';
    }
    if (
      ['molecular-legacies', 'african-development-foundations', 'ethnic-tree', 'languages', 'research-directory'].includes(currentTab) ||
      (typeof currentTab === 'string' && isReportOrPaperTab(currentTab))
    ) {
      return 'academic';
    }
    return 'economics';
  }, [currentTab]);

  // Keep startup lean: views and archival assets load on demand when navigated to

  // Synchronize theme with <html> class, data-theme attribute, and localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    writeStorageString('atlas_theme', theme);
  }, [theme]);

  // Synchronize active app state with URL hash & browser history for native Back/Forward & deep linking
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let targetHash = currentTab as string;
    if (currentTab === 'countries' && selectedEntityId) {
      targetHash = countryActiveTab && countryActiveTab !== 'overview'
        ? `countries/${selectedEntityId}?tab=${countryActiveTab}`
        : `countries/${selectedEntityId}`;
    } else if (currentTab === 'pillars') {
      const pillarParams = new URLSearchParams();
      if (selectedEntityId) pillarParams.set('country', selectedEntityId);
      if (activePillar && activePillar !== 'geography') pillarParams.set('pillar', activePillar);
      const pillarQs = pillarParams.toString();
      targetHash = pillarQs ? `pillars?${pillarQs}` : 'pillars';
    } else if (currentTab === 'regions' && activeRegion) {
      targetHash = `regions/${encodeURIComponent(activeRegion)}`;
    } else if (currentTab === 'analytics' && selectedIndicatorForAnalytics) {
      const analyticsParams = new URLSearchParams();
      analyticsParams.set('ind', selectedIndicatorForAnalytics);
      if (activeAnalyticsTab && activeAnalyticsTab !== 'rankings') {
        analyticsParams.set('tab', activeAnalyticsTab);
      }
      targetHash = `analytics?${analyticsParams.toString()}`;
    } else if (currentTab === 'compare') {
      targetHash = compareInitialCountries && compareInitialCountries.length > 0
        ? `compare?countries=${compareInitialCountries.join(',')}`
        : 'compare';
    } else if (currentTab === 'map') {
      const mapParams = new URLSearchParams();
      if (activeMapFocusCountryId) {
        mapParams.set('country', activeMapFocusCountryId);
      }
      if (activeMapAdmin1Name) {
        mapParams.set('admin1', activeMapAdmin1Name);
      }
      if (activeMapMetric && activeMapMetric !== 'NY.GDP.MKTP.CD') {
        mapParams.set('metric', activeMapMetric);
      }
      if (activeMapRegion && activeMapRegion !== 'All') {
        mapParams.set('region', activeMapRegion);
      }
      const mapQs = mapParams.toString();
      targetHash = mapQs ? `map?${mapQs}` : 'map';
    } else if (currentTab === 'explore') {
      const currentHash = window.location.hash.replace(/^#\/?/, '').trim();
      if (currentHash === 'explore' || currentHash.startsWith('explore?')) {
        shouldPushHistoryRef.current = false;
        return;
      }
    } else if (currentTab === 'archival-cartography') {
      if (activeArchivalKingdomId) {
        targetHash = `archival-cartography?tab=kingdoms&kingdom=${activeArchivalKingdomId}`;
      } else if (activeArchivalPlateId) {
        targetHash = `archival-cartography?plate=${activeArchivalPlateId}`;
      } else {
        const currentHash = window.location.hash.replace(/^#\/?/, '').trim();
        if (currentHash.startsWith('cartography') || currentHash.startsWith('archival-cartography')) {
          shouldPushHistoryRef.current = false;
          return;
        }
      }
    } else if (currentTab === 'slave-trade') {
      const currentHash = window.location.hash.replace(/^#\/?/, '').trim();
      const existingQuery = currentHash.startsWith('slave-trade?') ? currentHash.slice('slave-trade?'.length) : '';
      const existingParams = new URLSearchParams(existingQuery);
      if (activeSlaveTradePortId) {
        targetHash = `slave-trade?subtab=ports&port=${encodeURIComponent(activeSlaveTradePortId)}`;
      } else if (slaveTradeSubTab && slaveTradeSubTab !== 'overview') {
        targetHash = `slave-trade?subtab=${encodeURIComponent(slaveTradeSubTab)}`;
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
      targetHash = activeEthnicGroupId ? `ethnic-tree?group=${encodeURIComponent(activeEthnicGroupId)}` : 'ethnic-tree';
    } else if (currentTab === 'blocs') {
      targetHash = activeBlocId ? `blocs?bloc=${encodeURIComponent(activeBlocId)}` : 'blocs';
    } else if (currentTab === 'heritage') {
      targetHash = selectedHeritageSiteId ? `heritage?id=${selectedHeritageSiteId}` : 'heritage';
    } else if (currentTab === 'languages') {
      targetHash = activeLanguageId ? `languages?lang=${activeLanguageId}` : 'languages';
    }

    const currentHash = window.location.hash.replace(/^#\/?/, '').trim();
    const basePath = resolveAppBasePath();
    const pathname = window.location.pathname || '/';
    const needsPathReset = pathname !== basePath && pathname !== `${basePath}index.html`;
    if (currentHash !== targetHash || needsPathReset) {
      const nextUrl = needsPathReset ? `${basePath}#${targetHash}` : `#${targetHash}`;
      try {
        if (shouldPushHistoryRef.current && !needsPathReset) {
          window.history.pushState(null, '', nextUrl);
        } else {
          window.history.replaceState(null, '', nextUrl);
        }
      } catch {
        // Ignore history restrictions in sandboxed/opaque-origin iframes
      }
    }
    shouldPushHistoryRef.current = false;
  }, [currentTab, selectedEntityId, countryActiveTab, activePillar, activeRegion, selectedIndicatorForAnalytics, activeAnalyticsTab, activeMapMetric, activeMapRegion, activeMapFocusCountryId, activeMapAdmin1Name, selectedHeritageSiteId, compareInitialCountries, activeArchivalKingdomId, activeArchivalPlateId, activeLanguageId, slaveTradeSubTab, activeSlaveTradePortId, activeEthnicGroupId, activeBlocId]);

  // Listen to browser hash & popstate navigation (Back/Forward buttons & external hash links)
  useEffect(() => {
    const handleUrlNavigation = () => {
      shouldPushHistoryRef.current = false;
      const parsed = parseUrlHash();
      React.startTransition(() => {
        setCurrentTab(parsed.tab);
        if (parsed.entityId) setSelectedEntityId(parsed.entityId);
        if (parsed.tab === 'countries') {
          setCountryActiveTab(parsed.countryTab || 'overview');
        }
        if (parsed.tab === 'pillars') {
          setActivePillar(parsed.pillarId || 'geography');
        }
        if (parsed.region) setActiveRegion(parsed.region);
        else if (parsed.tab === 'regions') setActiveRegion(undefined);
        if (parsed.indicator) {
          if (parsed.tab === 'map') {
            setActiveMapMetric(parsed.indicator);
          } else {
            setSelectedIndicatorForAnalytics(parsed.indicator);
          }
        }
        if (parsed.tab === 'analytics') {
          setActiveAnalyticsTab(parsed.analyticsTab || 'rankings');
        }
        if (parsed.tab === 'map') {
          setActiveMapRegion(parsed.mapRegion || 'All');
          setActiveMapFocusCountryId(parsed.mapFocusCountry ? parsed.entityId : undefined);
          setActiveMapAdmin1Name(parsed.mapAdmin1);
        } else {
          setActiveMapFocusCountryId(undefined);
          setActiveMapAdmin1Name(undefined);
        }
        if (parsed.plateId !== undefined) {
          setActiveIconographyPlateId(parsed.plateId);
          setActiveArchivalPlateId(parsed.plateId);
        }
        if (parsed.kingdomId !== undefined) setActiveArchivalKingdomId(parsed.kingdomId);
        if (parsed.langId !== undefined) setActiveLanguageId(parsed.langId);
        if (parsed.searchQuery !== undefined) setActiveIconographySearchQuery(parsed.searchQuery);
        if (parsed.siteId !== undefined) setSelectedHeritageSiteId(parsed.siteId);
        if (parsed.compareCountries) setCompareInitialCountries(parsed.compareCountries);
        if (parsed.tab === 'slave-trade') {
          setSlaveTradeSubTab(parsed.slaveTradeSubTab || (parsed.portId ? 'ports' : 'overview'));
          setActiveSlaveTradePortId(parsed.portId);
        } else {
          setActiveSlaveTradePortId(undefined);
        }
        if (parsed.tab === 'ethnic-tree') {
          setActiveEthnicGroupId(parsed.ethnicGroupId);
        } else {
          setActiveEthnicGroupId(undefined);
        }
        if (parsed.tab === 'blocs') {
          setActiveBlocId(parsed.blocId);
        } else {
          setActiveBlocId(undefined);
        }
      });
    };
    window.addEventListener('hashchange', handleUrlNavigation);
    window.addEventListener('popstate', handleUrlNavigation);
    return () => {
      window.removeEventListener('hashchange', handleUrlNavigation);
      window.removeEventListener('popstate', handleUrlNavigation);
    };
  }, []);

  const toggleTheme = () => {
    runViewTransition(() => {
      setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
    });
  };

  // Stable action refs for single-mount global keyboard listener
  const keyActionsRef = useRef({
    onSelectTab: (_tab: CanonicalNavTab | string) => {},
    onGoBack: () => {},
    onToggleTheme: () => {},
  });

  // Keyboard shortcuts: Cmd+K / Ctrl+K search, Cmd+B / Ctrl+B drawer, Alt+Left back, '?' shortcuts modal, 1-5 regions, 0 overview
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.keyCode === 229) return;
      const target = e.target as HTMLElement;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable || target.tagName === 'SELECT');
      const hasOpenDialog = Boolean(document.querySelector('[data-dialog-open="true"]'));

      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        atlasModalStore.openSearch();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        if (window.innerWidth >= 768) {
          setIsDesktopDrawerOpen(prev => !prev);
        } else {
          setIsMobileNavOpen(prev => !prev);
        }
        return;
      }
      if (hasOpenDialog) return;

      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        keyActionsRef.current.onGoBack();
        return;
      }

      if (!isInput) {
        // Toggle Shortcuts Modal on '?'
        if (e.key === '?' || (e.shiftKey && e.key === '/')) {
          e.preventDefault();
          atlasModalStore.openShortcuts();
          return;
        }

        // Quick UN Region jumps: 1 - 5, 0 for Continental Overview
        if (!e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
          if (e.key === '1') {
            e.preventDefault();
            keyActionsRef.current.onSelectTab('region-northern');
          } else if (e.key === '2') {
            e.preventDefault();
            keyActionsRef.current.onSelectTab('region-western');
          } else if (e.key === '3') {
            e.preventDefault();
            keyActionsRef.current.onSelectTab('region-central');
          } else if (e.key === '4') {
            e.preventDefault();
            keyActionsRef.current.onSelectTab('region-eastern');
          } else if (e.key === '5') {
            e.preventDefault();
            keyActionsRef.current.onSelectTab('region-southern');
          } else if (e.key === '0') {
            e.preventDefault();
            keyActionsRef.current.onSelectTab('overview');
          } else if (e.key === 'd' || e.key === 'D') {
            e.preventDefault();
            keyActionsRef.current.onToggleTheme();
          }
        }

        // Analytical Views: Shift + Key
        if (e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const upper = e.key.toUpperCase();
          if (upper === 'O') {
            e.preventDefault();
            keyActionsRef.current.onSelectTab('overview');
          } else if (upper === 'M') {
            e.preventDefault();
            keyActionsRef.current.onSelectTab('map');
          } else if (upper === 'C') {
            e.preventDefault();
            keyActionsRef.current.onSelectTab('compare');
          } else if (upper === 'A') {
            e.preventDefault();
            keyActionsRef.current.onSelectTab('analytics');
          } else if (upper === 'V') {
            e.preventDefault();
            keyActionsRef.current.onSelectTab('iconography');
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Menu Toggle handler (always visible in navbar, no visible label)
  const handleToggleMenu = () => {
    if (window.innerWidth >= 768) {
      // Desktop: toggle desktop drawer
      setIsDesktopDrawerOpen(prev => !prev);
    } else {
      // Mobile: open bottom navigation sheet
      setIsMobileNavOpen(prev => !prev);
    }
  };

  const pushNavSnapshot = () => {
    shouldPushHistoryRef.current = true;
    setNavHistory(prev => [
      ...prev.slice(-30),
      {
        tab: currentTab,
        entityId: selectedEntityId,
        region: activeRegion,
        indicator: selectedIndicatorForAnalytics,
        analyticsTab: activeAnalyticsTab,
        countryTab: countryActiveTab,
        pillarId: activePillar,
        slaveTradeSubTab,
        slaveTradePortId: activeSlaveTradePortId,
        activeBlocId,
        activeEthnicGroupId,
        activeMapMetric,
        activeMapRegion,
        activeMapFocusCountryId,
        activeMapAdmin1Name,
        compareInitialCountries,
        selectedHeritageSiteId,
        activeLanguageId,
      }
    ]);
  };

  const resetViewportScroll = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  // High-performance canonical tab navigation handler
  const handleSelectTab = (tab: CanonicalNavTab | string) => {
    const rawTabStr = (tab as string).replace(/^#\/?/, '').trim();
    const [baseTabRaw, queryString] = rawTabStr.split('?');
    const baseTabClean = baseTabRaw.replace(/\/+$/, '');
    let targetTab = baseTabClean as CanonicalNavTab;
    let routeEntityOverride: string | undefined;
    let routeRegionOverride: AfricanRegion | undefined;

    if (baseTabClean.startsWith('countries/') || baseTabClean.startsWith('country/')) {
      const code = baseTabClean.split('/')[1];
      targetTab = 'countries';
      if (code) routeEntityOverride = code.toUpperCase();
    } else if (baseTabClean.startsWith('regions/') || baseTabClean.startsWith('region/')) {
      const rawReg = decodeURIComponent(baseTabClean.replace(/^(regions|region)\//, ''));
      targetTab = 'regions';
      if (['Northern Africa', 'Western Africa', 'Central Africa', 'Eastern Africa', 'Southern Africa'].includes(rawReg)) {
        routeRegionOverride = rawReg as AfricanRegion;
      }
    }

    if (queryString) {
      const params = new URLSearchParams(queryString);
      const plate = params.get('plate') || params.get('castas');
      const q = params.get('q');
      if (plate) {
        if (targetTab === 'archival-cartography') {
          setActiveArchivalPlateId(plate);
        } else {
          setActiveIconographyPlateId(plate);
        }
      }
      if (q) setActiveIconographySearchQuery(q);
      const heritageId = params.get('id');
      if (heritageId) {
        const parsedHeritageId = parseInt(heritageId, 10);
        if (!isNaN(parsedHeritageId)) setSelectedHeritageSiteId(parsedHeritageId);
      }
      const countriesParam = params.get('countries');
      if (countriesParam && targetTab === 'compare') {
        const parsedCountries = countriesParam
          .split(',')
          .map(c => c.trim().toUpperCase())
          .filter(Boolean);
        if (parsedCountries.length > 0) {
          setCompareInitialCountries(parsedCountries);
        }
      }
      if (targetTab === 'countries') {
        const tabParam = params.get('tab');
        setCountryActiveTab(tabParam && VALID_COUNTRY_TABS.has(tabParam) ? (tabParam as CountryTabType) : 'overview');
      }
      if (targetTab === 'pillars') {
        const countryParam = params.get('country') || params.get('c');
        const pillarParam = params.get('pillar');
        if (countryParam) setSelectedEntityId(countryParam.toUpperCase());
        setActivePillar(pillarParam && VALID_PILLAR_IDS.has(pillarParam) ? (pillarParam as ThematicPillarId) : 'geography');
      }
      const kingdomParam = params.get('kingdom');
      if (kingdomParam && targetTab === 'archival-cartography') {
        setActiveArchivalKingdomId(kingdomParam);
      } else if (targetTab === 'archival-cartography' && !kingdomParam) {
        setActiveArchivalKingdomId(undefined);
      }
      const langParam = params.get('lang');
      if (langParam && targetTab === 'languages') {
        setActiveLanguageId(langParam);
      }
      if (targetTab === 'slave-trade') {
        const rawSubtab = params.get('subtab') || params.get('tab');
        const portParam = params.get('port') || undefined;
        const resolvedSubtab: SlaveTradeSubTab = rawSubtab && VALID_SLAVE_TRADE_SUBTABS.has(rawSubtab)
          ? (rawSubtab as SlaveTradeSubTab)
          : (portParam ? 'ports' : 'overview');
        setSlaveTradeSubTab(resolvedSubtab);
        setActiveSlaveTradePortId(portParam);
      } else {
        setActiveSlaveTradePortId(undefined);
      }
      if (targetTab === 'ethnic-tree') {
        const groupParam = params.get('group') || undefined;
        setActiveEthnicGroupId(groupParam);
      } else {
        setActiveEthnicGroupId(undefined);
      }
      if (targetTab === 'blocs') {
        const blocParam = params.get('bloc') || undefined;
        setActiveBlocId(blocParam);
      } else {
        setActiveBlocId(undefined);
      }
      if (targetTab === 'analytics') {
        const indParam = params.get('ind');
        const tabParam = params.get('tab');
        if (indParam) setSelectedIndicatorForAnalytics(indParam);
        if (tabParam === 'rankings' || tabParam === 'timeseries' || tabParam === 'correlation') {
          setActiveAnalyticsTab(tabParam);
        }
      }
      if (targetTab === 'map') {
        const countryParam = params.get('country') || params.get('c');
        const metricParam = params.get('metric') || params.get('ind');
        const regionParam = params.get('region');
        const admin1Param = params.get('admin1') || undefined;
        if (countryParam) {
          const upper = countryParam.toUpperCase();
          setSelectedEntityId(upper);
          setActiveMapFocusCountryId(upper);
        } else {
          setActiveMapFocusCountryId(undefined);
        }
        setActiveMapAdmin1Name(admin1Param);
        if (metricParam) setActiveMapMetric(metricParam);
        if (regionParam) setActiveMapRegion(regionParam as AfricanRegion | 'All');
      } else {
        setActiveMapFocusCountryId(undefined);
        setActiveMapAdmin1Name(undefined);
      }
    } else {
      if (targetTab === 'countries') {
        setCountryActiveTab('overview');
      }
      if (targetTab !== 'iconography') {
        setActiveIconographyPlateId(undefined);
        setActiveIconographySearchQuery(undefined);
      }
      if (targetTab !== 'archival-cartography') {
        setActiveArchivalPlateId(undefined);
        setActiveArchivalKingdomId(undefined);
      }
      if (targetTab !== 'languages') {
        setActiveLanguageId(undefined);
      }
      if (targetTab !== 'slave-trade') {
        setActiveSlaveTradePortId(undefined);
      } else {
        setSlaveTradeSubTab('overview');
        setActiveSlaveTradePortId(undefined);
      }
      if (targetTab !== 'ethnic-tree') {
        setActiveEthnicGroupId(undefined);
      } else {
        setActiveEthnicGroupId(undefined);
      }
      if (targetTab !== 'blocs') {
        setActiveBlocId(undefined);
      } else {
        setActiveBlocId(undefined);
      }
      if (targetTab !== 'map') {
        setActiveMapFocusCountryId(undefined);
        setActiveMapAdmin1Name(undefined);
      } else {
        setActiveMapFocusCountryId(undefined);
        setActiveMapAdmin1Name(undefined);
      }
    }

    if (
      targetTab === currentTab &&
      !queryString &&
      (!routeEntityOverride || routeEntityOverride === selectedEntityId) &&
      (!routeRegionOverride || routeRegionOverride === activeRegion)
    ) {
      return;
    }
    pushNavSnapshot();
    React.startTransition(() => {
      if (routeEntityOverride) {
        setSelectedEntityId(routeEntityOverride);
      }
      setCurrentTab(targetTab);
      
      // If selecting a specific region, set the activeRegion for RegionalView
      if (routeRegionOverride) {
        setActiveRegion(routeRegionOverride);
      } else if (targetTab.startsWith('region-') && REGION_ID_TO_NAME[targetTab]) {
        setActiveRegion(REGION_ID_TO_NAME[targetTab]);
      } else if (targetTab === 'regions') {
        setActiveRegion(undefined);
      }
    });
    resetViewportScroll();
  };

  const handleSelectCountry = (id: string) => {
    const formattedId = id.toUpperCase();
    if (formattedId === selectedEntityId && currentTab === 'countries') return;
    pushNavSnapshot();
    React.startTransition(() => {
      setSelectedEntityId(formattedId);
      setCountryActiveTab('overview');
      setCurrentTab('countries');
    });
    resetViewportScroll();
  };

  const handleSelectIndicator = (indId: string) => {
    if (indId === selectedIndicatorForAnalytics && currentTab === 'analytics') return;
    pushNavSnapshot();
    React.startTransition(() => {
      setSelectedIndicatorForAnalytics(indId);
      setCurrentTab('analytics');
    });
    resetViewportScroll();
  };

  const handleGoBack = () => {
    if (navHistory.length > 0) {
      shouldPushHistoryRef.current = false;
      const lastItem = navHistory[navHistory.length - 1];
      setNavHistory(prev => prev.slice(0, -1));
      React.startTransition(() => {
        setCurrentTab(lastItem.tab);
        if (lastItem.entityId) setSelectedEntityId(lastItem.entityId);
        if (lastItem.region) setActiveRegion(lastItem.region);
        else if (lastItem.tab === 'regions') setActiveRegion(undefined);
        if (lastItem.indicator) setSelectedIndicatorForAnalytics(lastItem.indicator);
        if (lastItem.analyticsTab) setActiveAnalyticsTab(lastItem.analyticsTab);
        if (lastItem.countryTab) setCountryActiveTab(lastItem.countryTab);
        if (lastItem.pillarId) setActivePillar(lastItem.pillarId);
        if (lastItem.slaveTradeSubTab) setSlaveTradeSubTab(lastItem.slaveTradeSubTab);
        setActiveSlaveTradePortId(lastItem.slaveTradePortId);
        setActiveBlocId(lastItem.activeBlocId);
        setActiveEthnicGroupId(lastItem.activeEthnicGroupId);
        if (lastItem.activeMapMetric !== undefined) setActiveMapMetric(lastItem.activeMapMetric);
        if (lastItem.activeMapRegion !== undefined) setActiveMapRegion(lastItem.activeMapRegion);
        setActiveMapFocusCountryId(lastItem.activeMapFocusCountryId);
        setActiveMapAdmin1Name(lastItem.activeMapAdmin1Name);
        if (lastItem.compareInitialCountries !== undefined) setCompareInitialCountries(lastItem.compareInitialCountries);
        if (lastItem.selectedHeritageSiteId !== undefined) setSelectedHeritageSiteId(lastItem.selectedHeritageSiteId);
        if (lastItem.activeLanguageId !== undefined) setActiveLanguageId(lastItem.activeLanguageId);
      });
      resetViewportScroll();
    } else if (currentTab !== 'overview') {
      shouldPushHistoryRef.current = false;
      React.startTransition(() => {
        setCurrentTab('overview');
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  keyActionsRef.current = {
    onSelectTab: handleSelectTab,
    onGoBack: handleGoBack,
    onToggleTheme: toggleTheme,
  };

  const canGoBack = navHistory.length > 0 || currentTab !== 'overview';
  const previousHistoryItem = navHistory.length > 0 ? navHistory[navHistory.length - 1] : null;
  const previousPageTitle = previousHistoryItem
    ? getPageInfo(previousHistoryItem.tab, previousHistoryItem.entityId, previousHistoryItem.region).shortTitle
    : (currentTab !== 'overview' ? 'Overview' : undefined);

  // Check if current tab is a regional tab
  const isRegionalTab = currentTab === 'regions' || currentTab.startsWith('region-');
  const pageInfo = getPageInfo(currentTab, selectedEntityId, activeRegion);

  useEffect(() => {
    const baseTitle = 'Afriata: Africa Data Atlas';
    document.title = currentTab === 'overview'
      ? baseTitle
      : `${pageInfo.fullTitle || pageInfo.title} — Afriata`;
  }, [currentTab, pageInfo.title, pageInfo.fullTitle]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col selection:bg-emerald-500 selection:text-zinc-950 transition-colors duration-200">
      {/* Accessible Skip Navigation Link */}
      <a href="#main-content-workspace" className="skip-link">
        Skip to main content
      </a>

      {/* Accessible Screen Reader Announcer for Dynamic View State Changes */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {pageInfo.title ? `Viewing ${pageInfo.title}` : 'Viewing Africa Data Atlas'}
      </div>

      {/* Top Application Navbar (Always visible Menu button with no visible label) */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        selectedEntityId={selectedEntityId}
        onSelectCountry={handleSelectCountry}
        onOpenSearch={() => atlasModalStore.openSearch()}
        onToggleMenu={handleToggleMenu}
        isDrawerOpen={isDesktopDrawerOpen}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenApiHub={() => atlasModalStore.openApiHub()}
        onOpenOnboarding={() => atlasModalStore.openOnboarding()}
        onOpenShortcuts={() => atlasModalStore.openShortcuts()}
        activeRegion={activeRegion}
        onGoBack={handleGoBack}
        canGoBack={canGoBack}
        previousPageTitle={previousPageTitle}
        onPreloadTab={preloadTabView}
      />

      {/* Main Workspace Layout with Desktop Navigation Drawer & Content */}
      <div className="flex-1 w-full flex relative">
        {/* Docked Drawer Toggle Button (Positioned just under top bar, aligned under the logo when collapsed) */}
        {!isDesktopDrawerOpen && (
          <button
            onClick={handleToggleMenu}
            className="hidden lg:flex fixed top-[4.75rem] start-3 sm:start-6 lg:start-8 z-30 p-2 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/95 dark:bg-zinc-900/95 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 shadow-md backdrop-blur-md transition-all duration-200 cursor-pointer items-center justify-center hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            title="Expand Navigation Drawer (⌘B)"
            aria-label="Expand Navigation Drawer"
          >
            <PanelLeftOpen className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
          </button>
        )}

        {/* Mobile Bottom Navigation Dock (Thumb-Zone Optimized with Safe Area Insets) */}
        <MobileBottomNav
          currentTab={currentTab}
          onSelectTab={handleSelectTab}
          onOpenMenu={() => setIsMobileNavOpen(true)}
          onOpenSearch={() => atlasModalStore.openSearch()}
          onPreloadTab={preloadTabView}
        />

        {/* Desktop Navigation Drawer (Starts open, 272px width, doesn't close on tab clicks) + Mobile Bottom Sheet */}
        <ViewErrorBoundary compact fallbackTitle="Navigation Drawer Unavailable">
          <Suspense fallback={<div className="hidden lg:block w-[272px] shrink-0" />}>
            <NavigationDrawer
              currentTab={currentTab}
              activeRegion={activeRegion}
              onSelectTab={handleSelectTab}
              isDesktopOpen={isDesktopDrawerOpen}
              onToggleDesktop={handleToggleMenu}
              isMobileOpen={isMobileNavOpen}
              onCloseMobile={() => setIsMobileNavOpen(false)}
              onOpenOnboarding={() => atlasModalStore.openOnboarding()}
              onOpenColophon={() => atlasModalStore.openColophon()}
              onOpenCitationModal={() => atlasModalStore.openAcademicExport()}
              onOpenWorkingPapers={() => atlasModalStore.openWorkingPapers()}
              onOpenMethodologyAudit={() => atlasModalStore.openMethodologyAudit()}
              onOpenAfcftaSimulator={() => atlasModalStore.openAfcftaSimulator()}
              isIconographyIngestion={isIconographyIngestion}
              onPreloadTab={preloadTabView}
            />
          </Suspense>
        </ViewErrorBoundary>

        {/* Main Content Area */}
        <main
          tabIndex={-1}
          data-core={activeCore}
          className={`core-${activeCore} flex-1 min-w-0 w-full min-h-[70vh] focus:outline-none ${
            currentTab === 'map' || 
            currentTab === 'ethnic-tree' || 
            currentTab === 'archival-cartography' || 
            currentTab === 'heritage' || 
            (currentTab === 'iconography' && isIconographyIngestion) ||
            (currentTab === 'slave-trade' && (slaveTradeSubTab === 'flow-map' || slaveTradeSubTab === 'ports'))
              ? 'p-0 max-w-none flex flex-col safe-pb-dock lg:pb-0'
              : currentTab === 'slave-trade' || currentTab === 'molecular-legacies' || currentTab === 'african-development-foundations'
                ? 'px-3 sm:px-5 lg:px-6 py-4 md:py-6 pb-24 lg:pb-6 max-w-none flex flex-col'
                : 'px-4 sm:px-6 lg:px-8 py-6 md:py-8 pb-24 lg:pb-8 max-w-[1440px] mx-auto'
          }`}
          id="main-content-workspace"
        >
          <m.div
            key={`view-${currentTab}`}
            data-core={activeCore}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`core-${activeCore} w-full min-w-0 flex-1 flex flex-col`}
          >
              <ViewErrorBoundary fallbackTitle="Module Unavailable" resetKey={currentTab}>
                <Suspense fallback={<MainContentSkeleton viewType={currentTab} />}>
                  {currentTab === 'overview' && (
                    <OverviewView
                      onSelectCountry={handleSelectCountry}
                      onNavigateTab={(tab: string) => handleSelectTab(tab as CanonicalNavTab)}
                    />
                  )}

                  {currentTab === 'explore' && (
                    <ExploreView
                      onSelectCountry={handleSelectCountry}
                      onNavigateTab={(tab: string) => handleSelectTab(tab as CanonicalNavTab)}
                    />
                  )}

                  {currentTab === 'slave-trade' && (
                    <SlaveTradeView 
                      initialSubTab={slaveTradeSubTab}
                      initialPortId={activeSlaveTradePortId}
                      onSelectCountry={handleSelectCountry}
                      onNavigateTab={handleSelectTab}
                      onNavigateToMolecular={() => handleSelectTab('molecular-legacies')}
                      onNavigateToFoundations={() => handleSelectTab('african-development-foundations')}
                      onNavigateToIconography={() => handleSelectTab('iconography')}
                      onNavigateToCartography={() => handleSelectTab('archival-cartography')}
                      onSubTabChange={(sub: SlaveTradeSubTab) => {
                        setSlaveTradeSubTab(sub);
                        if (sub !== 'ports') {
                          setActiveSlaveTradePortId(undefined);
                        }
                      }}
                    />
                  )}

                  {currentTab === 'iconography' && (
                    <IconographyView 
                      initialPlateId={activeIconographyPlateId}
                      initialSearchQuery={activeIconographySearchQuery}
                      onClearInitialPlate={() => setActiveIconographyPlateId(undefined)}
                      onIngestionModeChange={setIsIconographyIngestion}
                    />
                  )}

                  {currentTab === 'archival-cartography' && (
                    <ArchivalCartographyView 
                      initialPlateId={activeArchivalPlateId}
                      initialKingdomId={activeArchivalKingdomId}
                      onNavigateTab={handleSelectTab}
                      onSelectCountry={handleSelectCountry}
                      onOpenColophon={() => atlasModalStore.openColophon()}
                      onOpenCitationModal={() => atlasModalStore.openAcademicExport()}
                      onOpenWorkingPapers={() => atlasModalStore.openWorkingPapers()}
                      onOpenMethodologyAudit={() => atlasModalStore.openMethodologyAudit()}
                    />
                  )}

                  {currentTab === 'molecular-legacies' && (
                    <MolecularLegaciesArticleView 
                      onNavigateToAtlas={() => handleSelectTab('slave-trade')}
                      onNavigateToFoundations={() => handleSelectTab('african-development-foundations')}
                    />
                  )}

                  {currentTab === 'african-development-foundations' && (
                    <AfricanDevelopmentMasterReportView 
                      onNavigateToAtlas={() => handleSelectTab('slave-trade')}
                      onNavigateToMolecular={() => handleSelectTab('molecular-legacies')}
                    />
                  )}

                  {isRegionalTab && (
                    <RegionalView
                      onSelectCountry={handleSelectCountry}
                      initialRegion={activeRegion}
                      onSelectRegion={setActiveRegion}
                    />
                  )}

                  {currentTab === 'pillars' && (
                    <ThematicPillarsView
                      initialEntityId={selectedEntityId}
                      initialPillar={activePillar}
                      onPillarChange={setActivePillar}
                      onSelectCountry={handleSelectCountry}
                      onNavigateTab={(tab: string) => handleSelectTab(tab as CanonicalNavTab)}
                    />
                  )}

                  {currentTab === 'blocs' && (
                    <EntityBlocsBrowser
                      onSelectCountry={handleSelectCountry}
                      initialBlocId={activeBlocId || 'ECOWAS'}
                      onSelectBloc={(blocId) => setActiveBlocId(blocId)}
                    />
                  )}

                  {currentTab === 'analytics' && (
                    <AnalyticsView
                      onSelectCountry={handleSelectCountry}
                      initialIndicatorId={selectedIndicatorForAnalytics}
                      initialTab={activeAnalyticsTab}
                      onSelectIndicator={setSelectedIndicatorForAnalytics}
                      onSelectTabMode={setActiveAnalyticsTab}
                    />
                  )}

                  {currentTab === 'map' && (
                    <MapView
                      onSelectCountry={handleSelectCountry}
                      selectedEntityId={selectedEntityId}
                      focusCountryId={activeMapFocusCountryId}
                      initialAdmin1Name={activeMapAdmin1Name}
                      initialMetric={activeMapMetric}
                      onMetricChange={setActiveMapMetric}
                      initialRegionFilter={activeMapRegion}
                      onRegionFilterChange={setActiveMapRegion}
                      onOpenCompare={(entityId: string) => {
                        const upper = entityId.toUpperCase();
                        const merged = [upper, ...(compareInitialCountries || []).filter(id => id !== upper)].slice(0, 4);
                        handleSelectTab(`compare?countries=${merged.join(',')}`);
                      }}
                      onNavigateToHeritage={(siteId: number) => {
                        setSelectedHeritageSiteId(siteId);
                        handleSelectTab(`heritage?id=${siteId}`);
                      }}
                    />
                  )}

                  {currentTab === 'languages' && (
                    <LanguagesView
                      onSelectCountry={handleSelectCountry}
                      initialLanguageId={activeLanguageId}
                      onSelectLanguage={setActiveLanguageId}
                    />
                  )}

                  {currentTab === 'heritage' && (
                    <HeritageView
                      onSelectCountry={handleSelectCountry}
                      initialSiteId={selectedHeritageSiteId}
                      onSelectSite={setSelectedHeritageSiteId}
                    />
                  )}

                  {currentTab === 'countries' && (
                    <CountryView
                      entityId={selectedEntityId}
                      initialTab={countryActiveTab}
                      onTabChange={setCountryActiveTab}
                      onSelectCountry={handleSelectCountry}
                      onSelectIndicator={handleSelectIndicator}
                      onNavigateTab={handleSelectTab}
                    />
                  )}

                  {currentTab === 'compare' && (
                    <CompareView
                      onSelectCountry={handleSelectCountry}
                      initialCountries={compareInitialCountries}
                      onCountriesChange={setCompareInitialCountries}
                    />
                  )}

                  {currentTab === 'provenance' && (
                    <ProvenanceQualityView />
                  )}

                  {currentTab === 'privacy' && (
                    <PrivacySectionView 
                      onBackToOverview={() => handleSelectTab('overview')}
                      onNavigateTab={(tab: CanonicalNavTab) => handleSelectTab(tab)}
                    />
                  )}

                  {currentTab === 'style-guide' && (
                    <UniversalStyleGuideView
                      onNavigateTab={(tab: CanonicalNavTab) => handleSelectTab(tab)}
                      onOpenMonographModal={() => atlasModalStore.openMonograph()}
                    />
                  )}

                  {currentTab === 'ethnic-tree' && (
                    <EthnicTreeOfLifeView
                      initialEthnicGroupId={activeEthnicGroupId}
                      onSelectReport={(reportId: string) => handleSelectTab(reportId as CanonicalNavTab)}
                      onNavigateToSlaveTrade={() => handleSelectTab('slave-trade')}
                      onNavigateToMolecular={() => handleSelectTab('molecular-legacies')}
                      onNavigateToFoundations={() => handleSelectTab('african-development-foundations')}
                      onNavigateToLanguages={() => handleSelectTab('languages')}
                    />
                  )}

                  {currentTab === 'research-directory' && (
                    <ResearchReportsDirectoryView
                      onSelectReport={(reportId: string) => handleSelectTab(reportId as CanonicalNavTab)}
                      onNavigateToEthnicTree={() => handleSelectTab('ethnic-tree')}
                      onNavigateToSlaveTrade={() => handleSelectTab('slave-trade')}
                      onNavigateToMolecular={() => handleSelectTab('molecular-legacies')}
                      onNavigateToFoundations={() => handleSelectTab('african-development-foundations')}
                    />
                  )}

                  {typeof currentTab === 'string' && isReportOrPaperTab(currentTab) && (
                    <ResearchReportArticleView
                      reportId={currentTab}
                      onBackToDirectory={() => handleSelectTab('research-directory')}
                      onNavigateToEthnicTree={() => handleSelectTab('ethnic-tree')}
                      onNavigateToSlaveTrade={() => handleSelectTab('slave-trade')}
                      onSelectOtherReport={(otherId: string) => handleSelectTab(otherId as CanonicalNavTab)}
                    />
                  )}
                </Suspense>
              </ViewErrorBoundary>
            </m.div>
        </main>
      </div>

      {/* Centralized Modal Orchestrator Container */}
      {activeModal !== null && (
        <Suspense fallback={null}>
          <AtlasModalContainer
            onSelectCountry={handleSelectCountry}
            onSelectIndicator={handleSelectIndicator}
            onSelectTab={handleSelectTab}
            onToggleTheme={toggleTheme}
          />
        </Suspense>
      )}

      {/* Structured Credibility Footer (Hidden on map, ethnic tree, archival cartography, heritage, standalone flow map & ports, and iconography ingestion workbench) */}
      {currentTab !== 'map' && 
       currentTab !== 'ethnic-tree' && 
       currentTab !== 'archival-cartography' && 
       currentTab !== 'heritage' && 
       !(currentTab === 'iconography' && isIconographyIngestion) && 
       !(currentTab === 'slave-trade' && (slaveTradeSubTab === 'flow-map' || slaveTradeSubTab === 'ports')) && (
        <ViewErrorBoundary compact fallbackTitle="Footer Unavailable">
          <Suspense fallback={null}>
            <div id="app-footer-container">
              <Footer 
                onNavigateTab={handleSelectTab}
                onOpenColophon={() => atlasModalStore.openColophon()}
                onOpenCitationModal={() => atlasModalStore.openAcademicExport()}
                onOpenWorkingPapers={() => atlasModalStore.openWorkingPapers()}
                onOpenMethodologyAudit={() => atlasModalStore.openMethodologyAudit()}
              />
            </div>
          </Suspense>
        </ViewErrorBoundary>
      )}

      {/* Offline Status Toast / Banner */}
      <Suspense fallback={null}>
        <OfflineIndicator onOpenColophon={() => atlasModalStore.openColophon()} />
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <ViewErrorBoundary fallbackTitle="Unable to Initialize Atlas">
      <LanguageProvider>
        <MotionConfig reducedMotion="user">
          <LazyMotion features={domAnimation} strict>
            <DensityProvider>
              <SavedEntitiesProvider>
                <AppContent />
              </SavedEntitiesProvider>
            </DensityProvider>
          </LazyMotion>
        </MotionConfig>
      </LanguageProvider>
    </ViewErrorBoundary>
  );
}
