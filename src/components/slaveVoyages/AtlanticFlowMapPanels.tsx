import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  Compass,
  MapPin,
  Navigation,
  Snowflake,
  Sprout,
  Sun,
  Waves,
  Wind,
  X,
} from 'lucide-react';
import { ViewportZoomControls } from '../common/ViewportZoomControls';
import type { RegionalRouteFlow } from '../../data/slaveVoyagesTypes';
import {
  mapCalendarSeasonToHydro,
  SEASONAL_HYDRO_METRICS,
  useSeasonalHydroMetricsLoaded,
} from '../../services/oceanHydrodynamicsService';
import {
  localizeCoastalVolume,
  localizeFlowRegion,
  localizeTradeWindDesc,
  localizeTradeWindName,
  type CoastalAnchorNode,
  type FlowSeasonId,
  type TradeWindVector,
} from './atlanticFlowMapConfig';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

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
}) => {
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const fl = (k: string) => _er(`flw.${k}`);
  return (
  <>
    {/* Floating Pan/Zoom Controls Overlay (crisp surface without backdrop-blur during pan/zoom) */}
    <div
      role="toolbar"
      aria-label={tOr('slave_trade.flow_zoom_aria', 'Flow map zoom controls')}
      onMouseDown={(e) => e.stopPropagation()}
      className={`absolute bottom-4 z-20 flex items-center gap-0.5 p-1 rounded-xl bg-white/95 dark:bg-zinc-900/95 border border-parchment-sand dark:border-zinc-700 shadow-lg transition-[right] duration-200 ${
        isSeasonalityActive ? 'right-4 sm:right-[406px] md:right-[436px]' : 'right-4'
      }`}
    >
      <ViewportZoomControls
        zoomPercent={zoomPercent}
        onZoomIn={() => stepZoom(0.75)}
        onZoomOut={() => stepZoom(1.33)}
        onResetZoom={() => resetViewBox()}
        resetTitle={fl('reset_title')}
        resetAriaLabel={fl('reset_aria')}
        resetIcon="rotate-ccw"
        buttonClassName="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-800 text-stone-900 dark:text-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-700"
        percentClassName="text-2xs font-mono font-bold px-1.5 text-stone-600 dark:text-zinc-300 tabular-nums min-w-[40px] text-center"
        dividerClassName="w-px h-3.5 bg-parchment-sand dark:bg-zinc-700 mx-0.5"
      />
    </div>

    <div className="sr-only" aria-live="polite">
      {`${fl('live_zoom').replace('{pct}', String(zoomPercent))}${
        selectedRoute
          ? ` ${fl('live_route')
              .replace('{from}', localizeFlowRegion(selectedRoute.sourceRegion, fl))
              .replace('{to}', localizeFlowRegion(selectedRoute.targetRegion, fl))
              .replace('{mort}', selectedRoute.avgMortalityRate.toFixed(1))}`
          : ''
      }`}
    </div>

    {/* Floating Route Inspection Tooltip */}
    {hoveredRoute && (
      <div className="absolute top-4 left-4 max-w-xs p-3.5 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-parchment-sand dark:border-zinc-700 shadow-2xl space-y-1.5 pointer-events-none text-left z-20">
        <div className="flex items-center justify-between text-xs font-mono font-bold text-orange-700 dark:text-emerald-400">
          <span>{localizeFlowRegion(hoveredRoute.sourceRegion, fl)}</span>
          <span>➔ {localizeFlowRegion(hoveredRoute.targetRegion, fl)}</span>
        </div>
        <div className="text-xs space-y-1 text-stone-600 dark:text-zinc-300 font-mono">
          <div className="flex justify-between">
            <span>{tOr('slave_trade.embarked_label', 'Embarked')}:</span>
            <strong className="text-stone-900 dark:text-zinc-100">{(hoveredRoute.embarkedCount / 1000).toFixed(0)}k</strong>
          </div>
          <div className="flex justify-between">
            <span>{tOr('slave_trade.disembarked_label', 'Disembarked')}:</span>
            <strong className="text-stone-900 dark:text-zinc-100">{(hoveredRoute.disembarkedCount / 1000).toFixed(0)}k</strong>
          </div>
          <div className="flex justify-between">
            <span>{tOr('slave_trade.mortality_label', 'Mortality')}:</span>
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
        <p className="text-2xs text-stone-600 dark:text-zinc-300 font-mono">{tOr('common.region_label', 'Region')}: {localizeFlowRegion(hoveredNode.region, fl)}</p>
        <p className="text-2xs text-orange-700 dark:text-amber-400 font-mono font-bold">{tOr('cartography.historical_volume', 'Historical Volume')}: {localizeCoastalVolume(hoveredNode.volume, fl)}</p>
      </div>
    )}

    {/* Floating Trade Wind Tooltip */}
    {hoveredWind && !hoveredRoute && !hoveredNode && (
      <div className="absolute top-4 right-4 max-w-xs p-3 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-[#38BDF8] dark:border-sky-600/40 shadow-2xl space-y-1 pointer-events-none text-left z-20">
        <div className="flex items-center gap-1.5 text-[#0369A1] dark:text-sky-400 text-xs font-bold font-mono">
          <Wind className="w-4 h-4" />
          <span>{localizeTradeWindName(hoveredWind, fl)}</span>
        </div>
        <p className="text-xs text-stone-600 dark:text-zinc-300 leading-relaxed">{localizeTradeWindDesc(hoveredWind, fl)}</p>
      </div>
    )}
  </>
  );
};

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
  labelKey: string;
  descKey: string;
  icon: typeof Sun;
}> = [
  { id: 'summer', labelKey: 'season_summer', descKey: 'season_summer_mo', icon: Sun },
  { id: 'autumn', labelKey: 'season_autumn', descKey: 'season_autumn_mo', icon: Wind },
  { id: 'winter', labelKey: 'season_winter', descKey: 'season_winter_mo', icon: Snowflake },
  { id: 'spring', labelKey: 'season_spring', descKey: 'season_spring_mo', icon: Sprout },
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
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const ed = (k: string, f?: string) => _er(`slave_trade.${k}`, f);
  const hydroMetricsLoaded = useSeasonalHydroMetricsLoaded();
  const hydroKey = mapCalendarSeasonToHydro(selectedSeason);
  const hydroMetrics = hydroMetricsLoaded ? SEASONAL_HYDRO_METRICS[hydroKey] : SEASONAL_HYDRO_METRICS[hydroKey];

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
            aria-label={ed('seas_aria')}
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
                    {ed('seas_title')}
                  </h4>
                  <p className="text-3xs text-stone-500 dark:text-zinc-400 truncate">
                    {ed('seas_subtitle')}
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
                  aria-label={ed('seas_close_aria')}
                  className="p-1.5 rounded-lg text-stone-500 hover:text-stone-800 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-stone-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 space-y-4 text-left overflow-y-auto max-h-full scrollbar-thin flex-1">
              <div className="space-y-1.5">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                  {ed('seas_select_season')}:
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
                          <span>{ed(season.labelKey)}</span>
                        </p>
                        <p className="text-4xs text-stone-500 dark:text-zinc-400 font-mono">{ed(season.descKey)}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-zinc-950 border border-parchment-sand dark:border-zinc-800">
                <span className="text-xs font-mono font-semibold text-stone-600 dark:text-zinc-300">
                  {ed('seas_overlay_winds')}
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
                  {showTradeWinds ? tOr('common.on_caps', 'ON') : tOr('common.off_caps', 'OFF')}
                </button>
              </div>

              <div className="p-3 rounded-2xl bg-white dark:bg-zinc-950 border border-parchment-sand dark:border-zinc-800 space-y-2.5">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
                  {ed('seas_state_heading')}:
                </span>

                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-stone-900 dark:text-zinc-200">
                    {ed(`seas_${selectedSeason}_title`)}
                  </p>
                  <p className="text-3xs text-stone-600 dark:text-zinc-400 leading-relaxed">
                    {ed(`seas_${selectedSeason}_desc`)}
                  </p>
                </div>

                <div className="pt-2 border-t border-parchment-sand dark:border-zinc-800 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-4xs text-stone-500 dark:text-zinc-500 font-mono uppercase">{ed('seas_wind_speed')}</p>
                    <p className="font-extrabold text-amber-600">
                      {ed(`seas_${selectedSeason}_wind`)}
                    </p>
                  </div>
                  <div>
                    <p className="text-4xs text-stone-500 dark:text-zinc-500 font-mono uppercase">{ed('seas_hold_temp')}</p>
                    <p className="font-extrabold text-rose-600">
                      {ed(`seas_${selectedSeason}_temp`)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-parchment-warm dark:bg-zinc-950 border border-parchment-sand dark:border-zinc-800 space-y-3">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-zinc-400 flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{ed('seas_voyage_dossier')}</span>
                </span>

                {selectedRoute ? (
                  <div className="space-y-3">
                    <div className="text-xs font-bold text-stone-900 dark:text-zinc-200">
                      {localizeFlowRegion(selectedRoute.sourceRegion, (k) => _er(`flw.${k}`))} ➔ {localizeFlowRegion(selectedRoute.targetRegion, (k) => _er(`flw.${k}`))}
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-2xs font-medium text-stone-500 dark:text-zinc-400">
                        <span>{ed('seas_sim_transit')}:</span>
                        <span className="font-bold text-stone-900 dark:text-zinc-200">
                          {ed('seas_days').replace('{days}', String(Math.round(62 * (
                            selectedSeason === 'summer' ? 1.0 :
                            selectedSeason === 'autumn' ? 1.3 :
                            selectedSeason === 'winter' ? 0.8 : 1.15
                          ))))}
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
                        {ed(`seas_${selectedSeason}_note`)}
                      </p>
                    </div>

                    <div className="p-2 rounded-xl bg-[#FDFBF7] dark:bg-zinc-900 border border-parchment-sand dark:border-zinc-800 text-xs">
                      <p className="text-4xs text-stone-500 dark:text-zinc-500 font-mono uppercase">{ed('seas_mortality_grad')}</p>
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
                          {ed('seas_baseline').replace('{pct}', String(selectedRoute.avgMortalityRate))}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-2xs text-stone-500 dark:text-zinc-500 italic">
                    {ed('seas_empty_route')}
                  </p>
                )}
              </div>

              <div className="p-3 rounded-2xl bg-white dark:bg-zinc-950 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-3xs font-mono font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-400 flex items-center gap-1.5">
                    <Waves className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 motion-safe:animate-pulse" />
                    <span>{ed('seas_hydro_heading')}</span>
                  </span>
                  <span className="text-3xs font-mono text-cyan-800 dark:text-cyan-300 font-bold">
                    {hydroMetrics?.quarterLabel.split(' ')[0] ?? hydroKey.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-3xs font-mono pt-1">
                  <div className="p-1.5 rounded-lg bg-parchment-warm dark:bg-zinc-900 border border-parchment-sand dark:border-zinc-800">
                    <span className="text-stone-500 dark:text-stone-400 block text-4xs">{ed('seas_wind_speed')}</span>
                    <strong className="text-cyan-800 dark:text-cyan-300 text-3xs leading-tight block">
                      {hydroMetrics?.tastCorrelations.windSpeedDisplay ?? '—'}
                    </strong>
                  </div>
                  <div className="p-1.5 rounded-lg bg-parchment-warm dark:bg-zinc-900 border border-parchment-sand dark:border-zinc-800">
                    <span className="text-stone-500 dark:text-stone-400 block text-4xs">{ed('seas_hold_sickness')}</span>
                    <strong className="text-rose-700 dark:text-rose-300 text-3xs leading-tight block">
                      {hydroMetrics?.tastCorrelations.holdTemperature ?? '—'}
                    </strong>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-parchment-warm dark:bg-zinc-900 border border-parchment-sand dark:border-zinc-800 text-3xs font-mono space-y-1">
                  <div className="flex justify-between">
                    <span className="text-stone-500 dark:text-stone-400">{ed('seas_mortality_rate')}:</span>
                    <strong className="text-rose-600 dark:text-rose-400 font-bold">
                      {hydroMetrics?.tastCorrelations.mortalityRate ?? '—'}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500 dark:text-stone-400">{ed('seas_trade_volume')}:</span>
                    <strong className="text-amber-700 dark:text-amber-300 font-bold">
                      {hydroMetrics?.tastCorrelations.departureShare ?? '—'}
                    </strong>
                  </div>
                </div>

                <p className="text-3xs text-stone-600 dark:text-stone-400 leading-tight">
                  {hydroMetrics?.tastCorrelations.climateImpactNote ?? ''}
                </p>

                {onNavigateToCartography && (
                  <button
                    type="button"
                    onClick={onNavigateToCartography}
                    className="w-full mt-1.5 px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-2xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>{ed('seas_open_gis')}</span>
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
