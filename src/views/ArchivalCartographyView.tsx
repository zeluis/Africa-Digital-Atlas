import React, { useState, useCallback, Suspense } from 'react';
import '../styles/lazyViews.css';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { useOptionalTranslation } from '../i18n/LanguageContext';
import { m, AnimatePresence } from 'motion/react';
import { 
  SPRING_TACTILE, 
  SPRING_SNAPPY, 
  SlidingPill, 
  StaggerGrid, 
  usePrefersReducedMotion 
} from '../utils/motion';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { 
  HISTORICAL_MAP_PLATES, 
  PRE_COLONIAL_ENTITIES, 
  OCEAN_CURRENTS, 
  SEASONAL_WIND_REGIMES, 
  HistoricalMapPlate, 
  PreColonialEntity, 
  OceanCurrentDef, 
  SeasonalWindRegime,
  useArchivalCartographyStatus
} from '../data/archivalCartographyData';
import type { TelemetryData } from '../components/cartography/OceanCurrentParticleCanvas';
import { DETAILED_KINGDOMS_DATA, KingdomDetailedRecord, ToponymConcordanceItem, useDetailedKingdomsLoaded, ensureDetailedKingdomsLoaded } from '../data/preColonialKingdomsDetailed';
import { ArchivalWorkbenchTabs } from '../components/cartography/ArchivalWorkbenchTabs';
import { PreColonialKingdomsGrid } from '../components/cartography/PreColonialKingdomsGrid';
import { StreamlinesControlHud } from '../components/cartography/StreamlinesControlHud';

const HistoricalMapCurtainViewer = lazyWithRetry(
  () => import('../components/cartography/HistoricalMapCurtainViewer').then(m => ({ default: m.HistoricalMapCurtainViewer })),
  'HistoricalMapCurtainViewer'
);
const OceanCurrentParticleCanvas = lazyWithRetry(
  () => import('../components/cartography/OceanCurrentParticleCanvas').then(m => ({ default: m.OceanCurrentParticleCanvas })),
  'OceanCurrentParticleCanvas'
);
const KingdomDynasticTreeModal = lazyWithRetry(() => import('../components/cartography/KingdomDynasticTreeModal').then(m => ({ default: m.KingdomDynasticTreeModal })), 'KingdomDynasticTreeModal');
const KingdomArtifact3DViewerModal = lazyWithRetry(() => import('../components/cartography/KingdomArtifact3DViewerModal').then(m => ({ default: m.KingdomArtifact3DViewerModal })), 'KingdomArtifact3DViewerModal');
const ToponymConcordanceModal = lazyWithRetry(() => import('../components/cartography/ToponymConcordanceModal').then(m => ({ default: m.ToponymConcordanceModal })), 'ToponymConcordanceModal');
import { SEASONAL_HYDRO_METRICS } from '../services/oceanHydrodynamicsService';
import { CanonicalNavTab } from '../components/NavigationDrawer';
import { navigateToAtlasRoute } from '../utils/urlRouting';

const Footer = lazyWithRetry(() => import('../components/Footer').then(m => ({ default: m.Footer })), 'Footer');
import { 
  Map as MapIcon, 
  BookOpen, 
  ExternalLink, 
  Calendar, 
  ShieldCheck, 
  Copy, 
  Check, 
  Info, 
  Clock, 
  ArrowRight, 
  SlidersHorizontal, 
  Anchor, 
  Globe2,
  Crown,
  Sun,
  Moon,
  Gauge,
  X,
  Thermometer,
  Skull
} from 'lucide-react';

type CartographyWorkbenchTab = 'curtain' | 'streamlines' | 'kingdoms';

interface ArchivalCartographyViewProps {
  initialPlateId?: string;
  initialKingdomId?: string;
  initialToponym?: string;
  initialTab?: CartographyWorkbenchTab;
  onTabChange?: (tab: CartographyWorkbenchTab) => void;
  onToponymChange?: (toponym: string | undefined) => void;
  onNavigateTab?: (tab: CanonicalNavTab) => void;
  onSelectCountry?: (countryCode: string) => void;
  onOpenColophon?: () => void;
  onOpenCitationModal?: () => void;
  onOpenWorkingPapers?: () => void;
  onOpenMethodologyAudit?: () => void;
}

export const ArchivalCartographyView: React.FC<ArchivalCartographyViewProps> = ({ 
  initialPlateId,
  initialKingdomId,
  initialToponym,
  initialTab,
  onTabChange,
  onToponymChange,
  onNavigateTab,
  onSelectCountry,
  onOpenColophon,
  onOpenCitationModal,
  onOpenWorkingPapers,
  onOpenMethodologyAudit
}) => {
  const { loaded: archivalLoaded, error: archivalError, retry: retryArchival } = useArchivalCartographyStatus();

  const initialData = React.useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        plateId: initialPlateId,
        tab: (initialToponym ? 'curtain' : initialKingdomId ? 'kingdoms' : initialTab || 'curtain') as CartographyWorkbenchTab,
        kingdomId: initialKingdomId,
      };
    }
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    const params = new URLSearchParams(hash.includes('?') ? hash.split('?')[1] : '');
    const pId = params.get('plate') || initialPlateId;
    const kId = params.get('kingdom') || initialKingdomId;
    const toponymParam = params.get('toponym') || initialToponym;
    const tabParam = params.get('tab');
    const validTab: CartographyWorkbenchTab =
      (tabParam === 'streamlines' || tabParam === 'kingdoms' || tabParam === 'curtain')
        ? (tabParam as CartographyWorkbenchTab)
        : toponymParam
          ? 'curtain'
          : kId
            ? 'kingdoms'
            : (initialTab || 'curtain');
    return {
      plateId: pId,
      tab: validTab,
      kingdomId: kId
    };
  }, [initialPlateId, initialKingdomId, initialToponym, initialTab]);

  useDetailedKingdomsLoaded();
  const [activeTab, setActiveTab] = useState<CartographyWorkbenchTab>(initialData.tab);
  const [highlightedKingdomId, setHighlightedKingdomId] = useState<string | undefined>(initialData.kingdomId);

  const handleSelectWorkbenchTab = useCallback((tab: CartographyWorkbenchTab) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  }, [onTabChange]);

  React.useEffect(() => {
    if (initialKingdomId) {
      setActiveTab('kingdoms');
      setHighlightedKingdomId(initialKingdomId);
    } else if (initialToponym) {
      setActiveTab('curtain');
    } else if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialKingdomId, initialToponym, initialTab]);

  const reducedMotion = usePrefersReducedMotion();
  const [selectedPlate, setSelectedPlate] = useState<HistoricalMapPlate | null>(() => {
    if (HISTORICAL_MAP_PLATES.length === 0) return null;
    const match = initialData.plateId ? HISTORICAL_MAP_PLATES.find(p => p.id === initialData.plateId) : undefined;
    return match || HISTORICAL_MAP_PLATES[0];
  });

  React.useEffect(() => {
    if (!archivalLoaded || HISTORICAL_MAP_PLATES.length === 0) return;
    setSelectedPlate((prev) => {
      if (prev && HISTORICAL_MAP_PLATES.some(p => p.id === prev.id)) return prev;
      const match = initialData.plateId ? HISTORICAL_MAP_PLATES.find(p => p.id === initialData.plateId) : undefined;
      return match || HISTORICAL_MAP_PLATES[0];
    });
  }, [archivalLoaded, initialData.plateId]);

  const [focusedEntity, setFocusedEntity] = useState<PreColonialEntity | null>(null);
  const [selectedDynastyKingdom, setSelectedDynastyKingdom] = useState<KingdomDetailedRecord | null>(null);
  const [selectedArtifactKingdom, setSelectedArtifactKingdom] = useState<KingdomDetailedRecord | null>(null);
  const [isToponymConcordanceOpen, setIsToponymConcordanceOpen] = useState<boolean>(false);
  const [activeSeasonId, setActiveSeasonId] = useState<'q1' | 'q2' | 'q3' | 'q4'>('q1');
  const [showCurrents, setShowCurrents] = useState<boolean>(true);
  const [showWinds, setShowWinds] = useState<boolean>(true);
  const [isStreamlinesPlaying, setIsStreamlinesPlaying] = useState<boolean>(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1.0);
  const [particleDensity, setParticleDensity] = useState<'low' | 'medium' | 'high'>('medium');
  const [streamlineDrawer, setStreamlineDrawer] = useState<'none' | 'diagnostics' | 'corridors' | 'commentary' | 'legend'>('none');
  const [streamlinesTheme, setStreamlinesTheme] = useState<'dark' | 'light'>('dark');
  const { copiedKey: copiedCitation, liveAnnouncement, copyToClipboard } = useCopyToClipboard({ resetMs: 2500 });
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);

  const handleTelemetryChange = useCallback((data: TelemetryData | null) => {
    setTelemetry(data);
  }, []);

  const activeSeason = SEASONAL_WIND_REGIMES.find(s => s.id === activeSeasonId) || SEASONAL_WIND_REGIMES[0];
  const activeHydroMetrics = SEASONAL_HYDRO_METRICS[activeSeasonId];

  const handleCopyCitation = async (text: string, id: string) => {
    await copyToClipboard(text, id, tOr('cartography.copied_citation', 'Copied archival cartography citation to clipboard'));
  };

  const handleFooterNavigate = (tab: CanonicalNavTab) => {
    navigateToAtlasRoute(tab, onNavigateTab);
  };

  const i18n = useOptionalTranslation();
  const tOr = (key: string, fallback: string) => {
    if (!i18n || i18n.language === 'en') return fallback;
    const translated = i18n.t(key);
    return translated === key ? fallback : translated;
  };

  if (!archivalLoaded || !selectedPlate || HISTORICAL_MAP_PLATES.length === 0) {
    return (
      <section
        aria-label={tOr('cartography.aria_label', 'Archival Cartography and Oceanic Streamlines Observatory')}
        aria-busy={!archivalError}
        className="w-full h-[calc(100dvh-64px)] min-h-[600px] flex flex-col relative bg-parchment dark:bg-stone-950 p-4 sm:p-6 gap-4 overflow-hidden"
      >
        <div className="h-12 w-full max-w-4xl mx-auto rounded-2xl border border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-stone-900/80 flex items-center justify-between px-4">
          <div className="h-4 w-52 rounded bg-stone-200 dark:bg-stone-800 motion-safe:animate-pulse" />
          <div className="flex items-center gap-2">
            <div className="h-7 w-24 rounded-lg bg-stone-200 dark:bg-stone-800 motion-safe:animate-pulse" />
            <div className="h-7 w-24 rounded-lg bg-stone-200 dark:bg-stone-800 motion-safe:animate-pulse" />
          </div>
        </div>
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-0">
          <div className="lg:col-span-8 rounded-3xl border border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/60 p-6 flex flex-col items-center justify-center gap-3">
            {archivalError ? (
              <div className="text-center space-y-3 max-w-md">
                <p className="text-sm font-serif text-stone-700 dark:text-stone-300">
                  {tOr('cartography.load_error_prefix', 'Unable to load archival cartographic plates')} ({archivalError.message}).
                </p>
                <button
                  type="button"
                  onClick={() => void retryArchival()}
                  className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-mono font-bold cursor-pointer"
                >
                  {tOr('cartography.retry_loading', 'Retry Loading Plates')}
                </button>
              </div>
            ) : (
              <div className="w-full h-full rounded-2xl bg-stone-200/40 dark:bg-stone-800/40 motion-safe:animate-pulse" />
            )}
          </div>
          <div className="lg:col-span-4 rounded-3xl border border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-stone-900/60 p-6 space-y-4">
            <div className="h-6 w-2/3 rounded-lg bg-stone-200 dark:bg-stone-800 motion-safe:animate-pulse" />
            <div className="h-4 w-full rounded bg-stone-200/70 dark:bg-stone-800/60 motion-safe:animate-pulse" />
            <div className="h-4 w-5/6 rounded bg-stone-200/70 dark:bg-stone-800/60 motion-safe:animate-pulse" />
            <div className="h-32 w-full rounded-2xl bg-stone-200/50 dark:bg-stone-800/50 motion-safe:animate-pulse" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label={tOr('cartography.aria_label', 'Archival Cartography and Oceanic Streamlines Observatory')} className={`w-full ${activeTab === 'curtain' || activeTab === 'streamlines' ? 'h-[calc(100dvh-64px)] min-h-[600px] overflow-hidden' : 'min-h-[calc(100dvh-64px)]'} flex flex-col relative bg-parchment dark:bg-stone-950 select-none`}>
      <span className="sr-only" role="status" aria-live="polite">{liveAnnouncement}</span>
      
      {/* =========================================================================
          TAB 1: IMMERSIVE FULL-BLEED GEOREFERENCED MAP CURTAIN VIEWER
          (No window scrollbar, no footer, edge-to-edge GIS workbench)
          ========================================================================= */}
      {activeTab === 'curtain' && (
        <div
          id="archival-workbench-panel-curtain"
          role="tabpanel"
          aria-labelledby="archival-workbench-tab-curtain"
          className="w-full flex-1 flex flex-col min-h-0"
        >
        <Suspense
          fallback={
            <div
              className="w-full h-[calc(100dvh-64px)] min-h-[600px] flex items-center justify-center bg-parchment dark:bg-stone-950 motion-safe:animate-pulse"
              role="status"
              aria-label={tOr('cartography.loading_curtain', 'Loading archival map curtain workbench')}
            >
              <div className="w-72 h-24 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white/80 dark:bg-stone-900/80 flex flex-col items-center justify-center gap-2 p-4">
                <div className="h-3 w-40 rounded bg-stone-200 dark:bg-stone-800" />
                <div className="h-2.5 w-28 rounded bg-stone-200/70 dark:bg-stone-800/70" />
              </div>
            </div>
          }
        >
          <HistoricalMapCurtainViewer
            selectedPlate={selectedPlate}
            onSelectPlate={setSelectedPlate}
            activeWorkbenchTab={activeTab}
            onSelectWorkbenchTab={handleSelectWorkbenchTab}
            focusedEntity={focusedEntity}
            onClearFocusedEntity={() => setFocusedEntity(null)}
            onNavigateToCountry={onSelectCountry}
            initialToponym={initialToponym}
            onToponymChange={onToponymChange}
          />
        </Suspense>
        </div>
      )}

      {activeTab !== 'curtain' && (
        <h1 className="sr-only">
          {tOr('cartography.sr_title', 'Archival Cartography, Oceanic Streamlines and Pre-Colonial Polities Observatory')}
        </h1>
      )}

      {/* =========================================================================
          TAB 2: SEASONAL OCEANIC STREAMLINES & HYDRODYNAMIC ENGINE WORKBENCH
          (Self-contained 100% full-bleed GIS canvas with sleek floating control bar)
          ========================================================================= */}
      {activeTab === 'streamlines' && (
        <div
          id="archival-workbench-panel-streamlines"
          role="tabpanel"
          aria-labelledby="archival-workbench-tab-streamlines"
          className={`w-full h-[calc(100vh-64px)] min-h-[600px] overflow-hidden relative flex flex-col ${
            streamlinesTheme === 'dark' ? 'bg-[#040914]' : 'bg-parchment-cream'
          }`}
        >
          {/* Main Top Floating Workbench & Attached Multi-Row HUD Unit */}
          <div className="fixed top-[72px] sm:top-[76px] left-1/2 -translate-x-1/2 z-40 pointer-events-none flex flex-col items-center gap-1.5 w-[96%] max-w-[1440px]">
            {/* 1. Main Floating Switcher Bar */}
            <m.div 
              layout
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              className="pointer-events-auto flex items-center gap-1 sm:gap-1.5 p-1.5 rounded-2xl bg-parchment-cream dark:bg-parchment-dark border border-parchment-border dark:border-parchment-border-dark shadow-xl text-xs no-drag select-none"
            >
              <div className="flex items-center gap-1">
                <ArchivalWorkbenchTabs
                  activeTab={activeTab}
                  onSelectTab={handleSelectWorkbenchTab}
                  kingdomsCount={PRE_COLONIAL_ENTITIES.length}
                />

                {/* Streamlines Theme Toggle Button - ONLY on this workbench view */}
                <div className="w-px h-3.5 bg-stone-300 dark:bg-stone-700 mx-0.5" />
                <button
                  type="button"
                  onClick={() => setStreamlinesTheme(t => (t === 'dark' ? 'light' : 'dark'))}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-3xs font-mono font-bold transition-all cursor-pointer border ${
                    streamlinesTheme === 'dark'
                      ? 'bg-slate-900 text-cyan-300 border-cyan-500/40 hover:bg-slate-800 shadow-2xs'
                      : 'bg-amber-100 text-amber-950 border-amber-400 hover:bg-amber-200 shadow-2xs'
                  }`}
                  title={streamlinesTheme === 'dark' ? tOr('cartography.switch_to_light', 'Switch to Universal Editorial Light Theme') : tOr('cartography.switch_to_dark', 'Switch to Dark Ocean Theme')}
                >
                  {streamlinesTheme === 'dark' ? (
                    <>
                      <Moon className="w-3 h-3 text-cyan-400" />
                      <span>{tOr('cartography.theme_dark', 'Dark Theme')}</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3 h-3 text-amber-600" />
                      <span>{tOr('cartography.theme_light', 'Editorial Light')}</span>
                    </>
                  )}
                </button>
              </div>
            </m.div>

            {/* 2. Directly Attached 3-Row Unified HUD (Seamlessly positioned right below the main bar) */}
            <StreamlinesControlHud
              streamlinesTheme={streamlinesTheme}
              activeSeasonId={activeSeasonId}
              setActiveSeasonId={setActiveSeasonId}
              streamlineDrawer={streamlineDrawer}
              setStreamlineDrawer={setStreamlineDrawer}
              speedMultiplier={speedMultiplier}
              setSpeedMultiplier={setSpeedMultiplier}
              particleDensity={particleDensity}
              setParticleDensity={setParticleDensity}
              showCurrents={showCurrents}
              setShowCurrents={setShowCurrents}
              showWinds={showWinds}
              setShowWinds={setShowWinds}
              isStreamlinesPlaying={isStreamlinesPlaying}
              setIsStreamlinesPlaying={setIsStreamlinesPlaying}
              activeSeason={activeSeason}
              activeHydroMetrics={activeHydroMetrics}
              telemetry={telemetry}
              tOr={tOr}
            />
          </div>

          <Suspense
            fallback={
              <div
                className={`w-full h-full flex-1 min-h-[520px] ${
                  streamlinesTheme === 'dark' ? 'bg-[#040914]' : 'bg-parchment-cream'
                } motion-safe:animate-pulse`}
                role="status"
                aria-label={tOr('cartography.loading_streamlines', 'Loading oceanic streamlines simulation')}
              />
            }
          >
            <OceanCurrentParticleCanvas
              activeSeasonId={activeSeasonId}
              showCurrents={showCurrents}
              showWinds={showWinds}
              isPlaying={isStreamlinesPlaying}
              speedMultiplier={speedMultiplier}
              particleDensity={particleDensity}
              theme={streamlinesTheme}
              className="w-full h-full flex-1"
              onTelemetryChange={handleTelemetryChange}
            />
          </Suspense>
        </div>
      )}

      {/* =========================================================================
          TAB 3: PRE-COLONIAL KINGDOMS & POLITIES MATRIX WORKBENCH
          (Standard window scroll, no double scrollbars, visible footer)
          ========================================================================= */}
      {activeTab === 'kingdoms' && (
        <div
          id="archival-workbench-panel-kingdoms"
          role="tabpanel"
          aria-labelledby="archival-workbench-tab-kingdoms"
          className="w-full flex-1 flex flex-col"
        >
          <div className="px-3 sm:px-6 lg:px-8 py-4 pt-20 sm:pt-24 space-y-6 w-full flex-1">
            
            {/* Top Fixed Header Control Bar */}
            <div className="fixed top-[72px] sm:top-[76px] left-1/2 -translate-x-1/2 z-30 pointer-events-none flex justify-center w-max max-w-[calc(100vw-24px)] sm:max-w-[calc(100vw-48px)]">
              <m.div 
                layout
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="pointer-events-auto flex items-center flex-wrap gap-1 sm:gap-1.5 p-1.5 rounded-2xl bg-parchment-cream dark:bg-parchment-dark border border-parchment-border dark:border-parchment-border-dark shadow-xl text-xs no-drag select-none"
              >
                <ArchivalWorkbenchTabs
                  activeTab={activeTab}
                  onSelectTab={handleSelectWorkbenchTab}
                  kingdomsCount={PRE_COLONIAL_ENTITIES.length}
                />

                {/* Toponymic Concordance Button */}
                <button
                  type="button"
                  onClick={() => setIsToponymConcordanceOpen(true)}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 border border-amber-500/40 text-3xs font-mono font-bold transition-all cursor-pointer shadow-2xs"
                  title="Open Toponymic Concordance Index Table"
                >
                  <BookOpen className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>{tOr('cartography.concordance', 'Concordance')}</span>
                </button>
              </m.div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
              <div className="space-y-1 text-left">
                <span className="text-3xs font-mono uppercase font-bold tracking-wider text-purple-700 dark:text-purple-400">
                  {tOr('cartography.polities_eyebrow', 'Pre-Colonial State Formations & Polities Matrix')}
                </span>
                <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
                  {tOr('cartography.curated_civilizations', 'Curated Civilizations')} ({PRE_COLONIAL_ENTITIES.length} {tOr('cartography.historical_kingdoms', 'Historical Kingdoms')})
                </h2>
              </div>
              <p className="text-xs font-sans text-stone-600 dark:text-stone-400 max-w-md text-left sm:text-right leading-relaxed">
                {tOr('cartography.polities_subtitle', 'Explore dynastic capitals, commercial trade routes, and spatial footprints overlaid directly on 2026 sovereign borders.')}
              </p>
            </div>

            <PreColonialKingdomsGrid
              highlightedKingdomId={highlightedKingdomId}
              reducedMotion={reducedMotion}
              onOpenArtifact={(entity) => {
                const rec = DETAILED_KINGDOMS_DATA[entity.id] || DETAILED_KINGDOMS_DATA['benin-kingdom'];
                if (rec) {
                  setSelectedArtifactKingdom(rec);
                } else {
                  ensureDetailedKingdomsLoaded().then(() => {
                    const loadedRec = DETAILED_KINGDOMS_DATA[entity.id] || DETAILED_KINGDOMS_DATA['benin-kingdom'];
                    if (loadedRec) setSelectedArtifactKingdom(loadedRec);
                  });
                }
              }}
              onOpenDynasty={(entity) => {
                const rec = DETAILED_KINGDOMS_DATA[entity.id] || DETAILED_KINGDOMS_DATA['kongo-kingdom'];
                if (rec) {
                  setSelectedDynastyKingdom(rec);
                } else {
                  ensureDetailedKingdomsLoaded().then(() => {
                    const loadedRec = DETAILED_KINGDOMS_DATA[entity.id] || DETAILED_KINGDOMS_DATA['kongo-kingdom'];
                    if (loadedRec) setSelectedDynastyKingdom(loadedRec);
                  });
                }
              }}
              onOpenOnCurtain={(entity) => {
                setFocusedEntity(entity);
                handleSelectWorkbenchTab('curtain');
              }}
            />
          </div>

          <Suspense fallback={null}>
            {/* Interactive Dynastic Lineage Modal in Kingdoms Workbench */}
            <AnimatePresence>
              {selectedDynastyKingdom && (
                <KingdomDynasticTreeModal
                  kingdom={selectedDynastyKingdom}
                  onClose={() => setSelectedDynastyKingdom(null)}
                />
              )}
            </AnimatePresence>

            {/* Interactive 3D Artifact Inspector Modal in Kingdoms Workbench */}
            <AnimatePresence>
              {selectedArtifactKingdom && (
                <KingdomArtifact3DViewerModal
                  kingdom={selectedArtifactKingdom}
                  onClose={() => setSelectedArtifactKingdom(null)}
                />
              )}
            </AnimatePresence>

            {/* Toponymic Concordance Table Modal */}
            <AnimatePresence>
              {isToponymConcordanceOpen && (
                <ToponymConcordanceModal
                  onClose={() => setIsToponymConcordanceOpen(false)}
                  onLocateToponym={(item: ToponymConcordanceItem) => {
                    setIsToponymConcordanceOpen(false);
                    handleSelectWorkbenchTab('curtain');
                  }}
                />
              )}
            </AnimatePresence>
          </Suspense>

          {/* Structured Credibility Footer */}
          <Suspense fallback={null}>
            <Footer
              onNavigateTab={handleFooterNavigate}
              onOpenColophon={onOpenColophon}
              onOpenCitationModal={onOpenCitationModal}
              onOpenWorkingPapers={onOpenWorkingPapers}
              onOpenMethodologyAudit={onOpenMethodologyAudit}
            />
          </Suspense>
        </div>
      )}
    </section>
  );
};

export default ArchivalCartographyView;
