import React, { useState, useMemo } from 'react';
import { m } from 'motion/react';
import { 
  SPRING_TACTILE, 
  SlidingPill,
  usePrefersReducedMotion 
} from '../utils/motion';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { AfricanRegion } from '../data/types';
import { localizeRegion } from '../data/countryMetadataI18n';
import { CountryFlag } from '../components/CountryFlag';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { ExploreScreenerPanel } from '../components/explore/ExploreScreenerPanel';
import { ExploreResultsViews } from '../components/explore/ExploreResultsViews';
import { useTOr } from '../i18n/LanguageContext';
import { useCountrySilhouettesLoaded } from '../data/countrySilhouettes';
import { useDensity } from '../contexts/DensityContext';
import { useOptionalSavedEntities } from '../contexts/SavedEntitiesContext';
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  Compass,
  TableProperties,
  Globe,
  SlidersHorizontal,
  RotateCcw,
  ArrowRightLeft,
  Star,
  GitCompare,
  X
} from 'lucide-react';
import { getCountryTradeFlows, useCriticalMineralsLoaded } from '../data/criticalMineralsData';
import { ENTITY_BLOCS, type EntityBlocId } from '../data/entityBlocs';
import {
  ALL_AFRICAN_REGIONS,
  AFRICAN_SIDS_ISO3,
  AFRICAN_LANDLOCKED_ISO3,
} from '../utils/countryClassification';
import {
  parseExploreHashQuery,
  buildExploreHash,
  type ExploreTopologyFilter as TopologyFilter,
  type ExploreSortField as SortField,
  type ExploreSortOrder as SortOrder,
  type ExploreViewLayout,
} from '../utils/urlRouting';

const EXPLORE_REGION_FILTERS: readonly (AfricanRegion | 'All')[] = ['All', ...ALL_AFRICAN_REGIONS];

interface ExploreViewProps {
  onSelectCountry: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  onSelectCountry,
  onNavigateTab
}) => {
  const tOr = useTOr();
  const reducedMotion = usePrefersReducedMotion();
  const { density } = useDensity();
  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  const criticalMineralsLoaded = useCriticalMineralsLoaded();
  const { savedCountries, isCountrySaved, toggleSaveCountry } = useOptionalSavedEntities();
  useCountrySilhouettesLoaded();
  const initialHashState = useMemo(() => parseExploreHashQuery(), []);
  const [searchQuery, setSearchQuery] = useState(initialHashState.q || '');
  const [regionFilter, setRegionFilter] = useState<AfricanRegion | 'All'>(initialHashState.region || 'All');
  const [topologyFilter, setTopologyFilter] = useState<TopologyFilter>(initialHashState.topology || 'all');
  const [savedOnly, setSavedOnly] = useState(Boolean(initialHashState.savedOnly));
  const [compareQueue, setCompareQueue] = useState<string[]>(initialHashState.queue || []);
  const [sortField, setSortField] = useState<SortField>(initialHashState.sort || 'population');
  const [sortOrder, setSortOrder] = useState<SortOrder>(initialHashState.order || 'desc');
  const [viewLayout, setViewLayout] = useState<ExploreViewLayout>(initialHashState.view || 'grid');

  const savedCountrySet = useMemo(
    () => new Set(savedCountries.map((id) => id.toUpperCase())),
    [savedCountries]
  );

  const toggleCompareQueue = (entityId: string) => {
    setCompareQueue((prev) => {
      if (prev.includes(entityId)) {
        return prev.filter((id) => id !== entityId);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), entityId];
      }
      return [...prev, entityId];
    });
  };

  // Multivariate Screener States (URL-synced)
  const [isScreenerOpen, setIsScreenerOpen] = useState(Boolean(initialHashState.screener));
  const [minPopulation, setMinPopulation] = useState(initialHashState.minPop ?? 0); // in millions
  const [minGdp, setMinGdp] = useState(initialHashState.minGdp ?? 0); // in billions
  const [minHdi, setMinHdi] = useState(initialHashState.minHdi ?? 0); // e.g. 0, 0.45, 0.55, 0.65
  const [minIntraTrade, setMinIntraTrade] = useState(initialHashState.minTrade ?? 0); // %
  const [recFilter, setRecFilter] = useState(initialHashState.rec || 'ALL');
  const fromUrlNavRef = React.useRef(false);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    if (fromUrlNavRef.current) {
      fromUrlNavRef.current = false;
      return;
    }
    const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
    if (!rawHash.startsWith('explore')) return;
    let targetHash = buildExploreHash({
      q: searchQuery,
      region: regionFilter,
      topology: topologyFilter,
      savedOnly,
      queue: compareQueue,
      sort: sortField,
      order: sortOrder,
      view: viewLayout,
      screener: isScreenerOpen,
      minPop: minPopulation,
      minGdp,
      minHdi,
      minTrade: minIntraTrade,
      rec: recFilter,
    });
    const qIdx = rawHash.indexOf('?');
    if (qIdx >= 0) {
      const existing = new URLSearchParams(rawHash.slice(qIdx + 1));
      const modal = existing.get('modal');
      if (modal) {
        const nextIdx = targetHash.indexOf('?');
        const nextBase = nextIdx >= 0 ? targetHash.slice(0, nextIdx) : targetHash;
        const nextParams = new URLSearchParams(nextIdx >= 0 ? targetHash.slice(nextIdx + 1) : '');
        nextParams.set('modal', modal);
        const report = existing.get('report');
        if (report) nextParams.set('report', report);
        targetHash = `${nextBase}?${nextParams.toString()}`;
      }
    }
    if (rawHash !== targetHash) {
      try {
        window.history.replaceState(null, '', `#${targetHash}`);
      } catch {
        // Ignore opaque-origin iframe history errors
      }
    }
  }, [
    searchQuery,
    regionFilter,
    topologyFilter,
    savedOnly,
    compareQueue,
    sortField,
    sortOrder,
    viewLayout,
    isScreenerOpen,
    minPopulation,
    minGdp,
    minHdi,
    minIntraTrade,
    recFilter,
  ]);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncFromHash = () => {
      const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
      if (!rawHash.startsWith('explore')) return;
      const parsed = parseExploreHashQuery(rawHash);
      fromUrlNavRef.current = true;
      setSearchQuery(parsed.q || '');
      setRegionFilter(parsed.region || 'All');
      setTopologyFilter(parsed.topology || 'all');
      setSavedOnly(Boolean(parsed.savedOnly));
      setCompareQueue(parsed.queue || []);
      setSortField(parsed.sort || 'population');
      setSortOrder(parsed.order || 'desc');
      setViewLayout(parsed.view || 'grid');
      setIsScreenerOpen(Boolean(parsed.screener));
      setMinPopulation(parsed.minPop ?? 0);
      setMinGdp(parsed.minGdp ?? 0);
      setMinHdi(parsed.minHdi ?? 0);
      setMinIntraTrade(parsed.minTrade ?? 0);
      setRecFilter(parsed.rec || 'ALL');
    };
    window.addEventListener('popstate', syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.removeEventListener('popstate', syncFromHash);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, []);

  const activeScreenerCount = (minPopulation > 0 ? 1 : 0) + 
    (minGdp > 0 ? 1 : 0) + 
    (minHdi > 0 ? 1 : 0) + 
    (minIntraTrade > 0 ? 1 : 0) + 
    (recFilter !== 'ALL' ? 1 : 0);

  const handleResetScreener = () => {
    setMinPopulation(0);
    setMinGdp(0);
    setMinHdi(0);
    setMinIntraTrade(0);
    setRecFilter('ALL');
  };

  const allEntities = useMemo(() => atlas.getAllEntities(), [extendedLoaded]);

  const regions = EXPLORE_REGION_FILTERS;

  const REGION_PILL_BG_CLASSES: Record<AfricanRegion | 'All', string> = {
    'All': 'bg-[#047857]',
    'Northern Africa': 'bg-[#1D4ED8]',
    'Western Africa': 'bg-[#15803D]',
    'Central Africa': 'bg-[#A21CAF]',
    'Eastern Africa': 'bg-[#A16207]',
    'Southern Africa': 'bg-[#B91C1C]'
  };

  const filteredAndSortedEntities = useMemo(() => {
    return allEntities
      .filter(entity => {
        const matchesRegion = regionFilter === 'All' || entity.region === regionFilter;
        const isSids = AFRICAN_SIDS_ISO3.has(entity.id);
        const isLandlocked = AFRICAN_LANDLOCKED_ISO3.has(entity.id);
        const isCoastal = !isLandlocked;
        const matchesTopology = 
          topologyFilter === 'all' ? true :
          topologyFilter === 'sids' ? isSids :
          topologyFilter === 'landlocked' ? isLandlocked :
          topologyFilter === 'coastal' ? (isCoastal && !isSids) : true;

        const matchesQuery = !searchQuery || 
          entity.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          entity.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          entity.capital.toLowerCase().includes(searchQuery.toLowerCase());

        // Screener threshold checks
        const pop = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL') || 0;
        const gdp = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.CD') || 0;
        const hdiVal = atlas.getIndicatorValue(entity.id, 'UNDP.HDI.INDEX') || 0;
        const tradeFlows = getCountryTradeFlows(entity.id, entity.name);

        const matchesPop = minPopulation === 0 || pop >= minPopulation;
        const matchesGdp = minGdp === 0 || gdp >= minGdp;
        const matchesHdi = minHdi === 0 || hdiVal >= minHdi;
        const matchesTrade = minIntraTrade === 0 || tradeFlows.intraAfricanSharePct >= minIntraTrade;
        const matchesRec = recFilter === 'ALL' || Boolean(ENTITY_BLOCS[recFilter as EntityBlocId]?.memberIso3s.includes(entity.id));
        const matchesSaved = !savedOnly || savedCountrySet.has(entity.id.toUpperCase());

        return matchesRegion && matchesTopology && matchesQuery && matchesPop && matchesGdp && matchesHdi && matchesTrade && matchesRec && matchesSaved;
      })
      .sort((a, b) => {
        let valA: number | string = 0;
        let valB: number | string = 0;

        switch (sortField) {
          case 'name':
            valA = a.name;
            valB = b.name;
            break;
          case 'population':
            valA = atlas.getIndicatorValue(a.id, 'SP.POP.TOTL') || 0;
            valB = atlas.getIndicatorValue(b.id, 'SP.POP.TOTL') || 0;
            break;
          case 'gdp':
            valA = atlas.getIndicatorValue(a.id, 'NY.GDP.MKTP.CD') || 0;
            valB = atlas.getIndicatorValue(b.id, 'NY.GDP.MKTP.CD') || 0;
            break;
          case 'hdi':
            valA = atlas.getIndicatorValue(a.id, 'UNDP.HDI.INDEX') || 0;
            valB = atlas.getIndicatorValue(b.id, 'UNDP.HDI.INDEX') || 0;
            break;
          case 'area':
            valA = a.landAreaKm2 || 0;
            valB = b.landAreaKm2 || 0;
            break;
        }

        if (typeof valA === 'string' && typeof valB === 'string') {
          return sortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return sortOrder === 'asc' ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
      });
  }, [allEntities, regionFilter, topologyFilter, searchQuery, sortField, sortOrder, minPopulation, minGdp, minHdi, minIntraTrade, recFilter, savedOnly, savedCountrySet, extendedLoaded, obsRevision, criticalMineralsLoaded]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <section aria-label={tOr('explore.aria_label', 'Sovereign African Nations Continental Explorer')} className="density-section space-y-8">
      {/* Header Banner */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 sm:p-6 md:p-8 shadow-2xl transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
              <Compass className="w-3.5 h-3.5" />
              <span>{tOr('explore.eyebrow', 'AFRICA ATLAS · CONTINENTAL EXPLORATION')}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
              {tOr('explore.title', 'Explore 54 Sovereign African Nations')}
            </h1>
            <p className="density-compact-hide text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl">
              {tOr('explore.subtitle', 'Filter by sub-region, sort by macro-economic indicators, search capitals, and access high-resolution sovereign country dossiers.')}
            </p>
          </div>

          {/* Grid / Table / Matrix Toggle */}
          <AtlasTabList<'grid' | 'table' | 'matrix'>
            ariaLabel={tOr('explore.directory_aria', 'Directory view layout')}
            className="flex items-center bg-zinc-100 dark:bg-zinc-900 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 shrink-0 self-start md:self-auto gap-0.5"
            value={viewLayout}
            onChange={setViewLayout}
            items={[
              { id: 'grid', label: tOr('explore.layout_grid', 'Grid'), icon: <Grid className="w-4 h-4 relative z-10" /> },
              { id: 'table', label: tOr('explore.layout_table', 'Table'), icon: <List className="w-4 h-4 relative z-10" /> },
              { id: 'matrix', label: tOr('explore.layout_matrix', 'Matrix'), icon: <TableProperties className="w-4 h-4 relative z-10" /> },
            ]}
            getTabClassName={(_item, isActive) =>
              `relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isActive
                  ? 'text-zinc-900 dark:text-zinc-100 shadow-xs'
                  : 'text-zinc-700 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`
            }
            renderActiveIndicator={() => (
              <SlidingPill
                layoutId="exploreLayoutToggle"
                className="absolute inset-0 rounded-xl bg-white dark:bg-zinc-800 shadow-xs"
              />
            )}
            renderItem={({ item, activeIndicator }) => (
              <>
                {activeIndicator}
                {item.icon}
                <span className="relative z-10">{item.label}</span>
              </>
            )}
          />
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-900 flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={tOr('explore.search_placeholder', 'Search by country, capital or ISO code...')}
              aria-label={tOr('explore.search_placeholder', 'Search nations by country, capital, or ISO code')}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs font-medium text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            />
          </div>

          {/* Region Tabs Filter - Horizontal Swipe on Mobile, Wrapping on sm+ */}
          <div className="flex flex-nowrap overflow-x-auto scroll-shadow-x no-scrollbar sm:flex-wrap items-center gap-1.5 pb-1 sm:pb-0">
            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium me-1 hidden lg:inline-flex items-center gap-1">
              <Filter className="w-3 h-3" /> {tOr('explore.region_filter', 'Region:')}
            </span>
            {regions.map(r => {
              const isSelected = regionFilter === r;
              const pillBgClass = REGION_PILL_BG_CLASSES[r];
              return (
                <button
                  type="button"
                  key={r}
                  onClick={() => setRegionFilter(r)}
                  className={`relative px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    isSelected
                      ? 'text-white font-bold shadow-xs'
                      : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                  }`}
                >
                  {isSelected && (
                    <SlidingPill
                      layoutId="exploreRegionPill"
                      className={`absolute inset-0 rounded-xl shadow-xs ${pillBgClass}`}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{r === 'All' ? tOr('heritage.all_label', 'All') : localizeRegion(r, tOr)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Topology & Special Category Filters */}
        <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-900/60 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-nowrap overflow-x-auto scroll-shadow-x no-scrollbar sm:flex-wrap items-center gap-1.5 pb-1 sm:pb-0 max-w-full">
            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-mono flex items-center gap-1 me-1 shrink-0 whitespace-nowrap">
              <Globe className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" /> {tOr('explore.topology_label', 'Topology:')}
            </span>
            {[
              { id: 'all' as TopologyFilter, label: tOr('explore.topology_all', 'All (54)') },
              { id: 'coastal' as TopologyFilter, label: tOr('explore.topology_coastal', 'Coastal States (33)') },
              { id: 'landlocked' as TopologyFilter, label: tOr('explore.topology_landlocked', 'Landlocked / LLDCs (15)') },
              { id: 'sids' as TopologyFilter, label: tOr('explore.topology_sids', 'Island States / SIDS (6)') },
            ].map(tf => {
              const isSelected = topologyFilter === tf.id;
              return (
                <button
                  type="button"
                  key={tf.id}
                  onClick={() => setTopologyFilter(tf.id)}
                  className={`relative px-3 py-1 min-h-[34px] rounded-xl text-xs font-mono font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer select-none border border-zinc-200 dark:border-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                    isSelected
                      ? 'text-cyan-900 dark:text-cyan-200 font-bold shadow-xs'
                      : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300'
                  }`}
                >
                  {isSelected && (
                    <SlidingPill
                      layoutId="exploreTopologyPill"
                      className="absolute inset-0 rounded-xl bg-cyan-100/90 dark:bg-cyan-950/80 border border-cyan-400 dark:border-cyan-600 shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tf.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(savedCountries.length > 0 || savedOnly) && (
              <button
                type="button"
                onClick={() => setSavedOnly(prev => !prev)}
                aria-pressed={savedOnly}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer select-none border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  savedOnly
                    ? 'bg-amber-100/90 dark:bg-amber-950/80 border-amber-400 dark:border-amber-600 text-amber-900 dark:text-amber-200 shadow-xs'
                    : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-amber-300'
                }`}
                title={tOr('explore.saved_only_title', 'Show only countries bookmarked in your saved dossier list')}
              >
                <Star className={`w-3.5 h-3.5 ${savedOnly ? 'fill-amber-500 text-amber-500' : 'text-amber-500'}`} />
                <span>{tOr('explore.saved_label', 'Saved')} ({savedCountries.length})</span>
              </button>
            )}

            <m.button
              type="button"
              onClick={() => setIsScreenerOpen(prev => !prev)}
              whileHover={reducedMotion ? undefined : { scale: 1.02 }}
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                isScreenerOpen || activeScreenerCount > 0
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-purple-300'
              }`}
              title={tOr('explore.screener_toggle_title', 'Toggle Multivariate Econometric Screener (Population, GDP, HDI, Intra-African Trade, RECs)')}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{tOr('explore.screener_btn', 'Multivariate Screener')}</span>
              {activeScreenerCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-white text-purple-700 text-3xs flex items-center justify-center font-bold">
                  {activeScreenerCount}
                </span>
              )}
            </m.button>

            <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400 tabular-nums">
              {tOr('explore.showing_prefix', 'Showing')} {filteredAndSortedEntities.length} {tOr('explore.of_54_suffix', 'of 54 sovereign nations')}
            </span>
          </div>
        </div>
      </div>

      {/* Multivariate Econometric Screener Panel */}
      <ExploreScreenerPanel
        isOpen={isScreenerOpen}
        reducedMotion={reducedMotion}
        activeScreenerCount={activeScreenerCount}
        minPopulation={minPopulation}
        setMinPopulation={setMinPopulation}
        minGdp={minGdp}
        setMinGdp={setMinGdp}
        minHdi={minHdi}
        setMinHdi={setMinHdi}
        minIntraTrade={minIntraTrade}
        setMinIntraTrade={setMinIntraTrade}
        recFilter={recFilter}
        setRecFilter={setRecFilter}
        handleResetScreener={handleResetScreener}
        filteredEntities={filteredAndSortedEntities}
        onNavigateTab={onNavigateTab}
      />

      {/* Compare Queue Tray */}
      {compareQueue.length > 0 && (
        <div
          role="region"
          aria-label={tOr('explore.compare_queue', 'Comparison queue')}
          className="density-card-sm rounded-2xl border border-emerald-300/80 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono font-bold text-emerald-800 dark:text-emerald-300">
              <GitCompare className="w-4 h-4" />
              {tOr('explore.compare_queue', 'Compare Queue')} ({compareQueue.length}/4):
            </span>
            {compareQueue.map((cId) => {
              const ent = atlas.getEntity(cId);
              return (
                <button
                  key={cId}
                  type="button"
                  onClick={() => toggleCompareQueue(cId)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white dark:bg-zinc-900 border border-emerald-300 dark:border-emerald-700 text-zinc-900 dark:text-zinc-100 font-semibold hover:border-rose-400 cursor-pointer"
                  title={tOr('explore.remove_queue_title', 'Remove {country} from compare queue').replace('{country}', ent?.name || cId)}
                >
                  <CountryFlag entityId={cId} size="sm" />
                  <span>{ent?.name || cId}</span>
                  <X className="w-3 h-3 text-zinc-400 hover:text-rose-500" />
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareQueue([])}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
            >
              {tOr('explore.clear', 'Clear')}
            </button>
            {onNavigateTab && (
              <button
                type="button"
                disabled={compareQueue.length < 2}
                onClick={() => onNavigateTab(`compare?countries=${compareQueue.join(',')}`)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>{compareQueue.length < 2 ? tOr('explore.select_two', 'Select at least 2 nations') : `${tOr('explore.compare_selected', 'Compare Selected')} (${compareQueue.length}/4)`}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results Count & Sort Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
        <div className="flex flex-wrap items-center gap-2.5">
          <span>
            {tOr('explore.showing_prefix', 'Showing')} <strong className="text-zinc-900 dark:text-zinc-100 font-bold">{filteredAndSortedEntities.length}</strong> {tOr('explore.nations_unit', 'nations')}
            {regionFilter !== 'All' && ` ${tOr('explore.in_prefix', 'in')} ${localizeRegion(regionFilter, tOr)}`}
          </span>
          {onNavigateTab && filteredAndSortedEntities.length >= 2 && (
            <button
              type="button"
              onClick={() =>
                onNavigateTab(
                  `compare?countries=${filteredAndSortedEntities
                    .slice(0, 4)
                    .map((e) => e.id)
                    .join(',')}`
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <ArrowRightLeft className="w-3 h-3" />
              <span>{tOr('explore.compare_top_prefix', 'Compare Top')} {Math.min(4, filteredAndSortedEntities.length)} {tOr('explore.matches_arrow', 'Matches →')}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap max-w-full">
          <span className="text-zinc-600 dark:text-zinc-400 font-medium me-0.5 shrink-0">{tOr('explore.sort_by', 'Sort by:')}</span>
          <div 
            className="flex items-center overflow-x-auto scroll-shadow-x no-scrollbar max-w-full bg-zinc-100 dark:bg-zinc-900 p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs"
            role="group"
            aria-label={tOr('explore.sort_aria', 'Sort nations criteria')}
          >
            {(['population', 'gdp', 'hdi', 'area', 'name'] as SortField[]).map(field => {
              const isSelected = sortField === field;
              const sortLabelMap: Record<SortField, string> = {
                population: tOr('explore.sort_population', 'Population'),
                gdp: tOr('explore.sort_gdp', 'GDP'),
                hdi: tOr('explore.sort_hdi', 'HDI'),
                area: tOr('explore.sort_area', 'Area'),
                name: tOr('explore.sort_name', 'Name'),
              };
              return (
                <button
                  type="button"
                  key={field}
                  onClick={() => toggleSort(field)}
                  className={`relative px-2.5 py-1.5 rounded-lg font-semibold whitespace-nowrap shrink-0 cursor-pointer select-none transition-colors duration-150 flex items-center gap-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500 ${
                    isSelected
                      ? 'text-emerald-950 dark:text-emerald-100 font-bold shadow-2xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                  title={tOr('explore.sort_by_field_title', 'Sort by {field}').replace('{field}', sortLabelMap[field])}
                >
                  {isSelected && (
                    <SlidingPill
                      layoutId="exploreSortCriteriaPill"
                      className="absolute inset-0 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-400/60 dark:border-emerald-600/60 shadow-2xs"
                    />
                  )}
                  <span className="relative z-10">{sortLabelMap[field]}</span>
                  {isSelected && (
                    <m.span
                      animate={{ rotate: sortOrder === 'asc' ? 180 : 0 }}
                      transition={SPRING_TACTILE}
                      className="relative z-10 inline-block text-2xs font-mono leading-none"
                    >
                      ↓
                    </m.span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredAndSortedEntities.length === 0 && (
        <div className="p-12 text-center rounded-3xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-white/60 dark:bg-zinc-950/60 shadow-sm space-y-3">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-500 dark:text-zinc-400">
            <Search className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {tOr('explore.empty_title', 'No sovereign nations match your current filter and threshold parameters.')}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-md mx-auto">
            {tOr('explore.empty_desc', 'Try adjusting your search query, selecting another geographic region, or resetting econometric screener thresholds.')}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setRegionFilter('All');
              setTopologyFilter('all');
              setSavedOnly(false);
              handleResetScreener();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer select-none"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{tOr('explore.reset_all_filters', 'Reset All Filters')}</span>
          </button>
        </div>
      )}

      {/* Results Layouts: Grid / Table / Density Matrix */}
      <ExploreResultsViews
        viewLayout={viewLayout}
        entities={filteredAndSortedEntities}
        density={density}
        reducedMotion={reducedMotion}
        compareQueue={compareQueue}
        isCountrySaved={isCountrySaved}
        toggleSaveCountry={toggleSaveCountry}
        toggleCompareQueue={toggleCompareQueue}
        onSelectCountry={onSelectCountry}
      />
    </section>
  );
};

export default ExploreView;
