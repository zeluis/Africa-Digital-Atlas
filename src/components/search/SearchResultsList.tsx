import React from 'react';
import {
  Anchor,
  ArrowRight,
  Building2,
  Compass,
  Crown,
  Database,
  FileText,
  Gem,
  Image as ImageIcon,
  Landmark,
  MapPin,
  Palette,
  Route,
  Sparkles,
  TrendingUp,
  Users,
  Volume2,
  Zap,
} from 'lucide-react';
import { CountryFlag } from '../CountryFlag';
import { useTOr, useFormatNumber } from '../../i18n/LanguageContext';
import type { SearchItemType } from './searchIndexBuilder';
import { SearchEmptyStatePanel } from './SearchEmptyStatePanel';

interface SearchResultsListProps {
  listboxRef: React.RefObject<HTMLDivElement | null>;
  items: SearchItemType[];
  selectedIndex: number;
  query: string;
  onSelectItem: (item: SearchItemType) => void;
  onHoverIndex: (index: number) => void;
  onSelectSuggestion?: (term: string) => void;
}

function getSearchItemKey(item: SearchItemType, idx: number): string {
  switch (item.type) {
    case 'command':
      return `command:${item.data.id}`;
    case 'entity':
      return `entity:${item.data.id}`;
    case 'admin1':
      return `admin1:${item.data.id}`;
    case 'bloc':
      return `bloc:${item.data.id}`;
    case 'region':
      return `region:${item.data.m49Code}`;
    case 'mineral':
      return `mineral:${item.data.iso3}:${item.data.deposit.chemicalSymbol}:${idx}`;
    case 'dataset':
      return `dataset:${item.data.id}`;
    case 'kingdom':
      return `kingdom:${item.data.id}`;
    case 'toponym':
      return `toponym:${item.data.antiqueName}:${idx}`;
    case 'corridor':
      return `corridor:${item.data.source}:${item.data.corridor.id}:${idx}`;
    case 'powerPool':
      return `powerPool:${item.data.pool.id}`;
    case 'ethnic':
      return `ethnic:${item.data.id}`;
    case 'port':
      return `port:${item.data.id}`;
    case 'language':
      return `language:${item.data.id}`;
    case 'report':
      return `report:${item.data.id}`;
    case 'workingPaper':
      return `workingPaper:${item.data.id}`;
    case 'iconography':
      return `iconography:${item.data.objectId || item.data.regId}`;
    case 'castas':
      return `castas:${item.data.id}`;
    case 'indicator':
      return `indicator:${item.data.id}`;
    case 'heritage':
      return `heritage:${item.data.id}`;
  }
}

function renderSearchItemIcon(item: SearchItemType): React.ReactNode {
  switch (item.type) {
    case 'command':
      return (
        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" />
        </div>
      );
    case 'entity':
      return <CountryFlag entityId={item.data.id} size="sm" />;
    case 'admin1':
      return (
        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <MapPin className="w-4 h-4" />
        </div>
      );
    case 'bloc':
      return (
        <div className="w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
          <Building2 className="w-4 h-4" />
        </div>
      );
    case 'region':
      return (
        <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
          <Compass className="w-4 h-4" />
        </div>
      );
    case 'mineral':
      return (
        <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Gem className="w-4 h-4" />
        </div>
      );
    case 'dataset':
      return (
        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <Database className="w-4 h-4" />
        </div>
      );
    case 'kingdom':
      return (
        <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
          <Crown className="w-4 h-4" />
        </div>
      );
    case 'toponym':
      return (
        <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Compass className="w-4 h-4" />
        </div>
      );
    case 'corridor':
      return (
        <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Route className="w-4 h-4" />
        </div>
      );
    case 'powerPool':
      return (
        <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 dark:text-cyan-400 flex items-center justify-center shrink-0">
          <Zap className="w-4 h-4" />
        </div>
      );
    case 'ethnic':
      return (
        <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Users className="w-4 h-4" />
        </div>
      );
    case 'port':
      return (
        <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <Anchor className="w-4 h-4" />
        </div>
      );
    case 'language':
      return (
        <div className="w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
          <Volume2 className="w-4 h-4" />
        </div>
      );
    case 'report':
    case 'workingPaper':
      return (
        <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 flex items-center justify-center shrink-0">
          <FileText className="w-4 h-4" />
        </div>
      );
    case 'iconography':
      return (
        <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
          <ImageIcon className="w-4 h-4" />
        </div>
      );
    case 'castas':
      return (
        <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
          <Palette className="w-4 h-4" />
        </div>
      );
    case 'indicator':
      return (
        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
          <TrendingUp className="w-4 h-4" />
        </div>
      );
    case 'heritage':
      return (
        <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-500 flex items-center justify-center shrink-0">
          <Landmark className="w-4 h-4" />
        </div>
      );
  }
}

function getSearchItemTitle(item: SearchItemType): string {
  switch (item.type) {
    case 'command':
      return item.data.title;
    case 'entity':
    case 'admin1':
    case 'kingdom':
    case 'ethnic':
    case 'port':
    case 'indicator':
    case 'heritage':
      return item.data.name;
    case 'bloc':
      return item.data.shortName;
    case 'region':
      return item.data.region;
    case 'mineral':
      return `${item.data.deposit.mineral} (${item.data.deposit.chemicalSymbol})`;
    case 'dataset':
    case 'report':
    case 'workingPaper':
    case 'iconography':
    case 'castas':
      return item.data.title;
    case 'toponym':
      return `${item.data.antiqueName} → ${item.data.modernName}`;
    case 'corridor':
      return item.data.corridor.name;
    case 'powerPool':
      return `${item.data.pool.acronym} — ${item.data.pool.name}`;
    case 'language':
      return `${item.data.language} (${item.data.autonym})`;
  }
}

function getSearchItemTag(
  item: SearchItemType,
  fmtNum: (value: number, options?: Intl.NumberFormatOptions) => string
): { text: string; className: string } | null {
  switch (item.type) {
    case 'command':
      return { text: item.data.category, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold' };
    case 'entity':
      return { text: item.data.id, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-zinc-200/60 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400' };
    case 'admin1':
      return { text: `${item.data.iso3 || item.data.parent} · Admin-1`, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-800 dark:text-emerald-300' };
    case 'bloc':
      return { text: `${item.data.memberCount} States`, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300' };
    case 'region':
      return { text: `UN M49-${item.data.m49Code}`, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-300' };
    case 'powerPool':
      return { text: `${fmtNum(item.data.pool.totalInstalledCapacityMW)} MW`, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-300' };
    case 'corridor':
      return { text: item.data.source === 'precolonial' ? item.data.corridor.commodity : item.data.corridor.rec, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-800 dark:text-amber-300' };
    case 'mineral':
      return { text: `${item.data.countryName} · ${item.data.iso3}`, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-800 dark:text-amber-300' };
    case 'dataset':
      return { text: item.data.code, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-800 dark:text-emerald-300' };
    case 'kingdom':
      return { text: item.data.period, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300' };
    case 'toponym':
      return { text: `${item.data.indigenousName} · ${item.data.category}`, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-800 dark:text-amber-300' };
    case 'ethnic':
      return { text: item.data.linguisticFamily, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-800 dark:text-amber-300' };
    case 'port':
      return { text: item.data.region, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-700 dark:text-rose-300' };
    case 'language':
      return { text: 'Mother Tongue', className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-700 dark:text-teal-300' };
    case 'workingPaper':
      return { text: item.data.seriesNumber, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300' };
    case 'iconography':
      return { text: `Plate ${item.data.regId}`, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400' };
    case 'castas':
      return { text: 'Castas Archive', className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400' };
    case 'heritage':
      return item.data.whcId
        ? { text: `WHC #${item.data.whcId}`, className: 'text-3xs font-mono px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300' }
        : null;
    default:
      return null;
  }
}

function getSearchItemSubtitle(
  item: SearchItemType,
  fmtNum: (value: number, options?: Intl.NumberFormatOptions) => string
): string {
  switch (item.type) {
    case 'command':
      return item.data.action ? item.data.subtitle : `${item.data.subtitle} (Route: #${item.data.tab})`;
    case 'entity':
      return `${item.data.region} · Capital: ${item.data.capital}`;
    case 'admin1':
      return `${item.data.countryName || item.data.parent} · ${item.data.regionName || 'Subnational'} · ${item.data.admin1Code}`;
    case 'bloc':
      return `${item.data.name} · ${item.data.category}${item.data.headquarters ? ` · HQ: ${item.data.headquarters}` : ''}`;
    case 'region':
      return item.data.headline;
    case 'powerPool':
      return `${item.data.region} · HQ: ${item.data.pool.headquarters} · ${item.data.pool.participatingNations} nations`;
    case 'corridor':
      return item.data.source === 'precolonial'
        ? `${item.data.corridor.startName} ↔ ${item.data.corridor.endName} · ${item.data.corridor.historicalPeriod || 'Trade Corridor'}`
        : `${item.data.corridor.originPort} → ${item.data.corridor.destinationHub} · ${item.data.corridor.distanceKm} km · ${item.data.corridor.annualTradeVolumeUSD}`;
    case 'mineral':
      return `${item.data.deposit.category} · ${item.data.deposit.primaryLocations.slice(0, 2).join(', ')} · ${item.data.deposit.refiningStatus}`;
    case 'dataset':
      return `${item.data.leadAgency} · ${item.data.subDomain} · ${item.data.spatialResolution}`;
    case 'kingdom':
      return `${item.data.region} · Capital: ${item.data.capital} · ${item.data.modernCountries.join(', ')}`;
    case 'toponym':
      return `${item.data.modernCountry} · ${item.data.plateSource} · ${item.data.note}`;
    case 'ethnic':
      return `${item.data.country} · ${item.data.region} · ${item.data.historicalEmbarkation}`;
    case 'port':
      return `${item.data.countryModern} · ${item.data.fortOrType} · ${fmtNum(item.data.estimatedEmbarkations)} embarked`;
    case 'language':
      return `${item.data.family} · ${item.data.country} · “${item.data.greetingText}”`;
    case 'report':
      return `${item.data.categoryLabel} · ${item.data.authors[0]}`;
    case 'workingPaper':
      return `${item.data.type} · ${item.data.author}`;
    case 'iconography':
      return `${item.data.date || 'Historical'} · ${item.data.source}`;
    case 'castas':
      return `${item.data.date} · ${item.data.creator}`;
    case 'indicator':
      return `${item.data.domain} · ${item.data.unit}`;
    case 'heritage':
      return `${item.data.states || item.data.location} · ${item.data.category}`;
  }
}

export const SearchResultsList: React.FC<SearchResultsListProps> = ({
  listboxRef,
  items,
  selectedIndex,
  query,
  onSelectItem,
  onHoverIndex,
  onSelectSuggestion,
}) => {
  const tOr = useTOr();
  const fmtNum = useFormatNumber();

  return (
  <div className="relative flex-1 min-h-0 overflow-hidden">
    <div
      ref={listboxRef}
      id="search-results-listbox"
      role="listbox"
      aria-label={tOr('search.results_aria', 'Search results')}
      className="density-grid max-h-[56dvh] overflow-y-auto overscroll-contain stable-gutter sleek-scrollbar p-3 sm:p-4 space-y-2 pb-8"
    >
      {items.length === 0 ? (
        <SearchEmptyStatePanel query={query} onSelectSuggestion={onSelectSuggestion} />
      ) : (
        items.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          const tag = getSearchItemTag(item, fmtNum);
          return (
            <button
              key={getSearchItemKey(item, idx)}
              id={`search-result-option-${idx}`}
              type="button"
              role="option"
              aria-selected={isSelected}
              onClick={() => onSelectItem(item)}
              onMouseEnter={() => onHoverIndex(idx)}
              className={`density-row w-full p-3 rounded-2xl flex items-center justify-between text-left transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 shadow-sm'
                  : 'border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900/50'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 pr-3">
                {renderSearchItemIcon(item)}
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-sans font-bold text-zinc-900 dark:text-zinc-100 truncate">
                      {getSearchItemTitle(item)}
                    </span>
                    {tag && <span className={tag.className}>{tag.text}</span>}
                  </div>
                  <span className="text-xs font-serif text-zinc-500 dark:text-zinc-400 truncate">
                    {getSearchItemSubtitle(item, fmtNum)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-zinc-400 shrink-0">
                {item.type === 'command' && item.data.shortcut && (
                  <span className="hidden sm:inline-flex text-3xs font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold">
                    {item.data.shortcut}
                  </span>
                )}
                {isSelected && (
                  <span className="hidden sm:inline-flex text-3xs font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                    {tOr('search.jump_hint', 'Jump ↵')}
                  </span>
                )}
                <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          );
        })
      )}
    </div>

    <div
      className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white dark:from-zinc-950 to-transparent pointer-events-none z-10"
      aria-hidden="true"
    />
  </div>
  );
};

export default SearchResultsList;
