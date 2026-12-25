import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import { Activity, Info, Skull, Thermometer, Wind } from 'lucide-react';
import type { SeasonalWindRegime } from '../../data/archivalCartographyData';
import type { SeasonalHydrodynamicMetrics } from '../../services/oceanHydrodynamicsService';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import { HARMATTAN_INTENSITY_KEY, translateEditorialLookup } from '../../data/countryMetadataI18n';

export interface StreamlineInfoDrawersProps {
  streamlineDrawer: 'none' | 'diagnostics' | 'corridors' | 'commentary' | 'legend';
  streamlinesTheme: 'dark' | 'light';
  activeSeason: SeasonalWindRegime;
  activeHydroMetrics?: SeasonalHydrodynamicMetrics;
}

export const StreamlineInfoDrawers: React.FC<StreamlineInfoDrawersProps> = ({
  streamlineDrawer,
  streamlinesTheme,
  activeSeason,
  activeHydroMetrics,
}) => {
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');

  const isLight = streamlinesTheme === 'light';
  const daysTransitLabel = tOr('cartography.days_transit', 'days transit');

  return (
    <AnimatePresence mode="wait">
      {streamlineDrawer === 'diagnostics' && (
        <m.div
          key="panel-diagnostics"
          initial={{ opacity: 0, height: 0, y: -6 }}
          animate={{ opacity: 1, height: 'auto', y: 0 }}
          exit={{ opacity: 0, height: 0, y: -6 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={`overflow-hidden pt-2.5 border-t text-xs font-sans ${isLight ? 'border-stone-300' : 'border-slate-800'}`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 font-sans">
            {/* 1. Wind Field */}
            <div className={`p-3.5 rounded-xl border-2 flex flex-col justify-between ${
              isLight ? 'bg-white border-cyan-500 text-stone-950 shadow-sm' : 'bg-slate-900 border-cyan-400 text-white shadow-sm'
            }`}>
              <div>
                <div className={`text-xs uppercase tracking-wider font-black flex items-center gap-1.5 font-sans ${
                  isLight ? 'text-stone-950' : 'text-cyan-300'
                }`}>
                  <Wind className={`w-4 h-4 ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`} />
                  {tOr('cartography.wind_field', 'Wind Field & Regime')}
                </div>
                <div className={`font-serif font-black text-xl sm:text-2xl mt-1 tracking-tight ${
                  isLight ? 'text-stone-950' : 'text-white'
                }`}>{activeHydroMetrics?.tastCorrelations.windSpeedDisplay ?? '—'}</div>
              </div>
              <div className={`text-xs font-bold mt-1.5 font-sans leading-relaxed ${
                isLight ? 'text-stone-900' : 'text-slate-200'
              }`}>{activeHydroMetrics?.tastCorrelations.windName ?? '—'}</div>
            </div>

            {/* 2. Hold Microclimate */}
            <div className={`p-3.5 rounded-xl border-2 flex flex-col justify-between ${
              isLight ? 'bg-white border-amber-500 text-stone-950 shadow-sm' : 'bg-slate-900 border-amber-400 text-white shadow-sm'
            }`}>
              <div>
                <div className={`text-xs uppercase tracking-wider font-black flex items-center gap-1.5 font-sans ${
                  isLight ? 'text-stone-950' : 'text-amber-300'
                }`}>
                  <Thermometer className={`w-4 h-4 ${isLight ? 'text-amber-700' : 'text-amber-400'}`} />
                  {tOr('cartography.hold_microclimate', 'Hold Microclimate & Temp')}
                </div>
                <div className={`font-serif font-black text-xl sm:text-2xl mt-1 tracking-tight ${
                  isLight ? 'text-stone-950' : 'text-white'
                }`}>{activeHydroMetrics?.tastCorrelations.holdTemperature ?? '—'}</div>
              </div>
              <div className={`text-xs font-bold mt-1.5 font-sans leading-relaxed ${
                isLight ? 'text-stone-900' : 'text-slate-200'
              }`}>{tOr('cartography.thermal_stress', 'Severe below-deck thermal stress')}</div>
            </div>

            {/* 3. Middle Passage Mortality Rate */}
            <div className={`p-3.5 rounded-xl border-2 flex flex-col justify-between ${
              isLight ? 'bg-white border-rose-500 text-stone-950 shadow-sm' : 'bg-slate-900 border-rose-400 text-white shadow-sm'
            }`}>
              <div>
                <div className={`text-xs uppercase tracking-wider font-black flex items-center gap-1.5 font-sans ${
                  isLight ? 'text-stone-950' : 'text-rose-300'
                }`}>
                  <Skull className={`w-4 h-4 ${isLight ? 'text-rose-700' : 'text-rose-400'}`} />
                  {tOr('cartography.mortality_rate', 'Middle Passage Mortality Rate')}
                </div>
                <div className={`font-serif font-black text-xl sm:text-2xl mt-1 tracking-tight ${
                  isLight ? 'text-stone-950' : 'text-white'
                }`}>{activeHydroMetrics?.tastCorrelations.mortalityRate ?? '—'}</div>
              </div>
              <div className={`text-xs font-bold mt-1.5 font-sans leading-relaxed ${
                isLight ? 'text-stone-900' : 'text-slate-200'
              }`}>{tOr('cartography.share_departures', 'Share of departures')}: {activeHydroMetrics?.tastCorrelations.departureShare ?? '—'}</div>
            </div>

            {/* 4. Epidemiological Determinism */}
            <div className={`p-3.5 rounded-xl border-2 flex flex-col justify-between ${
              isLight ? 'bg-white border-stone-400 text-stone-950 shadow-sm' : 'bg-slate-900 border-slate-600 text-white shadow-sm'
            }`}>
              <div>
                <div className={`text-xs uppercase tracking-wider font-black flex items-center gap-1.5 font-sans ${
                  isLight ? 'text-stone-950' : 'text-cyan-300'
                }`}>
                  <Info className={`w-4 h-4 ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`} />
                  {tOr('cartography.epidemiological_determinism', 'Epidemiological Determinism')}
                </div>
              </div>
              <p className={`text-xs leading-relaxed mt-1.5 font-sans font-semibold ${
                isLight ? 'text-stone-950' : 'text-slate-100'
              }`}>
                {activeHydroMetrics?.tastCorrelations.climateImpactNote ?? ''}
              </p>
            </div>
          </div>
        </m.div>
      )}

      {streamlineDrawer === 'corridors' && (
        <m.div
          key="panel-corridors"
          initial={{ opacity: 0, height: 0, y: -6 }}
          animate={{ opacity: 1, height: 'auto', y: 0 }}
          exit={{ opacity: 0, height: 0, y: -6 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={`overflow-hidden pt-2.5 border-t text-xs font-sans ${isLight ? 'border-stone-300' : 'border-slate-800'}`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-sans">
            {/* Corridor 1 */}
            <div className={`p-4 rounded-xl border-2 flex flex-col justify-between ${
              isLight ? 'bg-white border-cyan-500 text-stone-950 shadow-sm' : 'bg-slate-900 border-cyan-400 text-white shadow-sm'
            }`}>
              <div className="flex items-start justify-between gap-2">
                <span className={`text-xs font-sans uppercase font-black tracking-wide ${
                  isLight ? 'text-stone-950' : 'text-cyan-300'
                }`}>{tOr('cartography.corridor_1', 'Senegambia ➔ Caribbean')}</span>
                <span className={`text-2xl sm:text-3xl font-serif font-black leading-none shrink-0 ${
                  isLight ? 'text-stone-400' : 'text-slate-500'
                }`}>01</span>
              </div>
              <div className={`text-3xl sm:text-4xl font-serif font-black my-2 tracking-tight ${
                isLight ? 'text-cyan-950' : 'text-cyan-200'
              }`}>
                {activeSeason.transatlanticPassageDurationDays.senegambiaToCaribbean} <span className={`text-xs font-sans font-black uppercase tracking-wider ${
                  isLight ? 'text-stone-700' : 'text-cyan-400'
                }`}>{daysTransitLabel}</span>
              </div>
              <div className={`text-xs font-sans font-bold pt-1.5 border-t ${
                isLight ? 'border-stone-200 text-stone-900' : 'border-slate-800 text-slate-200'
              }`}>{tOr('cartography.corridor_1_sub', 'Canary Current + NE Trades')}</div>
            </div>

            {/* Corridor 2 */}
            <div className={`p-4 rounded-xl border-2 flex flex-col justify-between ${
              isLight ? 'bg-white border-amber-500 text-stone-950 shadow-sm' : 'bg-slate-900 border-amber-400 text-white shadow-sm'
            }`}>
              <div className="flex items-start justify-between gap-2">
                <span className={`text-xs font-sans uppercase font-black tracking-wide ${
                  isLight ? 'text-stone-950' : 'text-amber-300'
                }`}>{tOr('cartography.corridor_2', 'Benin ➔ Bahia')}</span>
                <span className={`text-2xl sm:text-3xl font-serif font-black leading-none shrink-0 ${
                  isLight ? 'text-stone-400' : 'text-slate-500'
                }`}>02</span>
              </div>
              <div className={`text-3xl sm:text-4xl font-serif font-black my-2 tracking-tight ${
                isLight ? 'text-amber-950' : 'text-amber-200'
              }`}>
                {activeSeason.transatlanticPassageDurationDays.bightOfBeninToBahia} <span className={`text-xs font-sans font-black uppercase tracking-wider ${
                  isLight ? 'text-stone-700' : 'text-amber-400'
                }`}>{daysTransitLabel}</span>
              </div>
              <div className={`text-xs font-sans font-bold pt-1.5 border-t ${
                isLight ? 'border-stone-200 text-stone-900' : 'border-slate-800 text-slate-200'
              }`}>{tOr('cartography.corridor_2_sub', 'Equatorial Flow Vector')}</div>
            </div>

            {/* Corridor 3 */}
            <div className={`p-4 rounded-xl border-2 flex flex-col justify-between ${
              isLight ? 'bg-white border-emerald-600 text-stone-950 shadow-sm' : 'bg-slate-900 border-emerald-400 text-white shadow-sm'
            }`}>
              <div className="flex items-start justify-between gap-2">
                <span className={`text-xs font-sans uppercase font-black tracking-wide ${
                  isLight ? 'text-stone-950' : 'text-emerald-300'
                }`}>{tOr('cartography.corridor_3', 'Angola ➔ Rio (Fastest)')}</span>
                <span className={`text-2xl sm:text-3xl font-serif font-black leading-none shrink-0 ${
                  isLight ? 'text-stone-400' : 'text-slate-500'
                }`}>03</span>
              </div>
              <div className={`text-3xl sm:text-4xl font-serif font-black my-2 tracking-tight ${
                isLight ? 'text-emerald-950' : 'text-emerald-200'
              }`}>
                {activeSeason.transatlanticPassageDurationDays.angolaToRioDeJaneiro} <span className={`text-xs font-sans font-black uppercase tracking-wider ${
                  isLight ? 'text-stone-700' : 'text-emerald-400'
                }`}>{daysTransitLabel}</span>
              </div>
              <div className={`text-xs font-sans font-bold pt-1.5 border-t ${
                isLight ? 'border-stone-200 text-stone-900' : 'border-slate-800 text-slate-200'
              }`}>{tOr('cartography.corridor_3_sub', 'South Atlantic Gyre Conveyor')}</div>
            </div>

            {/* Corridor 4 */}
            <div className={`p-4 rounded-xl border-2 flex flex-col justify-between ${
              isLight ? 'bg-white border-rose-500 text-stone-950 shadow-sm' : 'bg-slate-900 border-rose-400 text-white shadow-sm'
            }`}>
              <div className="flex items-start justify-between gap-2">
                <span className={`text-xs font-sans uppercase font-black tracking-wide ${
                  isLight ? 'text-stone-950' : 'text-rose-300'
                }`}>{tOr('cartography.corridor_4', 'Mozambique ➔ Brazil')}</span>
                <span className={`text-2xl sm:text-3xl font-serif font-black leading-none shrink-0 ${
                  isLight ? 'text-stone-400' : 'text-slate-500'
                }`}>04</span>
              </div>
              <div className={`text-3xl sm:text-4xl font-serif font-black my-2 tracking-tight ${
                isLight ? 'text-rose-950' : 'text-rose-200'
              }`}>
                {activeSeason.transatlanticPassageDurationDays.mozambiqueToBrazil} <span className={`text-xs font-sans font-black uppercase tracking-wider ${
                  isLight ? 'text-stone-700' : 'text-rose-400'
                }`}>{daysTransitLabel}</span>
              </div>
              <div className={`text-xs font-sans font-bold pt-1.5 border-t ${
                isLight ? 'border-stone-200 text-stone-900' : 'border-slate-800 text-slate-200'
              }`}>{tOr('cartography.corridor_4_sub', 'Indian Ocean Cape Rounding')}</div>
            </div>
          </div>
        </m.div>
      )}

      {streamlineDrawer === 'commentary' && (
        <m.div
          key="panel-commentary"
          initial={{ opacity: 0, height: 0, y: -6 }}
          animate={{ opacity: 1, height: 'auto', y: 0 }}
          exit={{ opacity: 0, height: 0, y: -6 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={`overflow-hidden pt-2.5 border-t text-xs font-sans ${isLight ? 'border-stone-300' : 'border-slate-800'}`}
        >
          <div className={`p-4 rounded-xl border-2 flex flex-col md:flex-row items-start md:items-center justify-between gap-3.5 ${
            isLight ? 'bg-white border-stone-400 text-stone-950 shadow-sm' : 'bg-slate-900 border-cyan-400 text-white shadow-sm'
          }`}>
            <div className="space-y-1">
              <div className={`text-xs sm:text-sm uppercase font-black flex items-center gap-2 font-sans ${
                isLight ? 'text-stone-950' : 'text-cyan-300'
              }`}>
                <Activity className={`w-4 h-4 ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`} />
                {tOr('cartography.circulation_dynamics', 'Prevailing Circulation Dynamics & Hydrodynamic Determinism')}
              </div>
              <p className={`text-xs sm:text-sm leading-relaxed max-w-4xl font-semibold font-sans ${
                isLight ? 'text-stone-950' : 'text-slate-100'
              }`}>
                {activeHydroMetrics?.dominantVectorNote ?? ''}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <span className={`text-xs font-mono font-black uppercase tracking-wide ${
                isLight ? 'text-stone-900' : 'text-cyan-300'
              }`}>
                {ed('streamline.harmattan_label')} {translateEditorialLookup(HARMATTAN_INTENSITY_KEY, activeSeason.harmattanIntensity, ed)}
              </span>
            </div>
          </div>
        </m.div>
      )}

      {streamlineDrawer === 'legend' && (
        <m.div
          key="panel-legend"
          initial={{ opacity: 0, height: 0, y: -6 }}
          animate={{ opacity: 1, height: 'auto', y: 0 }}
          exit={{ opacity: 0, height: 0, y: -6 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className={`overflow-hidden pt-2.5 border-t text-xs font-sans ${isLight ? 'border-stone-300' : 'border-slate-800'}`}
        >
          <div className={`flex flex-col md:flex-row items-start md:items-center justify-between gap-3 p-3.5 rounded-xl border-2 ${
            isLight ? 'bg-white border-stone-400 text-stone-950 shadow-sm' : 'bg-slate-900 border-slate-600 text-white shadow-sm'
          }`}>
            <div className="flex flex-wrap items-center gap-4 text-xs font-sans">
              <span className="flex items-center gap-1.5">
                <span className={`w-3.5 h-3.5 rounded-full border-2 ${isLight ? 'bg-white border-stone-900 shadow-sm' : 'bg-white border-slate-400 shadow-[0_0_8px_rgba(255,255,255,0.9)]'}`} />
                <strong className={isLight ? 'text-stone-950 font-black' : 'text-white font-black'}>{tOr('cartography.legend_trade_winds', 'Trade Winds (White Arrows)')}:</strong>
                <span className={isLight ? 'text-stone-900 font-bold' : 'text-slate-200 font-bold'}>{tOr('cartography.legend_atm_vectors', 'Atmospheric Vectors')}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className={`w-3.5 h-3.5 rounded-full ${isLight ? 'bg-cyan-600' : 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]'}`} />
                <strong className={isLight ? 'text-stone-950 font-black' : 'text-white font-black'}>{tOr('cartography.legend_cold_swell', 'Cold Upwelling Swell')}:</strong>
                <span className={isLight ? 'text-stone-900 font-bold' : 'text-slate-200 font-bold'}>{tOr('cartography.legend_canary_benguela', 'Canary & Benguela')}</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className={`w-3.5 h-3.5 rounded-full ${isLight ? 'bg-amber-600' : 'bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.9)]'}`} />
                <strong className={isLight ? 'text-stone-950 font-black' : 'text-white font-black'}>{tOr('cartography.legend_warm_eq', 'Warm Equatorial Currents')}:</strong>
                <span className={isLight ? 'text-stone-900 font-bold' : 'text-slate-200 font-bold'}>{tOr('cartography.legend_guinea_seq', 'Guinea & South Eq.')}</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-bold font-sans">
              <span className={isLight ? 'text-stone-900' : 'text-slate-200'}>{ed('streamline.itcz_label')} <strong className={isLight ? 'text-cyan-950 font-black' : 'text-cyan-300 font-black'}>{activeSeason.itczPosition}</strong></span>
              <span>•</span>
              <span className={isLight ? 'text-stone-900' : 'text-slate-200'}>{ed('streamline.harmattan_label')} <strong className={isLight ? 'text-amber-950 font-black' : 'text-amber-300 font-black'}>{translateEditorialLookup(HARMATTAN_INTENSITY_KEY, activeSeason.harmattanIntensity, ed)}</strong></span>
            </div>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
};

export default StreamlineInfoDrawers;
