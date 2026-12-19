import React, { useState, useEffect, useMemo } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { 
  getContinentalSummary, 
  getRegionalSummaries, 
  getIndicatorRankings 
} from '../data/atlas-selectors';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import {
  INITIAL_UNESCO_HERITAGE_SITES,
  ensureUnescoHeritageSitesLoaded,
  useUnescoHeritageSitesLoaded
} from '../data/unescoHeritageRegistry';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { useOptionalTranslation } from '../i18n/LanguageContext';
import { useOfflineLanguageSummary } from '../i18n/offlineSummariesLoader';
import { AfricanRegion } from '../data/types';
import { FiftyFourNationMosaic } from '../components/FiftyFourNationMosaic';
import { CountryFlag } from '../components/CountryFlag';
import { 
  EditorialCard, 
  ExplorationCard, 
  ReferenceCard 
} from '../components/CardTaxonomy';
import { FirstViewportClarity } from '../components/ProgressiveDisclosure';
import { getRegionCalmClass } from '../data/unGeoschemeColors';
import { 
  formatPopulation, 
  formatGDP, 
  formatPercentage, 
  formatHDI 
} from '../data/atlas-formatters';
import { 
  Users, 
  DollarSign, 
  Sparkles, 
  HeartHandshake, 
  Zap, 
  Landmark, 
  TrendingUp, 
  ShieldCheck, 
  ArrowRight,
  Globe2,
  Compass,
  Grid3X3,
  Dna,
  BookOpen,
  MapPin,
  ChevronRight
} from 'lucide-react';

export type OverviewPerspective = 'mosaic' | 'pulse' | 'observatories' | 'provenance';

interface PerspectiveConfig {
  label: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
  unColor: string;
  activeBg: string;
  activeBorder: string;
  activeText: string;
  iconColor: string;
  badgeActiveBg: string;
  hoverBg: string;
}

const PERSPECTIVE_CONFIG: Record<OverviewPerspective, PerspectiveConfig> = {
  mosaic: {
    label: '54 Nations Mosaic',
    badge: '54',
    icon: Grid3X3,
    unColor: '#10B981', // Pan-African Emerald (Western/AU)
    activeBg: 'bg-emerald-500/15 dark:bg-emerald-500/20',
    activeBorder: 'border-emerald-500/50 dark:border-emerald-400/50',
    activeText: 'text-emerald-950 dark:text-emerald-50 font-bold',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    badgeActiveBg: 'bg-emerald-600/15 dark:bg-emerald-400/20 text-emerald-900 dark:text-emerald-200 font-bold',
    hoverBg: 'hover:bg-emerald-500/[0.08] dark:hover:bg-emerald-500/[0.12]'
  },
  pulse: {
    label: 'Regional Pulse',
    badge: '5 Regions',
    icon: Globe2,
    unColor: '#2563EB', // UN Northern Africa Blue
    activeBg: 'bg-blue-500/15 dark:bg-blue-500/20',
    activeBorder: 'border-blue-500/50 dark:border-blue-400/50',
    activeText: 'text-blue-950 dark:text-blue-50 font-bold',
    iconColor: 'text-blue-600 dark:text-blue-400',
    badgeActiveBg: 'bg-blue-600/15 dark:bg-blue-400/20 text-blue-900 dark:text-blue-200 font-bold',
    hoverBg: 'hover:bg-blue-500/[0.08] dark:hover:bg-blue-500/[0.12]'
  },
  observatories: {
    label: 'Research Observatories',
    badge: '6 Hubs',
    icon: Compass,
    unColor: '#EAB308', // UN Eastern Africa Gold / Amber
    activeBg: 'bg-amber-500/15 dark:bg-amber-500/20',
    activeBorder: 'border-amber-500/50 dark:border-amber-400/50',
    activeText: 'text-amber-950 dark:text-amber-50 font-bold',
    iconColor: 'text-amber-600 dark:text-amber-400',
    badgeActiveBg: 'bg-amber-600/15 dark:bg-amber-400/20 text-amber-900 dark:text-amber-200 font-bold',
    hoverBg: 'hover:bg-amber-500/[0.08] dark:hover:bg-amber-500/[0.12]'
  },
  provenance: {
    label: 'Data Provenance',
    badge: 'Audited',
    icon: ShieldCheck,
    unColor: '#06B6D4', // Multilateral / Central UN Cyan
    activeBg: 'bg-cyan-500/15 dark:bg-cyan-500/20',
    activeBorder: 'border-cyan-500/50 dark:border-cyan-400/50',
    activeText: 'text-cyan-950 dark:text-cyan-50 font-bold',
    iconColor: 'text-cyan-600 dark:text-cyan-400',
    badgeActiveBg: 'bg-cyan-600/15 dark:bg-cyan-400/20 text-cyan-900 dark:text-cyan-200 font-bold',
    hoverBg: 'hover:bg-cyan-500/[0.08] dark:hover:bg-cyan-500/[0.12]'
  }
};

const PERSPECTIVES: OverviewPerspective[] = ['mosaic', 'pulse', 'observatories', 'provenance'];

interface OverviewViewProps {
  onSelectCountry: (entityId: string) => void;
  onNavigateTab: (tab: string) => void;
  initialPerspective?: OverviewPerspective;
  onPerspectiveChange?: (perspective: OverviewPerspective) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  onSelectCountry,
  onNavigateTab,
  initialPerspective,
  onPerspectiveChange
}) => {
  const [activePerspective, setActivePerspective] = useState<OverviewPerspective>(initialPerspective || 'mosaic');

  useEffect(() => {
    if (initialPerspective) {
      setActivePerspective(initialPerspective);
    }
  }, [initialPerspective]);

  const handlePerspectiveChange = (next: OverviewPerspective) => {
    setActivePerspective(next);
    onPerspectiveChange?.(next);
  };
  const i18n = useOptionalTranslation();
  const activeLanguage = i18n?.language ?? 'en';
  const tOr = (key: string, enExact: string) =>
    i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact;
  const offlineSummaryPack = useOfflineLanguageSummary(activeLanguage);

  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  const unescoLoaded = useUnescoHeritageSitesLoaded();

  useEffect(() => {
    void ensureUnescoHeritageSitesLoaded();
  }, []);

  const continental = useMemo(() => getContinentalSummary(), [extendedLoaded, obsRevision]);
  const regionalSummaries = useMemo(() => getRegionalSummaries(), [extendedLoaded, obsRevision]);
  const topEconomies = useMemo(() => getIndicatorRankings('NY.GDP.MKTP.CD', 6), [extendedLoaded, obsRevision]);
  const topHdi = useMemo(() => getIndicatorRankings('UNDP.HDI.INDEX', 6), [extendedLoaded, obsRevision]);

  const africanUnescoSites = unescoLoaded && INITIAL_UNESCO_HERITAGE_SITES.length > 0
    ? INITIAL_UNESCO_HERITAGE_SITES.filter(site => site.entityId && Boolean(atlas.getEntity(site.entityId)))
    : [];
  const storeHeritageSites = atlas.getHeritageSites();
  const heritagePropertiesCount =
    continental.totalHeritageSites > 0
      ? continental.totalHeritageSites
      : africanUnescoSites.length;
  const unescoPropertyCount =
    africanUnescoSites.length > 0 ? africanUnescoSites.length : heritagePropertiesCount;
  const unescoTotalRegistryCount = unescoLoaded && INITIAL_UNESCO_HERITAGE_SITES.length > 0
    ? INITIAL_UNESCO_HERITAGE_SITES.length
    : unescoPropertyCount;
  const heritageNationsCount =
    africanUnescoSites.length > 0
      ? new Set(africanUnescoSites.map(site => site.entityId)).size
      : new Set(storeHeritageSites.map(site => site.entityId)).size;
  const isHeritageLoading = !extendedLoaded && !unescoLoaded && heritagePropertiesCount === 0;

  return (
    <section aria-label={tOr('overview.aria_label', 'Pan-African Continental Overview and Sovereign Matrix')} className="density-section space-y-6 sm:space-y-8 motion-safe:animate-enter-japandi">
      <header className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display text-zinc-900 dark:text-zinc-100">
          {tOr('app.title', 'Afriata: Africa Data Atlas')}
        </h1>
        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          {tOr('app.subtitle', '54 Sovereign States · Curated Statistical & Cartographic Observatory')}
        </p>
      </header>

      {/* 1. First Viewport Orientation: Purpose & Scope */}
      <div className="cascade-item cascade-1 space-y-4">
        <FirstViewportClarity onExploreClick={onNavigateTab} />
        {offlineSummaryPack && activeLanguage !== 'en' && (
          <aside
            aria-label={offlineSummaryPack.badgeLabel}
            dir={i18n?.isRTL ? 'rtl' : 'ltr'}
            lang={offlineSummaryPack.lang}
            className="rounded-2xl border border-emerald-200/80 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-mono font-bold text-emerald-900 dark:text-emerald-300">
                {offlineSummaryPack.badgeLabel} · {offlineSummaryPack.continental.title}
              </span>
              <span className="font-mono text-2xs text-emerald-800 dark:text-emerald-400">
                {offlineSummaryPack.cachedHint}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
              {offlineSummaryPack.continental.summary}
            </p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-2xs font-mono text-zinc-600 dark:text-zinc-400">
              {offlineSummaryPack.continental.highlights.map((item, idx) => (
                <React.Fragment key={item}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{item}</span>
                </React.Fragment>
              ))}
            </div>
          </aside>
        )}
      </div>

      {/* 2. Continental Primary Macroeconomic Ribbon */}
      <section aria-label={tOr('overview.benchmarks_aria', 'Continental Macroeconomic Benchmarks')} className="space-y-2.5 cascade-item cascade-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            {tOr('overview.benchmarks_heading', 'Pan-African Macroeconomic & Demographic Benchmarks (2024)')}
          </h2>
          <span className="text-2xs font-mono text-zinc-600 dark:text-zinc-400">UN DESA · IMF · UNDP</span>
        </div>

        {/* Unified High-Density 6-Metric Benchmark Ribbon (Symmetrical gap-px hairline dividers across 2/3/6 cols) */}
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-200/70 dark:bg-zinc-800/70 shadow-xs backdrop-blur-md overflow-hidden">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px tabular-nums">
            {/* 1. Population */}
            <div className="density-kpi bg-white/95 dark:bg-zinc-900/95 p-3.5 sm:p-4 flex flex-col justify-between space-y-1.5 hover:bg-zinc-50/90 dark:hover:bg-zinc-800/70 transition-colors">
              <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                <Users className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="text-2xs font-mono font-semibold uppercase tracking-wider truncate">
                  {tOr('overview.kpi_population', 'Population')}
                </span>
              </div>
              <div className="text-xl sm:text-2xl font-extrabold font-mono tracking-tight text-zinc-900 dark:text-zinc-100">
                {formatPopulation(continental.totalPopulationMillion)}
              </div>
              <div className="density-compact-hide text-2xs font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                {tOr('overview.yoy_growth', '+2.4% YoY')}
              </div>
            </div>

            {/* 2. Combined GDP */}
            <div className="density-kpi bg-white/95 dark:bg-zinc-900/95 p-3.5 sm:p-4 flex flex-col justify-between space-y-1.5 hover:bg-zinc-50/90 dark:hover:bg-zinc-800/70 transition-colors">
              <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                <DollarSign className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                <span className="text-2xs font-mono font-semibold uppercase tracking-wider truncate">
                  {tOr('overview.kpi_gdp', 'Combined GDP')}
                </span>
              </div>
              <div className="text-xl sm:text-2xl font-extrabold font-mono tracking-tight text-cyan-700 dark:text-cyan-300">
                {formatGDP(continental.totalGdpBillionUsd)}
              </div>
              <div className="density-compact-hide text-2xs font-mono text-cyan-700 dark:text-cyan-400 font-semibold">
                {continental.fastestGrowingNations[0]
                  ? `${tOr('overview.top_prefix', 'Top')}: +${continental.fastestGrowingNations[0].growth.toFixed(1)}%`
                  : `+3.8% ${tOr('overview.real_suffix', 'Real')}`}
              </div>
            </div>

            {/* 3. GDP Per Capita */}
            <div className="density-kpi bg-white/95 dark:bg-zinc-900/95 p-3.5 sm:p-4 flex flex-col justify-between space-y-1.5 hover:bg-zinc-50/90 dark:hover:bg-zinc-800/70 transition-colors">
              <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="text-2xs font-mono font-semibold uppercase tracking-wider truncate">
                  {tOr('overview.kpi_gdp_pc', 'GDP Per Capita')}
                </span>
              </div>
              <div className="text-xl sm:text-2xl font-extrabold font-mono tracking-tight text-zinc-900 dark:text-zinc-100">
                {continental.weightedGdpPerCapitaUsd !== null ? `$${continental.weightedGdpPerCapitaUsd.toLocaleString()}` : '—'}
              </div>
              <div className="density-compact-hide text-2xs font-mono text-zinc-500 dark:text-zinc-400">
                {tOr('overview.pop_weighted', 'Pop-Weighted')}
              </div>
            </div>

            {/* 4. Continental HDI */}
            <div className="density-kpi bg-white/95 dark:bg-zinc-900/95 p-3.5 sm:p-4 flex flex-col justify-between space-y-1.5 hover:bg-zinc-50/90 dark:hover:bg-zinc-800/70 transition-colors">
              <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                <HeartHandshake className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="text-2xs font-mono font-semibold uppercase tracking-wider truncate">
                  {tOr('overview.kpi_hdi', 'Continental HDI')}
                </span>
              </div>
              <div className="text-xl sm:text-2xl font-extrabold font-mono tracking-tight text-amber-700 dark:text-amber-400">
                {formatHDI(continental.weightedHdi)}
              </div>
              <div className="density-compact-hide text-2xs font-mono text-zinc-500 dark:text-zinc-400">
                {topHdi[0] ? `${tOr('overview.top_prefix', 'Top')}: ${formatHDI(topHdi[0].value)}` : 'UNDP 2024'}
              </div>
            </div>

            {/* 5. Electrification */}
            <div className="density-kpi bg-white/95 dark:bg-zinc-900/95 p-3.5 sm:p-4 flex flex-col justify-between space-y-1.5 hover:bg-zinc-50/90 dark:hover:bg-zinc-800/70 transition-colors">
              <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                <Zap className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span className="text-2xs font-mono font-semibold uppercase tracking-wider truncate">
                  {tOr('overview.kpi_electrification', 'Electrification')}
                </span>
              </div>
              <div className="text-xl sm:text-2xl font-extrabold font-mono tracking-tight text-zinc-900 dark:text-zinc-100">
                {formatPercentage(continental.averageElectricityAccessPct)}
              </div>
              <div className="density-compact-hide text-2xs font-mono text-zinc-500 dark:text-zinc-400">
                {tOr('overview.access_trajectory', 'Access Trajectory')}
              </div>
            </div>

            {/* 6. Heritage Properties */}
            <div className="density-kpi bg-white/95 dark:bg-zinc-900/95 p-3.5 sm:p-4 flex flex-col justify-between space-y-1.5 hover:bg-zinc-50/90 dark:hover:bg-zinc-800/70 transition-colors">
              <div className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                <Landmark className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span className="text-2xs font-mono font-semibold uppercase tracking-wider truncate">
                  {tOr('overview.kpi_heritage', 'Heritage Properties')}
                </span>
              </div>
              <div
                aria-busy={isHeritageLoading}
                className="text-xl sm:text-2xl font-extrabold font-mono tracking-tight text-rose-700 dark:text-rose-400"
              >
                {isHeritageLoading ? tOr('overview.loading_dots', 'Loading…') : `${heritagePropertiesCount} ${tOr('overview.sites_unit', 'Sites')}`}
              </div>
              <div className="density-compact-hide text-2xs font-mono text-zinc-500 dark:text-zinc-400">
                {heritageNationsCount > 0 ? `${tOr('overview.across_prefix', 'across')} ${heritageNationsCount} ${tOr('overview.nations_unit', 'Nations')}` : tOr('overview.unesco_registry', 'UNESCO Registry')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Executive Tabbed Perspective Switcher */}
      <section aria-label={tOr('overview.perspectives_aria', 'Overview Analytical Perspectives')} className="density-section space-y-6 cascade-item cascade-3">
        <div className="flex flex-col gap-2.5 border-b border-zinc-200/80 dark:border-zinc-800/80 pb-3">
          {/* Perspective Navigation Tabs (Full-width 4-column grid on md+, 2-col on mobile) */}
          <AtlasTabList<OverviewPerspective>
            ariaLabel={tOr('overview.perspectives_aria', 'Overview Analytical Perspectives')}
            className="w-full grid grid-cols-2 md:grid-cols-4 gap-2 p-1.5 rounded-2xl bg-zinc-100/90 dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/80 shadow-xs"
            value={activePerspective}
            onChange={handlePerspectiveChange}
            items={PERSPECTIVES.map((pId) => {
              const cfg = PERSPECTIVE_CONFIG[pId];
              return {
                id: pId,
                tabId: `overview-perspective-tab-${pId}`,
                controlsId: `overview-perspective-panel-${pId}`,
                label: tOr(`overview.perspective_${pId}`, cfg.label),
              };
            })}
            getTabClassName={(item, isActive) => {
              const cfg = PERSPECTIVE_CONFIG[item.id];
              return `relative w-full min-h-[44px] px-3 py-2.5 sm:px-3.5 sm:py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer select-none group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isActive
                  ? `${cfg.activeText} shadow-xs font-bold`
                  : `text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 ${cfg.hoverBg}`
              }`;
            }}
            renderActiveIndicator={(item) => {
              const cfg = PERSPECTIVE_CONFIG[item.id];
              return (
                <m.div
                  layoutId="overviewPerspectivePill"
                  className={`absolute inset-0 rounded-xl ${cfg.activeBg} border ${cfg.activeBorder} shadow-xs`}
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              );
            }}
            renderItem={({ item, isActive, activeIndicator }) => {
              const cfg = PERSPECTIVE_CONFIG[item.id];
              const Icon = cfg.icon;
              return (
                <>
                  {activeIndicator}
                  <div className="relative z-10 flex items-center justify-center gap-1.5 sm:gap-2 min-w-0">
                    <Icon className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? cfg.iconColor : 'text-zinc-400 group-hover:text-zinc-600 dark:group-hover:text-zinc-200'}`} />
                    <span className="truncate font-semibold tracking-tight">{item.label}</span>
                    {cfg.badge && (
                      <span className={`text-3xs font-mono px-1.5 py-0.5 rounded-md transition-colors shrink-0 ${
                        isActive
                          ? cfg.badgeActiveBg
                          : 'bg-zinc-200/70 dark:bg-zinc-700/60 text-zinc-700 dark:text-zinc-300'
                      }`}>
                        {tOr(`overview.badge_${item.id}`, cfg.badge)}
                      </span>
                    )}
                  </div>
                </>
              );
            }}
          />

          {/* Status & Provenance Metadata Row with ample horizontal space */}
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 dark:text-zinc-400 px-1 pt-0.5 min-w-0">
            <span className="font-medium truncate">
              {tOr('overview.observatory_meta_row', 'Curated Pan-African Observatory · 54 Sovereign States')}
            </span>
          </div>
        </div>

        {/* Animated Perspective Content Panels */}
        <AnimatePresence mode="wait">
          <m.div
            key={activePerspective}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Tab 1: 54 Nations Mosaic (Alternative A) */}
            {activePerspective === 'mosaic' && (
              <div
                id="overview-perspective-panel-mosaic"
                role="tabpanel"
                aria-labelledby="overview-perspective-tab-mosaic"
                className="density-section space-y-6"
              >
            <FiftyFourNationMosaic
              onSelectCountry={onSelectCountry}
              onNavigateTab={onNavigateTab}
            />

            {/* Editorial Highlight Strip */}
            <EditorialCard
              category={tOr('overview.editorial_cat', 'CONTINENTAL TRAJECTORY')}
              title={tOr('overview.editorial_title', 'The Demographic Dividend and Single-Market Convergence')}
              subtitle={tOr('overview.editorial_sub', 'How demographic expansion and AfCFTA integration are restructuring African economic gravity')}
              narrative={tOr('overview.editorial_body', 'With over 1.48 billion people and a median age below 20 years, Africa represents the fastest-growing workforce globally. Macroeconomic structural realignments—accelerated by the African Continental Free Trade Area (AfCFTA)—are unlocking intra-continental manufacturing, digital services, and sustainable energy corridors.')}
              readMoreContent={tOr('overview.editorial_more', 'Harmonized regional data indicates that regional economic communities (ECOWAS, EAC, SADC) are increasingly converging on standard customs classifications, renewable grid interconnects, and cross-border digital payment systems (PAPSS). This statistical atlas provides continuous verification across trade velocity, human capital investment, and environmental stewardship.')}
              authorOrSource={tOr('overview.editorial_source', 'African Geospatial Research Initiative')}
              regionalAccent="#10b981"
              actionText={tOr('overview.editorial_cta', 'Explore 50+ Time-Series Indicators')}
              onAction={() => onNavigateTab('analytics')}
            />
          </div>
        )}

        {/* Tab 2: Regional Pulse & Leaders */}
        {activePerspective === 'pulse' && (
          <div
            id="overview-perspective-panel-pulse"
            role="tabpanel"
            aria-labelledby="overview-perspective-tab-pulse"
            className="density-section space-y-6"
          >
            <div className="density-grid grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: 5 UN Geoscheme Regional Summaries */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100 flex items-center gap-2 font-display">
                      <Globe2 className="w-5 h-5 text-emerald-500" /> {tOr('overview.pulse_regions_title', '5 UN Geoscheme Regions')}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {tOr('overview.pulse_regions_sub', 'Aggregated regional macroeconomic and demographic benchmarks')}
                    </p>
                  </div>
                  <button
                    onClick={() => onNavigateTab('regions')}
                    className="text-xs text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <span>{tOr('overview.view_regional_blocs', 'View Regional Blocs')}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="density-grid grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {regionalSummaries.map(reg => (
                    <div 
                      key={reg.region}
                      className={`density-card-sm rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-4 space-y-3 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all shadow-xs ${getRegionCalmClass(reg.region)}`}
                    >
                      <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800/80 pb-2">
                        <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                          {tOr(`nav.${reg.region.toLowerCase().replace(/\s+/g, '_')}`, reg.region)}
                        </h4>
                        <span className="text-2xs font-mono font-semibold text-zinc-600 dark:text-zinc-400 tabular-nums">
                          {reg.countryCount} {tOr('overview.states_unit', 'States')}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                        <div>
                          <span className="text-zinc-600 dark:text-zinc-400">{tOr('overview.kpi_population', 'Population')}</span>
                          <div className="font-mono font-bold text-zinc-800 dark:text-zinc-200">
                            {formatPopulation(reg.totalPopulation)}
                          </div>
                        </div>
                        <div>
                          <span className="text-zinc-600 dark:text-zinc-400">{tOr('overview.regional_gdp', 'Regional GDP')}</span>
                          <div className="font-mono font-bold text-cyan-700 dark:text-cyan-400">
                            {formatGDP(reg.totalGdp)}
                          </div>
                        </div>
                        <div>
                          <span className="text-zinc-600 dark:text-zinc-400">{tOr('overview.avg_growth', 'Avg Growth')}</span>
                          <div className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                            {reg.averageGrowth !== null ? `${reg.averageGrowth >= 0 ? '+' : ''}${reg.averageGrowth}%` : '—'}
                          </div>
                        </div>
                        <div>
                          <span className="text-zinc-600 dark:text-zinc-400">{tOr('overview.weighted_hdi', 'Weighted HDI')}</span>
                          <div className="font-mono font-bold text-amber-700 dark:text-amber-400">
                            {formatHDI(reg.averageHdi)}
                          </div>
                        </div>
                      </div>

                      {reg.leadingEconomy && (
                        <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800/50 flex items-center justify-between text-xs">
                          <span className="text-zinc-500">{tOr('overview.anchor_economy', 'Anchor Economy')}:</span>
                          <button
                            onClick={() => onSelectCountry(reg.leadingEconomy!.id)}
                            className="flex items-center gap-1.5 font-semibold text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
                          >
                            <CountryFlag entityId={reg.leadingEconomy.id} size="xs" />
                            <span>{reg.leadingEconomy.name}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Top Economic & HDI Leaders */}
              <div className="lg:col-span-5 density-section space-y-6">
                {/* Top Economies Card */}
                <div 
                  className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-4 shadow-xs transition-colors bg-[var(--region-pan-african-calm)]"
                >
                  <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800/80 pb-3">
                    <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-cyan-500" /> {tOr('overview.largest_economies', 'Largest African Economies (GDP)')}
                    </h4>
                    <span className="text-2xs font-mono text-zinc-500">{tOr('overview.nominal_2024', 'Nominal 2024')}</span>
                  </div>

                  <div className="space-y-1.5">
                    {topEconomies.map((item, idx) => (
                      <button
                        type="button"
                        key={item.entity.id}
                        onClick={() => onSelectCountry(item.entity.id)}
                        className="density-row w-full text-left flex items-center justify-between p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-5 text-center font-mono text-xs font-bold text-zinc-600 dark:text-zinc-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-400">
                            #{idx + 1}
                          </span>
                          <CountryFlag entityId={item.entity.id} size="sm" />
                          <div>
                            <div className="font-semibold text-xs text-zinc-800 dark:text-zinc-200 group-hover:text-zinc-950 dark:group-hover:text-zinc-100">
                              {item.entity.name}
                            </div>
                            <span className="text-3xs text-zinc-600 dark:text-zinc-400">{item.entity.region}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-xs text-cyan-700 dark:text-cyan-300">
                            ${item.value.toFixed(1)}B
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Top HDI Leaders Card */}
                <div 
                  className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-4 shadow-xs transition-colors bg-[var(--region-pan-african-calm)]"
                >
                  <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800/80 pb-3">
                    <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-500" /> {tOr('overview.highest_hdi', 'Highest Human Development (HDI)')}
                    </h4>
                    <span className="text-2xs font-mono text-zinc-600 dark:text-zinc-400">UNDP 2024</span>
                  </div>

                  <div className="space-y-1.5">
                    {topHdi.map((item, idx) => (
                      <button
                        type="button"
                        key={item.entity.id}
                        onClick={() => onSelectCountry(item.entity.id)}
                        className="density-row w-full text-left flex items-center justify-between p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-5 text-center font-mono text-xs font-bold text-zinc-600 dark:text-zinc-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                            #{idx + 1}
                          </span>
                          <CountryFlag entityId={item.entity.id} size="sm" />
                          <div>
                            <div className="font-semibold text-xs text-zinc-800 dark:text-zinc-200 group-hover:text-zinc-950 dark:group-hover:text-zinc-100">
                              {item.entity.name}
                            </div>
                            <span className="text-3xs text-zinc-600 dark:text-zinc-400">{item.entity.region}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-xs text-emerald-700 dark:text-emerald-300">
                            {formatHDI(item.value)}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Research Observatories & Gateways */}
        {activePerspective === 'observatories' && (
          <div
            id="overview-perspective-panel-observatories"
            role="tabpanel"
            aria-labelledby="overview-perspective-tab-observatories"
            className="cv-auto space-y-6"
          >
            <div>
              <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100 flex items-center gap-2 font-display">
                <Compass className="w-5 h-5 text-emerald-500" /> {tOr('overview.obs_title', 'Curated Research Observatories & Monographs')}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {tOr('overview.obs_sub', 'Direct doorways into primary historical datasets, transatlantic genomics, and quantitative econometric studies.')}
              </p>
            </div>

            <div className="density-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 tabular-nums">
              <ExplorationCard
                title={tOr('overview.obs_tast_title', 'Transatlantic Slave Trade GIS')}
                badge={tOr('overview.obs_tast_badge', '36,108 VOYAGES')}
                description={tOr('overview.obs_tast_desc', 'Interactive spatial network tracing 36,108 archival maritime voyages, 47 African embarkation forts, and hydrodynamic trade wind corridors across the Atlantic.')}
                actionPrompt={tOr('overview.obs_tast_cta', 'Launch Voyages Explorer')}
                onClick={() => onNavigateTab('slave-trade')}
                regionalAccent="#f59e0b"
              />

              <ExplorationCard
                title={tOr('overview.obs_tree_title', 'Sovereign Ethnic Tree of Life')}
                badge={tOr('overview.obs_tree_badge', '310 LINEAGES')}
                description={tOr('overview.obs_tree_desc', 'Full-vector phylogenetic radial tree mapping 310 ethnolinguistic lineages across the African continent and the transatlantic diaspora.')}
                actionPrompt={tOr('overview.obs_tree_cta', 'Launch Ethnic Tree')}
                onClick={() => onNavigateTab('ethnic-tree')}
                regionalAccent="#10b981"
              />

              <ExplorationCard
                title={tOr('overview.obs_mol_title', 'Molecular & Genetic Legacies')}
                badge={tOr('overview.obs_mol_badge', 'GENOMIC MONOGRAPH')}
                description={tOr('overview.obs_mol_desc', 'Scholarly treatise on continental genetic divergence, chromosomal lineages, sickle cell selection gradients, and mitochondrial diversity.')}
                actionPrompt={tOr('overview.obs_mol_cta', 'Open Monograph')}
                onClick={() => onNavigateTab('molecular-legacies')}
                regionalAccent="#6366f1"
              />

              <ExplorationCard
                title={tOr('overview.obs_inst_title', 'Pre-Colonial State Institutions')}
                badge={tOr('overview.obs_inst_badge', 'ECONOMETRIC STUDY')}
                description={tOr('overview.obs_inst_desc', "Quantitative econometric analysis investigating long-term extraction costs, Nathan Nunn's slave export vulnerability index, and colonial commercial monopsonies.")}
                actionPrompt={tOr('overview.obs_inst_cta', 'Open Master Report')}
                onClick={() => onNavigateTab('african-development-foundations')}
                regionalAccent="#d97706"
              />

              <ExplorationCard
                title={tOr('overview.obs_lang_title', 'Linguistic Diversity Matrix')}
                badge={tOr('overview.obs_lang_badge', '2,000+ LANGUAGES')}
                description={tOr('overview.obs_lang_desc', 'Explore the 6 major African language phyla (Niger-Congo, Afroasiatic, Nilo-Saharan, Austronesian, Khoisan, Indo-European) with national distribution matrices and audio specimens.')}
                actionPrompt={tOr('overview.obs_lang_cta', 'Launch Linguistics Workspace')}
                onClick={() => onNavigateTab('languages')}
                regionalAccent="#06b6d4"
              />

              <ExplorationCard
                title={tOr('overview.obs_whc_title', 'UNESCO World Heritage Registry')}
                badge={unescoPropertyCount > 0 ? `${unescoPropertyCount} ${tOr('overview.obs_whc_props', 'PROPERTIES')}` : 'UNESCO WHC'}
                description={
                  unescoPropertyCount > 0 && heritageNationsCount > 0
                    ? `${tOr('overview.obs_whc_desc_prefix', 'Curated cultural and natural landmarks across')} ${heritageNationsCount} ${tOr('overview.obs_whc_desc_mid', 'African nations')} (${unescoTotalRegistryCount} ${tOr('overview.obs_whc_desc_reg', 'Africa & Arab States registry records')}) ${tOr('overview.obs_whc_desc_suffix', 'with inscription criteria, danger status monitoring, and spatial coordinate mapping.')}`
                    : tOr('overview.obs_whc_desc_fallback', 'Curated cultural and natural landmarks across Africa and Arab States with inscription criteria, danger status monitoring, and spatial coordinate mapping.')
                }
                actionPrompt={tOr('overview.obs_whc_cta', 'Launch Heritage Explorer')}
                onClick={() => onNavigateTab('heritage')}
                regionalAccent="#ec4899"
              />
            </div>
          </div>
        )}

        {/* Tab 4: Harmonization & Provenance Standards */}
        {activePerspective === 'provenance' && (
          <div
            id="overview-perspective-panel-provenance"
            role="tabpanel"
            aria-labelledby="overview-perspective-tab-provenance"
            className="cv-auto space-y-6"
          >
            <div>
              <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-100 flex items-center gap-2 font-display">
                <ShieldCheck className="w-5 h-5 text-emerald-500" /> {tOr('overview.prov_title', 'Methodological Standards & Provenance Registry')}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {tOr('overview.prov_sub', 'Rigorous data harmonization criteria, license documentation, and multilateral API verification registries.')}
              </p>
            </div>

            <div className="density-grid grid grid-cols-1 md:grid-cols-3 gap-4">
              <ReferenceCard
                sourceAgency="World Bank Group"
                indicatorCode="WDI.2024.REV3"
                methodologyNote={tOr('overview.prov_wb_note', 'Macroeconomic and demographic series harmonized via World Development Indicators API. Currency figures standardized in constant 2015 USD and nominal 2024 USD.')}
                updateCadence={tOr('overview.prov_wb_cadence', 'Quarterly Sync')}
                license={tOr('overview.prov_wb_license', 'CC-BY 4.0 Open Access')}
                verifiedYear={2024}
                externalUrl="https://data.worldbank.org/"
              />

              <ReferenceCard
                sourceAgency="UN DESA Population Division"
                indicatorCode="WPP.2024.M49"
                methodologyNote={tOr('overview.prov_un_note', 'Population estimates, fertility rates, median age, and urban distribution ratios indexed under UN Geoscheme M49 continental standard definitions.')}
                updateCadence={tOr('overview.prov_un_cadence', 'Biennial Revision')}
                license={tOr('overview.prov_un_license', 'Public Domain (UN Open Data)')}
                verifiedYear={2024}
                externalUrl="https://population.un.org/wpp/"
              />

              <ReferenceCard
                sourceAgency="UNESCO World Heritage Centre"
                indicatorCode={unescoPropertyCount > 0 ? `WHC.STAT.${unescoPropertyCount}` : 'WHC.STAT.AFR'}
                methodologyNote={
                  unescoPropertyCount > 0 && heritageNationsCount > 0
                    ? `${unescoPropertyCount} ${tOr('overview.prov_whc_prefix', 'inscribed cultural and natural properties across')} ${heritageNationsCount} ${tOr('overview.prov_whc_mid', 'African state parties')} (${unescoTotalRegistryCount} ${tOr('overview.obs_whc_desc_reg', 'Africa & Arab States registry records')}), ${tOr('overview.prov_whc_suffix', 'including danger list status tracking and geospatial boundary polygons.')}`
                    : tOr('overview.prov_whc_fallback', 'Inscribed cultural and natural properties across African state parties and Arab States, including danger list status tracking and geospatial boundary polygons.')
                }
                updateCadence={tOr('overview.prov_whc_cadence', 'Annual Committee Session')}
                license={tOr('overview.prov_whc_license', 'Open UNESCO Metadata')}
                verifiedYear={2024}
                externalUrl="https://whc.unesco.org/en/list/"
              />
            </div>
          </div>
        )}
          </m.div>
        </AnimatePresence>
      </section>
    </section>
  );
};

export default OverviewView;
