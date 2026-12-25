import React from 'react';
import { m } from 'motion/react';
import {
  Activity,
  Compass,
  Wind,
  Waves,
  Layers,
  Sparkles,
  Play,
  Pause,
} from 'lucide-react';
import {
  SEASONAL_WIND_REGIMES,
  SeasonalWindRegime,
} from '../../data/archivalCartographyData';
import type { TelemetryData } from './OceanCurrentParticleCanvas';
import { StreamlineInfoDrawers } from './StreamlineInfoDrawers';
import type { SeasonalHydrodynamicMetrics } from '../../services/oceanHydrodynamicsService';
import { useLocaleNamespace } from '../../i18n/LanguageContext';
import { HARMATTAN_INTENSITY_KEY, translateEditorialLookup } from '../../data/countryMetadataI18n';

export interface StreamlinesControlHudProps {
  streamlinesTheme: 'dark' | 'light';
  activeSeasonId: 'q1' | 'q2' | 'q3' | 'q4';
  setActiveSeasonId: (id: 'q1' | 'q2' | 'q3' | 'q4') => void;
  streamlineDrawer: 'none' | 'diagnostics' | 'corridors' | 'commentary' | 'legend';
  setStreamlineDrawer: React.Dispatch<React.SetStateAction<'none' | 'diagnostics' | 'corridors' | 'commentary' | 'legend'>>;
  speedMultiplier: number;
  setSpeedMultiplier: (speed: number) => void;
  particleDensity: 'low' | 'medium' | 'high';
  setParticleDensity: (density: 'low' | 'medium' | 'high') => void;
  showCurrents: boolean;
  setShowCurrents: React.Dispatch<React.SetStateAction<boolean>>;
  showWinds: boolean;
  setShowWinds: React.Dispatch<React.SetStateAction<boolean>>;
  isStreamlinesPlaying: boolean;
  setIsStreamlinesPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  activeSeason: SeasonalWindRegime;
  activeHydroMetrics?: SeasonalHydrodynamicMetrics;
  telemetry: TelemetryData | null;
  tOr: (key: string, fallback: string) => string;
}

export const StreamlinesControlHud: React.FC<StreamlinesControlHudProps> = ({
  streamlinesTheme,
  activeSeasonId,
  setActiveSeasonId,
  streamlineDrawer,
  setStreamlineDrawer,
  speedMultiplier,
  setSpeedMultiplier,
  particleDensity,
  setParticleDensity,
  showCurrents,
  setShowCurrents,
  showWinds,
  setShowWinds,
  isStreamlinesPlaying,
  setIsStreamlinesPlaying,
  activeSeason,
  activeHydroMetrics,
  telemetry,
  tOr,
}) => {
  const ed = useLocaleNamespace('editorial');
  return (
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
      <div className="flex flex-wrap items-center gap-2 shrink-0">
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
            title={tOr('cartography.toggle_indices_title', 'Toggle TAST Hydrodynamic Indices & Mortality Correlates')}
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
            title={tOr('cartography.toggle_corridors_title', 'Toggle Transatlantic Sailing Corridors & Durations')}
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
            title={tOr('cartography.toggle_circulation_title', 'Toggle Prevailing Oceanic Circulation Dynamics')}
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
            title={tOr('cartography.toggle_legend_title', 'Toggle Hydrodynamic & Cartographic Legend')}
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
        <div className={`flex items-center gap-0.5 p-0.5 rounded-xl text-3xs font-mono border-2 ${
          streamlinesTheme === 'light' ? 'bg-stone-100 border-stone-400' : 'bg-slate-900 border-slate-700'
        }`}>
          <span className={`text-4xs px-1.5 font-black uppercase tracking-wider ${
            streamlinesTheme === 'light' ? 'text-stone-950' : 'text-slate-200'
          }`}>{tOr('cartography.speed_label', 'Speed')}:</span>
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
              title={ed('cartography.set_speed_title', 'Set particle velocity to {speed}x', { speed: s })}
            >
              {s}x
            </button>
          ))}
        </div>

        <div className={`flex items-center gap-0.5 p-0.5 rounded-xl text-3xs font-mono border-2 ${
          streamlinesTheme === 'light' ? 'bg-stone-100 border-stone-400' : 'bg-slate-900 border-slate-700'
        }`}>
          <span className={`text-4xs px-1.5 font-black uppercase tracking-wider ${
            streamlinesTheme === 'light' ? 'text-stone-950' : 'text-slate-200'
          }`}>{tOr('cartography.density_label', 'Density')}:</span>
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
              title={`${tOr('cartography.set_density_prefix', 'Set particle density to')} ${d}`}
            >
              {d === 'low' ? tOr('cartography.density_low', 'Low') : d === 'medium' ? tOr('cartography.density_med', 'Med') : tOr('cartography.density_high', 'High')}
            </button>
          ))}
        </div>

        <div className={`w-px h-5 mx-0.5 hidden sm:block ${streamlinesTheme === 'light' ? 'bg-stone-400' : 'bg-slate-700'}`} />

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
            title={tOr('cartography.toggle_currents_title', 'Toggle Ocean Currents Vectors')}
          >
            <Waves className="w-3.5 h-3.5 text-cyan-700 dark:text-cyan-400 shrink-0" />
            <span>{tOr('cartography.currents_label', 'Currents')}</span>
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
            title={tOr('cartography.toggle_winds_title', 'Toggle Atmospheric Trade Winds Vectors')}
          >
            <Wind className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>{tOr('cartography.winds_label', 'Winds')}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsStreamlinesPlaying(v => !v)}
            className={`p-1.5 rounded-xl transition-all cursor-pointer border-2 ${
              streamlinesTheme === 'light'
                ? 'bg-white hover:bg-stone-100 text-stone-950 border-stone-400 shadow-2xs'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-100 border-slate-600 shadow-xs'
            }`}
            title={isStreamlinesPlaying ? tOr('cartography.pause_sim', 'Pause Hydrodynamic Simulation') : tOr('cartography.resume_sim', 'Resume Hydrodynamic Simulation')}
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
      <div className="flex flex-wrap items-center gap-2 min-w-0 shrink-0">
        <span className={`inline-flex items-center gap-1.5 font-mono text-2xs font-black uppercase tracking-wider shrink-0 ${
          streamlinesTheme === 'light' ? 'text-cyan-800' : 'text-cyan-300'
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
                : tOr('cartography.coords_hover', 'Coordinates: Hover Canvas')}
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
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <span className={`px-3 py-1.5 rounded-xl border-2 flex items-center gap-2 font-bold ${
          streamlinesTheme === 'light' ? 'bg-white border-cyan-500 text-stone-950 shadow-sm' : 'bg-slate-900 border-cyan-400 text-white shadow-sm'
        }`}>
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 shrink-0 motion-safe:animate-pulse" />
          <span className={`font-bold ${streamlinesTheme === 'light' ? 'text-stone-950' : 'text-slate-200'}`}>{tOr('cartography.itcz_position', 'ITCZ Position')}:</span>
          <strong className={streamlinesTheme === 'light' ? 'text-cyan-950 font-black' : 'text-cyan-300 font-black'}>{activeSeason.itczPosition}</strong>
        </span>

        <span className={`px-3 py-1.5 rounded-xl border-2 flex items-center gap-2 font-bold ${
          streamlinesTheme === 'light' ? 'bg-white border-amber-500 text-stone-950 shadow-sm' : 'bg-slate-900 border-amber-400 text-white shadow-sm'
        }`}>
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
          <span className={`font-bold ${streamlinesTheme === 'light' ? 'text-stone-950' : 'text-slate-200'}`}>{tOr('cartography.harmattan_outflow', 'Harmattan Outflow')}:</span>
          <strong className={streamlinesTheme === 'light' ? 'text-amber-950 font-black' : 'text-amber-300 font-black'}>{translateEditorialLookup(HARMATTAN_INTENSITY_KEY, activeSeason.harmattanIntensity, ed)}</strong>
        </span>
      </div>

      <div className={`px-3 py-1.5 rounded-xl border-2 flex items-center gap-2 max-w-xl truncate font-bold ${
        streamlinesTheme === 'light' ? 'bg-white border-emerald-600 text-stone-950 shadow-sm' : 'bg-slate-900 border-emerald-400 text-white shadow-sm'
      }`}>
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
        <span className={`font-bold shrink-0 ${streamlinesTheme === 'light' ? 'text-stone-950' : 'text-slate-200'}`}>{tOr('cartography.prevailing_winds', 'Prevailing Winds')}:</span>
        <strong className={`truncate ${streamlinesTheme === 'light' ? 'text-emerald-950 font-black' : 'text-emerald-300 font-black'}`}>{activeSeason.tradeWindsBehavior}</strong>
      </div>
    </div>

    <StreamlineInfoDrawers
      streamlineDrawer={streamlineDrawer}
      streamlinesTheme={streamlinesTheme}
      activeSeason={activeSeason}
      activeHydroMetrics={activeHydroMetrics}
    />
  </m.div>
  );
};

export default StreamlinesControlHud;
