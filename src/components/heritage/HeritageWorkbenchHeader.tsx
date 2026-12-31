import React from 'react';
import {
  Landmark,
  Search,
  Upload,
  X,
  AlertTriangle,
  Globe2,
  SlidersHorizontal,
  Dna,
  Volume2,
} from 'lucide-react';
import { AtlasTabList } from '../common/AtlasTabList';
import { SlidingPill } from '../../utils/motion';
import { CountryFlag } from '../CountryFlag';
import { DynamicIcon } from '../DynamicIcon';
import { BiomeFilter } from '../../data/unescoHeritageRegistry';
import { UnescoSiteMetadata } from '../../data/slaveTradeIllustrations';

export type HeritageRegionFilter = 'All' | 'Africa' | 'Arab States';
export type HeritageCategoryFilter = 'All' | 'Cultural' | 'Natural' | 'Mixed' | 'Danger';
export type HeritageViewMode = 'viewer' | 'directory';

export interface HeritageWorkbenchHeaderProps {
  tOr: (key: string, fallback: string) => string;
  activeMeta?: UnescoSiteMetadata;
  activeEntity?: { id: string; name: string };
  activeKingdomMatch?: { id: string; name: string };
  activeToponymMatch?: { antiqueName: string };
  activeEthnicMatch?: string;
  activeMotherTongueMatch?: { language: string };
  activeIllustrationTitle?: string;
  totalSitesCount: number;
  filteredCount: number;
  africaCount: number;
  arabStatesCount: number;
  dangerCount: number;
  regionFilter: HeritageRegionFilter;
  categoryFilter: HeritageCategoryFilter;
  biomeFilter: BiomeFilter;
  biomeCounts: Record<string, number>;
  searchQuery: string;
  viewMode: HeritageViewMode;
  focusedHeritageEntity: { id: string; name: string; count: number } | null;
  xmlImportStatusMessage?: string;
  onSelectCountry: (entityId: string) => void;
  onOpenKingdomOrToponym: () => void;
  onOpenEthnicTree: () => void;
  onOpenLanguages: () => void;
  onRegionChange: (region: HeritageRegionFilter) => void;
  onCategoryChange: (cat: HeritageCategoryFilter) => void;
  onOpenBiomePanel: () => void;
  onSearchQueryChange: (query: string) => void;
  onOpenXmlModal: () => void;
  onViewModeChange: (mode: HeritageViewMode) => void;
}

export const HeritageWorkbenchHeader: React.FC<HeritageWorkbenchHeaderProps> = ({
  tOr,
  activeMeta,
  activeEntity,
  activeKingdomMatch,
  activeToponymMatch,
  activeEthnicMatch,
  activeMotherTongueMatch,
  activeIllustrationTitle,
  totalSitesCount,
  filteredCount,
  africaCount,
  arabStatesCount,
  dangerCount,
  regionFilter,
  categoryFilter,
  biomeFilter,
  biomeCounts,
  searchQuery,
  viewMode,
  focusedHeritageEntity,
  xmlImportStatusMessage,
  onSelectCountry,
  onOpenKingdomOrToponym,
  onOpenEthnicTree,
  onOpenLanguages,
  onRegionChange,
  onCategoryChange,
  onOpenBiomePanel,
  onSearchQueryChange,
  onOpenXmlModal,
  onViewModeChange,
}) => {
  return (
    <header className="w-full shrink-0 border-b border-stone-200/90 dark:border-stone-800/90 bg-parchment/98 dark:bg-stone-950/98 backdrop-blur-md px-3 sm:px-6 py-2 flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 z-20 shadow-xs">
      {/* Left: View Title, Active Property Badge & Country Dossier Jump */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="p-1.5 rounded-xl bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/15 dark:border-amber-400/20 text-amber-900 dark:text-amber-400 shrink-0">
          <Landmark className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-serif font-bold text-xs sm:text-sm md:text-base text-stone-900 dark:text-stone-100 whitespace-nowrap">
              {tOr('heritage.archive_title', 'UNESCO World Heritage Archive')}
            </h1>
            {activeMeta && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-900 dark:text-amber-300 font-mono text-4xs font-bold border border-amber-500/30 whitespace-nowrap">
                WHC #{activeMeta.idNumber} · {activeMeta.region}
              </span>
            )}
            {activeMeta?.entityId && activeEntity && (
              <button
                type="button"
                onClick={() => onSelectCountry(activeMeta.entityId!)}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-stone-200/70 hover:bg-stone-300/80 dark:bg-stone-800 dark:hover:bg-stone-700 text-3xs font-mono font-semibold text-stone-800 dark:text-stone-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title={tOr('heritage.open_dossier_tpl', 'Open {name} Country Dossier').replace('{name}', activeEntity.name)}
              >
                <CountryFlag entityId={activeMeta.entityId} size="xs" />
                <span>{activeMeta.states}</span>
              </button>
            )}
            {(activeKingdomMatch || activeToponymMatch) && (
              <button
                type="button"
                onClick={onOpenKingdomOrToponym}
                className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-900/10 hover:bg-amber-900/20 dark:bg-amber-400/10 dark:hover:bg-amber-400/20 text-3xs font-mono font-bold text-amber-900 dark:text-amber-300 border border-amber-900/20 dark:border-amber-400/25 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title={
                  activeKingdomMatch
                    ? tOr('heritage.explore_kingdom_tpl', 'Explore {name} in Historical Kingdoms Atlas').replace('{name}', activeKingdomMatch.name)
                    : tOr('heritage.inspect_toponym_tpl', 'Inspect "{name}" in Archival Cartography').replace('{name}', activeToponymMatch!.antiqueName)
                }
              >
                <Globe2 className="w-3 h-3 shrink-0" />
                <span>{activeKingdomMatch ? activeKingdomMatch.name : activeToponymMatch!.antiqueName}</span>
              </button>
            )}
            {activeEntity && activeEthnicMatch && (
              <button
                type="button"
                onClick={onOpenEthnicTree}
                className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-stone-200/70 hover:bg-stone-300/80 dark:bg-stone-800 dark:hover:bg-stone-700 text-3xs font-mono font-semibold text-stone-800 dark:text-stone-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title={tOr('heritage.explore_ethnic_tpl', 'Explore {ethnic} lineages for {country} in Ancestral Tree of Life')
                  .replace('{ethnic}', activeEthnicMatch)
                  .replace('{country}', activeEntity.name)}
              >
                <Dna className="w-3 h-3 shrink-0 text-amber-700 dark:text-amber-400" />
                <span>{activeEthnicMatch}</span>
              </button>
            )}
            {activeEntity && activeMotherTongueMatch && (
              <button
                type="button"
                onClick={onOpenLanguages}
                className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-stone-200/70 hover:bg-stone-300/80 dark:bg-stone-800 dark:hover:bg-stone-700 text-3xs font-mono font-semibold text-stone-800 dark:text-stone-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                title={tOr('heritage.listen_tongue_tpl', 'Listen to {lang} in Languages & Audio').replace('{lang}', activeMotherTongueMatch.language)}
              >
                <Volume2 className="w-3 h-3 shrink-0 text-teal-700 dark:text-teal-400" />
                <span>{activeMotherTongueMatch.language}</span>
              </button>
            )}
            {activeIllustrationTitle && (
              <span className="text-2xs font-serif italic text-stone-700 dark:text-stone-300 truncate max-w-xs md:max-w-md hidden 2xl:inline">
                • {activeIllustrationTitle}
              </span>
            )}
          </div>
          <p className="text-3xs font-mono text-stone-500 dark:text-stone-400 truncate hidden md:block">
            {tOr('heritage.africa_label', 'Africa')} ({africaCount}) &amp; {tOr('heritage.arab_states_label', 'Arab States')} ({arabStatesCount}) • {tOr('heritage.registry_subtitle', '1972 UNESCO World Heritage Convention Registry')}
          </p>
        </div>
      </div>

      {/* Center / Right Controls: Region Filter, Category Filter, Search, XML Ingest & View Switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Region Filter Pills */}
        <AtlasTabList<HeritageRegionFilter>
          ariaLabel={tOr('heritage.filter_region_aria', 'Filter heritage sites by region')}
          className="relative inline-flex p-0.5 rounded-xl bg-stone-200/70 dark:bg-stone-900 border border-stone-300/60 dark:border-stone-800 text-2xs font-mono"
          value={regionFilter}
          onChange={onRegionChange}
          items={(['All', 'Africa', 'Arab States'] as HeritageRegionFilter[]).map((reg) => ({
            id: reg,
            label:
              reg === 'All'
                ? `${tOr('heritage.all_label', 'All')} (${totalSitesCount})`
                : reg === 'Africa'
                ? `${tOr('heritage.africa_label', 'Africa')} (${africaCount})`
                : `${tOr('heritage.arab_states_label', 'Arab States')} (${arabStatesCount})`,
          }))}
          getTabClassName={(_item, isSelected) =>
            `relative px-2.5 py-1 rounded-lg font-bold transition-colors duration-150 cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500 ${
              isSelected
                ? 'text-white dark:text-stone-950 shadow-2xs'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
            }`
          }
          renderActiveIndicator={() => (
            <SlidingPill
              layoutId="heritageRegionPill"
              className="absolute inset-0 rounded-lg bg-amber-900 dark:bg-amber-500 shadow-2xs"
            />
          )}
          renderItem={({ item, activeIndicator }) => (
            <>
              {activeIndicator}
              <span className="relative z-10">{item.label}</span>
            </>
          )}
        />

        {/* Category Filter Pills */}
        <AtlasTabList<HeritageCategoryFilter>
          ariaLabel={tOr('heritage.filter_category_aria', 'Filter heritage sites by category')}
          className="relative inline-flex p-0.5 rounded-xl bg-stone-200/70 dark:bg-stone-900 border border-stone-300/60 dark:border-stone-800 text-2xs font-mono overflow-x-auto max-w-full"
          value={categoryFilter}
          onChange={onCategoryChange}
          items={(['All', 'Cultural', 'Natural', 'Mixed', 'Danger'] as HeritageCategoryFilter[]).map((cat) => ({
            id: cat,
            label:
              cat === 'Danger'
                ? `${tOr('heritage.danger_label', 'In Danger')} (${dangerCount})`
                : cat === 'All'
                ? tOr('heritage.all_label', 'All')
                : cat === 'Cultural'
                ? tOr('heritage.cat_cultural', 'Cultural')
                : cat === 'Natural'
                ? tOr('heritage.cat_natural', 'Natural')
                : tOr('heritage.cat_mixed', 'Mixed'),
          }))}
          getTabClassName={(item, isActive) => {
            const isDanger = item.id === 'Danger';
            return `relative px-2 py-1 rounded-lg font-bold transition-colors duration-150 cursor-pointer select-none whitespace-nowrap flex items-center gap-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500 ${
              isActive
                ? isDanger
                  ? 'text-white shadow-2xs'
                  : 'text-white dark:text-stone-950 shadow-2xs'
                : isDanger
                ? 'text-rose-700 dark:text-rose-400 hover:bg-rose-500/10'
                : 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
            }`;
          }}
          renderActiveIndicator={(item) => (
            <SlidingPill
              layoutId="heritageCategoryPill"
              className={`absolute inset-0 rounded-lg shadow-2xs ${
                item.id === 'Danger' ? 'bg-rose-600' : 'bg-stone-900 dark:bg-stone-100'
              }`}
            />
          )}
          renderItem={({ item, activeIndicator }) => (
            <>
              {activeIndicator}
              {item.id === 'Danger' && <AlertTriangle className="w-3 h-3 shrink-0 relative z-10" />}
              <span className="relative z-10">{item.label}</span>
            </>
          )}
        />

        {/* Sleek Biome Slide Panel Trigger Button */}
        <button
          type="button"
          onClick={onOpenBiomePanel}
          className={`px-2.5 py-1 rounded-xl text-2xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
            biomeFilter !== 'All Biomes'
              ? 'bg-emerald-900/15 dark:bg-emerald-500/20 text-emerald-950 dark:text-emerald-300 border-emerald-600/40 dark:border-emerald-500/40 shadow-xs'
              : 'bg-stone-200/70 hover:bg-stone-300/80 dark:bg-stone-900 dark:hover:bg-stone-800 text-stone-700 hover:text-stone-900 dark:text-stone-300 dark:hover:text-stone-100 border-stone-300/60 dark:border-stone-800'
          }`}
          title={tOr('heritage.open_biomes_title', 'Open Ecological Biomes & Biospheres Catalog')}
        >
          <Globe2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="truncate max-w-[120px] sm:max-w-[150px]">
            {biomeFilter === 'All Biomes' ? tOr('heritage.biomes_label', 'Biomes') : biomeFilter}
          </span>
          <span className="px-1.5 py-0.2 rounded-md text-4xs bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-mono font-bold">
            {biomeCounts[biomeFilter] ?? totalSitesCount}
          </span>
          <SlidersHorizontal className="w-3 h-3 text-stone-400 shrink-0" />
        </button>

        {/* Compact Search Input */}
        <div className="relative w-36 sm:w-48">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchQueryChange(e.target.value)}
            placeholder={tOr('heritage.search_placeholder', 'Search site, state, #ID...')}
            aria-label={tOr('heritage.search_placeholder', 'Search UNESCO heritage sites')}
            className="w-full pl-8 pr-6 py-1 rounded-xl bg-white dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 text-xs font-mono text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-amber-600"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchQueryChange('')}
              aria-label={tOr('heritage.clear_search', 'Clear heritage search')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        {focusedHeritageEntity && (
          <button
            type="button"
            onClick={() =>
              onSearchQueryChange(
                searchQuery.toLowerCase() === focusedHeritageEntity.name.toLowerCase()
                  ? ''
                  : focusedHeritageEntity.name
              )
            }
            className={`px-2.5 py-1 rounded-xl text-2xs font-mono font-bold flex items-center gap-1 border transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              searchQuery.toLowerCase() === focusedHeritageEntity.name.toLowerCase()
                ? 'bg-amber-700 text-white border-amber-700'
                : 'bg-amber-50/80 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 border-amber-300/70 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-900/50'
            }`}
            title={tOr('heritage.filter_focused_title', 'Filter UNESCO sites for focused country ({name})').replace('{name}', focusedHeritageEntity.name)}
          >
            <CountryFlag entityId={focusedHeritageEntity.id} size="xs" />
            <span>{focusedHeritageEntity.name} ({focusedHeritageEntity.count})</span>
          </button>
        )}

        {/* Import UNESCO XML Button */}
        <button
          type="button"
          onClick={onOpenXmlModal}
          className="px-2.5 py-1 rounded-xl bg-amber-900/10 hover:bg-amber-900/20 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 border border-amber-900/25 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-2xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          title={tOr('heritage.import_xml_title', 'Import Official UNESCO World Heritage XML (<query><row>...)')}
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{tOr('heritage.xml_button', 'UNESCO XML')}</span>
        </button>

        {/* Segmented Switchboard: Plate Viewer vs Directory Grid */}
        <AtlasTabList<HeritageViewMode>
          ariaLabel={tOr('heritage.view_format_aria', 'Switch heritage view format')}
          className="relative inline-flex p-0.5 rounded-xl bg-stone-100 dark:bg-stone-900 border border-stone-200/90 dark:border-stone-800 shrink-0 shadow-inner"
          value={viewMode}
          onChange={onViewModeChange}
          items={[
            { id: 'viewer', tabId: 'heritage-view-tab-viewer', controlsId: 'heritage-view-panel-viewer', label: tOr('heritage.tab_viewer', 'Heritage Viewer') },
            { id: 'directory', tabId: 'heritage-view-tab-directory', controlsId: 'heritage-view-panel-directory', label: `${tOr('heritage.tab_grid', 'Grid')} (${filteredCount})` },
          ]}
          getTabClassName={(_item, isActive) =>
            `relative px-2.5 py-1 rounded-lg text-xs font-sans font-bold transition-colors duration-150 cursor-pointer select-none flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500 ${
              isActive
                ? 'text-white dark:text-stone-900 shadow-xs'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`
          }
          renderActiveIndicator={() => (
            <SlidingPill
              layoutId="heritageViewModePill"
              className="absolute inset-0 rounded-lg bg-stone-900 dark:bg-stone-100 shadow-xs"
            />
          )}
          renderItem={({ item, isActive, activeIndicator }) => (
            <>
              {activeIndicator}
              <DynamicIcon
                icon={item.id === 'viewer' ? 'lucide:gallery-thumbnails' : 'fluent-mdl2:picture-tile'}
                className={`w-3.5 h-3.5 shrink-0 relative z-10 ${
                  isActive ? 'text-amber-400 dark:text-amber-600' : 'text-stone-500'
                }`}
              />
              <span className="relative z-10">{item.label}</span>
            </>
          )}
        />
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        {tOr('heritage.status_showing', 'Showing UNESCO World Heritage properties:')} {filteredCount}.
        {xmlImportStatusMessage ? ` ${xmlImportStatusMessage}` : ''}
      </div>
    </header>
  );
};

export default HeritageWorkbenchHeader;
