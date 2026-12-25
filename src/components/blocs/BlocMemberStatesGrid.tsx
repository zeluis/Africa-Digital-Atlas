import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  ChevronRight,
  Coins,
  Landmark,
  Languages,
  MapPin,
  Search,
  Users,
} from 'lucide-react';
import { COUNTRY_HEADER_DATA, useCountryHeaderDataLoaded } from '../../data/countryHeaderData';
import { atlas } from '../../data/atlas-store';
import { formatGDP, formatPopulation } from '../../data/atlas-formatters';
import { CountryFlag } from '../CountryFlag';
import type { EntityBlocId } from '../../data/entityBlocs';
import type { AtlasEntity } from '../../data/types';
import { useLocaleNamespace } from '../../i18n/LanguageContext';
import { GOVERNMENT_TYPE_KEY, translateEditorialLookup } from '../../data/countryMetadataI18n';

export interface BlocMemberStatesGridProps {
  selectedBlocId: EntityBlocId;
  blocShortName: string;
  members: AtlasEntity[];
  searchFilter: string;
  onChangeSearchFilter: (value: string) => void;
  onSelectCountry: (entityId: string) => void;
}

export const BlocMemberStatesGrid: React.FC<BlocMemberStatesGridProps> = ({
  selectedBlocId,
  blocShortName,
  members,
  searchFilter,
  onChangeSearchFilter,
  onSelectCountry,
}) => {
  useCountryHeaderDataLoaded();
  const _ed = useLocaleNamespace('editorial');
  const g = (k: string) => _ed(`bmg.${k}`);
  return (
  <AnimatePresence mode="wait">
    <m.div
      key={`members-${selectedBlocId}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="mt-8 sm:mt-10 bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm w-full"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-200 font-mono flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{g('heading').replace('{bloc}', blocShortName).replace('{count}', String(members.length))}</span>
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {g('subtitle')}
          </p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
          <input
            type="text"
            aria-label={g('filter_aria')}
            value={searchFilter}
            onChange={e => onChangeSearchFilter(e.target.value)}
            placeholder={g('filter_ph')}
            className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 text-xs py-2.5 pl-10 pr-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {members.map(entity => {
          const headerMeta = COUNTRY_HEADER_DATA[entity.id];
          const pop = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL') ?? atlas.getIndicatorValue(entity.id, 'POPULATION') ?? 0;
          const gdp = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.CD') ?? atlas.getIndicatorValue(entity.id, 'GDP_NOMINAL') ?? 0;
          const officialLangs = headerMeta?.languages?.official?.length
            ? headerMeta.languages.official.join(', ')
            : (entity.languages?.official?.join(', ') || g('official_lang_fallback'));
          const rawGovtType = headerMeta?.governmentType || entity.governmentType;
          const govtType = rawGovtType
            ? translateEditorialLookup(GOVERNMENT_TYPE_KEY, rawGovtType, _ed)
            : g('govt_fallback');
          const capitalCity = headerMeta?.capital || entity.capital;

          return (
            <m.div
              key={entity.id}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectCountry(entity.id)}
              className="flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-zinc-50/90 dark:bg-zinc-950/60 hover:bg-zinc-100 dark:hover:bg-zinc-800/90 border border-zinc-200/80 dark:border-zinc-800 hover:border-emerald-500/60 dark:hover:border-emerald-500/60 transition-all text-left group cursor-pointer shadow-xs space-y-4"
            >
              {/* Top Bar: Flag, Name, Capital, and ISO Badge */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <CountryFlag entityId={entity.id} size="md" />
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-zinc-950 dark:text-zinc-50 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
                      {entity.name}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 text-zinc-400 shrink-0" />
                      <span className="truncate">{capitalCity}</span>
                    </div>
                  </div>
                </div>
                <span className="text-3xs font-mono font-bold px-2 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 shrink-0">
                  {entity.id}
                </span>
              </div>

              {/* Micro Metrics Grid: POP & GDP */}
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-zinc-200/60 dark:border-zinc-800/80">
                <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800/80">
                  <div className="flex items-center gap-1 text-3xs font-mono uppercase font-bold text-zinc-500">
                    <Users className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    <span>{g('total_pop')}</span>
                  </div>
                  <div className="font-mono font-bold text-xs text-zinc-900 dark:text-zinc-100 mt-0.5">
                    {pop > 0 ? formatPopulation(pop) : '—'}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800/80">
                  <div className="flex items-center gap-1 text-3xs font-mono uppercase font-bold text-zinc-500">
                    <Coins className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    <span>{g('total_gdp')}</span>
                  </div>
                  <div className="font-mono font-bold text-xs text-zinc-900 dark:text-zinc-100 mt-0.5">
                    {gdp > 0 ? formatGDP(gdp) : '—'}
                  </div>
                </div>
              </div>

              {/* Governance & Language Profile Details */}
              <div className="space-y-1.5 pt-1 text-2xs text-zinc-600 dark:text-zinc-400">
                <div className="flex items-start gap-1.5">
                  <Languages className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                  <div className="min-w-0 line-clamp-1">
                    <strong className="text-zinc-700 dark:text-zinc-300 font-semibold">{g('official_label')}</strong> {officialLangs}
                  </div>
                </div>
                <div className="flex items-start gap-1.5">
                  <Landmark className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
                  <div className="min-w-0 line-clamp-1">
                    <strong className="text-zinc-700 dark:text-zinc-300 font-semibold">{g('govt_label')}</strong> {govtType}
                  </div>
                </div>
              </div>

              {/* Footer Action */}
              <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400 group-hover:underline">
                <span>{g('inspect_cta')}</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </m.div>
          );
        })}
      </div>
    </m.div>
  </AnimatePresence>
  );
};

export default BlocMemberStatesGrid;
