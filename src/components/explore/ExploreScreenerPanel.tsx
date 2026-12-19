import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import { SlidersHorizontal, RotateCcw, ArrowRightLeft } from 'lucide-react';
import { AtlasSelect } from '../common/AtlasSelect';
import { SPRING_SNAPPY } from '../../utils/motion';
import type { AtlasEntity } from '../../data/types';
import { useOptionalTranslation } from '../../i18n/LanguageContext';

export interface ExploreScreenerPanelProps {
  isOpen: boolean;
  reducedMotion: boolean;
  activeScreenerCount: number;
  minPopulation: number;
  setMinPopulation: (val: number) => void;
  minGdp: number;
  setMinGdp: (val: number) => void;
  minHdi: number;
  setMinHdi: (val: number) => void;
  minIntraTrade: number;
  setMinIntraTrade: (val: number) => void;
  recFilter: string;
  setRecFilter: (val: string) => void;
  handleResetScreener: () => void;
  filteredEntities: AtlasEntity[];
  onNavigateTab?: (tab: string) => void;
}

export const ExploreScreenerPanel: React.FC<ExploreScreenerPanelProps> = ({
  isOpen,
  reducedMotion,
  activeScreenerCount,
  minPopulation,
  setMinPopulation,
  minGdp,
  setMinGdp,
  minHdi,
  setMinHdi,
  minIntraTrade,
  setMinIntraTrade,
  recFilter,
  setRecFilter,
  handleResetScreener,
  filteredEntities,
  onNavigateTab,
}) => {
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) =>
    i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact;

  return (
  <AnimatePresence>
    {isOpen && (
      <m.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0, scale: 0.98 }}
        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, height: 'auto', scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0, scale: 0.98 }}
        transition={SPRING_SNAPPY}
        className="overflow-hidden"
      >
        <div className="density-card rounded-3xl border border-purple-200/80 dark:border-purple-900/60 bg-purple-50/40 dark:bg-purple-950/20 p-4 sm:p-6 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-100 dark:border-purple-900/40 pb-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <h2 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 font-display">
                {tOr('explore.screener_title', 'Multivariate Econometric Screener & Threshold Filters')}
              </h2>
            </div>
            <div className="flex items-center gap-3 tabular-nums">
              {activeScreenerCount > 0 && (
                <button
                  type="button"
                  onClick={handleResetScreener}
                  className="flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> {tOr('explore.reset_thresholds', 'Reset Thresholds')}
                </button>
              )}
              <span className="text-xs font-mono font-bold text-purple-700 dark:text-purple-300">
                {filteredEntities.length} {tOr('explore.nations_match_suffix', 'of 54 nations match')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
            <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
              <div className="flex justify-between text-zinc-500 font-mono text-2xs">
                <span>{tOr('explore.min_pop', 'Min Population')}</span>
                <span className="font-bold text-zinc-900 dark:text-zinc-100">{minPopulation === 0 ? tOr('explore.any', 'Any') : `${minPopulation}M+`}</span>
              </div>
              <input
                type="range"
                min="0"
                max="120"
                step="10"
                value={minPopulation}
                onChange={(e) => setMinPopulation(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
            </div>

            <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
              <div className="flex justify-between text-zinc-500 font-mono text-2xs">
                <span>{tOr('explore.min_gdp', 'Min Nominal GDP')}</span>
                <span className="font-bold text-zinc-900 dark:text-zinc-100">{minGdp === 0 ? tOr('explore.any', 'Any') : `$${minGdp}B+`}</span>
              </div>
              <input
                type="range"
                min="0"
                max="200"
                step="20"
                value={minGdp}
                onChange={(e) => setMinGdp(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
            </div>

            <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
              <div className="flex justify-between text-zinc-500 font-mono text-2xs">
                <span>{tOr('explore.min_hdi', 'Min Human Dev. (HDI)')}</span>
                <span className="font-bold text-zinc-900 dark:text-zinc-100">{minHdi === 0 ? tOr('explore.any', 'Any') : minHdi.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.75"
                step="0.05"
                value={minHdi}
                onChange={(e) => setMinHdi(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
            </div>

            <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
              <div className="flex justify-between text-zinc-500 font-mono text-2xs">
                <span>{tOr('explore.min_intra_trade', 'Min Intra-Africa Trade')}</span>
                <span className="font-bold text-zinc-900 dark:text-zinc-100">{minIntraTrade === 0 ? tOr('explore.any', 'Any') : `${minIntraTrade}%+`}</span>
              </div>
              <input
                type="range"
                min="0"
                max="35"
                step="5"
                value={minIntraTrade}
                onChange={(e) => setMinIntraTrade(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
            </div>

            <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
              <div className="text-zinc-500 font-mono text-2xs">{tOr('explore.rec_label', 'Regional Bloc (REC)')}</div>
              <AtlasSelect
                aria-label="Filter nations by Regional Economic Community"
                value={recFilter}
                onChange={(e) => setRecFilter(e.target.value)}
                accent="indigo"
                size="xs"
                className="w-full font-bold py-1.5"
              >
                <option value="ALL">{tOr('explore.all_recs', 'All RECs (Continental)')}</option>
                <option value="ECOWAS">ECOWAS (West Africa)</option>
                <option value="SADC">SADC (Southern Africa)</option>
                <option value="EAC">EAC (East Africa)</option>
                <option value="AMU">AMU (Maghreb)</option>
                <option value="ECCAS">ECCAS (Central Africa)</option>
                <option value="COMESA">COMESA (Common Market)</option>
              </AtlasSelect>
            </div>
          </div>

          {onNavigateTab && filteredEntities.length >= 2 && (
            <div className="flex items-center justify-between pt-2 text-xs">
              <span className="text-zinc-500">
                {tOr('explore.cohort_ready_prefix', 'Cohort ready for comparative econometric benchmarking (top')} {Math.min(4, filteredEntities.length)} {tOr('explore.cohort_ready_suffix', 'matches):')}
              </span>
              <button
                type="button"
                onClick={() => {
                  const cohortIds = filteredEntities.slice(0, 4).map(e => e.id).join(',');
                  onNavigateTab(`compare?countries=${cohortIds}`);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold transition-colors cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>{tOr('explore.benchmark_cta', 'Benchmark Filtered Cohort in Bilateral Lab')}</span>
              </button>
            </div>
          )}
        </div>
      </m.div>
    )}
  </AnimatePresence>
  );
};

export default ExploreScreenerPanel;
