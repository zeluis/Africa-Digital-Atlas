import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { 
  getContinentalSummary, 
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
import { DeferredDataIndicator } from '../components/common/DeferredDataIndicator';
import { useOptionalTranslation, useTOr, useLocaleNamespace, useFormatNumber } from '../i18n/LanguageContext';
import { useOfflineLanguageSummary } from '../i18n/offlineSummariesLoader';
import { FiftyFourNationMosaic } from '../components/FiftyFourNationMosaic';
import { EditorialCard } from '../components/CardTaxonomy';
import { FirstViewportClarity } from '../components/ProgressiveDisclosure';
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
  Globe2,
  Compass,
  Grid3X3
} from 'lucide-react';

const OverviewPerspectivesTabs = lazyWithRetry(
  () => import('../components/overview/OverviewPerspectivesTabs').then(mod => ({ default: mod.OverviewPerspectivesTabs })),
  'OverviewPerspectivesTabs'
);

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
  const tOr = useTOr();
  const fmtNum = useFormatNumber();
  const e = useLocaleNamespace('editorial');
  const offlineSummaryPack = useOfflineLanguageSummary(activeLanguage);

  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  const unescoLoaded = useUnescoHeritageSitesLoaded();

  useEffect(() => {
    void ensureUnescoHeritageSitesLoaded();
  }, []);

  const continental = useMemo(() => getContinentalSummary(), [extendedLoaded, obsRevision]);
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
                  : '—'}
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
                {continental.weightedGdpPerCapitaUsd !== null ? `$${fmtNum(continental.weightedGdpPerCapitaUsd)}` : '—'}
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
              subtitle={e('overview.editorial_sub')}
              narrative={e('overview.editorial_body')}
              readMoreContent={e('overview.editorial_more')}
              authorOrSource={tOr('overview.editorial_source', 'African Geospatial Research Initiative')}
              regionalAccent="#10b981"
              actionText={tOr('overview.editorial_cta', 'Explore 50+ Time-Series Indicators')}
              onAction={() => onNavigateTab('analytics')}
            />
          </div>
        )}

        {activePerspective !== 'mosaic' && (
          <Suspense fallback={<DeferredDataIndicator variant="section" className="min-h-[360px]" label={tOr('overview.loading_dots', 'Loading…')} />}>
            <OverviewPerspectivesTabs
              activePerspective={activePerspective}
              extendedLoaded={extendedLoaded}
              obsRevision={obsRevision}
              topHdi={topHdi}
              unescoPropertyCount={unescoPropertyCount}
              unescoTotalRegistryCount={unescoTotalRegistryCount}
              heritageNationsCount={heritageNationsCount}
              onSelectCountry={onSelectCountry}
              onNavigateTab={onNavigateTab}
            />
          </Suspense>
        )}
          </m.div>
        </AnimatePresence>
      </section>
    </section>
  );
};

export default OverviewView;
