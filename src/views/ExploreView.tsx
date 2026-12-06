import React, { useState, useMemo } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { 
  SPRING_TACTILE, 
  SPRING_SNAPPY,
  SlidingPill,
  StaggerGrid,
  StaggerGridItem,
  getRegionCardTonalStyle,
  usePrefersReducedMotion 
} from '../utils/motion';
import { atlas } from '../data/atlas-store';
import { useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { AfricanRegion, AtlasEntity } from '../data/types';
import { CountryFlag } from '../components/CountryFlag';
import { AtlasSelect } from '../components/common/AtlasSelect';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { formatPopulation, formatGDP, formatHDI, formatArea } from '../data/atlas-formatters';
import { useTranslation } from '../i18n/LanguageContext';
import { getCountrySilhouette, useCountrySilhouettesLoaded } from '../data/countrySilhouettes';
import { getCountryRegionTonalPalette } from '../data/unGeoschemeColors';
import { useDensity } from '../contexts/DensityContext';
import { useOptionalSavedEntities } from '../contexts/SavedEntitiesContext';
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  ChevronRight, 
  Compass,
  TableProperties,
  Anchor,
  Mountain,
  Globe,
  Sparkles,
  SlidersHorizontal,
  RotateCcw,
  ArrowRightLeft,
  Check,
  Star,
  GitCompare,
  X
} from 'lucide-react';
import { getCountryTradeFlows } from '../data/criticalMineralsData';
import { ENTITY_BLOCS, type EntityBlocId } from '../data/entityBlocs';

interface ExploreViewProps {
  onSelectCountry: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

type SortField = 'name' | 'population' | 'gdp' | 'hdi' | 'area';
type SortOrder = 'asc' | 'desc';
type TopologyFilter = 'all' | 'coastal' | 'landlocked' | 'sids';

const SIDS_SET = new Set(['CPV', 'STP', 'MUS', 'SYC', 'COM']);
const LANDLOCKED_SET = new Set(['BFA', 'BDI', 'CAF', 'TCD', 'SWZ', 'ETH', 'LSO', 'MWI', 'MLI', 'NER', 'RWA', 'SSD', 'UGA', 'ZMB', 'ZWE']);

const VALID_REGIONS = new Set<string>([
  'All',
  'Northern Africa',
  'Western Africa',
  'Central Africa',
  'Eastern Africa',
  'Southern Africa',
]);
const VALID_TOPOLOGIES = new Set<TopologyFilter>(['all', 'coastal', 'landlocked', 'sids']);
const VALID_SORT_FIELDS = new Set<SortField>(['name', 'population', 'gdp', 'hdi', 'area']);
const VALID_LAYOUTS = new Set<'grid' | 'table' | 'matrix'>(['grid', 'table', 'matrix']);

function readExploreHashParams() {
  if (typeof window === 'undefined') return {};
  const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!rawHash.startsWith('explore')) return {};
  const qIdx = rawHash.indexOf('?');
  const queryStr = qIdx >= 0 ? rawHash.slice(qIdx + 1) : '';
  if (!queryStr) return {};
  const params = new URLSearchParams(queryStr);
  const regionRaw = params.get('region');
  const topoRaw = params.get('topology') as TopologyFilter | null;
  const sortRaw = params.get('sort') as SortField | null;
  const orderRaw = params.get('order') as SortOrder | null;
  const viewRaw = params.get('view') as 'grid' | 'table' | 'matrix' | null;
  const queueRaw = params.get('queue');
  return {
    q: params.get('q') || '',
    region: regionRaw && VALID_REGIONS.has(regionRaw) ? (regionRaw as AfricanRegion | 'All') : undefined,
    topology: topoRaw && VALID_TOPOLOGIES.has(topoRaw) ? topoRaw : undefined,
    savedOnly: params.get('saved') === '1',
    sort: sortRaw && VALID_SORT_FIELDS.has(sortRaw) ? sortRaw : undefined,
    order: orderRaw === 'asc' || orderRaw === 'desc' ? orderRaw : undefined,
    view: viewRaw && VALID_LAYOUTS.has(viewRaw) ? viewRaw : undefined,
    queue: queueRaw
      ? queueRaw.split(',').map(s => s.trim().toUpperCase()).filter(Boolean).slice(0, 4)
      : undefined,
  };
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  onSelectCountry,
  onNavigateTab
}) => {
  const { t } = useTranslation();
  const reducedMotion = usePrefersReducedMotion();
  const { density } = useDensity();
  const obsRevision = useAtlasObservationRevision();
  const { savedCountries, isCountrySaved, toggleSaveCountry } = useOptionalSavedEntities();
  useCountrySilhouettesLoaded();
  const initialHashState = useMemo(() => readExploreHashParams(), []);
  const [searchQuery, setSearchQuery] = useState(initialHashState.q || '');
  const [regionFilter, setRegionFilter] = useState<AfricanRegion | 'All'>(initialHashState.region || 'All');
  const [topologyFilter, setTopologyFilter] = useState<TopologyFilter>(initialHashState.topology || 'all');
  const [savedOnly, setSavedOnly] = useState(Boolean(initialHashState.savedOnly));
  const [compareQueue, setCompareQueue] = useState<string[]>(initialHashState.queue || []);
  const [sortField, setSortField] = useState<SortField>(initialHashState.sort || 'population');
  const [sortOrder, setSortOrder] = useState<SortOrder>(initialHashState.order || 'desc');
  const [viewLayout, setViewLayout] = useState<'grid' | 'table' | 'matrix'>(initialHashState.view || 'grid');

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
    if (!rawHash.startsWith('explore')) return;
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (regionFilter !== 'All') params.set('region', regionFilter);
    if (topologyFilter !== 'all') params.set('topology', topologyFilter);
    if (savedOnly) params.set('saved', '1');
    if (compareQueue.length > 0) params.set('queue', compareQueue.join(','));
    if (sortField !== 'population') params.set('sort', sortField);
    if (sortOrder !== 'desc') params.set('order', sortOrder);
    if (viewLayout !== 'grid') params.set('view', viewLayout);
    const qs = params.toString();
    const targetHash = qs ? `explore?${qs}` : 'explore';
    if (rawHash !== targetHash) {
      try {
        window.history.replaceState(null, '', `#${targetHash}`);
      } catch {
        // Ignore opaque-origin iframe history errors
      }
    }
  }, [searchQuery, regionFilter, topologyFilter, savedOnly, compareQueue, sortField, sortOrder, viewLayout]);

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

  // Multivariate Screener States
  const [isScreenerOpen, setIsScreenerOpen] = useState(false);
  const [minPopulation, setMinPopulation] = useState(0); // in millions
  const [minGdp, setMinGdp] = useState(0); // in billions
  const [minHdi, setMinHdi] = useState(0); // e.g. 0, 0.45, 0.55, 0.65
  const [minIntraTrade, setMinIntraTrade] = useState(0); // %
  const [recFilter, setRecFilter] = useState('ALL');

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

  const allEntities = atlas.getAllEntities();

  const regions: (AfricanRegion | 'All')[] = [
    'All',
    'Northern Africa',
    'Western Africa',
    'Central Africa',
    'Eastern Africa',
    'Southern Africa'
  ];

  const REGION_ACCENT_COLORS: Record<AfricanRegion | 'All', string> = {
    'All': '#047857',
    'Northern Africa': '#1D4ED8',
    'Western Africa': '#15803D',
    'Central Africa': '#A21CAF',
    'Eastern Africa': '#A16207',
    'Southern Africa': '#B91C1C'
  };

  const filteredAndSortedEntities = useMemo(() => {
    return allEntities
      .filter(entity => {
        const matchesRegion = regionFilter === 'All' || entity.region === regionFilter;
        const isSids = SIDS_SET.has(entity.id);
        const isLandlocked = LANDLOCKED_SET.has(entity.id);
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
  }, [allEntities, regionFilter, topologyFilter, searchQuery, sortField, sortOrder, minPopulation, minGdp, minHdi, minIntraTrade, recFilter, savedOnly, savedCountrySet, obsRevision]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <section aria-label="Sovereign African Nations Continental Explorer" className="density-section space-y-8 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 sm:p-6 md:p-8 shadow-2xl transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
              <Compass className="w-3.5 h-3.5" />
              <span>AFRICA ATLAS · CONTINENTAL EXPLORATION</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-100">
              Explore 54 Sovereign African Nations
            </h1>
            <p className="density-compact-hide text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl">
              Filter by sub-region, sort by macro-economic indicators, search capitals, and access high-resolution sovereign country dossiers.
            </p>
          </div>

          {/* Grid / Table / Matrix Toggle */}
          <AtlasTabList<'grid' | 'table' | 'matrix'>
            ariaLabel="Directory view layout"
            className="flex items-center bg-zinc-100 dark:bg-zinc-900 p-1 rounded-2xl border border-zinc-200 dark:border-zinc-800 shrink-0 self-start md:self-auto gap-0.5"
            value={viewLayout}
            onChange={setViewLayout}
            items={[
              { id: 'grid', label: 'Grid', icon: <Grid className="w-4 h-4 relative z-10" /> },
              { id: 'table', label: 'Table', icon: <List className="w-4 h-4 relative z-10" /> },
              { id: 'matrix', label: 'Matrix', icon: <TableProperties className="w-4 h-4 relative z-10" /> },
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
              placeholder="Search by country, capital or ISO code..."
              aria-label="Search nations by country, capital, or ISO code"
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs font-medium text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            />
          </div>

          {/* Region Tabs Filter - Horizontal Swipe on Mobile, Wrapping on sm+ */}
          <div className="flex flex-nowrap overflow-x-auto scroll-shadow-x no-scrollbar sm:flex-wrap items-center gap-1.5 pb-1 sm:pb-0">
            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium me-1 hidden lg:inline-flex items-center gap-1">
              <Filter className="w-3 h-3" /> Region:
            </span>
            {regions.map(r => {
              const isSelected = regionFilter === r;
              const accentColor = REGION_ACCENT_COLORS[r];
              return (
                <button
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
                      className="absolute inset-0 rounded-xl shadow-xs"
                      style={{ backgroundColor: accentColor }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{r}</span>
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
              <Globe className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" /> Topology:
            </span>
            {[
              { id: 'all' as TopologyFilter, label: 'All (54)' },
              { id: 'coastal' as TopologyFilter, label: 'Coastal States (33)' },
              { id: 'landlocked' as TopologyFilter, label: 'Landlocked / LLDCs (15)' },
              { id: 'sids' as TopologyFilter, label: 'Island States / SIDS (6)' },
            ].map(tf => {
              const isSelected = topologyFilter === tf.id;
              return (
                <button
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
                title="Show only countries bookmarked in your saved dossier list"
              >
                <Star className={`w-3.5 h-3.5 ${savedOnly ? 'fill-amber-500 text-amber-500' : 'text-amber-500'}`} />
                <span>Saved ({savedCountries.length})</span>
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
              title="Toggle Multivariate Econometric Screener (Population, GDP, HDI, Intra-African Trade, RECs)"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Multivariate Screener</span>
              {activeScreenerCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-white text-purple-700 text-[10px] flex items-center justify-center font-bold">
                  {activeScreenerCount}
                </span>
              )}
            </m.button>

            <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400 tabular-nums">
              Showing {filteredAndSortedEntities.length} of 54 sovereign nations
            </span>
          </div>
        </div>
      </div>

      {/* Multivariate Econometric Screener Panel */}
      <AnimatePresence>
        {isScreenerOpen && (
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
                    Multivariate Econometric Screener &amp; Threshold Filters
                  </h2>
                </div>
                <div className="flex items-center gap-3 tabular-nums">
                  {activeScreenerCount > 0 && (
                    <button
                      type="button"
                      onClick={handleResetScreener}
                      className="flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset Thresholds
                    </button>
                  )}
                  <span className="text-xs font-mono font-bold text-purple-700 dark:text-purple-300">
                    {filteredAndSortedEntities.length} of 54 nations match
                  </span>
                </div>
              </div>

              {/* Sliders Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
                {/* Min Population */}
                <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
                  <div className="flex justify-between text-zinc-500 font-mono text-[11px]">
                    <span>Min Population</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{minPopulation === 0 ? 'Any' : `${minPopulation}M+`}</span>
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

                {/* Min GDP */}
                <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
                  <div className="flex justify-between text-zinc-500 font-mono text-[11px]">
                    <span>Min Nominal GDP</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{minGdp === 0 ? 'Any' : `$${minGdp}B+`}</span>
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

                {/* Min HDI */}
                <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
                  <div className="flex justify-between text-zinc-500 font-mono text-[11px]">
                    <span>Min Human Dev. (HDI)</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{minHdi === 0 ? 'Any' : minHdi.toFixed(2)}</span>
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

                {/* Intra-African Trade % */}
                <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
                  <div className="flex justify-between text-zinc-500 font-mono text-[11px]">
                    <span>Min Intra-Africa Trade</span>
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">{minIntraTrade === 0 ? 'Any' : `${minIntraTrade}%+`}</span>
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

                {/* Regional Economic Community (REC) */}
                <div className="p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-1.5">
                  <div className="text-zinc-500 font-mono text-[11px]">Regional Bloc (REC)</div>
                  <AtlasSelect
                    aria-label="Filter nations by Regional Economic Community"
                    value={recFilter}
                    onChange={(e) => setRecFilter(e.target.value)}
                    accent="indigo"
                    size="xs"
                    className="w-full font-bold py-1.5"
                  >
                    <option value="ALL">All RECs (Continental)</option>
                    <option value="ECOWAS">ECOWAS (West Africa)</option>
                    <option value="SADC">SADC (Southern Africa)</option>
                    <option value="EAC">EAC (East Africa)</option>
                    <option value="AMU">AMU (Maghreb)</option>
                    <option value="ECCAS">ECCAS (Central Africa)</option>
                    <option value="COMESA">COMESA (Common Market)</option>
                  </AtlasSelect>
                </div>
              </div>

              {/* Cohort Action Button */}
              {onNavigateTab && filteredAndSortedEntities.length >= 2 && (
                <div className="flex items-center justify-between pt-2 text-xs">
                  <span className="text-zinc-500">
                    Cohort ready for comparative econometric benchmarking (top {Math.min(4, filteredAndSortedEntities.length)} matches):
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const cohortIds = filteredAndSortedEntities.slice(0, 4).map(e => e.id).join(',');
                      onNavigateTab(`compare?countries=${cohortIds}`);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold transition-colors cursor-pointer"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5" />
                    <span>Benchmark Filtered Cohort in Bilateral Lab</span>
                  </button>
                </div>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Compare Queue Tray */}
      {compareQueue.length > 0 && (
        <div
          role="region"
          aria-label="Comparison queue"
          className="density-card-sm rounded-2xl border border-emerald-300/80 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono font-bold text-emerald-800 dark:text-emerald-300">
              <GitCompare className="w-4 h-4" />
              Compare Queue ({compareQueue.length}/4):
            </span>
            {compareQueue.map((cId) => {
              const ent = atlas.getEntity(cId);
              return (
                <button
                  key={cId}
                  type="button"
                  onClick={() => toggleCompareQueue(cId)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white dark:bg-zinc-900 border border-emerald-300 dark:border-emerald-700 text-zinc-900 dark:text-zinc-100 font-semibold hover:border-rose-400 cursor-pointer"
                  title={`Remove ${ent?.name || cId} from compare queue`}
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
              Clear
            </button>
            {onNavigateTab && (
              <button
                type="button"
                disabled={compareQueue.length < 2}
                onClick={() => onNavigateTab(`compare?countries=${compareQueue.join(',')}`)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>{compareQueue.length < 2 ? 'Select at least 2 nations' : `Compare Selected (${compareQueue.length}/4)`}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results Count & Sort Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
        <div>
          Showing <strong className="text-zinc-900 dark:text-zinc-100 font-bold">{filteredAndSortedEntities.length}</strong> nations
          {regionFilter !== 'All' && ` in ${regionFilter}`}
        </div>

        <div className="flex items-center gap-2 flex-wrap max-w-full">
          <span className="text-zinc-600 dark:text-zinc-400 font-medium me-0.5 shrink-0">Sort by:</span>
          <div 
            className="flex items-center overflow-x-auto scroll-shadow-x no-scrollbar max-w-full bg-zinc-100 dark:bg-zinc-900 p-0.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs"
            role="group"
            aria-label="Sort nations criteria"
          >
            {(['population', 'gdp', 'hdi', 'area', 'name'] as SortField[]).map(field => {
              const isSelected = sortField === field;
              return (
                <button
                  key={field}
                  onClick={() => toggleSort(field)}
                  className={`relative px-2.5 py-1.5 rounded-lg font-semibold whitespace-nowrap shrink-0 cursor-pointer select-none transition-colors duration-150 flex items-center gap-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500 ${
                    isSelected
                      ? 'text-emerald-950 dark:text-emerald-100 font-bold shadow-2xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                  title={`Sort by ${field}`}
                >
                  {isSelected && (
                    <SlidingPill
                      layoutId="exploreSortCriteriaPill"
                      className="absolute inset-0 rounded-lg bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-400/60 dark:border-emerald-600/60 shadow-2xs"
                    />
                  )}
                  <span className="relative z-10 capitalize">{field}</span>
                  {isSelected && (
                    <m.span
                      animate={{ rotate: sortOrder === 'asc' ? 180 : 0 }}
                      transition={SPRING_TACTILE}
                      className="relative z-10 inline-block text-[11px] font-mono leading-none"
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
          <div className="w-12 h-12 mx-auto rounded-2xl bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center text-zinc-400">
            <Search className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            No sovereign nations match your current filter and threshold parameters.
          </p>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            Try adjusting your search query, selecting another geographic region, or resetting econometric screener thresholds.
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
            <span>Reset All Filters</span>
          </button>
        </div>
      )}

      {/* GRID VIEW */}
      {viewLayout === 'grid' && filteredAndSortedEntities.length > 0 && (
        <StaggerGrid
          role="region"
          aria-label="54 Sovereign African Nations Grid"
          className={`density-grid grid ${
            density === 'analytical'
              ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5'
              : density === 'editorial'
                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
          }`}
        >
          {filteredAndSortedEntities.map(entity => {
            const pop = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL');
            const gdp = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.CD');
            const hdi = atlas.getIndicatorValue(entity.id, 'UNDP.HDI.INDEX');
            const silhouette = getCountrySilhouette(entity.id);
            const tonal = getCountryRegionTonalPalette(entity.id);
            const regionTonal = getRegionCardTonalStyle(entity.region);
            const isSaved = isCountrySaved(entity.id);
            const isQueued = compareQueue.includes(entity.id);

            return (
              <m.article
                key={entity.id}
                layout="position"
                aria-label={`${entity.name} summary card`}
                whileHover={
                  reducedMotion
                    ? undefined
                    : {
                        y: -4,
                        boxShadow: regionTonal.hoverGlow,
                        borderColor: regionTonal.hoverBorder,
                        transition: SPRING_SNAPPY
                      }
                }
                className="density-card cv-auto group rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 sm:p-6 shadow-xs flex flex-col justify-between select-none"
              >
                <button
                  type="button"
                  onClick={() => onSelectCountry(entity.id)}
                  aria-label={`Inspect ${entity.name} sovereign dossier`}
                  className="w-full text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-2xl"
                >
                  {/* Card Header: Flag + Regional ISO3 code on left, Prominent UN Geoscheme Vector Silhouette on right */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <CountryFlag entityId={entity.id} size="md" />
                      <span className={`text-xs font-mono font-bold ${tonal.badge.text}`}>
                        {entity.id}
                      </span>
                    </div>

                    {silhouette && (
                      <div 
                        className={`${density === 'analytical' ? 'w-10 h-10 rounded-xl p-1' : 'w-14 h-14 rounded-2xl p-1.5'} flex items-center justify-center bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 ${tonal.card.borderHover} ${tonal.card.bgHover} transition-all shrink-0`}
                      >
                        <svg
                          viewBox={silhouette.viewBox}
                          className="w-full h-full max-w-[46px] max-h-[46px] group-hover:scale-105 transition-transform duration-300 select-none"
                          style={{ color: tonal.warmAccent }}
                          xmlns="http://www.w3.org/2000/svg"
                          aria-label={`${entity.name} map silhouette`}
                        >
                          <path
                            d={silhouette.path}
                            fill="currentColor"
                            fillOpacity="0.22"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                          />
                          {silhouette.islandPaths?.map((islandPath, idx) => (
                            <path
                              key={idx}
                              d={islandPath}
                              fill="currentColor"
                              fillOpacity="0.22"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinejoin="round"
                              strokeLinecap="round"
                            />
                          ))}
                        </svg>
                      </div>
                    )}
                  </div>

                  <h2 className={`font-extrabold text-lg ${tonal.card.accentText}`}>
                    {entity.name}
                  </h2>
                  <div className="flex items-center gap-2 mb-4 mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    <span>{entity.capital}</span>
                    <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">·</span>
                    <span className={`font-semibold ${tonal.badge.text}`}>
                      {entity.region}
                    </span>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs tabular-nums">
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-500 dark:text-zinc-400 font-medium font-mono text-[11px] uppercase tracking-wider">Population</span>
                      <span className="font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                        {formatPopulation(pop)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-500 dark:text-zinc-400 font-medium font-mono text-[11px] uppercase tracking-wider">Nominal GDP</span>
                      <span className="font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                        {formatGDP(gdp)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-500 dark:text-zinc-400 font-medium font-mono text-[11px] uppercase tracking-wider">HDI Score</span>
                      <span className={`font-bold font-mono ${tonal.badge.text}`}>
                        {formatHDI(hdi)}
                      </span>
                    </div>
                  </div>
                </button>

                <div className="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectCountry(entity.id)}
                    className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg ${tonal.card.accentText}`}
                  >
                    <span>View Full Dossier</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleSaveCountry(entity.id)}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? `Remove ${entity.name} from saved countries` : `Save ${entity.name} to dossier`}
                      title={isSaved ? 'Saved in research dossier' : 'Bookmark country'}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                        isSaved
                          ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400'
                          : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-amber-600 dark:hover:text-amber-400'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompareQueue(entity.id)}
                      aria-pressed={isQueued}
                      aria-label={isQueued ? `Remove ${entity.name} from compare queue` : `Add ${entity.name} to compare queue`}
                      title={isQueued ? 'In compare queue' : 'Queue for side-by-side comparison'}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                        isQueued
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400'
                      }`}
                    >
                      {isQueued ? <Check className="w-3.5 h-3.5" /> : <GitCompare className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </m.article>
            );
          })}
        </StaggerGrid>
      )}

      {/* TABLE VIEW */}
      {viewLayout === 'table' && filteredAndSortedEntities.length > 0 && (
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-xl">
          <div className="overflow-x-auto scroll-shadow-x">
            <table className="w-full text-start text-xs border-collapse tabular-nums">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 font-mono uppercase text-[10px]">
                  <th className="py-3.5 px-4 font-semibold">Country</th>
                  <th className="py-3.5 px-4 font-semibold">Region</th>
                  <th className="py-3.5 px-4 font-semibold">Capital</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Population</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Nominal GDP</th>
                  <th className="py-3.5 px-4 font-semibold text-right">HDI</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Area</th>
                  <th className="py-3.5 px-4 font-semibold text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filteredAndSortedEntities.map(entity => {
                  const pop = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL');
                  const gdp = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.CD');
                  const hdi = atlas.getIndicatorValue(entity.id, 'UNDP.HDI.INDEX');

                  return (
                    <tr
                      key={entity.id}
                      onClick={() => onSelectCountry(entity.id)}
                      className="hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <CountryFlag entityId={entity.id} size="sm" />
                          <div>
                            <div className="font-bold text-zinc-900 dark:text-zinc-100">{entity.name}</div>
                            <div className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400">{entity.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-300 font-medium">
                        {entity.region}
                      </td>
                      <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-300">
                        {entity.capital}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-zinc-800 dark:text-zinc-200">
                        {formatPopulation(pop)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-zinc-800 dark:text-zinc-200">
                        {formatGDP(gdp)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {formatHDI(hdi)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-zinc-600 dark:text-zinc-400">
                        {formatArea(entity.landAreaKm2)}
                      </td>
                      <td className="py-3.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleSaveCountry(entity.id)}
                            aria-pressed={isCountrySaved(entity.id)}
                            aria-label={isCountrySaved(entity.id) ? `Remove ${entity.name} from saved` : `Bookmark ${entity.name}`}
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                              isCountrySaved(entity.id)
                                ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-600'
                                : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-amber-600'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${isCountrySaved(entity.id) ? 'fill-amber-500 text-amber-500' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleCompareQueue(entity.id)}
                            aria-pressed={compareQueue.includes(entity.id)}
                            aria-label={compareQueue.includes(entity.id) ? `Remove ${entity.name} from compare queue` : `Add ${entity.name} to compare queue`}
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                              compareQueue.includes(entity.id)
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-emerald-600'
                            }`}
                          >
                            {compareQueue.includes(entity.id) ? <Check className="w-3.5 h-3.5" /> : <GitCompare className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectCountry(entity.id)}
                            className="px-3 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-600 hover:text-white text-zinc-700 dark:text-zinc-300 font-semibold transition-all cursor-pointer"
                          >
                            Dossier →
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DENSITY MATRIX VIEW */}
      {viewLayout === 'matrix' && filteredAndSortedEntities.length > 0 && (
        <div className={`density-grid grid ${
          density === 'analytical'
            ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2'
            : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3'
        }`}>
          {filteredAndSortedEntities.map(entity => {
            const pop = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL');
            const gdp = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.CD');
            const hdi = atlas.getIndicatorValue(entity.id, 'UNDP.HDI.INDEX');
            const elec = atlas.getIndicatorValue(entity.id, 'EG.ELC.ACCS.ZS');
            const isSids = SIDS_SET.has(entity.id);
            const isLandlocked = LANDLOCKED_SET.has(entity.id);
            const gdpPerCap = (pop && gdp && pop > 0) ? Math.round((gdp * 1e9) / (pop * 1e6)) : null;
            const isSaved = isCountrySaved(entity.id);
            const isQueued = compareQueue.includes(entity.id);

            return (
              <m.article
                key={entity.id}
                layout="position"
                aria-label={`${entity.name} density matrix card`}
                whileHover={
                  reducedMotion
                    ? undefined
                    : {
                        y: -2,
                        transition: SPRING_TACTILE
                      }
                }
                className="density-card-sm cv-auto p-3.5 rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-emerald-500/60 dark:hover:border-emerald-500/60 transition-shadow shadow-xs hover:shadow-md space-y-2.5 select-none"
              >
                <button
                  type="button"
                  onClick={() => onSelectCountry(entity.id)}
                  aria-label={`Inspect ${entity.name} sovereign dossier`}
                  className="w-full text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-xl space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CountryFlag entityId={entity.id} size="sm" />
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                          {entity.name}
                        </div>
                        <div className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400">
                          {entity.id} · {entity.region}
                        </div>
                      </div>
                    </div>

                    <span className={`text-[10px] font-mono font-bold uppercase tracking-wider shrink-0 ${
                      isSids
                        ? 'text-cyan-700 dark:text-cyan-300'
                        : isLandlocked
                        ? 'text-amber-700 dark:text-amber-300'
                        : 'text-emerald-700 dark:text-emerald-300'
                    }`}>
                      {isSids ? 'SIDS' : isLandlocked ? 'Landlocked' : 'Coastal'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 text-[10px] font-mono tabular-nums">
                    <div className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/60">
                      <span className="text-zinc-600 dark:text-zinc-400 block text-[9px]">POPULATION</span>
                      <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatPopulation(pop)}</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/60">
                      <span className="text-zinc-600 dark:text-zinc-400 block text-[9px]">NOM. GDP</span>
                      <span className="font-bold text-zinc-800 dark:text-zinc-200">{formatGDP(gdp)}</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/60">
                      <span className="text-zinc-600 dark:text-zinc-400 block text-[9px]">PER CAPITA</span>
                      <span className="font-bold text-zinc-800 dark:text-zinc-200">{gdpPerCap ? `$${gdpPerCap.toLocaleString()}` : '—'}</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/60">
                      <span className="text-zinc-600 dark:text-zinc-400 block text-[9px]">HDI / ELEC</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400">{formatHDI(hdi)} · {elec ? `${Math.round(elec)}%` : '—'}</span>
                    </div>
                  </div>
                </button>

                <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => onSelectCountry(entity.id)}
                    className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    <span>Dossier</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleSaveCountry(entity.id)}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? `Remove ${entity.name} from saved countries` : `Save ${entity.name}`}
                      className={`p-1 rounded-md border transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-600'
                          : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-amber-600'
                      }`}
                    >
                      <Star className={`w-3 h-3 ${isSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompareQueue(entity.id)}
                      aria-pressed={isQueued}
                      aria-label={isQueued ? `Remove ${entity.name} from compare queue` : `Queue ${entity.name} to compare`}
                      className={`p-1 rounded-md border transition-colors cursor-pointer ${
                        isQueued
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-emerald-600'
                      }`}
                    >
                      {isQueued ? <Check className="w-3 h-3" /> : <GitCompare className="w-3 h-3" />}
                    </button>
                  </div>
                </div>
              </m.article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default ExploreView;
