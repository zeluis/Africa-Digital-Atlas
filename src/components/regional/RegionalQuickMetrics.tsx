import React from 'react';
import { Layers, TrendingUp, RefreshCw } from 'lucide-react';
import { formatGDP, formatPopulation, formatHDI } from '../../data/atlas-formatters';
import { useFormatNumber } from '../../i18n/LanguageContext';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import type { AfricanRegion } from '../../data/types';
import type { RegionalWikiDossier } from '../../data/wikipediaRegionalAtlas';

export interface RegionalQuickMetricsProps {
  selectedRegion: AfricanRegion;
  wikiDossier: RegionalWikiDossier;
  totalGdp: number | null;
  totalPopulation: number | null;
  averageHdi: number | null;
  memberCountries: Array<{ id: string }>;
  isSyncing: boolean;
  onSyncLive: () => void;
  onNavigateTab?: (tab: string) => void;
  tOr: (key: string, enExact: string) => string;
}

export const RegionalQuickMetrics: React.FC<RegionalQuickMetricsProps> = ({
  selectedRegion,
  wikiDossier,
  totalGdp,
  totalPopulation,
  averageHdi,
  memberCountries,
  isSyncing,
  onSyncLive,
  onNavigateTab,
  tOr,
}) => {
  const fmtNum = useFormatNumber();
  return (
    <>
      {/* Quick Indicators Capsule */}
      <div className="density-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1 font-mono text-xs tabular-nums">
        <div className="density-kpi bg-white/90 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xs">
          <span className="text-zinc-600 dark:text-zinc-400 block text-4xs uppercase font-bold">
            {tOr('regional.total_gdp', 'Total GDP')}
          </span>
          <span className="font-bold text-cyan-700 dark:text-cyan-400 text-sm">
            {formatGDP(totalGdp)}
          </span>
        </div>
        <div className="density-kpi bg-white/90 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xs">
          <span className="text-zinc-600 dark:text-zinc-400 block text-4xs uppercase font-bold">
            {tOr('regional.population', 'Population')}
          </span>
          <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">
            {formatPopulation(totalPopulation)}
          </span>
        </div>
        <div className="density-kpi bg-white/90 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xs">
          <span className="text-zinc-600 dark:text-zinc-400 block text-4xs uppercase font-bold">
            {tOr('regional.gdp_per_capita', 'GDP Per Capita')}
          </span>
          <span className="font-bold text-zinc-800 dark:text-zinc-200 text-sm">
            ${fmtNum(wikiDossier.economy.gdpPerCapitaAvg)}
          </span>
        </div>
        <div className="density-kpi bg-white/90 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xs">
          <span className="text-zinc-600 dark:text-zinc-400 block text-4xs uppercase font-bold">
            {tOr('regional.avg_hdi', 'Avg HDI')}
          </span>
          <span className="font-bold text-amber-700 dark:text-amber-400 text-sm">
            {formatHDI(averageHdi)}
          </span>
        </div>
        <div className="density-kpi bg-white/90 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xs">
          <span className="text-zinc-600 dark:text-zinc-400 block text-4xs uppercase font-bold">
            {tOr('regional.land_area', 'Land Area')}
          </span>
          <span className="font-bold text-zinc-800 dark:text-zinc-200 text-xs">
            {wikiDossier.geography.landAreaFormatted}
          </span>
        </div>
        <div className="density-kpi bg-white/90 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xs">
          <span className="text-zinc-600 dark:text-zinc-400 block text-4xs uppercase font-bold">
            {tOr('regional.urbanization', 'Urbanization')}
          </span>
          <span className="font-bold text-indigo-600 dark:text-indigo-400 text-xs">
            {wikiDossier.demographics.urbanizationRate}
          </span>
        </div>
      </div>

      {/* Quick Deep-Link Launchers to Compare & Regression Correlation */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {memberCountries.length >= 2 && (
          <button
            type="button"
            onClick={() =>
              navigateToAtlasRoute(
                `compare?countries=${memberCountries.slice(0, 4).map((c) => c.id).join(',')}`,
                onNavigateTab
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-400 dark:hover:border-emerald-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>
              {tOr('regional.compare_top_prefix', 'Compare Top')}{' '}
              {Math.min(4, memberCountries.length)}{' '}
              {tOr('regional.compare_top_suffix', 'Regional Economies')}
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={() =>
            navigateToAtlasRoute(
              'analytics?tab=correlation&x=NY.GDP.MKTP.CD&y=UNDP.HDI.INDEX',
              onNavigateTab
            )
          }
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
        >
          <TrendingUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>{tOr('regional.gdp_hdi_corr', 'GDP vs HDI Correlation')}</span>
        </button>
        <button
          type="button"
          onClick={onSyncLive}
          disabled={isSyncing}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-400 dark:hover:border-emerald-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer disabled:opacity-60"
          title={`${tOr('regional.sync_live_title', 'Sync live indicators across leading economies in')} ${selectedRegion}`}
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 ${
              isSyncing ? 'motion-safe:animate-spin' : ''
            }`}
          />
          <span>
            {isSyncing
              ? tOr('country.syncing', 'Syncing…')
              : tOr('regional.sync_live', 'Sync Live Data')}
          </span>
        </button>
      </div>
    </>
  );
};

export default RegionalQuickMetrics;
