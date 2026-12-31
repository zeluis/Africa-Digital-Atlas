import React, { useMemo, useRef, useState } from 'react';
import { atlas } from '../../data/atlas-store';
import { formatGDP, formatPopulation } from '../../data/atlas-formatters';
import { CountryFlag } from '../CountryFlag';
import { AtlasDialog } from '../common/AtlasDialog';
import { AtlasTabList } from '../common/AtlasTabList';
import { StaggerGrid, StaggerGridItem, SlidingPill, SPRING_SNAPPY } from '../../utils/motion';
import { Globe, Search, Check, X } from 'lucide-react';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface CompareCountrySelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedIds: string[];
  swapTargetIndex: number | null;
  onSelectCountry: (id: string) => void;
  reducedMotion: boolean;
}

const REGION_OPTIONS = [
  { id: 'ALL', key: 'region_all' },
  { id: 'Northern Africa', key: 'region_north' },
  { id: 'Western Africa', key: 'region_west' },
  { id: 'Central Africa', key: 'region_central' },
  { id: 'Eastern Africa', key: 'region_east' },
  { id: 'Southern Africa', key: 'region_south' },
];

export const CompareCountrySelectorModal: React.FC<CompareCountrySelectorModalProps> = ({
  isOpen,
  onClose,
  selectedIds,
  swapTargetIndex,
  onSelectCountry,
  reducedMotion,
}) => {
  const [selectorSearch, setSelectorSearch] = useState('');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<string>('ALL');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const _ir = useLocaleNamespace('indicators');
  const d = (k: string) => _ir(`compare_sel.${k}`);

  const allEntities = atlas.getAllEntities();

  const candidateCountries = useMemo(() => {
    const q = selectorSearch.trim().toLowerCase();
    return allEntities.filter(entity => {
      if (selectedRegionFilter !== 'ALL' && entity.region !== selectedRegionFilter) {
        return false;
      }
      if (!q) return true;
      const matchName = entity.name.toLowerCase().includes(q);
      const matchId = entity.id.toLowerCase().includes(q);
      const matchRegion = entity.region.toLowerCase().includes(q);
      const matchCapital = entity.capital?.toLowerCase().includes(q) || false;
      return matchName || matchId || matchRegion || matchCapital;
    });
  }, [allEntities, selectorSearch, selectedRegionFilter]);

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="country-selector-modal-title"
      initialFocusRef={searchInputRef}
      overlayClassName="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 bg-black/60 backdrop-blur-md atlas-modal-backdrop"
      className="atlas-modal-panel w-full max-w-4xl max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
      motionProps={{
        initial: reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 20 },
        animate: reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 },
        exit: reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 20 },
        transition: SPRING_SNAPPY,
      }}
    >
      {/* Modal Masthead */}
      <div className="p-4 sm:p-5 md:p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4 bg-zinc-50/80 dark:bg-zinc-900/60 shrink-0">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-2xs font-mono tabular-nums">
            <span className="font-bold text-emerald-700 dark:text-emerald-300">
              {swapTargetIndex !== null ? d('swap_slot').replace('{slot}', String(swapTargetIndex + 1)) : d('add_nation')}
            </span>
            <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
            <span className="text-zinc-500">
              {d('active_slots').replace('{count}', String(selectedIds.length))}
            </span>
          </div>
          <h2 id="country-selector-modal-title" className="text-lg sm:text-xl md:text-2xl font-bold font-display text-zinc-900 dark:text-zinc-100 mt-1">
            {swapTargetIndex !== null
              ? d('replace_heading').replace('{name}', atlas.getEntity(selectedIds[swapTargetIndex])?.name || d('selected_nation'))
              : d('choose_heading')}
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {d('subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-touch-target rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer shrink-0"
          aria-label={d('close_aria')}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Search & Region Filter Bar */}
      <div className="p-4 md:px-6 md:py-3.5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-zinc-900/30 space-y-3 shrink-0">
        <div className="relative">
          <Search className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={selectorSearch}
            onChange={e => setSelectorSearch(e.target.value)}
            placeholder={d('search_ph')}
            aria-label={d('search_ph')}
            className="w-full ps-10 pe-10 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs md:text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-sans"
          />
          {selectorSearch && (
            <button
              type="button"
              onClick={() => setSelectorSearch('')}
              aria-label={d('clear_search')}
              className="min-touch-target absolute end-1 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <AtlasTabList<string>
          ariaLabel={d('region_filter_aria')}
          className="flex flex-nowrap overflow-x-auto scroll-shadow-x no-scrollbar sm:flex-wrap items-center gap-1.5 pb-1 sm:pb-0"
          value={selectedRegionFilter}
          onChange={setSelectedRegionFilter}
          items={REGION_OPTIONS.map((opt) => ({ id: opt.id, label: d(opt.key) }))}
          getTabClassName={(_item, isSelected) =>
            `relative px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl text-xs font-semibold transition-colors duration-150 cursor-pointer select-none border border-zinc-200 dark:border-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              isSelected
                ? 'text-white dark:text-zinc-950 font-bold shadow-xs'
                : 'bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300'
            }`
          }
          renderActiveIndicator={() => (
            <SlidingPill layoutId="selectorRegionPill" className="absolute inset-0 rounded-xl bg-zinc-900 dark:bg-zinc-100 shadow-xs" />
          )}
          renderItem={({ item, activeIndicator }) => (
            <>
              {activeIndicator}
              <span className="relative z-10">{item.label}</span>
            </>
          )}
        />
      </div>

      {/* Nations Grid */}
      <div className="p-4 md:p-6 overflow-y-auto overscroll-contain sleek-scrollbar flex-1">
        {candidateCountries.length === 0 ? (
          <div className="py-12 text-center text-zinc-500">
            <Globe className="w-8 h-8 mx-auto text-zinc-400 mb-2 opacity-50" />
            <p className="text-sm font-semibold">{d('empty_title').replace('{query}', selectorSearch)}</p>
            <p className="text-xs text-zinc-400 mt-1">{d('empty_hint')}</p>
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {candidateCountries.map(entity => {
              const isCurrentlyCompared = selectedIds.includes(entity.id);
              const isTargetSlotCountry = swapTargetIndex !== null && selectedIds[swapTargetIndex] === entity.id;
              const pop = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL');
              const gdp = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.CD');

              return (
                <StaggerGridItem key={entity.id}>
                  <button
                    type="button"
                    disabled={isCurrentlyCompared && !isTargetSlotCountry}
                    onClick={() => onSelectCountry(entity.id)}
                    className={`w-full p-3.5 rounded-2xl border text-start transition-all relative flex flex-col justify-between h-full cursor-pointer ${
                      isTargetSlotCountry
                        ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 ring-1 ring-amber-500'
                        : isCurrentlyCompared
                        ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900/40 opacity-60 cursor-not-allowed'
                        : 'border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 dark:hover:border-emerald-500 bg-white dark:bg-zinc-900/80 hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CountryFlag entityId={entity.id} size="md" />
                        <div className="min-w-0">
                          <div className="font-bold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                            {entity.name}
                          </div>
                          <div className="text-3xs font-mono text-zinc-500 flex items-center gap-1">
                            <span>{entity.id}</span>
                            <span>·</span>
                            <span className="truncate">{entity.region}</span>
                          </div>
                        </div>
                      </div>

                      {isCurrentlyCompared ? (
                        <span className="inline-flex items-center gap-1 text-3xs font-mono font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                          <Check className="w-3 h-3" /> {d('in_matrix')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-3xs font-mono font-semibold text-zinc-500 dark:text-zinc-400 shrink-0">
                          {d('select')}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-3xs font-mono text-zinc-500 tabular-nums">
                      <span>{d('pop_label')} {formatPopulation(pop)}</span>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">{d('gdp_label')} {formatGDP(gdp)}</span>
                    </div>
                  </button>
                </StaggerGridItem>
              );
            })}
          </StaggerGrid>
        )}
      </div>

      {/* Modal Footer */}
      <div className="p-3 sm:px-6 sm:py-3 safe-pb border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-between text-xs text-zinc-500 font-mono tabular-nums shrink-0">
        <span>{d('showing_count').replace('{count}', String(candidateCountries.length))}</span>
        <span className="hidden sm:inline">{d('esc_close')}</span>
      </div>
    </AtlasDialog>
  );
};

export default CompareCountrySelectorModal;
