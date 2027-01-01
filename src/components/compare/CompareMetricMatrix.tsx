import React from 'react';
import { m } from 'motion/react';
import { SPRING_TACTILE } from '../../utils/motion';
import { atlas } from '../../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../../hooks/useAtlasExtendedLoaded';
import type { AtlasEntity } from '../../data/types';
import { useM49EntitiesLoaded } from '../../data/svgGeographySystem';
import { useCountryHistoricalLoaded } from '../../data/countryHistoricalDevelopmentData';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import { CountryFlag } from '../CountryFlag';
import {
  DollarSign,
  RefreshCw,
  X,
  FileText,
  ArrowRight,
  Check,
  Anchor,
  Network,
  Compass,
} from 'lucide-react';
import {
  PPP_PRICE_LEVEL_FACTORS,
  buildCompareMetricGroups,
} from './compareMetricGroups';

export { PPP_PRICE_LEVEL_FACTORS };

export interface CompareMetricMatrixProps {
  countries: AtlasEntity[];
  selectedIds: string[];
  valuationMode: 'nominal' | 'ppp';
  onValuationModeChange: (mode: 'nominal' | 'ppp') => void;
  normalizationScale: 'aggregate' | 'perCapita';
  onNormalizationScaleChange: (scale: 'aggregate' | 'perCapita') => void;
  reducedMotion: boolean | null;
  onOpenSwap: (index: number) => void;
  onRemoveCountry: (id: string) => void;
  onOpenFactsheet: (countryId: string) => void;
  onSelectCountry: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const CompareMetricMatrix: React.FC<CompareMetricMatrixProps> = ({
  countries,
  selectedIds,
  valuationMode,
  onValuationModeChange,
  normalizationScale,
  onNormalizationScaleChange,
  reducedMotion,
  onOpenSwap,
  onRemoveCountry,
  onOpenFactsheet,
  onSelectCountry,
  onNavigateTab,
}) => {
  useAtlasExtendedLoaded();
  useAtlasObservationRevision();
  useM49EntitiesLoaded();
  useCountryHistoricalLoaded();
  const tOr = useTOr();
  const _ir = useLocaleNamespace('indicators');
  const d = (k: string) => _ir(`compare_mat.${k}`);

  const motionTransition = reducedMotion ? { duration: 0 } : SPRING_TACTILE;

  const metricGroups = buildCompareMetricGroups({
    valuationMode,
    normalizationScale,
    tOr,
    d,
  });

  return (
    <>
      {/* Interactive Switchers Row: Valuation (Nominal vs PPP) and Scale (Aggregate vs Per-Capita) */}
      <div className="density-card-sm flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-zinc-900/90 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
        {/* Valuation Switcher */}
        <div className="flex flex-wrap items-center gap-2 max-w-full">
          <span className="text-xs font-mono font-bold text-zinc-500 uppercase flex items-center gap-1 shrink-0">
            <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
            {tOr('compare.currency_valuation', 'Currency & Valuation:')}
          </span>
          <div className="relative flex rounded-xl bg-zinc-100 dark:bg-zinc-800 p-1 border border-zinc-200 dark:border-zinc-700 overflow-x-auto scroll-shadow-x no-scrollbar max-w-full">
            <button
              type="button"
              onClick={() => onValuationModeChange('nominal')}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer select-none ${
                valuationMode === 'nominal'
                  ? 'text-emerald-700 dark:text-emerald-400 font-bold shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
              }`}
            >
              {valuationMode === 'nominal' && (
                <m.div
                  layoutId="compareValuationMode"
                  className="absolute inset-0 rounded-lg bg-white dark:bg-zinc-950 shadow-xs"
                  transition={motionTransition}
                />
              )}
              <span className="relative z-10">{tOr('compare.nominal_usd', 'Nominal USD ($)')}</span>
            </button>
            <button
              type="button"
              onClick={() => onValuationModeChange('ppp')}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer select-none ${
                valuationMode === 'ppp'
                  ? 'text-purple-700 dark:text-purple-300 font-bold shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-purple-600'
              }`}
            >
              {valuationMode === 'ppp' && (
                <m.div
                  layoutId="compareValuationMode"
                  className="absolute inset-0 rounded-lg bg-white dark:bg-zinc-950 shadow-xs"
                  transition={motionTransition}
                />
              )}
              <span className="relative z-10">{tOr('compare.ppp_intl', "PPP Int'l $ (World Bank ICP)")}</span>
            </button>
          </div>
        </div>

        {/* Normalization Scale Switcher */}
        <div className="flex flex-wrap items-center gap-2 max-w-full">
          <span className="text-xs font-mono font-bold text-zinc-500 uppercase shrink-0">{tOr('compare.agg_scale', 'Aggregation Scale:')}</span>
          <div className="relative flex rounded-xl bg-zinc-100 dark:bg-zinc-800 p-1 border border-zinc-200 dark:border-zinc-700 overflow-x-auto scroll-shadow-x no-scrollbar max-w-full">
            <button
              type="button"
              onClick={() => onNormalizationScaleChange('aggregate')}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer select-none ${
                normalizationScale === 'aggregate'
                  ? 'text-emerald-700 dark:text-emerald-400 font-bold shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
              }`}
            >
              {normalizationScale === 'aggregate' && (
                <m.div
                  layoutId="compareNormalizationScale"
                  className="absolute inset-0 rounded-lg bg-white dark:bg-zinc-950 shadow-xs"
                  transition={motionTransition}
                />
              )}
              <span className="relative z-10">{tOr('compare.national_aggregate', 'National Aggregate')}</span>
            </button>
            <button
              type="button"
              onClick={() => onNormalizationScaleChange('perCapita')}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer select-none ${
                normalizationScale === 'perCapita'
                  ? 'text-emerald-700 dark:text-emerald-400 font-bold shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900'
              }`}
            >
              {normalizationScale === 'perCapita' && (
                <m.div
                  layoutId="compareNormalizationScale"
                  className="absolute inset-0 rounded-lg bg-white dark:bg-zinc-950 shadow-xs"
                  transition={motionTransition}
                />
              )}
              <span className="relative z-10">{tOr('compare.per_capita_norm', 'Per-Capita Normalized')}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Context Explanation Banner */}
        <div className="w-full pt-2 border-t border-zinc-100 dark:border-zinc-800 text-2xs font-mono flex items-center justify-between gap-2 text-zinc-500 dark:text-zinc-400">
          <span>
            {valuationMode === 'ppp'
              ? tOr('compare.ppp_explain', 'Derived (World Bank ICP 2021): Macro values adjusted via 2021/2024 price level parity multipliers to reflect real domestic consumer & capital purchasing volume.')
              : tOr('compare.nominal_explain', 'Nominal USD Mode: Values converted using official market exchange rates.')}
          </span>
          <span className="hidden md:inline text-3xs text-zinc-600 dark:text-zinc-400 shrink-0">
            {normalizationScale === 'perCapita' ? tOr('compare.scale_pc_explain', 'Normalized per capita / per 1k residents') : tOr('compare.scale_agg_explain', 'Absolute national totals')}
          </span>
        </div>
      </div>

      {/* Comparison Grid Matrix Table */}
      <div className="cv-auto rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-md overflow-hidden transition-colors bg-[var(--region-pan-african-calm)]">
        <div className="overflow-x-auto scroll-shadow-x">
          <div className="min-w-[640px]">
            {/* Table Header with Country Dossiers */}
            <div
              className={`grid border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 ${
                countries.length <= 2
                  ? 'grid-cols-[minmax(150px,220px)_repeat(2,minmax(135px,1fr))]'
                  : countries.length === 3
                    ? 'grid-cols-[minmax(150px,220px)_repeat(3,minmax(135px,1fr))]'
                    : 'grid-cols-[minmax(150px,220px)_repeat(4,minmax(135px,1fr))]'
              }`}
            >
              <div className="density-matrix-cell sticky start-0 z-10 bg-zinc-50 dark:bg-zinc-950 p-3.5 sm:p-4 md:p-6 flex items-end font-bold text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider border-e border-zinc-200/80 dark:border-zinc-800">
                {tOr('compare.indicators_metrics', 'Indicators & Metrics')}
              </div>

              {countries.map((country, idx) => (
                <div
                  key={country.id}
                  className="density-matrix-cell p-3.5 sm:p-4 md:p-6 border-s border-zinc-200 dark:border-zinc-800 flex flex-col justify-between relative group"
                >
                  <div className="absolute top-2.5 end-2.5 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onOpenSwap(idx)}
                      className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-full bg-zinc-200/80 dark:bg-zinc-900 text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer"
                      title={d('swap_title').replace('{name}', country.name)}
                      aria-label={d('swap_aria').replace('{name}', country.name)}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    {selectedIds.length > 2 && (
                      <button
                        type="button"
                        onClick={() => onRemoveCountry(country.id)}
                        className="min-w-[34px] min-h-[34px] flex items-center justify-center rounded-full bg-zinc-200/80 dark:bg-zinc-900 text-zinc-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors cursor-pointer"
                        title={d('remove_aria').replace('{name}', country.name)}
                        aria-label={d('remove_aria').replace('{name}', country.name)}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-2 pe-14 sm:pe-0">
                    <CountryFlag entityId={country.id} size="lg" />
                    <div>
                      <h2 className="font-extrabold text-sm sm:text-base md:text-lg text-zinc-900 dark:text-zinc-100 font-display">
                        {country.name}
                      </h2>
                      <div className="flex items-center gap-1.5 text-2xs sm:text-xs text-zinc-500 font-mono mt-0.5">
                        <span className="truncate">{country.region}</span>
                        <span>·</span>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">{country.id}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onOpenFactsheet(country.id)}
                      className="inline-flex items-center gap-1 text-2xs font-bold font-mono text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                      title={tOr('compare.factsheet_title', 'Open printable 1-page executive factsheet brief')}
                    >
                      <FileText className="w-3 h-3" /> {tOr('compare.one_page_brief', '1-Page Brief')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectCountry(country.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {tOr('compare.full_dossier', 'Full Dossier')} <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Indicator Groups */}
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {metricGroups.map((group) => (
                <div key={group.group}>
                  <div className="density-row bg-zinc-100 dark:bg-zinc-950/80 px-4 md:px-6 py-2.5 font-bold text-xs text-emerald-800 dark:text-emerald-400 uppercase tracking-wider font-mono flex flex-wrap items-center justify-between gap-2">
                    <span>{group.group}</span>
                    {group.id === 'heritage' && (
                      <div className="flex flex-wrap items-center gap-2 text-3xs normal-case tracking-normal">
                        <button
                          type="button"
                          onClick={() => navigateToAtlasRoute('slave-trade?subtab=ports', onNavigateTab)}
                          className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-300 hover:underline cursor-pointer"
                        >
                          <Anchor className="w-3 h-3" />
                          <span>{tOr('compare.link_ports', 'Slave Trade Ports ↗')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToAtlasRoute('ethnic-tree', onNavigateTab)}
                          className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                        >
                          <Network className="w-3 h-3" />
                          <span>{tOr('compare.link_ethnic_tree', 'Ethnic Tree ↗')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => navigateToAtlasRoute('archival-cartography?tab=kingdoms', onNavigateTab)}
                          className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
                        >
                          <Compass className="w-3 h-3" />
                          <span>{tOr('compare.link_cartography', 'Archival Cartography ↗')}</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800/40">
                    {group.items.map((item) => {
                      const values = countries.map((c) => item.getValue(c.id));
                      const leaderVal = item.isLeader(values);

                      return (
                        <div
                          key={item.label}
                          className={`grid hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors ${
                            countries.length <= 2
                              ? 'grid-cols-[minmax(150px,220px)_repeat(2,minmax(135px,1fr))]'
                              : countries.length === 3
                                ? 'grid-cols-[minmax(150px,220px)_repeat(3,minmax(135px,1fr))]'
                                : 'grid-cols-[minmax(150px,220px)_repeat(4,minmax(135px,1fr))]'
                          }`}
                        >
                          <div className="density-matrix-cell sticky start-0 z-10 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xs p-3 sm:p-3.5 md:px-6 md:py-4 text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center border-e border-zinc-200/80 dark:border-zinc-800">
                            {item.label}
                          </div>

                          {countries.map((country) => {
                            const val = item.getValue(country.id);
                            const nonNullCount = values.filter((v) => v !== null && !Number.isNaN(v)).length;
                            const isLeading = nonNullCount > 1 && leaderVal !== null && val !== null && val === leaderVal;
                            const obsStatus = item.indicatorId
                              ? atlas.getLatestObservation(country.id, item.indicatorId)?.status
                              : undefined;

                            return (
                              <div
                                key={country.id}
                                className={`density-matrix-cell p-3 sm:p-3.5 md:px-6 md:py-4 border-s border-zinc-200 dark:border-zinc-800 font-mono tabular-nums text-xs md:text-sm flex items-center justify-between gap-1.5 ${
                                  isLeading
                                    ? 'font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                                    : 'text-zinc-800 dark:text-zinc-200'
                                }`}
                              >
                                <div>
                                  <span>{item.format(country.id)}</span>
                                  {obsStatus && obsStatus !== 'observed' && (
                                    <span className="block text-3xs font-mono font-normal text-zinc-500 dark:text-zinc-400 mt-0.5 capitalize">
                                      · {obsStatus}
                                    </span>
                                  )}
                                </div>
                                {isLeading && (
                                  <span className="text-3xs font-mono font-bold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-0.5 shrink-0">
                                    <Check className="w-3 h-3" /> {tOr('compare.high_badge', 'High')}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CompareMetricMatrix;
