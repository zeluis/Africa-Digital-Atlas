import React from 'react';
import { m } from 'motion/react';
import { Plus, RefreshCw, X } from 'lucide-react';
import { atlas } from '../../data/atlas-store';
import type { AtlasEntity } from '../../data/types';
import { getRegionCalmClass, resolveAfricanRegion } from '../../data/unGeoschemeColors';
import { REGION_KEY_MAP } from '../../data/countryMetadataI18n';
import { formatPopulation, formatGDP } from '../../data/atlas-formatters';
import { useTOr } from '../../i18n/LanguageContext';
import { CountryFlag } from '../CountryFlag';

const REGION_CARD_BORDER_SHADOW: Record<string, string> = {
  'Eastern Africa': 'border-amber-300/70 dark:border-amber-700/50 shadow-[0_4px_16px_-4px_rgba(255,165,0,0.14)]',
  'Central Africa': 'border-fuchsia-300/70 dark:border-fuchsia-700/50 shadow-[0_4px_16px_-4px_rgba(255,0,254,0.14)]',
  'Northern Africa': 'border-blue-300/70 dark:border-blue-700/50 shadow-[0_4px_16px_-4px_rgba(24,2,255,0.14)]',
  'Southern Africa': 'border-rose-300/70 dark:border-rose-700/50 shadow-[0_4px_16px_-4px_rgba(255,10,10,0.14)]',
  'Western Africa': 'border-emerald-300/70 dark:border-emerald-700/50 shadow-[0_4px_16px_-4px_rgba(0,255,0,0.14)]',
};

export interface CompareLineupRibbonProps {
  countries: AtlasEntity[];
  selectedIds: string[];
  reducedMotion: boolean;
  onOpenSwap: (index: number) => void;
  onRemoveCountry: (id: string) => void;
  onOpenAdd: () => void;
}

export const CompareLineupRibbon: React.FC<CompareLineupRibbonProps> = ({
  countries,
  selectedIds,
  reducedMotion,
  onOpenSwap,
  onRemoveCountry,
  onOpenAdd,
}) => {
  const tOr = useTOr();

  return (
    <div className="density-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {countries.map((country, idx) => {
        const regionKey = resolveAfricanRegion(country.region);
        const cardSurfaceClass = `${getRegionCalmClass(country.region)} ${REGION_CARD_BORDER_SHADOW[regionKey] || 'border-zinc-200 dark:border-zinc-800'}`;
        const pop = atlas.getIndicatorValue(country.id, 'SP.POP.TOTL');
        const gdp = atlas.getIndicatorValue(country.id, 'NY.GDP.MKTP.CD');

        return (
          <m.div
            key={country.id}
            layout="position"
            whileHover={reducedMotion ? {} : { y: -2 }}
            className={`density-card-sm p-4 rounded-2xl border transition-all relative group flex flex-col justify-between ${cardSurfaceClass}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="shrink-0 drop-shadow-xs">
                  <CountryFlag entityId={country.id} size="md" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100 truncate">
                    {country.name}
                  </div>
                  <div className="flex items-center text-2xs font-mono text-zinc-700 dark:text-zinc-300 mt-0.5 min-w-0">
                    <span className="shrink-0">{country.id}</span>
                    <span aria-hidden="true" className="mx-1 shrink-0">·</span>
                    <span className="truncate">{REGION_KEY_MAP[regionKey] ? tOr(REGION_KEY_MAP[regionKey], country.region) : country.region}</span>
                  </div>
                </div>
              </div>

              {/* Actions: Swap & Remove */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenSwap(idx)}
                  className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-800/80 hover:bg-white dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 transition-colors cursor-pointer shadow-2xs"
                  title={`${tOr('compare.swap_prefix', 'Swap')} ${country.name}`}
                  aria-label={`${tOr('compare.swap_prefix', 'Swap')} ${country.name}`}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                {selectedIds.length > 2 && (
                  <button
                    type="button"
                    onClick={() => onRemoveCountry(country.id)}
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-800/80 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-zinc-500 hover:text-rose-600 transition-colors cursor-pointer shadow-2xs"
                    title={`${tOr('compare.remove_prefix', 'Remove')} ${country.name}`}
                    aria-label={`${tOr('compare.remove_prefix', 'Remove')} ${country.name}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Quick Metric Indicator */}
            <div className="mt-3 pt-2.5 border-t border-zinc-200/60 dark:border-zinc-800/60 flex items-center justify-between text-2xs font-mono text-zinc-600 dark:text-zinc-400 tabular-nums">
              <span>{tOr('compare.pop_label', 'Pop')}: {formatPopulation(pop)}</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                {tOr('compare.gdp_label', 'GDP')}: {formatGDP(gdp)}
              </span>
            </div>
          </m.div>
        );
      })}

      {/* Empty Slots */}
      {Array.from({ length: 4 - selectedIds.length }).map((_, emptyIdx) => {
        const slotNum = selectedIds.length + emptyIdx + 1;
        return (
          <m.button
            key={`empty-slot-${slotNum}`}
            type="button"
            layout="position"
            onClick={onOpenAdd}
            whileHover={reducedMotion ? {} : { scale: 1.01 }}
            whileTap={reducedMotion ? {} : { scale: 0.985 }}
            className="p-4 rounded-2xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 dark:hover:border-emerald-500 bg-zinc-50/60 dark:bg-zinc-900/30 hover:bg-emerald-50/20 dark:hover:bg-emerald-950/20 transition-all flex flex-col items-center justify-center min-h-[96px] gap-2 text-zinc-500 hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-full bg-zinc-200/80 dark:bg-zinc-800 group-hover:bg-emerald-500 group-hover:text-zinc-950 text-zinc-600 dark:text-zinc-300 flex items-center justify-center transition-all">
              <Plus className="w-4 h-4" />
            </div>
            <div className="text-center">
              <span className="text-xs font-bold font-display block text-zinc-700 dark:text-zinc-300">{tOr('compare.slot_prefix', 'Slot')} {slotNum} {tOr('compare.slot_available', 'Available')}</span>
              <span className="text-3xs font-mono text-zinc-600 dark:text-zinc-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                {tOr('compare.add_nation_cta', '+ Add Nation to Compare')}
              </span>
            </div>
          </m.button>
        );
      })}
    </div>
  );
};

export default CompareLineupRibbon;
