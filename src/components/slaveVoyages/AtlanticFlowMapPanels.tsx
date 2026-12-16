import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  Compass,
  MapPin,
  Navigation,
  RotateCcw,
  Snowflake,
  Sprout,
  Sun,
  Waves,
  Wind,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { RegionalRouteFlow } from '../../data/slaveVoyagesTypes';
import {
  mapCalendarSeasonToHydro,
  SEASONAL_HYDRO_METRICS,
} from '../../services/oceanHydrodynamicsService';
import type {
  CoastalAnchorNode,
  FlowSeasonId,
  TradeWindVector,
} from './atlanticFlowMapConfig';

interface AtlanticFlowMapHudProps {
  zoomPercent: number;
  isSeasonalityActive: boolean;
  stepZoom: (factor: number) => void;
  resetViewBox: () => void;
  selectedRoute: RegionalRouteFlow | null | undefined;
  hoveredRoute: RegionalRouteFlow | null;
  hoveredNode: CoastalAnchorNode | null;
  hoveredWind: TradeWindVector | null;
}

export const AtlanticFlowMapHud: React.FC<AtlanticFlowMapHudProps> = ({
  zoomPercent,
  isSeasonalityActive,
  stepZoom,
  resetViewBox,
  selectedRoute,
  hoveredRoute,
  hoveredNode,
  hoveredWind,
}) => (
  <>
    {/* Floating Pan/Zoom Controls Overlay (crisp surface without backdrop-blur during pan/zoom) */}
    <div
      role="toolbar"
      aria-label="Flow map zoom controls"
      onMouseDown={(e) => e.stopPropagation()}
      className={`absolute bottom-4 z-20 flex items-center gap-0.5 p-1 rounded-xl bg-white/95 dark:bg-zinc-900/95 border border-parchment-sand dark:border-zinc-700 shadow-lg transition-[right] duration-200 ${
        isSeasonalityActive ? 'right-4 sm:right-[406px] md:right-[436px]' : 'right-4'
      }`}
    >
      <button
        type="button"
        onClick={() => stepZoom(0.75)}
        aria-label="Zoom In"
        title="Zoom In (+)"
        className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-800 text-stone-900 dark:text-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
      >
        <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
      <span className="text-2xs font-mono font-bold px-1.5 text-stone-600 dark:text-zinc-300 tabular-nums min-w-[40px] text-center">
        {zoomPercent}%
      </span>
      <button
        type="button"
        onClick={() => stepZoom(1.33)}
        aria-label="Zoom Out"
        title="Zoom Out (-)"
        className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-800 text-stone-900 dark:text-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
      >
        <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
      <div className="w-px h-3.5 bg-parchment-sand dark:bg-zinc-700 mx-0.5" />
      <button
        type="button"
        onClick={() => resetViewBox()}
        aria-label="Reset Flow Map View"
        title="Reset View (0)"
        className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-800 text-stone-900 dark:text-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
      >
        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>

    <div className="sr-only" aria-live="polite">
      {`Atlantic Flow Map viewport at ${zoomPercent}% zoom.${
        selectedRoute
          ? ` Active route: ${selectedRoute.sourceRegion} to ${selectedRoute.targetRegion}, ${selectedRoute.avgMortalityRate.toFixed(1)}% average mortality.`
          : ''
      }`}
    </div>

    {/* Floating Route Inspection Tooltip */}
    {hoveredRoute && (
      <div className="absolute top-4 left-4 max-w-xs p-3.5 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-parchment-sand dark:border-zinc-700 shadow-2xl space-y-1.5 pointer-events-none text-left z-20">
        <div className="flex items-center justify-between text-xs font-mono font-bold text-orange-700 dark:text-emerald-400">
          <span>{hoveredRoute.sourceRegion}</span>
          <span>➔ {hoveredRoute.targetRegion}</span>
        </div>
        <div className="text-xs space-y-1 text-stone-600 dark:text-zinc-300 font-mono">
          <div className="flex justify-between">
            <span>Embarked:</span>
            <strong className="text-stone-900 dark:text-zinc-100">{(hoveredRoute.embarkedCount / 1000).toFixed(0)}k</strong>
          </div>
          <div className="flex justify-between">
            <span>Disembarked:</span>
            <strong className="text-stone-900 dark:text-zinc-100">{(hoveredRoute.disembarkedCount / 1000).toFixed(0)}k</strong>
          </div>
          <div className="flex justify-between">
            <span>Mortality:</span>
            <strong className={hoveredRoute.avgMortalityRate > 15 ? 'text-rose-600 font-black' : 'text-amber-600'}>
              {hoveredRoute.avgMortalityRate.toFixed(1)}%
            </strong>
          </div>
        </div>
      </div>
    )}

    {/* Floating Port Inspection Tooltip */}
    {hoveredNode && !hoveredRoute && (
      <div className="absolute top-4 left-4 max-w-xs p-3.5 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-parchment-sand dark:border-zinc-700 shadow-2xl space-y-1 pointer-events-none text-left z-20">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#0284C7] dark:text-sky-400 font-mono">
          <MapPin className="w-3.5 h-3.5" />
          <span>{hoveredNode.name}</span>
        </div>
        <p className="text-2xs text-stone-600 dark:text-zinc-300 font-mono">Region: {hoveredNode.region}</p>
        <p className="text-2xs text-orange-700 dark:text-amber-400 font-mono font-bold">Historical Volume: {hoveredNode.volume}</p>
      </div>
    )}

    {/* Floating Trade Wind Tooltip */}
    {hoveredWind && !hoveredRoute && !hoveredNode && (
      <div className="absolute top-4 right-4 max-w-xs p-3 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-[#38BDF8] dark:border-sky-600/40 shadow-2xl space-y-1 pointer-events-none text-left z-20">
        <div className="flex items-center gap-1.5 text-[#0369A1] dark:text-sky-400 text-xs font-bold font-mono">
          <Wind className="w-4 h-4" />
          <span>{hoveredWind.name}</span>
        </div>
        <p className="text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">{hoveredWind.description}</p>
      </div>
    )}
  </>
);

interface AtlanticFlowSeasonalityDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedSeason: FlowSeasonId;
  onSelectSeason: (season: FlowSeasonId) => void;
  showTradeWinds: boolean;
  onToggleTradeWinds: () => void;
  selectedRoute: RegionalRouteFlow | null | undefined;
  onNavigateToCartography?: () => void;
}

const SEASON_PICKER_OPTIONS: ReadonlyArray<{
  id: FlowSeasonId;
  label: string;
  desc: string;
  icon: typeof Sun;
}> = [
  { id: 'summer', label: 'Summer', desc: 'Jun–Aug', icon: Sun },
  { id: 'autumn', label: 'Autumn', desc: 'Sept–Nov', icon: Wind },
  { id: 'winter', label: 'Winter', desc: 'Dec–Feb', icon: Snowflake },
  { id: 'spring', label: 'Spring', desc: 'Mar–May', icon: Sprout },
];

export const AtlanticFlowSeasonalityDrawer: React.FC<AtlanticFlowSeasonalityDrawerProps> = ({
  isOpen,
  onClose,
  selectedSeason,
  onSelectSeason,
  showTradeWinds,
  onToggleTradeWinds,
  selectedRoute,
  onNavigateToCartography,
}) => {
  const hydroMetrics = SEASONAL_HYDRO_METRICS[mapCalendarSeasonToHydro(selectedSeason)];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-stone-900/45 z-20 sm:hidden cursor-pointer"
            aria-hidden="true"
          />

          <m.aside
            id="route-seasonality-simulator-panel"
            role="region"
            aria-label="Route Seasonality Simulator Panel"
            initial={{ x: '100%', opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="absolute top-0 right-0 bottom-0 w-full sm:w-[390px] md:w-[420px] bg-parchment-warm dark:bg-zinc-900 border-l border-parchment-sand dark:border-zinc-800 shadow-2xl z-30 flex flex-col text-left overflow-hidden"
          >
            <div className="p-4 border-b border-parchment-sand dark:border-zinc-800 flex items-center justify-between gap-3 bg-white/80 dark:bg-zinc-950/80 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-400 shrink-0 border border-orange-200 dark:border-orange-900/50">
                  <Wind className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-extrabold text-xs text-stone-900 dark:text-zinc-100 uppercase tracking-wider truncate">
                    Route Seasonality Simulator
                  </h4>
                  <p className="text-3xs text-stone-500 dark:text-zinc-400 truncate">
                    Middle Passage meteorological dynamics
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="hidden sm:inline-block text-4xs font-mono px-1.5 py-0.5 rounded-md bg-stone-200/70 dark:bg-zinc-800 text-stone-600 dark:text-zinc-400 border border-stone-300 dark:border-zinc-700">
                  Esc
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Seasonality Simulator"
                  className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 space-y-4 text-left overflow-y-auto max-h-full scrollbar-thin flex-1">
              <div className="space-y-1.5">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                  Select Departure Season:
                </span>
                <div className="grid grid-cols-2 gap-1.5 text-xs font-semibold">
                  {SEASON_PICKER_OPTIONS.map((season) => {
                    const SeasonIcon = season.icon;
                    return (
                      <button
                        key={season.id}
                        type="button"
                        onClick={() => onSelectSeason(season.id)}
                        className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                          selectedSeason === season.id
                            ? 'bg-amber-100 dark:bg-amber-950/40 border-amber-500 text-amber-900 dark:text-amber-200'
                            : 'bg-white dark:bg-zinc-800 border-parchment-sand dark:border-zinc-700 hover:bg-parchment-warm dark:hover:bg-zinc-750 text-stone-900 dark:text-white'
                        }`}
                      >
                        <p className="font-bold text-2xs flex items-center gap-1.5">
                          <SeasonIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{season.label}</span>
                        </p>
                        <p className="text-4xs text-stone-500 dark:text-zinc-400 font-mono">{season.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-zinc-950 border border-parchment-sand dark:border-zinc-800">
                <span className="text-xs font-mono font-semibold text-stone-600 dark:text-zinc-300">
                  Overlay Trade Winds
                </span>
                <button
                  type="button"
                  onClick={onToggleTradeWinds}
                  className={`px-2 py-1 rounded-md text-3xs font-mono font-bold border transition-all cursor-pointer ${
                    showTradeWinds
                      ? 'bg-[#DCFCE7] dark:bg-emerald-950 border-emerald-500 text-emerald-800 dark:text-emerald-300'
                      : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-500'
                  }`}
                >
                  {showTradeWinds ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="p-3 rounded-2xl bg-white dark:bg-zinc-950 border border-parchment-sand dark:border-zinc-800 space-y-2.5">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                  Active Meteorological State:
                </span>

                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-stone-900 dark:text-zinc-200">
                    {selectedSeason === 'summer' && 'Steady Northeast Trade Winds'}
                    {selectedSeason === 'autumn' && 'Doldrums & Hurricane Season'}
                    {selectedSeason === 'winter' && 'Accelerated Winter Northeast Trades'}
                    {selectedSeason === 'spring' && 'Moderate Equinoctial Winds'}
                  </p>
                  <p className="text-3xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                    {selectedSeason === 'summer' && 'High-humidity trade winds power stable westward drifts, with warm temperature profiles elevating disease risk in holding spaces.'}
                    {selectedSeason === 'autumn' && 'Frequent windless calms (doldrums) stall ships in the horse latitudes for weeks, while severe tropical hurricanes threaten catastrophic loss.'}
                    {selectedSeason === 'winter' && 'Powerful, cold, persistent trade winds accelerate transit speeds significantly, drastically lowering days spent at sea.'}
                    {selectedSeason === 'spring' && 'Winds are steady but mild; standard current flows present moderate navigation windows across both Hemispheres.'}
                  </p>
                </div>

                <div className="pt-2 border-t border-parchment-sand dark:border-zinc-800 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-4xs text-stone-500 dark:text-zinc-500 font-mono uppercase">Wind Speed</p>
                    <p className="font-extrabold text-amber-600">
                      {selectedSeason === 'summer' && '1.0x (Standard)'}
                      {selectedSeason === 'autumn' && '0.55x (Calms)'}
                      {selectedSeason === 'winter' && '1.55x (Strong)'}
                      {selectedSeason === 'spring' && '0.95x (Moderate)'}
                    </p>
                  </div>
                  <div>
                    <p className="text-4xs text-stone-500 dark:text-zinc-500 font-mono uppercase">Holding Temp</p>
                    <p className="font-extrabold text-rose-600">
                      {selectedSeason === 'summer' && 'Very Hot (31°C)'}
                      {selectedSeason === 'autumn' && 'Extreme Heat (34°C)'}
                      {selectedSeason === 'winter' && 'Cooler (24°C)'}
                      {selectedSeason === 'spring' && 'Warm (28°C)'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-parchment-warm dark:bg-zinc-950 border border-parchment-sand dark:border-zinc-800 space-y-3">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-zinc-400 flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Simulated Voyage Dossier</span>
                </span>

                {selectedRoute ? (
                  <div className="space-y-3">
                    <div className="text-xs font-bold text-stone-900 dark:text-zinc-200">
                      {selectedRoute.sourceRegion} ➔ {selectedRoute.targetRegion}
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-2xs font-medium text-stone-500 dark:text-zinc-400">
                        <span>Simulated Transit:</span>
                        <span className="font-bold text-stone-900 dark:text-zinc-200">
                          {Math.round(62 * (
                            selectedSeason === 'summer' ? 1.0 :
                            selectedSeason === 'autumn' ? 1.3 :
                            selectedSeason === 'winter' ? 0.8 : 1.15
                          ))} Days
                        </span>
                      </div>
                      <div className="w-full bg-[#E8DFCE] dark:bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            selectedSeason === 'winter' ? 'bg-emerald-500 w-[40%]' :
                            selectedSeason === 'autumn' ? 'bg-rose-500 w-[95%]' : 'bg-amber-500 w-[65%]'
                          }`}
                        />
                      </div>
                      <p className="text-4xs text-right text-stone-500 dark:text-zinc-500 italic">
                        {selectedSeason === 'winter' && 'Fast winter transit reduces risk'}
                        {selectedSeason === 'autumn' && 'Trapped in calms; severe rations crisis'}
                        {selectedSeason === 'summer' && 'Standard summer middle passage duration'}
                        {selectedSeason === 'spring' && 'Typical spring navigation time'}
                      </p>
                    </div>

                    <div className="p-2 rounded-xl bg-[#FDFBF7] dark:bg-zinc-900 border border-parchment-sand dark:border-zinc-800 text-xs">
                      <p className="text-4xs text-stone-500 dark:text-zinc-500 font-mono uppercase">Expected Mortality Gradient</p>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className={`text-lg font-black ${
                          selectedSeason === 'winter' ? 'text-emerald-600' :
                          selectedSeason === 'autumn' ? 'text-rose-600' : 'text-amber-600'
                        }`}>
                          {(selectedRoute.avgMortalityRate + (
                            selectedSeason === 'summer' ? 0.5 :
                            selectedSeason === 'autumn' ? 4.0 :
                            selectedSeason === 'winter' ? -1.8 : 1.0
                          )).toFixed(1)}%
                        </span>
                        <span className="text-3xs text-stone-500 dark:text-zinc-500">
                          (Baseline: {selectedRoute.avgMortalityRate}%)
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-2xs text-stone-500 dark:text-zinc-500 italic">
                    Hover or click any transatlantic flow arc to inspect simulated crossing durations and mortality gradients under the active meteorological forces.
                  </p>
                )}
              </div>

              <div className="p-3 rounded-2xl bg-white dark:bg-zinc-950 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-3xs font-mono font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 flex items-center gap-1.5">
                    <Waves className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 motion-safe:animate-pulse" />
                    <span>Hydrodynamic Stream Engine</span>
                  </span>
                  <span className="text-3xs font-mono text-cyan-800 dark:text-cyan-300 font-bold">
                    {hydroMetrics.quarterLabel.split(' ')[0]}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-3xs font-mono pt-1">
                  <div className="p-1.5 rounded-lg bg-parchment-warm dark:bg-zinc-900 border border-parchment-sand dark:border-zinc-800">
                    <span className="text-stone-500 dark:text-stone-400 block text-4xs">Wind Speed</span>
                    <strong className="text-cyan-800 dark:text-cyan-300 text-3xs leading-tight block">
                      {hydroMetrics.tastCorrelations.windSpeedDisplay}
                    </strong>
                  </div>
                  <div className="p-1.5 rounded-lg bg-parchment-warm dark:bg-zinc-900 border border-parchment-sand dark:border-zinc-800">
                    <span className="text-stone-500 dark:text-stone-400 block text-4xs">Hold Temp &amp; Sickness</span>
                    <strong className="text-rose-700 dark:text-rose-300 text-3xs leading-tight block">
                      {hydroMetrics.tastCorrelations.holdTemperature}
                    </strong>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-parchment-warm dark:bg-zinc-900 border border-parchment-sand dark:border-zinc-800 text-3xs font-mono space-y-1">
                  <div className="flex justify-between">
                    <span className="text-stone-500 dark:text-stone-400">Mortality Rate:</span>
                    <strong className="text-rose-600 dark:text-rose-400 font-bold">
                      {hydroMetrics.tastCorrelations.mortalityRate}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500 dark:text-stone-400">Trade Volume:</span>
                    <strong className="text-amber-700 dark:text-amber-300 font-bold">
                      {hydroMetrics.tastCorrelations.departureShare}
                    </strong>
                  </div>
                </div>

                <p className="text-3xs text-stone-600 dark:text-stone-400 leading-tight">
                  {hydroMetrics.tastCorrelations.climateImpactNote}
                </p>

                {onNavigateToCartography && (
                  <button
                    type="button"
                    onClick={onNavigateToCartography}
                    className="w-full mt-1.5 px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-2xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Open Cartography GIS Lab ➔</span>
                  </button>
                )}
              </div>
            </div>
          </m.aside>
        </>
      )}
    </AnimatePresence>
  );
};
