import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useAnimationActive } from '../../hooks/useAnimationActive';
import { useSvgViewBoxPanZoom } from '../../hooks/usePanZoomViewport';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import { mountAtlanticHydrodynamicsEngine } from './atlanticHydrodynamicsCanvas';
import { REGIONAL_ROUTE_FLOWS } from '../../data/slaveVoyagesData';
import type { RegionalRouteFlow } from '../../data/slaveVoyagesTypes';
import { AtlasSelect } from '../common/AtlasSelect';
import {
  Play,
  Pause,
  RotateCcw,
  Layers,
  Compass,
  Wind,
  MapPin,
  Sparkles,
  Waves,
  Filter,
} from 'lucide-react';
import {
  mapCalendarSeasonToHydro,
  HydrodynamicSeasonId
} from '../../services/oceanHydrodynamicsService';
import {
  TradeWindVector,
  useAtlanticPathsLoaded
} from './atlanticMapGeometry';
import {
  COASTAL_ANCHORS,
  DESTINATION_CORRIDOR_PRESETS,
  getFlowMortalityStroke,
  localizeFlowRegion,
  type AtlanticFlowMapProps,
  type CoastalAnchorNode,
  type DestinationCorridorFilter,
  type FlowSeasonId,
} from './atlanticFlowMapConfig';
import {
  AtlanticFlowMapHud,
  AtlanticFlowSeasonalityDrawer,
} from './AtlanticFlowMapPanels';
import { AtlanticFlowMapSvgLayers } from './AtlanticFlowMapSvgLayers';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';

const CORRIDOR_LABEL_KEY: Record<DestinationCorridorFilter, string> = {
  all: 'corr_all',
  Brazil: 'corr_brazil',
  'British Caribbean': 'corr_br_carib',
  'French Caribbean': 'corr_fr_carib',
  'Spanish Americas': 'corr_es_amer',
  'North America': 'corr_na',
};

export { COASTAL_ANCHORS };

export const AtlanticFlowMap: React.FC<AtlanticFlowMapProps> = ({
  selectedRouteId,
  onSelectRoute,
  onYearChange,
  onNavigateToCartography,
  isSeasonalityOpen,
  onToggleSeasonality,
  onBackToOverview,
  onSwitchToPorts
}) => {
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const fl = (k: string) => _er(`flw.${k}`);
  const st = (k: string) => _er(`slave_trade.${k}`);
  const fmtNum = useFormatNumber();
  const onOff = (b: boolean) => (b ? tOr('common.on_caps', 'ON') : tOr('common.off_caps', 'OFF'));
  useAtlanticPathsLoaded();
  const [hoveredRoute, setHoveredRoute] = useState<RegionalRouteFlow | null>(null);
  const [hoveredNode, setHoveredNode] = useState<CoastalAnchorNode | null>(null);
  const [hoveredWind, setHoveredWind] = useState<TradeWindVector | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackYear, setPlaybackYear] = useState(1750);
  
  // Layer toggles
  const [showContinents, setShowContinents] = useState(true);
  const [showMortalityColors, setShowMortalityColors] = useState(true);
  const [showPorts, setShowPorts] = useState(true);
  const [showOceanCurrents, setShowOceanCurrents] = useState(true);
  const [destinationFilter, setDestinationFilter] = useState<DestinationCorridorFilter>('all');

  // Seasonal meteorological states & slide-panel state
  const [selectedSeason, setSelectedSeason] = useState<FlowSeasonId>('summer');
  const [showTradeWinds, setShowTradeWinds] = useState(true);
  const [internalIsSeasonalityOpen, setInternalIsSeasonalityOpen] = useState(false);

  const isSeasonalityActive = isSeasonalityOpen !== undefined ? isSeasonalityOpen : internalIsSeasonalityOpen;
  const handleToggleSeasonality = useCallback(() => {
    if (onToggleSeasonality) {
      onToggleSeasonality();
    } else {
      setInternalIsSeasonalityOpen(prev => !prev);
    }
  }, [onToggleSeasonality]);

  // Hide global app footer while AtlanticFlowMap is mounted
  useEffect(() => {
    document.body.classList.add('hide-app-footer');
    return () => {
      document.body.classList.remove('hide-app-footer');
    };
  }, []);

  // Viewport SVG pan/zoom + keyboard accessibility
  const viewportContainerRef = useRef<HTMLDivElement>(null);
  const {
    viewBox: currentViewBox,
    viewBoxRef: currentViewBoxRef,
    isDragging,
    stepZoom,
    resetViewBox,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  } = useSvgViewBoxPanZoom(viewportContainerRef, {
    initialViewBox: { x: 0, y: 0, w: 1000, h: 580 },
    minWidth: 320,
    maxWidth: 1000,
    minHeight: 185,
    maxHeight: 580,
    wheelMinWidth: 320,
    wheelMaxWidth: 1000,
    wheelMinHeight: 185,
    wheelMaxHeight: 580,
    enableKeyboardShortcuts: true,
    clampX: [0, 680],
    clampY: [0, 395],
    onEscape: () => {
      if (isSeasonalityActive) {
        handleToggleSeasonality();
      } else if (onBackToOverview) {
        onBackToOverview();
      }
    },
  });

  const zoomPercent = Math.round((1000 / currentViewBox.w) * 100);

  // Hydrodynamic Ocean Currents Particle Streamlines Engine
  const oceanCanvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameIdRef = useRef<number | null>(null);

  const hydroSeasonRef = useRef<HydrodynamicSeasonId>(mapCalendarSeasonToHydro(selectedSeason));
  const prevHydroSeasonRef = useRef<HydrodynamicSeasonId>(mapCalendarSeasonToHydro(selectedSeason));
  const transitionProgressRef = useRef<number>(1.0);

  const showOceanCurrentsRef = useRef<boolean>(showOceanCurrents);
  const showTradeWindsRef = useRef<boolean>(showTradeWinds);
  const wakeFlowLoopRef = useRef<(() => void) | null>(null);

  const {
    isDocumentHidden,
    prefersReducedMotion,
    stateRef: animationStateRef,
  } = useAnimationActive(oceanCanvasRef, {
    threshold: 0.05,
    enabled: showOceanCurrents,
    onActiveChange: () => {
      wakeFlowLoopRef.current?.();
    },
  });

  useEffect(() => {
    const target = mapCalendarSeasonToHydro(selectedSeason);
    if (hydroSeasonRef.current !== target) {
      prevHydroSeasonRef.current = hydroSeasonRef.current;
      hydroSeasonRef.current = target;
      transitionProgressRef.current = 0.0;
    }
  }, [selectedSeason]);

  useEffect(() => {
    showOceanCurrentsRef.current = showOceanCurrents;
    wakeFlowLoopRef.current?.();
  }, [showOceanCurrents]);

  useEffect(() => {
    showTradeWindsRef.current = showTradeWinds;
  }, [showTradeWinds]);

  // Persistent Particle Animation Loop for Atlantic Basin Hydrodynamics
  useEffect(() => {
    const canvas = oceanCanvasRef.current;
    if (!canvas) return;
    return mountAtlanticHydrodynamicsEngine({
      canvas,
      currentViewBoxRef,
      hydroSeasonRef,
      prevHydroSeasonRef,
      transitionProgressRef,
      showOceanCurrentsRef,
      showTradeWindsRef,
      animationStateRef,
      animFrameIdRef,
      wakeFlowLoopRef,
    });
  }, []);

  useEffect(() => {
    wakeFlowLoopRef.current?.();
  }, [currentViewBox]);

  const playbackYearRef = useRef<number>(playbackYear);
  useEffect(() => {
    playbackYearRef.current = playbackYear;
  }, [playbackYear]);

  // Playback timer loop (side effects kept strictly outside React state updater)
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      const cur = playbackYearRef.current;
      if (cur >= 1860) {
        setIsPlaying(false);
        setPlaybackYear(1520);
        return;
      }
      const next = cur + 5;
      playbackYearRef.current = next;
      setPlaybackYear(next);
      if (onYearChange) onYearChange(next);
    }, 350);
    return () => window.clearInterval(timer);
  }, [isPlaying, onYearChange]);

  const getMortalityStroke = (mortality: number) =>
    getFlowMortalityStroke(mortality, showMortalityColors);

  // Filter routes based on selected corridor preset
  const filteredRoutes = useMemo(() => REGIONAL_ROUTE_FLOWS.filter(r => {
    if (destinationFilter === 'all') return true;
    return r.targetRegion.toLowerCase().includes(destinationFilter.toLowerCase());
  }), [destinationFilter]);

  const selectedRoute = REGIONAL_ROUTE_FLOWS.find(r => r.id === selectedRouteId) || hoveredRoute;

  return (
    <div className="relative w-full rounded-3xl border border-parchment-sand dark:border-zinc-800 bg-[#FDFBF7] dark:bg-zinc-950 text-stone-900 dark:text-white overflow-hidden shadow-lg select-none">
      {/* 1. Map Header & Controls */}
      <div className="flex flex-wrap items-center justify-between p-4 bg-parchment-warm dark:bg-zinc-900/95 border-b border-parchment-sand dark:border-zinc-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-orange-700/10 text-orange-700 border border-orange-700/25 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30 shadow-xs">
            <Compass className="w-5 h-5 motion-safe:animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-sm text-stone-900 dark:text-zinc-100 tracking-tight flex items-center gap-2">
                <span>{fl('title')}</span>
                <span className="inline-flex items-center gap-1 text-2xs font-mono text-orange-800 dark:text-emerald-400 font-bold">
                  <span className="text-stone-400" aria-hidden="true">·</span>
                  <Sparkles className="w-3 h-3 text-orange-700 dark:text-emerald-400" />
                  {fl('badge')}
                </span>
              </h3>
            </div>
            <p className="text-xs text-stone-500 dark:text-zinc-400">
              {fl('subtitle')}
            </p>
          </div>
        </div>

        {/* Interactive Layer Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Destination Corridor Filter */}
          <div className="flex items-center gap-1 ps-2.5 pe-1 py-0.5 rounded-lg bg-white dark:bg-zinc-800/80 border border-parchment-sand dark:border-zinc-700 text-xs font-mono">
            <Filter className="w-3.5 h-3.5 text-stone-500 dark:text-zinc-400 shrink-0" />
            <AtlasSelect
              aria-label={fl('filter_aria')}
              value={destinationFilter}
              onChange={(e) => setDestinationFilter(e.target.value as 'all' | 'Brazil' | 'British Caribbean' | 'French Caribbean' | 'Spanish Americas' | 'North America')}
              accent="amber"
              size="xs"
              variant="ghost"
              className="text-stone-900 dark:text-zinc-200 font-bold text-xs py-1"
            >
              <option value="all">{fl('opt_all')}</option>
              <option value="Brazil">{fl('opt_brazil')}</option>
              <option value="British Caribbean">{fl('corr_br_carib')}</option>
              <option value="French Caribbean">{fl('corr_fr_carib')}</option>
              <option value="Spanish Americas">{fl('corr_es_amer')}</option>
              <option value="North America">{fl('corr_na')}</option>
            </AtlasSelect>
          </div>

          <button
            type="button"
            onClick={() => setShowContinents(!showContinents)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border cursor-pointer flex items-center gap-1.5 shadow-xs ${
              showContinents
                ? 'bg-[#EFE7D5] dark:bg-emerald-500/20 border-orange-700/50 dark:border-emerald-500/40 text-orange-800 dark:text-emerald-300'
                : 'bg-white dark:bg-zinc-800/80 border-parchment-sand dark:border-zinc-700 text-stone-500 dark:text-zinc-400'
            }`}
            title={fl('tog_cont_title')}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{fl('tog_cont')}: {onOff(showContinents)}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMortalityColors(!showMortalityColors)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border cursor-pointer flex items-center gap-1.5 shadow-xs ${
              showMortalityColors
                ? 'bg-[#FEF3C7] dark:bg-amber-500/20 border-[#F59E0B] dark:border-amber-500/40 text-[#92400E] dark:text-amber-300'
                : 'bg-white dark:bg-zinc-800/80 border-parchment-sand dark:border-zinc-700 text-stone-500 dark:text-zinc-400'
            }`}
          >
            <span>{fl('tog_mort')}: {onOff(showMortalityColors)}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPorts(!showPorts)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border cursor-pointer flex items-center gap-1.5 shadow-xs ${
              showPorts
                ? 'bg-[#DCFCE7] dark:bg-emerald-500/20 border-[#10B981] dark:border-emerald-500/40 text-[#166534] dark:text-emerald-300'
                : 'bg-white dark:bg-zinc-800/80 border-parchment-sand dark:border-zinc-700 text-stone-500 dark:text-zinc-400'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{fl('tog_ports')}: {onOff(showPorts)}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowOceanCurrents(!showOceanCurrents)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border cursor-pointer flex items-center gap-1.5 shadow-xs ${
              showOceanCurrents
                ? 'bg-[#E0F2FE] dark:bg-sky-500/20 border-[#0284C7] dark:border-sky-500/40 text-[#0369A1] dark:text-sky-300'
                : 'bg-white dark:bg-zinc-800/80 border-parchment-sand dark:border-zinc-700 text-stone-500 dark:text-zinc-400'
            }`}
            title={fl('tog_curr_title')}
          >
            <Waves className="w-3.5 h-3.5" />
            <span>{fl('tog_curr')}: {onOff(showOceanCurrents)}</span>
          </button>

          {/* Route Seasonality Simulator Toggle Pill/Button */}
          <button
            type="button"
            onClick={handleToggleSeasonality}
            aria-expanded={isSeasonalityActive}
            aria-controls="route-seasonality-simulator-panel"
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border cursor-pointer flex items-center gap-1.5 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${
              isSeasonalityActive
                ? 'bg-orange-700 text-white border-orange-700 shadow-sm scale-102'
                : 'bg-white dark:bg-zinc-800/80 border-parchment-sand dark:border-zinc-700 text-stone-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:border-orange-700/40'
            }`}
            title={fl('seas_btn_title')}
          >
            <Wind className={`w-3.5 h-3.5 ${isSeasonalityActive ? 'text-white motion-safe:animate-spin-slow' : 'text-orange-700'}`} />
            <span>{st('seas_title')}</span>
            <span className={`px-1.5 py-0.2 rounded-md text-4xs font-bold ${
              isSeasonalityActive
                ? 'bg-white/20 text-white'
                : 'bg-orange-700/10 text-orange-700 dark:bg-amber-400/15 dark:text-amber-300'
            }`}>
              {st(`season_${selectedSeason}`).toUpperCase()}
            </span>
          </button>

          {/* Switch to African Ports & Forts Map */}
          {onSwitchToPorts && (
            <button
              type="button"
              onClick={onSwitchToPorts}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border border-parchment-sand dark:border-zinc-700 bg-white dark:bg-zinc-800/80 text-emerald-700 dark:text-emerald-300 hover:border-emerald-500/60 flex items-center gap-1.5 shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title={fl('ports_gis_title')}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{fl('ports_gis_btn')}</span>
            </button>
          )}

          {/* ← Back to Overview button in Map Canvas Toolbar */}
          {onBackToOverview && (
            <button
              type="button"
              onClick={onBackToOverview}
              className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all border border-parchment-sand dark:border-zinc-700 bg-white dark:bg-zinc-800/80 text-stone-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:border-orange-700/50 flex items-center gap-1.5 shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
              title={tOr('slave_trade.ports_back_title', 'Return to Transatlantic Slave Trade Overview')}
            >
              <span>← {tOr('slave_trade.to_overview', 'Back to Overview')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Major Corridors Segmented Filter Strip */}
      <div className="flex flex-wrap items-center gap-1.5 px-4 py-2.5 bg-parchment-warm dark:bg-zinc-900 border-b border-parchment-sand dark:border-zinc-800 text-xs">
        <span className="text-3xs font-mono uppercase font-bold tracking-wider text-stone-500 dark:text-zinc-400 mr-2">
          {fl('major_corridors')}:
        </span>
        {DESTINATION_CORRIDOR_PRESETS.map(corr => (
          <button
            key={corr.id}
            type="button"
            onClick={() => setDestinationFilter(corr.id)}
            className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer shadow-xs ${
              destinationFilter === corr.id
                ? 'bg-orange-700 text-white shadow-xs'
                : 'bg-white dark:bg-zinc-800 text-stone-600 dark:text-zinc-300 hover:bg-[#F5EFE1] dark:hover:bg-zinc-700 border border-parchment-sand dark:border-zinc-700'
            }`}
          >
            {fl(CORRIDOR_LABEL_KEY[corr.id])}
          </button>
        ))}
      </div>

      {/* 2. Main Map Viewport & Sliding Seasonality Simulator Panel */}
      <div
        ref={viewportContainerRef}
        tabIndex={0}
        role="region"
        aria-label={fl('viewport_aria')}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`relative w-full overflow-hidden bg-parchment-warm dark:bg-zinc-950 flex items-center justify-center min-h-[540px] select-none touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
          <AtlanticFlowMapSvgLayers
            viewBox={currentViewBox}
            showContinents={showContinents}
            showTradeWinds={showTradeWinds}
            showPorts={showPorts}
            filteredRoutes={filteredRoutes}
            selectedRouteId={selectedRouteId}
            hoveredRoute={hoveredRoute}
            hoveredNode={hoveredNode}
            playbackYear={playbackYear}
            selectedSeason={selectedSeason}
            prefersReducedMotion={prefersReducedMotion}
            isDocumentHidden={isDocumentHidden}
            getMortalityStroke={getMortalityStroke}
            onSelectRoute={onSelectRoute}
            onHoverRoute={setHoveredRoute}
            onHoverNode={setHoveredNode}
            onHoverWind={setHoveredWind}
          />

          {/* Real-Time HTML5 Ocean Currents & Particle Streamlines */}
          <canvas ref={oceanCanvasRef} className="absolute inset-0 w-full h-full block cursor-crosshair z-10 pointer-events-none" />

          <AtlanticFlowMapHud
            zoomPercent={zoomPercent}
            isSeasonalityActive={isSeasonalityActive}
            stepZoom={stepZoom}
            resetViewBox={resetViewBox}
            selectedRoute={selectedRoute}
            hoveredRoute={hoveredRoute}
            hoveredNode={hoveredNode}
            hoveredWind={hoveredWind}
          />

          <AtlanticFlowSeasonalityDrawer
            isOpen={isSeasonalityActive}
            onClose={handleToggleSeasonality}
            selectedSeason={selectedSeason}
            onSelectSeason={setSelectedSeason}
            showTradeWinds={showTradeWinds}
            onToggleTradeWinds={() => setShowTradeWinds((prev) => !prev)}
            selectedRoute={selectedRoute}
            onNavigateToCartography={onNavigateToCartography}
          />
      </div>

      {/* 3. Temporal Timeline Controller / Scrubber */}
      <div className="p-4 bg-parchment-warm dark:bg-zinc-900 border-t border-parchment-sand dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2.5 rounded-xl bg-orange-700 hover:bg-orange-800 text-white font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5 text-xs shrink-0"
            title={isPlaying ? fl('pause_title') : fl('play_title')}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isPlaying ? fl('pause') : fl('play')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPlaybackYear(1520);
              if (onYearChange) onYearChange(1520);
            }}
            className="p-2.5 rounded-xl bg-white dark:bg-zinc-800 hover:bg-[#F5EFE1] dark:hover:bg-zinc-700 text-stone-600 dark:text-zinc-300 border border-parchment-sand dark:border-zinc-700 transition-all cursor-pointer text-xs shrink-0 shadow-xs"
            title={fl('reset_1520')}
            aria-label={fl('reset_1520')}
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <div className="font-mono text-sm font-black text-orange-800 dark:text-emerald-400 bg-white dark:bg-zinc-950 px-3 py-1.5 rounded-xl border border-parchment-sand dark:border-zinc-800 shrink-0 shadow-xs">
            {tOr('slave_trade.col_year', 'Year')}: {playbackYear}
          </div>
        </div>

        {/* Interactive Scrub Slider */}
        <div className="flex-1 w-full flex items-center gap-3">
          <span className="text-xs font-mono text-stone-500 dark:text-zinc-500 font-bold">1514</span>
          <input
            type="range"
            aria-label={fl('year_slider_aria')}
            min={1514}
            max={1866}
            step={1}
            value={playbackYear}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              setPlaybackYear(val);
              if (onYearChange) onYearChange(val);
            }}
            className="w-full accent-[#C2410C] h-2 bg-[#E8DFCE] dark:bg-zinc-800 rounded-lg cursor-pointer"
          />
          <span className="text-xs font-mono text-stone-500 dark:text-zinc-500 font-bold">1866</span>
        </div>

        {/* Mortality Rate Visual Legend */}
        <div className="flex items-center gap-4 text-2xs font-mono text-stone-500 dark:text-zinc-400 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
            <span className="text-stone-600 dark:text-zinc-400 font-semibold">{fl('leg_low')}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="text-stone-600 dark:text-zinc-400 font-semibold">12–15%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600" />
            <span className="text-stone-600 dark:text-zinc-400 font-semibold">{fl('leg_high')}</span>
          </div>
        </div>
      </div>

      {/* 4. Accessible Collapsible Tabular Route Summary */}
      <div className="px-4 pb-3 bg-parchment-warm dark:bg-zinc-900 border-t border-parchment-sand/60 dark:border-zinc-800/60">
        <ChartAccessibleTable
          caption={fl('tbl_caption').replace(
            '{scope}',
            destinationFilter === 'all' ? fl('tbl_all') : fl(CORRIDOR_LABEL_KEY[destinationFilter])
          )}
          summaryLabel={fl('tbl_summary')}
          headers={[
            fl('tbl_col_embark_reg'),
            tOr('slave_trade.destination_label', 'Destination'),
            tOr('slave_trade.embarked_label', 'Embarked'),
            tOr('slave_trade.disembarked_label', 'Disembarked'),
            tOr('slave_trade.col_mortality_short', 'Avg. Mortality'),
          ]}
          rows={filteredRoutes.map((route) => [
            localizeFlowRegion(route.sourceRegion, fl),
            localizeFlowRegion(route.targetRegion, fl),
            fmtNum(route.embarkedCount),
            fmtNum(route.disembarkedCount),
            `${route.avgMortalityRate.toFixed(1)}%`,
          ])}
        />
      </div>
    </div>
  );
};

export default AtlanticFlowMap;
