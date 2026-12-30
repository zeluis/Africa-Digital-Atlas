import React, { useState, useEffect, useRef, useMemo, Suspense } from 'react';
import { LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';
import { Navbar } from './components/Navbar';
import type { CanonicalNavTab } from './components/NavigationDrawer';
import type { MapDisplayMode } from './components/AfricaMap';
import type { SlaveTradeSubTab } from './views/SlaveTradeView';
import type { OverviewPerspective } from './views/OverviewView';
import { MainContentSkeleton } from './components/MainContentSkeleton';
import { DensityProvider } from './contexts/DensityContext';
import { SavedEntitiesProvider } from './contexts/SavedEntitiesContext';
import { ActiveFocusProvider, useActiveFocus } from './contexts/ActiveFocusContext';
import { LanguageProvider, useLocaleNamespace } from './i18n/LanguageContext';
import type { AfricanRegion } from './data/types';
import { lazyWithRetry, preloadSafely, ViewErrorBoundary, type ViewErrorBoundaryLabels } from './utils/lazyWithRetry';
import { runViewTransition, usePrefersReducedMotion } from './utils/motionCore';
import { PanelLeftOpen } from 'lucide-react';
import { isReportOrPaperTab, resolvePageText } from './utils/navigationTitles';
import { MobileBottomNav } from './components/MobileBottomNav';
import { readStorageString, writeStorageString } from './utils/storageCache';
import { parseAtlasHash } from './utils/urlRouting';
import { useAtlasRouter } from './hooks/useAtlasRouter';
import { scheduleIdleTask } from './utils/idleSchedule';
import { isImeComposingEvent, isFormOrEditableTarget } from './hooks/keyboardTargetGuards';

const NavigationDrawer = lazyWithRetry(() => import('./components/NavigationDrawer').then(m => ({ default: m.NavigationDrawer })), 'NavigationDrawer');
const Footer = lazyWithRetry(() => import('./components/Footer').then(m => ({ default: m.Footer })), 'Footer');
const OverviewView = lazyWithRetry(() => import('./views/OverviewView').then(m => ({ default: m.OverviewView })), 'OverviewView');
const OfflineIndicator = lazyWithRetry(() => import('./components/OfflineIndicator').then(m => ({ default: m.OfflineIndicator })), 'OfflineIndicator');
const ActiveFocusBanner = lazyWithRetry(() => import('./components/common/ActiveFocusBanner').then(m => ({ default: m.ActiveFocusBanner })), 'ActiveFocusBanner');

// Centralized Modal Orchestration (lazy-loaded only when a modal opens)
const AtlasModalContainer = lazyWithRetry(
  () => import('./components/AtlasModalContainer').then(m => ({ default: m.AtlasModalContainer })),
  'AtlasModalContainer'
);
import { atlasModalStore, useAtlasModalStore } from './stores/useAtlasModalStore';

// Lazy-load heavier views with automatic chunk recovery and cache resilience for GitHub Pages
const CountryView = lazyWithRetry(() => import('./views/CountryView').then(m => ({ default: m.CountryView })), 'CountryView');
const RegionalView = lazyWithRetry(() => import('./views/RegionalView').then(m => ({ default: m.RegionalView })), 'RegionalView');
const AnalyticsView = lazyWithRetry(() => import('./views/AnalyticsView').then(m => ({ default: m.AnalyticsView })), 'AnalyticsView');
const HeritageView = lazyWithRetry(() => import('./views/HeritageView').then(m => ({ default: m.HeritageView })), 'HeritageView');
const CompareView = lazyWithRetry(() => import('./views/CompareView').then(m => ({ default: m.CompareView })), 'CompareView');
const ProvenanceQualityView = lazyWithRetry(() => import('./views/ProvenanceQualityView').then(m => ({ default: m.ProvenanceQualityView })), 'ProvenanceQualityView');
const MapView = lazyWithRetry(() => import('./views/MapView').then(m => ({ default: m.MapView })), 'MapView');
const LanguagesView = lazyWithRetry(() => import('./views/LanguagesView').then(m => ({ default: m.LanguagesView })), 'LanguagesView');
const ExploreView = lazyWithRetry(() => import('./views/ExploreView').then(m => ({ default: m.ExploreView })), 'ExploreView');
const SlaveTradeView = lazyWithRetry(() => import('./views/SlaveTradeView').then(m => ({ default: m.SlaveTradeView })), 'SlaveTradeView');
const IconographyView = lazyWithRetry(() => import('./views/IconographyView').then(m => ({ default: m.IconographyView })), 'IconographyView');
const ArchivalCartographyView = lazyWithRetry(() => import('./views/ArchivalCartographyView').then(m => ({ default: m.ArchivalCartographyView })), 'ArchivalCartographyView');
const MolecularLegaciesArticleView = lazyWithRetry(() => import('./views/MolecularLegaciesArticleView').then(m => ({ default: m.MolecularLegaciesArticleView })), 'MolecularLegaciesArticleView');
const AfricanDevelopmentMasterReportView = lazyWithRetry(() => import('./views/AfricanDevelopmentMasterReportView').then(m => ({ default: m.AfricanDevelopmentMasterReportView })), 'AfricanDevelopmentMasterReportView');
const ThematicPillarsView = lazyWithRetry(() => import('./views/ThematicPillarsView').then(m => ({ default: m.ThematicPillarsView })), 'ThematicPillarsView');
const EntityBlocsBrowser = lazyWithRetry(() => import('./components/EntityBlocsBrowser').then(m => ({ default: m.EntityBlocsBrowser })), 'EntityBlocsBrowser');
const EthnicTreeOfLifeView = lazyWithRetry(() => import('./views/EthnicTreeOfLifeView').then(m => ({ default: m.EthnicTreeOfLifeView })), 'EthnicTreeOfLifeView');
const UniversalStyleGuideView = lazyWithRetry(() => import('./views/UniversalStyleGuideView').then(m => ({ default: m.UniversalStyleGuideView })), 'UniversalStyleGuideView');
const ResearchReportsDirectoryView = lazyWithRetry(() => import('./views/ResearchReportsDirectoryView').then(m => ({ default: m.ResearchReportsDirectoryView })), 'ResearchReportsDirectoryView');
const ResearchReportArticleView = lazyWithRetry(() => import('./views/ResearchReportArticleView').then(m => ({ default: m.ResearchReportArticleView })), 'ResearchReportArticleView');
const PrivacySectionView = lazyWithRetry(() => import('./views/PrivacySectionView').then(m => ({ default: m.PrivacySectionView })), 'PrivacySectionView');

const TAB_PRELOAD_MAP: Record<string, { preload?: () => void }> = {
  overview: OverviewView,
  explore: ExploreView,
  countries: CountryView,
  analytics: AnalyticsView,
  heritage: HeritageView,
  compare: CompareView,
  provenance: ProvenanceQualityView,
  map: MapView,
  languages: LanguagesView,
  'slave-trade': SlaveTradeView,
  iconography: IconographyView,
  'archival-cartography': ArchivalCartographyView,
  'molecular-legacies': MolecularLegaciesArticleView,
  'african-development-foundations': AfricanDevelopmentMasterReportView,
  pillars: ThematicPillarsView,
  blocs: EntityBlocsBrowser,
  'ethnic-tree': EthnicTreeOfLifeView,
  'style-guide': UniversalStyleGuideView,
  'research-directory': ResearchReportsDirectoryView,
  privacy: PrivacySectionView,
};

const preloadComponentForTab = (baseTab: string): void => {
  if (baseTab === 'regions' || baseTab.startsWith('region-')) {
    RegionalView.preload();
    return;
  }
  if (isReportOrPaperTab(baseTab)) {
    ResearchReportArticleView.preload();
    return;
  }
  TAB_PRELOAD_MAP[baseTab]?.preload?.();
};

const p = (fn: () => Promise<unknown>, tag: string) => () => void preloadSafely(fn, tag);
const importAtlasChunk = () => import('./data/atlas-store');
const importCartographyChunk = () => import('./data/archivalCartographyData');
const importCultureChunk = () => import('./data/ethnicToCountryMap');
const importAfricanDevChunk = () => import('./data/africanDevelopmentMasterData');
const importSlaveVoyagesChunk = () => import('./data/slaveVoyagesPorts');
const importRegionalAtlasChunk = () => import('./data/wikipediaRegionalAtlas');
const importReportsChunk = () => import('./data/reportsDataLoader');

const loadAtlas = p(() => importAtlasChunk().then(m => m.atlas.ensureExtendedCatalogLoaded()), 'atlas-store');
const loadHeaders = p(() => importAtlasChunk().then(m => m.ensureCountryHeaderDataLoaded()), 'countryHeaderData');
const loadSvgMaps = p(() => import('./data/svgMaps').then(m => m.ensureAfricaSvgMapLoaded()), 'svgMaps');
const loadSilhouettes = p(() => import('./data/countrySilhouettes').then(m => m.ensureCountrySilhouettesLoaded()), 'countrySilhouettes');
const loadLandmarks = p(() => importCartographyChunk().then(m => m.ensureCountryLandmarkImagesLoaded()), 'countryLandmarkImages');
const loadUnesco = p(() => import('./data/unescoHeritageRegistry').then(m => m.ensureUnescoHeritageSitesLoaded()), 'unescoHeritageRegistry');
const loadMinerals = p(() => import('./data/criticalMineralsData').then(m => m.ensureCriticalMineralsLoaded()), 'criticalMineralsData');
const loadIllustrations = p(() => import('./data/slaveTradeIllustrations').then(m => m.ensureSlaveTradeIllustrationsHydrated()), 'slaveTradeIllustrations');
const loadKingdoms = p(() => importCartographyChunk().then(m => m.ensureDetailedKingdomsLoaded()), 'preColonialKingdomsDetailed');
const loadMotherTongues = p(() => importCultureChunk().then(m => m.ensureMotherTonguesAudioLoaded()), 'motherTonguesAudioData');
const loadEthnicMap = p(() => importCultureChunk().then(m => m.ensureEthnicToCountryMapLoaded()), 'ethnicToCountryMap');

const TAB_DATA_PRELOAD: Record<string, ReadonlyArray<() => void>> = {
  overview: [loadSvgMaps, loadAtlas, loadUnesco],
  explore: [loadLandmarks, loadAtlas, loadMinerals],
  countries: [
    loadAtlas,
    loadHeaders,
    p(() => importAfricanDevChunk().then(m => m.ensureCountryHistoricalLoaded()), 'countryHistoricalDevelopmentData'),
    loadLandmarks,
    loadSilhouettes,
    p(() => import('./data/climateData').then(m => m.ensureClimateDataLoaded()), 'climateData'),
    loadMinerals,
    loadUnesco,
    loadKingdoms,
    loadMotherTongues,
    loadEthnicMap,
  ],
  analytics: [loadAtlas, loadHeaders],
  heritage: [loadUnesco, loadAtlas, loadKingdoms, loadMotherTongues, loadEthnicMap],
  compare: [loadAtlas, loadHeaders, loadSilhouettes],
  languages: [
    loadAtlas,
    loadHeaders,
    loadSilhouettes,
    p(() => importCultureChunk().then(m => m.ensureLanguagesCatalogLoaded()), 'languagesCatalog'),
    loadMotherTongues,
    p(() => importCultureChunk().then(m => m.ensureAfricanTypologyLoaded()), 'africanLinguisticTypology'),
  ],
  provenance: [loadAtlas],
  map: [loadAtlas, loadHeaders, loadSvgMaps],
  'slave-trade': [
    p(() => import('./components/slaveVoyages/SlaveTradeOverviewSection'), 'SlaveTradeOverviewSection'),
    p(() => importSlaveVoyagesChunk().then(m => m.ensureSlaveVoyagesPortsLoaded()), 'slaveVoyagesPorts'),
    p(() => importSlaveVoyagesChunk().then(m => m.ensureSlaveVoyagesEssaysLoaded()), 'slaveVoyagesEssays'),
    p(() => import('./components/slaveVoyages/atlanticNaturalEarthPaths').then(m => m.ensureAtlanticPathsLoaded()), 'atlanticNaturalEarthPaths'),
    loadIllustrations,
  ],
  iconography: [
    p(() => importCultureChunk().then(m => m.ensureCastasArchiveLoaded()), 'castasArchive'),
    loadIllustrations,
  ],
  'archival-cartography': [
    p(() => import('./components/cartography/HistoricalMapCurtainViewer'), 'HistoricalMapCurtainViewer'),
    p(() => importCartographyChunk().then(m => m.ensureArchivalCartographyLoaded()), 'archivalCartographyData'),
    loadKingdoms,
    p(() => import('./data/seasonalHydroMetrics').then(m => m.ensureSeasonalHydroMetricsLoaded()), 'seasonalHydroMetrics'),
  ],
  'african-development-foundations': [
    p(() => importAfricanDevChunk().then(m => m.ensureAfricanDevelopmentMasterLoaded()), 'africanDevelopmentMasterData'),
  ],
  pillars: [loadHeaders, loadSilhouettes, loadAtlas],
  blocs: [
    p(() => importRegionalAtlasChunk().then(m => m.ensureWikipediaBlocAtlasLoaded()), 'wikipediaBlocAtlas'),
  ],
  'ethnic-tree': [
    p(() => import('./data/ethnicTreeData').then(m => m.ensureEthnicTreeDataLoaded()), 'ethnicTreeData'),
    p(() => import('./components/ethnicTree/afriataExplorerMaps').then(m => m.ensureAfriataExplorerMapsLoaded()), 'afriataExplorerMaps'),
    p(() => import('./data/wikipediaEthnicAtlas').then(m => m.ensureWikipediaAtlasLoaded()), 'wikipediaEthnicAtlas'),
    p(() => import('./data/afriataGeographyData').then(m => m.ensureAfriataGeographyLoaded()), 'afriataGeographyData'),
    loadEthnicMap,
  ],
  'molecular-legacies': [
    p(() => import('./data/molecularLegaciesData').then(m => m.ensureMolecularLegaciesLoaded()), 'molecularLegaciesData'),
  ],
  'research-directory': [
    p(() => importReportsChunk().then(m => m.ensureReportsBodiesLoaded()), 'reportsData'),
  ],
};

const preloadTabView = (rawTab: CanonicalNavTab | string): void => {
  const baseTab = String(rawTab).split('?')[0];
  if (!baseTab) return;
  preloadComponentForTab(baseTab);

  const loaders = TAB_DATA_PRELOAD[baseTab];
  if (loaders) {
    for (const run of loaders) run();
    return;
  }
  if (baseTab === 'regions' || baseTab.startsWith('region-')) {
    void preloadSafely(() => importRegionalAtlasChunk().then(m => m.ensureWikipediaRegionalAtlasLoaded()), 'wikipediaRegionalAtlas');
    loadAtlas();
  } else if (isReportOrPaperTab(baseTab)) {
    void preloadSafely(() => importReportsChunk().then(m => m.ensureReportLoaded(baseTab)), 'reportsDataLoader');
  }
};

if (typeof window !== 'undefined') {
  preloadTabView(parseAtlasHash().tab);
  if (window.innerWidth >= 1024) {
    void scheduleIdleTask(() => {
      void NavigationDrawer.preload();
    }, { timeout: 1200, fallbackDelayMs: 250 });
  }
}

function AppContent() {
  const ed = useLocaleNamespace('editorial');
  const rep = useLocaleNamespace('reports');
  const prefersReducedMotion = usePrefersReducedMotion();
  const { activeModal } = useAtlasModalStore();
  const { focus: activeFocus, setFocusCountry } = useActiveFocus();
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return readStorageString('atlas_theme') === 'dark' ? 'dark' : 'light';
  });

  const {
    state: route,
    patchState: patchRoute,
    handleSelectTab,
    handleSelectCountry: rawSelectCountry,
    handleSelectIndicator,
    handleGoBack,
    canGoBack,
    previousPageTab,
    previousPageTitle,
    isRegionalTab,
    pageInfo,
  } = useAtlasRouter({ preloadTabView, ed, rep });

  const handleSelectCountry = React.useCallback(
    (entityId: string) => {
      const source = route.currentTab;
      if (entityId && source !== 'countries') {
        setFocusCountry(entityId, source);
      }
      rawSelectCountry(entityId);
    },
    [rawSelectCountry, route.currentTab, setFocusCountry]
  );

  const {
    currentTab,
    selectedEntityId,
    overviewPerspective,
    countryActiveTab,
    activePillar,
    activeRegion,
    regionalSection,
    regionalMode,
    selectedIndicatorForAnalytics,
    activeAnalyticsTab,
    analyticsCorrX,
    analyticsCorrY,
    activeMapMetric,
    activeMapRegion,
    activeMapMode,
    activeMapCartographySource,
    activeMapBlocId,
    activeMapYear,
    activeMapCorrX,
    activeMapCorrY,
    activeMapFocusCountryId,
    activeMapAdmin1Name,
    activeMapCriticalMinerals,
    activeMapAkpCategory,
    activeIconographyPlateId,
    activeIconographySearchQuery,
    iconographyTab,
    iconographyCollection,
    iconographyLanguage,
    iconographyView,
    activeArchivalPlateId,
    activeArchivalKingdomId,
    activeArchivalToponym,
    activeArchivalTab,
    activeLanguageId,
    langTab,
    langFamilyId,
    compareInitialCountries,
    compareTab,
    provenanceSection,
    ethnicPanelOpen,
    ethnicMolecular,
    ethnicTastLayer,
    selectedHeritageSiteId,
    heritageViewMode,
    heritageRegion,
    heritageCategory,
    heritageBiome,
    slaveTradeSubTab,
    activeSlaveTradePortId,
    activeEthnicGroupId,
    activeBlocId,
  } = route;

  const [isIconographyIngestion, setIsIconographyIngestion] = useState(false);
  const [isDesktopDrawerOpen, setIsDesktopDrawerOpen] = useState<boolean>(true);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);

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

  const toggleTheme = () => {
    runViewTransition(() => {
      setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
    });
  };

  const keyActionsRef = useRef({
    onSelectTab: (_tab: CanonicalNavTab | string) => {},
    onGoBack: () => {},
    onToggleTheme: () => {},
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || isImeComposingEvent(e)) return;
      const isInput = isFormOrEditableTarget(e.target);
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
        if (e.key === '?' || (e.shiftKey && e.key === '/')) {
          e.preventDefault();
          atlasModalStore.openShortcuts();
          return;
        }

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

  const handleToggleMenu = () => {
    if (window.innerWidth >= 768) {
      setIsDesktopDrawerOpen(prev => !prev);
    } else {
      setIsMobileNavOpen(prev => !prev);
    }
  };

  keyActionsRef.current = {
    onSelectTab: handleSelectTab,
    onGoBack: handleGoBack,
    onToggleTheme: toggleTheme,
  };

  const localizedPageTitle = useMemo(
    () =>
      resolvePageText(
        currentTab,
        't',
        pageInfo.title,
        ed,
        rep,
        activeRegion as AfricanRegion | undefined
      ),
    [currentTab, pageInfo.title, ed, rep, activeRegion]
  );

  const localizedFullTitle = useMemo(
    () =>
      resolvePageText(
        currentTab,
        'ft',
        pageInfo.fullTitle || pageInfo.title,
        ed,
        rep,
        activeRegion as AfricanRegion | undefined
      ),
    [currentTab, pageInfo.fullTitle, pageInfo.title, ed, rep, activeRegion]
  );

  const errorBoundaryLabels = useMemo<ViewErrorBoundaryLabels>(
    () => ({
      compactFallback: ed('v_err.compact_fallback', 'Navigation module interrupted'),
      reload: ed('v_err.reload', 'Reload'),
      chunkTitle: ed('v_err.chunk_title', 'Application Updated / Connection Interrupted'),
      genericTitle: ed('v_err.generic_title', 'Unable to Load View'),
      chunkBody: ed(
        'v_err.chunk_body',
        'A new build of the Africa Data Atlas was recently deployed. Reloading the application will sync all data models and assets.'
      ),
      genericBody: ed(
        'v_err.generic_body',
        'A temporary rendering or data synchronization issue occurred while displaying this module.'
      ),
      reloadAndUpdate: ed('v_err.reload_update', 'Reload & Update Atlas'),
      dismissRetry: ed('v_err.dismiss_retry', 'Dismiss & Retry'),
    }),
    [ed]
  );

  useEffect(() => {
    const baseTitle = ed('v_err.app_title', 'Afriata: Africa Data Atlas');
    document.title = currentTab === 'overview'
      ? baseTitle
      : `${localizedFullTitle || localizedPageTitle} — Afriata`;
  }, [currentTab, localizedFullTitle, localizedPageTitle, ed]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col selection:bg-emerald-500 selection:text-zinc-950 transition-colors duration-200">
      <a href="#main-content-workspace" className="skip-link">
        {ed('shell.skip_main', 'Skip to main content')}
      </a>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {localizedPageTitle
          ? ed('shell.viewing_page', 'Viewing {page}', { page: localizedPageTitle })
          : ed('shell.viewing_atlas', 'Viewing Africa Data Atlas')}
      </div>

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
        previousPageTab={previousPageTab}
        previousPageTitle={previousPageTitle}
        onPreloadTab={preloadTabView}
      />

      <div className="flex-1 w-full flex relative">
        {!isDesktopDrawerOpen && (
          <button
            type="button"
            onClick={handleToggleMenu}
            className="hidden lg:flex fixed top-[4.75rem] start-3 sm:start-6 lg:start-8 z-30 p-2 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/95 dark:bg-zinc-900/95 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 shadow-md backdrop-blur-md transition-all duration-200 cursor-pointer items-center justify-center hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            title={ed('shell.expand_drawer', 'Expand Navigation Drawer (⌘B)')}
            aria-label={ed('shell.expand_drawer_aria', 'Expand Navigation Drawer')}
          >
            <PanelLeftOpen className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
          </button>
        )}

        <MobileBottomNav
          currentTab={currentTab}
          onSelectTab={handleSelectTab}
          onOpenMenu={() => setIsMobileNavOpen(true)}
          onOpenSearch={() => atlasModalStore.openSearch()}
          onPreloadTab={preloadTabView}
        />

        <ViewErrorBoundary
          compact
          fallbackTitle={ed('shell.drawer_unavailable', 'Navigation Drawer Unavailable')}
          labels={errorBoundaryLabels}
        >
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
          {activeFocus !== null && (
            <Suspense fallback={null}>
              <ActiveFocusBanner
                currentTab={currentTab}
                onSelectCountry={handleSelectCountry}
                onSelectTab={handleSelectTab}
                compact={
                  currentTab === 'map' ||
                  currentTab === 'ethnic-tree' ||
                  currentTab === 'archival-cartography' ||
                  currentTab === 'heritage' ||
                  (currentTab === 'iconography' && isIconographyIngestion) ||
                  (currentTab === 'slave-trade' && (slaveTradeSubTab === 'flow-map' || slaveTradeSubTab === 'ports'))
                }
              />
            </Suspense>
          )}
          <m.div
            key={`view-${currentTab}`}
            data-core={activeCore}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={`core-${activeCore} w-full min-w-0 flex-1 flex flex-col`}
          >
            <ViewErrorBoundary
              fallbackTitle={ed('shell.module_unavailable', 'Module Unavailable')}
              resetKey={currentTab}
              labels={errorBoundaryLabels}
            >
              <Suspense fallback={<MainContentSkeleton viewType={currentTab} />}>
                {currentTab === 'overview' && (
                  <OverviewView
                    initialPerspective={overviewPerspective}
                    onPerspectiveChange={(perspective: OverviewPerspective) =>
                      patchRoute({ overviewPerspective: perspective }, { pushHistory: true })
                    }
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
                    onSubTabChange={(sub: SlaveTradeSubTab) =>
                      patchRoute(
                        {
                          slaveTradeSubTab: sub,
                          activeSlaveTradePortId: sub !== 'ports' ? undefined : activeSlaveTradePortId,
                        },
                        { pushHistory: true }
                      )
                    }
                  />
                )}

                {currentTab === 'iconography' && (
                  <IconographyView
                    initialPlateId={activeIconographyPlateId}
                    initialSearchQuery={activeIconographySearchQuery}
                    initialTab={iconographyTab}
                    initialCollection={iconographyCollection}
                    initialLanguage={iconographyLanguage}
                    initialViewMode={iconographyView}
                    onTabChange={(tab) => patchRoute({ iconographyTab: tab === 'registry' ? undefined : tab }, { pushHistory: true })}
                    onCollectionChange={(col) => patchRoute({ iconographyCollection: col === 'all' ? undefined : col }, { pushHistory: true })}
                    onLanguageChange={(lang) => patchRoute({ iconographyLanguage: lang === 'all' ? undefined : lang }, { pushHistory: true })}
                    onViewModeChange={(view) => patchRoute({ iconographyView: view === 'grid' ? undefined : view }, { pushHistory: true })}
                    onClearInitialPlate={() => patchRoute({ activeIconographyPlateId: undefined })}
                    onIngestionModeChange={setIsIconographyIngestion}
                  />
                )}

                {currentTab === 'archival-cartography' && (
                  <ArchivalCartographyView
                    initialPlateId={activeArchivalPlateId}
                    initialKingdomId={activeArchivalKingdomId}
                    initialToponym={activeArchivalToponym}
                    initialTab={activeArchivalTab}
                    onTabChange={(tab) => patchRoute({ activeArchivalTab: tab }, { pushHistory: true })}
                    onToponymChange={(toponym) => patchRoute({ activeArchivalToponym: toponym })}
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
                    onNavigateTab={handleSelectTab}
                  />
                )}

                {currentTab === 'african-development-foundations' && (
                  <AfricanDevelopmentMasterReportView
                    onNavigateToAtlas={() => handleSelectTab('slave-trade')}
                    onNavigateToMolecular={() => handleSelectTab('molecular-legacies')}
                    onNavigateTab={handleSelectTab}
                  />
                )}

                {isRegionalTab && (
                  <RegionalView
                    onSelectCountry={handleSelectCountry}
                    initialRegion={activeRegion}
                    initialSection={regionalSection}
                    initialViewMode={regionalMode}
                    onSelectRegion={(region) => patchRoute({ activeRegion: region }, { pushHistory: true })}
                    onSectionChange={(section) => patchRoute({ regionalSection: section }, { pushHistory: true })}
                    onViewModeChange={(mode) => patchRoute({ regionalMode: mode }, { pushHistory: true })}
                    onNavigateTab={(tab: string) => handleSelectTab(tab as CanonicalNavTab)}
                  />
                )}

                {currentTab === 'pillars' && (
                  <ThematicPillarsView
                    initialEntityId={selectedEntityId}
                    initialPillar={activePillar}
                    onPillarChange={(pillar) => patchRoute({ activePillar: pillar }, { pushHistory: true })}
                    onSelectCountry={handleSelectCountry}
                    onNavigateTab={(tab: string) => handleSelectTab(tab as CanonicalNavTab)}
                  />
                )}

                {currentTab === 'blocs' && (
                  <EntityBlocsBrowser
                    onSelectCountry={handleSelectCountry}
                    initialBlocId={activeBlocId || 'ECOWAS'}
                    onSelectBloc={(blocId) => patchRoute({ activeBlocId: blocId }, { pushHistory: true })}
                    onNavigateTab={(tab: string) => handleSelectTab(tab as CanonicalNavTab)}
                  />
                )}

                {currentTab === 'analytics' && (
                  <AnalyticsView
                    onSelectCountry={handleSelectCountry}
                    initialIndicatorId={selectedIndicatorForAnalytics}
                    initialTab={activeAnalyticsTab}
                    initialCorrX={analyticsCorrX}
                    initialCorrY={analyticsCorrY}
                    onSelectIndicator={(indicator) =>
                      patchRoute({ selectedIndicatorForAnalytics: indicator }, { pushHistory: true })
                    }
                    onSelectTabMode={(tab) => patchRoute({ activeAnalyticsTab: tab }, { pushHistory: true })}
                    onSelectCorrAxes={(x, y) => patchRoute({ analyticsCorrX: x, analyticsCorrY: y })}
                    onNavigateTab={handleSelectTab}
                  />
                )}

                {currentTab === 'map' && (
                  <MapView
                    onSelectCountry={handleSelectCountry}
                    selectedEntityId={selectedEntityId}
                    focusCountryId={activeMapFocusCountryId}
                    initialAdmin1Name={activeMapAdmin1Name}
                    initialMetric={activeMapMetric}
                    onMetricChange={(metric) => patchRoute({ activeMapMetric: metric })}
                    initialMapMode={activeMapMode}
                    onMapModeChange={(mode: MapDisplayMode) => patchRoute({ activeMapMode: mode }, { pushHistory: true })}
                    initialCartographySource={activeMapCartographySource}
                    onCartographySourceChange={(source) =>
                      patchRoute({ activeMapCartographySource: source }, { pushHistory: true })
                    }
                    initialBlocId={activeMapBlocId}
                    onBlocChange={(blocId) => patchRoute({ activeMapBlocId: blocId }, { pushHistory: true })}
                    initialYear={activeMapYear}
                    onYearChange={(year) => patchRoute({ activeMapYear: year })}
                    initialCorrX={activeMapCorrX}
                    initialCorrY={activeMapCorrY}
                    onBivariateVarsChange={(varX, varY) =>
                      patchRoute({ activeMapCorrX: varX, activeMapCorrY: varY })
                    }
                    initialRegionFilter={activeMapRegion}
                    onRegionFilterChange={(region) => patchRoute({ activeMapRegion: region }, { pushHistory: true })}
                    initialShowCriticalMinerals={activeMapCriticalMinerals}
                    onCriticalMineralsChange={(show) =>
                      patchRoute({ activeMapCriticalMinerals: show }, { pushHistory: true })
                    }
                    initialAkpCategory={activeMapAkpCategory}
                    onAkpCategoryChange={(category) => patchRoute({ activeMapAkpCategory: category }, { pushHistory: true })}
                    onOpenCompare={(entityId: string) => {
                      const upper = entityId.toUpperCase();
                      const merged = [upper, ...(compareInitialCountries || []).filter(id => id !== upper)].slice(0, 4);
                      handleSelectTab(`compare?countries=${merged.join(',')}`);
                    }}
                    onNavigateToHeritage={(siteId: number) => {
                      patchRoute({ selectedHeritageSiteId: siteId });
                      handleSelectTab(`heritage?id=${siteId}`);
                    }}
                    onOpenAnalyticsCorrelation={(varX: string, varY: string) => {
                      handleSelectTab(`analytics?tab=correlation&x=${encodeURIComponent(varX)}&y=${encodeURIComponent(varY)}`);
                    }}
                    onNavigateTab={handleSelectTab}
                  />
                )}

                {currentTab === 'languages' && (
                  <LanguagesView
                    onSelectCountry={handleSelectCountry}
                    onNavigateTab={handleSelectTab}
                    initialLanguageId={activeLanguageId}
                    initialTab={langTab}
                    initialFamilyId={langFamilyId}
                    onSelectLanguage={(langId) => patchRoute({ activeLanguageId: langId }, { pushHistory: true })}
                    onTabChange={(tab) => patchRoute({ langTab: tab }, { pushHistory: true })}
                    onFamilyChange={(familyId) => patchRoute({ langFamilyId: familyId }, { pushHistory: true })}
                  />
                )}

                {currentTab === 'heritage' && (
                  <HeritageView
                    onSelectCountry={handleSelectCountry}
                    onNavigateTab={handleSelectTab}
                    initialSiteId={selectedHeritageSiteId}
                    initialViewMode={heritageViewMode}
                    initialRegion={heritageRegion}
                    initialCategory={heritageCategory}
                    initialBiome={heritageBiome}
                    onSelectSite={(siteId) => patchRoute({ selectedHeritageSiteId: siteId }, { pushHistory: true })}
                    onViewModeChange={(view) => patchRoute({ heritageViewMode: view }, { pushHistory: true })}
                    onRegionChange={(region) => patchRoute({ heritageRegion: region }, { pushHistory: true })}
                    onCategoryChange={(cat) => patchRoute({ heritageCategory: cat }, { pushHistory: true })}
                    onBiomeChange={(biome) => patchRoute({ heritageBiome: biome }, { pushHistory: true })}
                  />
                )}

                {currentTab === 'countries' && (
                  <CountryView
                    entityId={selectedEntityId}
                    initialTab={countryActiveTab}
                    onTabChange={(tab) => patchRoute({ countryActiveTab: tab }, { pushHistory: true })}
                    onSelectCountry={handleSelectCountry}
                    onSelectIndicator={handleSelectIndicator}
                    onNavigateTab={handleSelectTab}
                  />
                )}

                {currentTab === 'compare' && (
                  <CompareView
                    onSelectCountry={handleSelectCountry}
                    initialCountries={compareInitialCountries}
                    initialTab={compareTab}
                    onCountriesChange={(countries) =>
                      patchRoute({ compareInitialCountries: countries }, { pushHistory: true })
                    }
                    onTabChange={(tab) => patchRoute({ compareTab: tab }, { pushHistory: true })}
                    onNavigateTab={handleSelectTab}
                  />
                )}

                {currentTab === 'provenance' && (
                  <ProvenanceQualityView
                    initialSection={provenanceSection}
                    onSectionChange={(section) => patchRoute({ provenanceSection: section }, { pushHistory: true })}
                    onSelectCountry={handleSelectCountry}
                    onNavigateTab={handleSelectTab}
                  />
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
                    initialPanelOpen={ethnicPanelOpen}
                    initialMolecularOpen={ethnicMolecular}
                    initialTastLayer={ethnicTastLayer}
                    onPanelOpenChange={(open) => patchRoute({ ethnicPanelOpen: open }, { pushHistory: true })}
                    onMolecularOpenChange={(open) => patchRoute({ ethnicMolecular: open }, { pushHistory: true })}
                    onTastLayerChange={(layer) => patchRoute({ ethnicTastLayer: layer }, { pushHistory: true })}
                    onSelectReport={(reportId: string) => handleSelectTab(reportId as CanonicalNavTab)}
                    onNavigateToSlaveTrade={() => handleSelectTab('slave-trade')}
                    onNavigateToMolecular={() => handleSelectTab('molecular-legacies')}
                    onNavigateToFoundations={() => handleSelectTab('african-development-foundations')}
                    onNavigateToLanguages={(langId?: string) =>
                      handleSelectTab(langId ? `languages?lang=${encodeURIComponent(langId)}` : 'languages')
                    }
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

      {currentTab !== 'map' &&
       currentTab !== 'ethnic-tree' &&
       currentTab !== 'archival-cartography' &&
       currentTab !== 'heritage' &&
       !(currentTab === 'iconography' && isIconographyIngestion) &&
       !(currentTab === 'slave-trade' && (slaveTradeSubTab === 'flow-map' || slaveTradeSubTab === 'ports')) && (
        <ViewErrorBoundary
          compact
          fallbackTitle={ed('shell.footer_unavailable', 'Footer Unavailable')}
          labels={errorBoundaryLabels}
        >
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
                <ActiveFocusProvider>
                  <AppContent />
                </ActiveFocusProvider>
              </SavedEntitiesProvider>
            </DensityProvider>
          </LazyMotion>
        </MotionConfig>
      </LanguageProvider>
    </ViewErrorBoundary>
  );
}
