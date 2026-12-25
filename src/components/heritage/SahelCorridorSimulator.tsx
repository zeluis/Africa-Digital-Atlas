import React, { useState, useMemo } from 'react';
import { 
  Trees, 
  Droplets, 
  Wind
} from 'lucide-react';
import { useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';
import {
  SAHEL_CORRIDOR_STATIONS,
  useSahelCorridorStationsLoaded,
  type SahelStation,
} from '../../data/sahelCorridorStations';

export { SAHEL_CORRIDOR_STATIONS, type SahelStation };

const RAINY_SEASON_KEY: Record<string, string> = {
  'August – September': 'rain_aug_sep',
  'July – September': 'rain_jul_sep',
  'June – October': 'rain_jun_oct',
  'June – September': 'rain_jun_sep',
  'June – September (Kiremt)': 'rain_jun_sep_kiremt',
  'May – September': 'rain_may_sep',
  'October – February (Sporadic)': 'rain_oct_feb_sporadic',
};

const VULNERABILITY_FACTOR_KEY: Record<string, string> = {
  'Erosion & Soil Crust Degradation': 'vuln_erosion',
  'High Transhumance Pressure': 'vuln_transhumance',
  'Rainfall Variability & Agricultural Stress': 'vuln_rainfall',
  'Severe Aridity & Sand Encroachment': 'vuln_aridity',
};

export const SahelCorridorSimulator: React.FC = () => {
  const [activeStationIndex, setActiveStationIndex] = useState<number>(3); // Default Burkina Faso
  const [activeSeason, setActiveSeason] = useState<'monsoon' | 'harmattan'>('monsoon');
  const stationsLoaded = useSahelCorridorStationsLoaded();
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`sahel.${k}`);
  const fmtNum = useFormatNumber();

  const currentStation = SAHEL_CORRIDOR_STATIONS[activeStationIndex] ?? SAHEL_CORRIDOR_STATIONS[0];

  // Total restored progress across the corridor stations
  const totalRestored = useMemo(() => {
    if (!stationsLoaded && SAHEL_CORRIDOR_STATIONS.length === 0) return 0;
    return SAHEL_CORRIDOR_STATIONS.reduce((acc, s) => acc + s.restoredHaProgress, 0);
  }, [stationsLoaded]);

  const totalTarget = useMemo(() => {
    if (!stationsLoaded && SAHEL_CORRIDOR_STATIONS.length === 0) return 0;
    return SAHEL_CORRIDOR_STATIONS.reduce((acc, s) => acc + s.restorationTargetHa, 0);
  }, [stationsLoaded]);

  const totalCarbonSequestrationMt = useMemo(() => {
    // Standard UN / FAO factor: ~2.5 metric tons CO2e sequestered per restored hectare per year
    return Math.round((totalRestored * 2.5) / 1e6);
  }, [totalRestored]);

  if (!currentStation) return null;

  return (
    <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 shadow-sm space-y-6">
      {/* 1. Header Hero Plaque */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-100 dark:border-zinc-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1">
            <Trees className="w-3.5 h-3.5" />
            <span>{e('badge')}</span>
          </div>
          <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display">
            {e('title')}
          </h3>
          <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 mt-1 max-w-2xl">
            {e('subtitle')}
          </p>
        </div>

        {/* Season Selector */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
          <button
            type="button"
            onClick={() => setActiveSeason('monsoon')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeSeason === 'monsoon'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>{e('season_monsoon')}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSeason('harmattan')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              activeSeason === 'harmattan'
                ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>{e('season_harmattan')}</span>
          </button>
        </div>
      </div>

      {/* 2. Top Continental Corridor Progress Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-700/80">
          <div className="text-2xs font-mono uppercase text-zinc-500">{e('kpi_restored')}</div>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1">
            {(totalRestored / 1e6).toFixed(2)}M ha
          </div>
          <div className="text-2xs text-zinc-500 mt-1">
            {e('kpi_restored_sub').replace('{target}', (totalTarget / 1e6).toFixed(1))}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-700/80">
          <div className="text-2xs font-mono uppercase text-zinc-500">{e('kpi_carbon')}</div>
          <div className="text-2xl font-black text-zinc-900 dark:text-zinc-100 font-mono mt-1">
            ~{totalCarbonSequestrationMt} Mt CO₂e/yr
          </div>
          <div className="text-2xs text-zinc-500 mt-1">
            {e('kpi_carbon_sub')}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-700/80">
          <div className="text-2xs font-mono uppercase text-zinc-500">{e('kpi_span')}</div>
          <div className="text-2xl font-black text-zinc-900 dark:text-zinc-100 font-mono mt-1">
            8,000 km
          </div>
          <div className="text-2xs text-zinc-500 mt-1">
            {e('kpi_span_sub')}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-700/80">
          <div className="text-2xs font-mono uppercase text-zinc-500">{e('kpi_itcz')}</div>
          <div className="text-base font-bold text-zinc-900 dark:text-zinc-100 mt-1">
            {activeSeason === 'monsoon' ? e('itcz_monsoon') : e('itcz_harmattan')}
          </div>
          <div className="text-2xs text-zinc-500 mt-1">
            {activeSeason === 'monsoon' ? e('itcz_monsoon_sub') : e('itcz_harmattan_sub')}
          </div>
        </div>
      </div>

      {/* 3. Interactive Trans-Continental Corridor Track */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-zinc-500">{e('track_start')}</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">
            {e('track_selected').replace('{name}', currentStation.name).replace('{country}', currentStation.country).replace('{km}', String(currentStation.kmPosition))}
          </span>
          <span className="text-zinc-500">{e('track_end')}</span>
        </div>

        {/* Stations Navigation Bar */}
        <div className="grid grid-cols-5 md:grid-cols-10 gap-1.5 p-1.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
          {SAHEL_CORRIDOR_STATIONS.map((station, idx) => {
            const isSelected = activeStationIndex === idx;
            return (
              <button
                key={station.id}
                type="button"
                onClick={() => setActiveStationIndex(idx)}
                className={`py-2 px-1.5 rounded-xl text-center text-xs font-medium transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white dark:bg-zinc-900 text-emerald-700 dark:text-emerald-300 font-bold shadow-xs border border-zinc-200 dark:border-zinc-700'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <div className="font-mono text-3xs text-zinc-400 font-bold">{station.iso3}</div>
                <div className="truncate text-2xs mt-0.5">{station.country}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Active Station Deep-Dive Dossier */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-700/80">
        <div className="space-y-4">
          <div>
            <div className="text-2xs font-mono text-zinc-500 uppercase tracking-wider">
              {e('station_num').replace('{num}', String(activeStationIndex + 1))}
            </div>
            <h4 className="text-xl font-bold text-zinc-900 dark:text-zinc-100 font-display mt-0.5">
              {currentStation.name}
            </h4>
            <div className="text-xs text-zinc-500 mt-0.5">
              {e('station_meta').replace('{country}', currentStation.country).replace('{iso}', currentStation.iso3).replace('{km}', fmtNum(currentStation.kmPosition))}
            </div>
          </div>

          <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
            {currentStation.notes}
          </p>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-700/80">
              <span className="text-zinc-500 text-2xs">{e('rainfall_label')}</span>
              <div className="font-mono font-bold text-base text-zinc-900 dark:text-zinc-100 mt-0.5">
                {currentStation.annualRainfallMm} mm/yr
              </div>
              <div className="text-3xs text-zinc-400 mt-0.5">
                {RAINY_SEASON_KEY[currentStation.rainySeasonMonths]
                  ? e(RAINY_SEASON_KEY[currentStation.rainySeasonMonths])
                  : currentStation.rainySeasonMonths}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-700/80">
              <span className="text-zinc-500 text-2xs">{e('ndvi_label')}</span>
              <div className="font-mono font-bold text-base text-emerald-600 dark:text-emerald-400 mt-0.5">
                {activeSeason === 'monsoon' 
                  ? (currentStation.ndviBaseline * 1.35).toFixed(2) 
                  : (currentStation.ndviBaseline * 0.85).toFixed(2)}
              </div>
              <div className="text-3xs text-zinc-400 mt-0.5">
                {activeSeason === 'monsoon' ? e('ndvi_wet') : e('ndvi_dry')}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-700/80 text-xs">
            <span className="text-2xs text-zinc-500 font-mono uppercase">{e('aquifer_label')}</span>
            <div className="font-bold text-zinc-900 dark:text-zinc-100 mt-0.5">
              {currentStation.aquiferSystem}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {/* Restoration Progress Meter */}
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-700/80 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">{e('milestone_label')}</span>
              <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {Math.round((currentStation.restoredHaProgress / currentStation.restorationTargetHa) * 100)}%
              </span>
            </div>
            <div className="w-full bg-zinc-200 dark:bg-zinc-700 h-2 rounded-full overflow-hidden">
              <svg viewBox="0 0 100 8" preserveAspectRatio="none" className="w-full h-full block" aria-hidden="true">
                <rect
                  x="0"
                  y="0"
                  width={Math.max(0, Math.min(100, Math.round((currentStation.restoredHaProgress / currentStation.restorationTargetHa) * 100)))}
                  height="8"
                  rx="4"
                  className="fill-emerald-500 transition-all duration-300"
                />
              </svg>
            </div>
            <div className="flex justify-between text-2xs text-zinc-500 font-mono">
              <span>{e('ha_restored').replace('{ha}', fmtNum(currentStation.restoredHaProgress))}</span>
              <span>{e('ha_target').replace('{ha}', fmtNum(currentStation.restorationTargetHa))}</span>
            </div>
          </div>

          {/* Keystone Agroforestry Species */}
          <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-700/80 space-y-2">
            <div className="text-xs font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-1.5">
              <Trees className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{e('species_label')}</span>
            </div>
            <div className="space-y-1.5 pt-1">
              {currentStation.keystoneSpecies.map(sp => (
                <div key={sp} className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>{sp}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Vulnerability Factor */}
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs">
            <div className="font-mono text-3xs uppercase text-amber-700 dark:text-amber-400 font-bold">
              {e('stress_label')}
            </div>
            <div className="font-semibold text-amber-900 dark:text-amber-200 mt-0.5">
              {VULNERABILITY_FACTOR_KEY[currentStation.vulnerabilityFactor]
                ? e(VULNERABILITY_FACTOR_KEY[currentStation.vulnerabilityFactor])
                : currentStation.vulnerabilityFactor}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
