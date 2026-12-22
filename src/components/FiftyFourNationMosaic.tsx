/**
 * FiftyFourNationMosaic.tsx
 * High-density, interactive 54-nation mosaic matrix for the Africa Data Atlas Overview.
 * Replaces the central map with an executive-grade sovereign nation matrix:
 * - Displays all 54 sovereign African states in a compact responsive mosaic.
 * - Interactive filtering by the 5 UN M49 Geoscheme regions with official regional colors.
 * - Dynamic metric switching (Nominal GDP, Population, Real Growth, HDI Score).
 * - Multi-criteria sorting (High → Low, Low → High, A → Z) with sliding tactile pill.
 * - Dynamic regional tonal background tints, borders, and tactile hover physics.
 * - Direct deep-linking to each nation's full Country Dossier.
 */

import React, { useState, useMemo } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { AfricanRegion, AtlasEntity } from '../data/types';
import { CountryFlag } from './CountryFlag';
import { getRegionTonalPalette } from '../data/unGeoschemeColors';
import { 
  SPRING_TACTILE, 
  getRegionCardTonalStyle,
  usePrefersReducedMotion 
} from '../utils/motion';
import { triggerHaptic } from '../utils/mobileHaptics';
import { AtlasTabItem, AtlasTabList } from './common/AtlasTabList';
import { useDensity } from '../contexts/DensityContext';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';
import { 
  Search, 
  ArrowUpDown, 
  DollarSign, 
  Users, 
  TrendingUp, 
  Sparkles, 
  Filter, 
  ExternalLink,
  RotateCcw,
  SlidersHorizontal,
  ChevronRight,
  ArrowDownNarrowWide,
  ArrowUpNarrowWide,
  ArrowDownAZ
} from 'lucide-react';

export type MosaicMetric = 'gdp' | 'population' | 'growth' | 'hdi';
export type MosaicSort = 'desc' | 'asc' | 'alpha';

interface FiftyFourNationMosaicProps {
  onSelectCountry: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

interface CountryMosaicItem {
  entity: AtlasEntity;
  region: AfricanRegion;
  gdpBillion: number;
  populationMillion: number;
  growthPct: number;
  hdiScore: number;
  perCapitaUsd: number;
}

interface RegionTabItem extends AtlasTabItem<AfricanRegion | 'All'> {
  id: AfricanRegion | 'All';
  label: string;
  count: number;
  color: string;
  pillBgClass: string;
  dotBgClass: string;
}

const REGION_TABS: RegionTabItem[] = [
  { id: 'All', label: 'All Africa', count: 54, color: '#047857', pillBgClass: 'bg-emerald-700', dotBgClass: 'bg-emerald-700' },
  { id: 'Northern Africa', label: 'Northern', count: 7, color: '#2563EB', pillBgClass: 'bg-blue-600', dotBgClass: 'bg-blue-600' },
  { id: 'Western Africa', label: 'Western', count: 16, color: '#15803D', pillBgClass: 'bg-emerald-700', dotBgClass: 'bg-emerald-700' },
  { id: 'Central Africa', label: 'Central', count: 9, color: '#A21CAF', pillBgClass: 'bg-fuchsia-700', dotBgClass: 'bg-fuchsia-700' },
  { id: 'Eastern Africa', label: 'Eastern', count: 18, color: '#A16207', pillBgClass: 'bg-yellow-700', dotBgClass: 'bg-yellow-700' },
  { id: 'Southern Africa', label: 'Southern', count: 5, color: '#DC2626', pillBgClass: 'bg-red-600', dotBgClass: 'bg-red-600' },
];

const REGION_CARD_SURFACE_MAP: Record<AfricanRegion, string> = {
  'Eastern Africa': 'bg-amber-500/[0.06] dark:bg-amber-500/[0.09] border-amber-500/20 dark:border-amber-500/25 hover:bg-amber-500/[0.12] dark:hover:bg-amber-500/[0.15] hover:border-amber-500/50 hover:shadow-md hover:shadow-amber-500/15',
  'Central Africa': 'bg-fuchsia-500/[0.06] dark:bg-fuchsia-500/[0.09] border-fuchsia-500/20 dark:border-fuchsia-500/25 hover:bg-fuchsia-500/[0.12] dark:hover:bg-fuchsia-500/[0.15] hover:border-fuchsia-500/50 hover:shadow-md hover:shadow-fuchsia-500/15',
  'Northern Africa': 'bg-blue-600/[0.06] dark:bg-blue-600/[0.09] border-blue-600/20 dark:border-blue-600/25 hover:bg-blue-600/[0.12] dark:hover:bg-blue-600/[0.15] hover:border-blue-600/50 hover:shadow-md hover:shadow-blue-600/15',
  'Southern Africa': 'bg-red-500/[0.06] dark:bg-red-500/[0.09] border-red-500/20 dark:border-red-500/25 hover:bg-red-500/[0.12] dark:hover:bg-red-500/[0.15] hover:border-red-500/50 hover:shadow-md hover:shadow-red-500/15',
  'Western Africa': 'bg-emerald-500/[0.06] dark:bg-emerald-500/[0.09] border-emerald-500/20 dark:border-emerald-500/25 hover:bg-emerald-500/[0.12] dark:hover:bg-emerald-500/[0.15] hover:border-emerald-500/50 hover:shadow-md hover:shadow-emerald-500/15',
};

const METRIC_CONFIG: Array<{ id: MosaicMetric; label: string }> = [
  { id: 'gdp', label: 'GDP' },
  { id: 'population', label: 'Pop' },
  { id: 'growth', label: 'Growth' },
  { id: 'hdi', label: 'HDI' },
];

const SORT_OPTIONS: Array<{ id: MosaicSort; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'desc', label: 'High → Low', icon: ArrowDownNarrowWide },
  { id: 'asc', label: 'Low → High', icon: ArrowUpNarrowWide },
  { id: 'alpha', label: 'A → Z', icon: ArrowDownAZ },
];

export const FiftyFourNationMosaic: React.FC<FiftyFourNationMosaicProps> = ({
  onSelectCountry,
  onNavigateTab
}) => {
  const [selectedRegion, setSelectedRegion] = useState<AfricanRegion | 'All'>('All');
  const [activeMetric, setActiveMetric] = useState<MosaicMetric>('gdp');
  const [sortOrder, setSortOrder] = useState<MosaicSort>('desc');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const reducedMotion = usePrefersReducedMotion();
  const { density } = useDensity();
  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`mosaic_ui.${k}`);

  // Pre-compute normalized data for all 54 sovereign nations from the atlas store
  const allCountriesData = useMemo<CountryMosaicItem[]>(() => {
    const sovereign = atlas.getSovereignCountries();
    return sovereign.map(entity => {
      const gdpBillion = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.CD') || 0;
      const populationMillion = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL') || 0;
      const growthPct = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.KD.ZG') ?? 0;
      const hdiScore = atlas.getIndicatorValue(entity.id, 'UNDP.HDI.INDEX') ?? 0;
      const perCapitaUsd = populationMillion > 0 && gdpBillion > 0
        ? Math.round((gdpBillion * 1e9) / (populationMillion * 1e6))
        : 0;

      return {
        entity,
        region: entity.region,
        gdpBillion,
        populationMillion,
        growthPct,
        hdiScore,
        perCapitaUsd
      };
    });
  }, [extendedLoaded, obsRevision]);

  // Filter and sort
  const filteredCountries = useMemo(() => {
    let list = allCountriesData;

    // Region filter
    if (selectedRegion !== 'All') {
      list = list.filter(item => item.region === selectedRegion);
    }

    // Search query
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(item => 
        item.entity.name.toLowerCase().includes(q) ||
        item.entity.id.toLowerCase().includes(q) ||
        item.entity.iso2?.toLowerCase().includes(q) ||
        item.entity.capital?.toLowerCase().includes(q)
      );
    }

    // Sort order
    return [...list].sort((a, b) => {
      if (sortOrder === 'alpha') {
        return a.entity.name.localeCompare(b.entity.name);
      }

      let valA = 0;
      let valB = 0;

      if (activeMetric === 'gdp') {
        valA = a.gdpBillion;
        valB = b.gdpBillion;
      } else if (activeMetric === 'population') {
        valA = a.populationMillion;
        valB = b.populationMillion;
      } else if (activeMetric === 'growth') {
        valA = a.growthPct;
        valB = b.growthPct;
      } else if (activeMetric === 'hdi') {
        valA = a.hdiScore;
        valB = b.hdiScore;
      }

      return sortOrder === 'desc' ? valB - valA : valA - valB;
    });
  }, [allCountriesData, selectedRegion, searchQuery, activeMetric, sortOrder]);

  // Aggregate stats for currently filtered items
  const summary = useMemo(() => {
    const totalGdp = filteredCountries.reduce((acc, c) => acc + c.gdpBillion, 0);
    const totalPop = filteredCountries.reduce((acc, c) => acc + c.populationMillion, 0);
    const avgGrowth = filteredCountries.length > 0
      ? filteredCountries.reduce((acc, c) => acc + c.growthPct, 0) / filteredCountries.length
      : 0;
    const avgHdi = filteredCountries.length > 0
      ? filteredCountries.reduce((acc, c) => acc + c.hdiScore, 0) / filteredCountries.length
      : 0;

    return { totalGdp, totalPop, avgGrowth, avgHdi };
  }, [filteredCountries]);

  const renderMetricValue = (item: CountryMosaicItem) => {
    switch (activeMetric) {
      case 'gdp':
        return item.gdpBillion >= 100 
          ? `$${item.gdpBillion.toFixed(1)}B`
          : item.gdpBillion >= 1 
            ? `$${item.gdpBillion.toFixed(1)}B` 
            : `$${(item.gdpBillion * 1000).toFixed(0)}M`;
      case 'population':
        return `${item.populationMillion.toFixed(1)}M`;
      case 'growth':
        return `${item.growthPct > 0 ? '+' : ''}${item.growthPct.toFixed(1)}%`;
      case 'hdi':
        return item.hdiScore > 0 ? item.hdiScore.toFixed(3) : 'N/A';
    }
  };

  const getMetricBadgeStyle = (item: CountryMosaicItem) => {
    switch (activeMetric) {
      case 'gdp':
        return 'text-cyan-700 dark:text-cyan-300 font-mono';
      case 'population':
        return 'text-emerald-700 dark:text-emerald-300 font-mono';
      case 'growth':
        return item.growthPct >= 4
          ? 'text-emerald-700 dark:text-emerald-300 font-mono'
          : item.growthPct >= 0 
            ? 'text-amber-700 dark:text-amber-300 font-mono'
            : 'text-rose-700 dark:text-rose-300 font-mono';
      case 'hdi':
        return item.hdiScore >= 0.7 
          ? 'text-emerald-700 dark:text-emerald-300 font-mono'
          : item.hdiScore >= 0.55 
            ? 'text-amber-700 dark:text-amber-300 font-mono'
            : 'text-zinc-600 dark:text-zinc-400 font-mono';
    }
  };

  return (
    <div className="density-section">
      {/* Control Strip: Region Tabs + Metric Toggle + Sort + Search */}
      <div className="density-card-sm flex flex-col xl:flex-row xl:items-center justify-between gap-3 p-3 sm:p-4 rounded-2xl bg-white/90 dark:bg-zinc-900/90 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs backdrop-blur-md">
        {/* 1. Interactive UN Geoscheme Filters with Snappy Sliding Pill */}
        <AtlasTabList<AfricanRegion | 'All'>
          items={REGION_TABS.map(tab => ({
            ...tab,
            label: tOr(`mosaic.region_${tab.id.toLowerCase().replace(/\s+/g, '_')}`, tab.label),
          }))}
          value={selectedRegion}
          onChange={(tabId) => {
            triggerHaptic('light');
            setSelectedRegion(tabId);
          }}
          ariaLabel={tOr('mosaic.filter_region_aria', 'Filter mosaic by region')}
          className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0 scrollbar-none"
          getTabClassName={(_item, isSelected) =>
            `relative px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 cursor-pointer flex items-center gap-1.5 select-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              isSelected
                ? 'text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
            }`
          }
          renderActiveIndicator={(item) => {
            const tab = item as RegionTabItem;
            return (
              <m.div
                layoutId="mosaicRegionPill"
                className={`absolute inset-0 rounded-xl shadow-xs ${tab.pillBgClass}`}
                transition={SPRING_TACTILE}
              />
            );
          }}
          renderItem={({ item, isActive: isSelected, activeIndicator }) => {
            const tab = item as RegionTabItem;
            return (
              <>
                {activeIndicator}
                <span className="relative z-10 flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 transition-opacity ${
                      isSelected ? 'bg-white opacity-90' : tab.dotBgClass
                    }`}
                  />
                  <span>{tab.label}</span>
                  <span className={`text-3xs font-mono ${isSelected ? 'text-white/90' : 'text-zinc-600 dark:text-zinc-400'}`}>
                    {tab.count}
                  </span>
                </span>
              </>
            );
          }}
        />

        {/* Right side controls: Metric Switcher + Sort + Quick Search */}
        <div className="flex flex-wrap items-center gap-2">
          {/* 2. Dynamic Metric Selector with Snappy Sliding Pill */}
          <div 
            className="flex items-center rounded-xl bg-zinc-100 dark:bg-zinc-800/80 p-0.5 border border-zinc-200/60 dark:border-zinc-700/60 text-xs"
            role="group"
            aria-label={tOr('mosaic.metric_display_aria', 'Select metric display')}
          >
            {METRIC_CONFIG.map(metric => {
              const isActive = activeMetric === metric.id;
              return (
                <button
                  key={metric.id}
                  onClick={() => setActiveMetric(metric.id)}
                  className={`relative px-2.5 py-1 rounded-lg font-medium cursor-pointer transition-colors duration-150 select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500 ${
                    isActive
                      ? 'text-zinc-900 dark:text-zinc-100 font-bold shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                  title={e(`metric_tip_${metric.id}`)}
                >
                  {isActive && (
                    <m.div
                      layoutId="mosaicMetricPill"
                      className="absolute inset-0 rounded-lg bg-white dark:bg-zinc-900 shadow-xs border border-zinc-200/50 dark:border-zinc-700/50"
                      transition={SPRING_TACTILE}
                    />
                  )}
                  <span className="relative z-10">{tOr(`mosaic.metric_${metric.id}`, metric.label)}</span>
                </button>
              );
            })}
          </div>

          {/* 3. Multi-Criteria Sorting with Snappy Sliding Pill */}
          <div 
            className="flex items-center rounded-xl bg-zinc-100 dark:bg-zinc-800/80 p-0.5 border border-zinc-200/60 dark:border-zinc-700/60 text-xs"
            role="group"
            aria-label={tOr('mosaic.sort_aria', 'Select sort ordering')}
          >
            {SORT_OPTIONS.map(opt => {
              const isSelected = sortOrder === opt.id;
              const Icon = opt.icon;
              const sortLabel = tOr(`mosaic.sort_${opt.id}`, opt.label);
              return (
                <button
                  key={opt.id}
                  onClick={() => setSortOrder(opt.id)}
                  className={`relative px-2.5 py-1 rounded-lg font-mono flex items-center gap-1 cursor-pointer transition-colors duration-150 select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500 ${
                    isSelected
                      ? 'text-zinc-900 dark:text-zinc-100 font-bold shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                  title={sortLabel}
                >
                  {isSelected && (
                    <m.div
                      layoutId="mosaicSortPill"
                      className="absolute inset-0 rounded-lg bg-white dark:bg-zinc-900 shadow-xs border border-zinc-200/50 dark:border-zinc-700/50"
                      transition={SPRING_TACTILE}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1">
                    <Icon className="w-3.5 h-3.5 text-zinc-400" />
                    <span className="hidden sm:inline text-2xs">{sortLabel}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* 4. Instant Live Search Filter */}
          <div className="relative min-w-[130px] sm:min-w-[170px]">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={tOr('mosaic.search_ph', 'Filter 54 nations...')}
              aria-label={tOr('mosaic.search_aria', 'Filter 54 sovereign nations')}
              className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60 text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
            />
            {searchQuery && (
              <button 
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 text-3xs font-bold p-0.5 rounded cursor-pointer"
                title={tOr('mosaic.clear_filter', 'Clear filter')}
                aria-label={tOr('mosaic.clear_filter', 'Clear filter')}
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 5. 54-Nation Compact Matrix: Region Tonal Backgrounds + Tactile Hover */}
      <div 
        className={`density-grid grid ${
          density === 'analytical'
            ? 'grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-11 gap-1.5'
            : density === 'editorial'
              ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4'
              : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-9 gap-2.5'
        }`}
        role="region"
        aria-label={tOr('mosaic.grid_aria', '54 Sovereign Nations Mosaic Grid')}
      >
        {filteredCountries.map(item => {
          const tonal = getRegionCardTonalStyle(item.region);
          const surfaceClasses = REGION_CARD_SURFACE_MAP[item.region] || REGION_CARD_SURFACE_MAP['Western Africa'];

          return (
            <m.button
              key={item.entity.id}
              type="button"
              layout={!reducedMotion}
              onClick={() => {
                triggerHaptic('selection');
                onSelectCountry(item.entity.id);
              }}
              whileHover={
                reducedMotion
                  ? undefined
                  : {
                      y: -3,
                      scale: 1.02,
                      transition: SPRING_TACTILE
                    }
              }
              whileTap={
                reducedMotion
                  ? undefined
                  : {
                      scale: 0.97,
                      transition: { type: 'spring', stiffness: 600, damping: 35 }
                    }
              }
              className={`group relative rounded-xl border backdrop-blur-xs shadow-xs text-left grid items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors ${surfaceClasses} ${
                density === 'analytical'
                  ? 'p-2 grid-rows-3 h-[70px]'
                  : density === 'editorial'
                    ? 'p-3.5 grid-rows-[auto_1fr_auto] h-[116px]'
                    : 'p-2.5 grid-rows-3 h-[88px]'
              }`}
              title={_er('mosaic.tile_tooltip', '{name} ({region})\nCapital: {capital}\nGDP: ${gdp}B • Pop: {pop}M • Growth: {growth}% • HDI: {hdi}', {
                name: item.entity.name,
                region: item.region,
                capital: item.entity.capital || 'N/A',
                gdp: item.gdpBillion.toFixed(1),
                pop: item.populationMillion.toFixed(1),
                growth: item.growthPct,
                hdi: item.hdiScore
              })}
            >
              {/* Top Row: Flag + ISO3 + Region Dot */}
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-1.5">
                  <CountryFlag entityId={item.entity.id} size="xs" />
                  <span className="font-mono text-3xs font-bold text-zinc-700 group-hover:text-zinc-900 dark:text-zinc-300 dark:group-hover:text-zinc-100 transition-colors">
                    {item.entity.id}
                  </span>
                </div>
                <svg className="w-2 h-2 shrink-0" viewBox="0 0 8 8" aria-hidden="true">
                  <title>{item.region}</title>
                  <circle cx="4" cy="4" r="4" fill={tonal.unBaseColor} />
                </svg>
              </div>

              {/* Middle Row: Country Name (+ Capital/Region in Editorial mode) */}
              <div className="min-w-0 w-full">
                <div className={`font-semibold truncate w-full text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors ${
                  density === 'editorial' ? 'text-sm font-serif' : 'text-xs'
                }`}>
                  {item.entity.name}
                </div>
                {density === 'editorial' && (
                  <div className="text-3xs text-zinc-600 dark:text-zinc-400 truncate mt-0.5">
                    {item.entity.capital || item.region} · {item.region.replace(' Africa', '')}
                  </div>
                )}
              </div>

              {/* Bottom Row: Active Metric Badge */}
              <div className="flex items-center justify-between w-full pt-1 border-t border-zinc-200/50 dark:border-zinc-700/50">
                <span className="text-3xs text-zinc-700 dark:text-zinc-400 font-mono uppercase">
                  {activeMetric}
                </span>
                <span className={`font-bold tabular-nums ${density === 'analytical' ? 'text-2xs' : 'text-xs'} ${getMetricBadgeStyle(item)}`}>
                  {renderMetricValue(item)}
                </span>
              </div>
            </m.button>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredCountries.length === 0 && (
        <div className="p-8 text-center rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50">
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-2">
            {tOr('mosaic.empty_prefix', 'No sovereign nations match')} &ldquo;{searchQuery}&rdquo; {tOr('explore.in_prefix', 'in')} {selectedRegion}.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedRegion('All');
            }}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            {tOr('heritage.reset_filters', 'Reset Filters')}
          </button>
        </div>
      )}

      {/* Mosaic Aggregate Summary Footbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-zinc-100/70 dark:bg-zinc-800/40 border border-zinc-200/60 dark:border-zinc-800/60 text-xs text-zinc-600 dark:text-zinc-400">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono">
          <span>
            <strong className="text-zinc-900 dark:text-zinc-100">{filteredCountries.length}</strong> {tOr('mosaic.of_54_states', 'of 54 Sovereign States')}
          </span>
          <span>·</span>
          <span>
            {tOr('overview.kpi_gdp', 'Combined GDP')}: <strong className="text-cyan-700 dark:text-cyan-300">${summary.totalGdp.toFixed(1)}B</strong>
          </span>
          <span>·</span>
          <span>
            {tOr('overview.kpi_population', 'Population')}: <strong className="text-emerald-700 dark:text-emerald-300">{summary.totalPop.toFixed(1)}M</strong>
          </span>
          <span>·</span>
          <span>
            {tOr('mosaic.avg_real_growth', 'Avg Real Growth')}: <strong className="text-amber-700 dark:text-amber-300">+{summary.avgGrowth.toFixed(1)}%</strong>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigateTab?.('explore')}
            className="font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span>{tOr('mosaic.explore_54_cta', 'Explore 54 Country Dossiers')}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default FiftyFourNationMosaic;
