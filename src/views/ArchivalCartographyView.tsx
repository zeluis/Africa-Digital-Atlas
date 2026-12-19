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
import { StreamlineInfoDrawers } from '../components/cartography/StreamlineInfoDrawers';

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
  Wind, 
  Waves, 
  Compass, 
  Layers, 
  Sparkles, 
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
  Play,
  Pause,
  Activity,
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
    await copyToClipboard(text, id, 'Copied archival cartography citation to clipboard');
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
                  Unable to load archival cartographic plates ({archivalError.message}).
                </p>
                <button
                  type="button"
                  onClick={() => void retryArchival()}
                  className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-mono font-bold cursor-pointer"
                >
                  Retry Loading Plates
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
                  title={streamlinesTheme === 'dark' ? 'Switch to Universal Editorial Light Theme' : 'Switch to Dark Ocean Theme'}
                >
                  {streamlinesTheme === 'dark' ? (
                    <>
                      <Moon className="w-3 h-3 text-cyan-400" />
                      <span>Dark Theme</span>
                    </>
                  ) : (
                    <>
                      <Sun className="w-3 h-3 text-amber-600" />
                      <span>Editorial Light</span>
                    </>
                  )}
                </button>
              </div>
            </m.div>

            {/* 2. Directly Attached 3-Row Unified HUD (Seamlessly positioned right below the main bar) */}
            <m.div 
              layout
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className={`pointer-events-auto w-full rounded-2xl p-3 sm:p-3.5 flex flex-col gap-2.5 no-drag select-none transition-colors duration-300 ${
                streamlinesTheme === 'light'
                  ? 'bg-white border-2 border-stone-400 shadow-2xl text-stone-950'
                  : 'bg-[#060D1A] border-2 border-cyan-500/60 shadow-2xl text-slate-100'
              }`}
            >
              {/* ROW 1: Quarter Selectors + Drawer Toggles (Left) & Speed, Density & Vector Controls (Right) */}
              <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-2.5">
                {/* Left Group: Quarterly Selectors + Info Panel Drawer Toggles */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {/* Quarter Selector Tabs: Q1, Q2, Q3, Q4 */}
                  <div className={`flex items-center gap-1 p-1 rounded-xl text-2xs font-mono shrink-0 border-2 ${
                    streamlinesTheme === 'light' ? 'bg-stone-100 border-stone-400' : 'bg-slate-900 border-slate-700'
                  }`}>
                    {SEASONAL_WIND_REGIMES.map(regime => (
                      <button
                        key={regime.id}
                        type="button"
                        onClick={() => setActiveSeasonId(regime.id as 'q1' | 'q2' | 'q3' | 'q4')}
                        className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                          activeSeasonId === regime.id
                            ? streamlinesTheme === 'light'
                              ? 'bg-stone-950 text-amber-200 font-black shadow-xs'
                              : 'bg-cyan-500 text-slate-950 font-black shadow-[0_0_14px_rgba(6,182,212,0.65)]'
                            : streamlinesTheme === 'light'
                              ? 'text-stone-900 hover:text-black hover:bg-stone-300/80 font-black'
                              : 'text-slate-100 hover:text-white hover:bg-white/20 font-black'
                        }`}
                        title={regime.seasonName}
                      >
                        <span className="font-black text-xs tracking-wide">{regime.id.toUpperCase()}</span>
                      </button>
                    ))}
                  </div>

                  <div className={`w-px h-5 mx-0.5 hidden sm:block ${streamlinesTheme === 'light' ? 'bg-stone-400' : 'bg-slate-700'}`} />

                  {/* Sliding Info Panel Drawer Toggles right beside quarterly selectors */}
                  <div className={`flex items-center gap-1 p-1 rounded-xl text-3xs font-mono shrink-0 border-2 ${
                    streamlinesTheme === 'light' ? 'bg-stone-100 border-stone-400' : 'bg-slate-900 border-slate-700'
                  }`}>
                    <button
                      type="button"
                      onClick={() => setStreamlineDrawer(curr => curr === 'diagnostics' ? 'none' : 'diagnostics')}
                      className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                        streamlineDrawer === 'diagnostics'
                          ? streamlinesTheme === 'light'
                            ? 'bg-stone-950 text-amber-200 border-stone-950 shadow-2xs font-black'
                            : 'bg-cyan-500 text-slate-950 border-cyan-400 font-black shadow-xs'
                          : streamlinesTheme === 'light'
                            ? 'bg-white text-stone-950 hover:bg-stone-200 border-stone-400 font-black shadow-2xs'
                            : 'bg-slate-800 text-slate-100 hover:bg-slate-700 hover:text-white border-slate-600 font-black shadow-xs'
                      }`}
                      title="Toggle TAST Hydrodynamic Indices & Mortality Correlates"
                    >
                      <Activity className={`w-3.5 h-3.5 shrink-0 ${
                        streamlineDrawer === 'diagnostics'
                          ? (streamlinesTheme === 'light' ? 'text-amber-200' : 'text-slate-950')
                          : (streamlinesTheme === 'light' ? 'text-cyan-700' : 'text-cyan-300')
                      }`} />
                      <span>{tOr('cartography.drawer_indices', 'TAST Indices')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStreamlineDrawer(curr => curr === 'corridors' ? 'none' : 'corridors')}
                      className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                        streamlineDrawer === 'corridors'
                          ? streamlinesTheme === 'light'
                            ? 'bg-stone-950 text-amber-200 border-stone-950 shadow-2xs font-black'
                            : 'bg-cyan-500 text-slate-950 border-cyan-400 font-black shadow-xs'
                          : streamlinesTheme === 'light'
                            ? 'bg-white text-stone-950 hover:bg-stone-200 border-stone-400 font-black shadow-2xs'
                            : 'bg-slate-800 text-slate-100 hover:bg-slate-700 hover:text-white border-slate-600 font-black shadow-xs'
                      }`}
                      title="Toggle Transatlantic Sailing Corridors & Durations"
                    >
                      <Compass className={`w-3.5 h-3.5 shrink-0 ${
                        streamlineDrawer === 'corridors'
                          ? (streamlinesTheme === 'light' ? 'text-amber-200' : 'text-slate-950')
                          : (streamlinesTheme === 'light' ? 'text-emerald-700' : 'text-emerald-300')
                      }`} />
                      <span>{tOr('cartography.drawer_corridors', 'Corridors')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStreamlineDrawer(curr => curr === 'commentary' ? 'none' : 'commentary')}
                      className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                        streamlineDrawer === 'commentary'
                          ? streamlinesTheme === 'light'
                            ? 'bg-stone-950 text-amber-200 border-stone-950 shadow-2xs font-black'
                            : 'bg-cyan-500 text-slate-950 border-cyan-400 font-black shadow-xs'
                          : streamlinesTheme === 'light'
                            ? 'bg-white text-stone-950 hover:bg-stone-200 border-stone-400 font-black shadow-2xs'
                            : 'bg-slate-800 text-slate-100 hover:bg-slate-700 hover:text-white border-slate-600 font-black shadow-xs'
                      }`}
                      title="Toggle Prevailing Oceanic Circulation Dynamics"
                    >
                      <Wind className={`w-3.5 h-3.5 shrink-0 ${
                        streamlineDrawer === 'commentary'
                          ? (streamlinesTheme === 'light' ? 'text-amber-200' : 'text-slate-950')
                          : (streamlinesTheme === 'light' ? 'text-indigo-700' : 'text-cyan-300')
                      }`} />
                      <span>{tOr('cartography.drawer_circulation', 'Circulation')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStreamlineDrawer(curr => curr === 'legend' ? 'none' : 'legend')}
                      className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                        streamlineDrawer === 'legend'
                          ? streamlinesTheme === 'light'
                            ? 'bg-stone-950 text-amber-200 border-stone-950 shadow-2xs font-black'
                            : 'bg-cyan-500 text-slate-950 border-cyan-400 font-black shadow-xs'
                          : streamlinesTheme === 'light'
                            ? 'bg-white text-stone-950 hover:bg-stone-200 border-stone-400 font-black shadow-2xs'
                            : 'bg-slate-800 text-slate-100 hover:bg-slate-700 hover:text-white border-slate-600 font-black shadow-xs'
                      }`}
                      title="Toggle Hydrodynamic & Cartographic Legend"
                    >
                      <Layers className={`w-3.5 h-3.5 shrink-0 ${
                        streamlineDrawer === 'legend'
                          ? (streamlinesTheme === 'light' ? 'text-amber-200' : 'text-slate-950')
                          : (streamlinesTheme === 'light' ? 'text-amber-700' : 'text-amber-300')
                      }`} />
                      <span>{tOr('cartography.drawer_legend', 'Legend')}</span>
                    </button>
                  </div>
                </div>

                {/* Right Group: Simulation Controls (Speed, Density, Currents, Winds, Play/Pause) */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {/* Speed Multiplier Pills */}
                  <div className={`flex items-center gap-0.5 p-0.5 rounded-xl text-3xs font-mono border-2 ${
                    streamlinesTheme === 'light' ? 'bg-stone-100 border-stone-400' : 'bg-slate-900 border-slate-700'
                  }`}>
                    <span className={`text-4xs px-1.5 font-black uppercase tracking-wider ${
                      streamlinesTheme === 'light' ? 'text-stone-950' : 'text-slate-200'
                    }`}>Speed:</span>
                    {[0.5, 1.0, 1.5, 2.0].map(s => (
                      <button
                        key={`top-speed-${s}`}
                        type="button"
                        onClick={() => setSpeedMultiplier(s)}
                        className={`px-2 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                          speedMultiplier === s
                            ? streamlinesTheme === 'light'
                              ? 'bg-amber-700 text-white shadow-2xs font-black'
                              : 'bg-amber-500 text-slate-950 font-black shadow-xs'
                            : streamlinesTheme === 'light'
                              ? 'text-stone-900 hover:text-black hover:bg-stone-300/80 font-black'
                              : 'text-slate-200 hover:text-white hover:bg-white/20 font-black'
                        }`}
                        title={`Set particle velocity to ${s}x`}
                      >
                        {s}x
                      </button>
                    ))}
                  </div>

                  {/* Particle Density Pills */}
                  <div className={`flex items-center gap-0.5 p-0.5 rounded-xl text-3xs font-mono border-2 ${
                    streamlinesTheme === 'light' ? 'bg-stone-100 border-stone-400' : 'bg-slate-900 border-slate-700'
                  }`}>
                    <span className={`text-4xs px-1.5 font-black uppercase tracking-wider ${
                      streamlinesTheme === 'light' ? 'text-stone-950' : 'text-slate-200'
                    }`}>Density:</span>
                    {(['low', 'medium', 'high'] as const).map(d => (
                      <button
                        key={`top-density-${d}`}
                        type="button"
                        onClick={() => setParticleDensity(d)}
                        className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer capitalize ${
                          particleDensity === d
                            ? streamlinesTheme === 'light'
                              ? 'bg-stone-950 text-amber-200 shadow-2xs font-black'
                              : 'bg-cyan-500 text-slate-950 font-black shadow-xs'
                            : streamlinesTheme === 'light'
                              ? 'text-stone-900 hover:text-black hover:bg-stone-300/80 font-black'
                              : 'text-slate-200 hover:text-white hover:bg-white/20 font-black'
                        }`}
                        title={`Set particle density to ${d}`}
                      >
                        {d === 'medium' ? 'Med' : d}
                      </button>
                    ))}
                  </div>

                  <div className={`w-px h-5 mx-0.5 hidden sm:block ${streamlinesTheme === 'light' ? 'bg-stone-400' : 'bg-slate-700'}`} />

                  {/* Vector Layer Toggles: Currents / Trade Winds / Play-Pause */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowCurrents(v => !v)}
                      className={`px-2.5 py-1.5 rounded-xl text-3xs font-mono font-black flex items-center gap-1.5 transition-all cursor-pointer border-2 ${
                        showCurrents
                          ? streamlinesTheme === 'light'
                            ? 'bg-cyan-100 text-cyan-950 border-cyan-600 shadow-xs'
                            : 'bg-cyan-500/30 text-cyan-200 border-cyan-400 shadow-xs'
                          : streamlinesTheme === 'light'
                            ? 'bg-stone-100 text-stone-500 border-stone-300 line-through opacity-70'
                            : 'bg-slate-900 text-slate-400 border-slate-700 line-through opacity-70'
                      }`}
                      title="Toggle Ocean Currents Vectors"
                    >
                      <Waves className="w-3.5 h-3.5 text-cyan-700 dark:text-cyan-400 shrink-0" />
                      <span>Currents</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowWinds(v => !v)}
                      className={`px-2.5 py-1.5 rounded-xl text-3xs font-mono font-black flex items-center gap-1.5 transition-all cursor-pointer border-2 ${
                        showWinds
                          ? streamlinesTheme === 'light'
                            ? 'bg-emerald-100 text-emerald-950 border-emerald-600 shadow-xs'
                            : 'bg-emerald-500/30 text-emerald-200 border-emerald-400 shadow-xs'
                          : streamlinesTheme === 'light'
                            ? 'bg-stone-100 text-stone-500 border-stone-300 line-through opacity-70'
                            : 'bg-slate-900 text-slate-400 border-slate-700 line-through opacity-70'
                      }`}
                      title="Toggle Atmospheric Trade Winds Vectors"
                    >
                      <Wind className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span>Winds</span>
                    </button>

                    {/* Play/Pause Button */}
                    <button
                      type="button"
                      onClick={() => setIsStreamlinesPlaying(v => !v)}
                      className={`p-1.5 rounded-xl transition-all cursor-pointer border-2 ${
                        streamlinesTheme === 'light'
                          ? 'bg-white hover:bg-stone-100 text-stone-950 border-stone-400 shadow-2xs'
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-100 border-slate-600 shadow-xs'
                      }`}
                      title={isStreamlinesPlaying ? 'Pause Hydrodynamic Simulation' : 'Resume Hydrodynamic Simulation'}
                    >
                      {isStreamlinesPlaying ? (
                        <Pause className={`w-3.5 h-3.5 ${streamlinesTheme === 'light' ? 'text-stone-950' : 'text-slate-100'}`} />
                      ) : (
                        <Play className="w-3.5 h-3.5 text-cyan-500" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* ROW 2: Seasonal Title & High-Contrast Live Coordinates / Winds Telemetry */}
              <div className={`pt-2.5 border-t flex flex-col md:flex-row items-start md:items-center justify-between gap-2.5 text-xs ${
                streamlinesTheme === 'light' ? 'border-stone-300' : 'border-slate-800'
              }`}>
                {/* Left: Seasonal Title & Months */}
                <div className="flex flex-wrap items-center gap-2 min-w-0 shrink-0">
                  <span className={`inline-flex items-center gap-1.5 font-mono text-2xs font-black uppercase tracking-wider shrink-0 ${
                    streamlinesTheme === 'light' 
                      ? 'text-cyan-800' 
                      : 'text-cyan-300'
                  }`}>
                    <Sparkles className={`w-3.5 h-3.5 ${streamlinesTheme === 'light' ? 'text-cyan-700' : 'text-cyan-300'}`} />
                    {activeSeason.id.toUpperCase()} · {activeSeason.months}
                  </span>
                  <span className={streamlinesTheme === 'light' ? 'text-stone-400' : 'text-slate-600'} aria-hidden="true">·</span>
                  <h2 className={`font-serif font-black text-sm sm:text-base tracking-tight truncate ${
                    streamlinesTheme === 'light' ? 'text-stone-950' : 'text-white'
                  }`}>
                    {activeSeason.seasonName}
                  </h2>
                </div>

                {/* Right: High-Contrast Live Cursor Coordinates & Current/Wind Flow Telemetry Badge */}
                <div className="flex items-center gap-2 shrink-0 font-mono text-2xs">
                  <div className={`px-3.5 py-1.5 rounded-xl border-2 flex items-center gap-2.5 transition-colors ${
                    streamlinesTheme === 'light' 
                      ? 'bg-white border-stone-400 text-stone-950 shadow-sm font-black' 
                      : 'bg-slate-900 border-cyan-400 text-white shadow-sm font-black'
                  }`}>
                    <span className={`flex items-center gap-1.5 font-black shrink-0 ${
                      streamlinesTheme === 'light' ? 'text-stone-950' : 'text-cyan-300'
                    }`}>
                      <Compass className={`w-3.5 h-3.5 ${streamlinesTheme === 'light' ? 'text-cyan-700' : 'text-cyan-300'}`} />
                      <span>
                        {telemetry 
                          ? `${Math.abs(telemetry.lat).toFixed(1)}°${telemetry.lat >= 0 ? 'N' : 'S'}, ${Math.abs(telemetry.lng).toFixed(1)}°${telemetry.lng >= 0 ? 'E' : 'W'}` 
                          : 'Coordinates: Hover Canvas'}
                      </span>
                    </span>

                    {telemetry?.currentName && (
                      <>
                        <span className="opacity-40">•</span>
                        <span className={`truncate max-w-[170px] font-black ${
                          streamlinesTheme === 'light' ? 'text-blue-950' : 'text-sky-300'
                        }`}>{telemetry.currentName}</span>
                      </>
                    )}

                    {telemetry?.windName && (
                      <>
                        <span className="opacity-40">•</span>
                        <span className={`truncate max-w-[170px] font-black ${
                          streamlinesTheme === 'light' ? 'text-emerald-950' : 'text-emerald-300'
                        }`}>{telemetry.windName}</span>
                      </>
                    )}

                    {telemetry?.flowSpeed && (
                      <>
                        <span className="opacity-40">•</span>
                        <span className={`font-black ${
                          streamlinesTheme === 'light' ? 'text-amber-950' : 'text-amber-300'
                        }`}>{telemetry.flowSpeed}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* ROW 3: Dedicated Row for ITCZ, Harmattan, and Trade Winds Meteorological Indicators */}
              <div className={`pt-2.5 border-t flex flex-wrap items-center justify-between gap-2.5 text-xs font-mono ${
                streamlinesTheme === 'light' ? 'border-stone-300' : 'border-slate-800'
              }`}>
                {/* Left: ITCZ & Harmattan Indicators */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className={`px-3 py-1.5 rounded-xl border-2 flex items-center gap-2 font-bold ${
                    streamlinesTheme === 'light' ? 'bg-white border-cyan-500 text-stone-950 shadow-sm' : 'bg-slate-900 border-cyan-400 text-white shadow-sm'
                  }`}>
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 shrink-0 motion-safe:animate-pulse" />
                    <span className={`font-bold ${streamlinesTheme === 'light' ? 'text-stone-950' : 'text-slate-200'}`}>ITCZ Position:</span>
                    <strong className={streamlinesTheme === 'light' ? "text-cyan-950 font-black" : "text-cyan-300 font-black"}>{activeSeason.itczPosition}</strong>
                  </span>

                  <span className={`px-3 py-1.5 rounded-xl border-2 flex items-center gap-2 font-bold ${
                    streamlinesTheme === 'light' ? 'bg-white border-amber-500 text-stone-950 shadow-sm' : 'bg-slate-900 border-amber-400 text-white shadow-sm'
                  }`}>
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                    <span className={`font-bold ${streamlinesTheme === 'light' ? 'text-stone-950' : 'text-slate-200'}`}>Harmattan Outflow:</span>
                    <strong className={streamlinesTheme === 'light' ? "text-amber-950 font-black" : "text-amber-300 font-black"}>{activeSeason.harmattanIntensity}</strong>
                  </span>
                </div>

                {/* Right: Prevailing Trade Winds Regime */}
                <div className={`px-3 py-1.5 rounded-xl border-2 flex items-center gap-2 max-w-xl truncate font-bold ${
                  streamlinesTheme === 'light' ? 'bg-white border-emerald-600 text-stone-950 shadow-sm' : 'bg-slate-900 border-emerald-400 text-white shadow-sm'
                }`}>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <span className={`font-bold shrink-0 ${streamlinesTheme === 'light' ? 'text-stone-950' : 'text-slate-200'}`}>Prevailing Winds:</span>
                  <strong className={`truncate ${streamlinesTheme === 'light' ? "text-emerald-950 font-black" : "text-emerald-300 font-black"}`}>{activeSeason.tradeWindsBehavior}</strong>
                </div>
              </div>

              {/* Expandable Info Drawers (High-Contrast, Explicit theme text, Editorial Corridors typography) */}
              <StreamlineInfoDrawers
                streamlineDrawer={streamlineDrawer}
                streamlinesTheme={streamlinesTheme}
                activeSeason={activeSeason}
                activeHydroMetrics={activeHydroMetrics}
              />
            </m.div>
          </div>

          <Suspense
            fallback={
              <div
                className={`w-full h-full flex-1 min-h-[520px] ${
                  streamlinesTheme === 'dark' ? 'bg-[#040914]' : 'bg-parchment-cream'
                } motion-safe:animate-pulse`}
                role="status"
                aria-label="Loading oceanic streamlines simulation"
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
                  <span>Concordance</span>
                </button>
              </m.div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-xs">
              <div className="space-y-1 text-left">
                <span className="text-3xs font-mono uppercase font-bold tracking-wider text-purple-700 dark:text-purple-400">
                  Pre-Colonial State Formations &amp; Polities Matrix
                </span>
                <h2 className="text-xl font-serif font-bold text-stone-900 dark:text-stone-100">
                  Curated Civilizations ({PRE_COLONIAL_ENTITIES.length} Historical Kingdoms)
                </h2>
              </div>
              <p className="text-xs font-sans text-stone-600 dark:text-stone-400 max-w-md text-left sm:text-right leading-relaxed">
                Explore dynastic capitals, commercial trade routes, and spatial footprints overlaid directly on 2026 sovereign borders.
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
