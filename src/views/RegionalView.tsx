import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { m } from 'motion/react';
import { SPRING_TACTILE, usePrefersReducedMotion } from '../utils/motion';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { getRegionalSummaries, getBlocSummaries } from '../data/atlas-selectors';
import { AfricanRegion } from '../data/types';
import { RegionalOverviewSection } from '../components/regional/RegionalOverviewSection';
import { RegionalSelectorPanel, RegionalHeaderPanel } from '../components/regional/RegionalHeaderPanel';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { DeferredDataIndicator } from '../components/common/DeferredDataIndicator';
import { useLiveObservationSync } from '../hooks/useLiveObservationSync';
import { getRegionTonalPalette, getRegionCalmColor, getRegionCalmClass } from '../data/unGeoschemeColors';
import { useOptionalActiveFocus } from '../contexts/ActiveFocusContext';
import { useOptionalSavedEntities } from '../contexts/SavedEntitiesContext';
import { useTOr } from '../i18n/LanguageContext';
import { WIKIPEDIA_REGIONAL_ATLAS, RegionalWikiDossier, useWikipediaRegionalAtlasStatus } from '../data/wikipediaRegionalAtlas';
import {
  Globe2,
  DollarSign,
  Users,
  TrendingUp,
  Building2,
  Compass,
  Trees,
  CloudSun,
  Anchor,
  Languages,
  Zap,
} from 'lucide-react';
import type { RegionalCoreSectionId } from '../components/regional/RegionalCoreSections';

const RegionalCoreSections = lazyWithRetry(
  () => import('../components/regional/RegionalCoreSections').then(m => ({ default: m.RegionalCoreSections })),
  'RegionalCoreSections'
);
const RegionalAfcftaTradeSection = lazyWithRetry(
  () => import('../components/RegionalAfcftaTradeSection').then(m => ({ default: m.RegionalAfcftaTradeSection })),
  'RegionalAfcftaTradeSection'
);
const RegionalHistoricCorridorsSection = lazyWithRetry(
  () => import('../components/RegionalHistoricCorridorsSection').then(m => ({ default: m.RegionalHistoricCorridorsSection })),
  'RegionalHistoricCorridorsSection'
);
const RegionalEcologySection = lazyWithRetry(
  () => import('../components/RegionalEcologySection').then(m => ({ default: m.RegionalEcologySection })),
  'RegionalEcologySection'
);
const RegionalPowerPoolsSection = lazyWithRetry(
  () => import('../components/RegionalPowerPoolsSection').then(m => ({ default: m.RegionalPowerPoolsSection })),
  'RegionalPowerPoolsSection'
);
const RegionalMatrixSection = lazyWithRetry(
  () => import('../components/regional/RegionalMatrixSection').then(m => ({ default: m.RegionalMatrixSection })),
  'RegionalMatrixSection'
);

interface RegionalViewProps {
  onSelectCountry: (entityId: string) => void;
  initialRegion?: AfricanRegion;
  initialSection?: RegionSectionId | string;
  initialViewMode?: RegionalTabMode;
  onSelectRegion?: (region: AfricanRegion) => void;
  onSectionChange?: (section: RegionSectionId) => void;
  onViewModeChange?: (mode: RegionalTabMode) => void;
  onNavigateTab?: (tab: string) => void;
}

export type RegionalTabMode = 'region-dossier' | 'matrix';
export type RegionSectionId = 
  | 'overview' 
  | 'economy' 
  | 'afcfta'
  | 'historic-routes'
  | 'ecology'
  | 'power-pools'
  | 'demographics' 
  | 'politics' 
  | 'languages' 
  | 'tast' 
  | 'climate';

type RegionalPrimaryGroup =
  | 'overview'
  | 'economy-infra'
  | 'people-politics'
  | 'ecology-climate'
  | 'historical';

const GROUP_FOR_SECTION: Record<RegionSectionId, RegionalPrimaryGroup> = {
  overview: 'overview',
  economy: 'economy-infra',
  afcfta: 'economy-infra',
  'power-pools': 'economy-infra',
  demographics: 'people-politics',
  politics: 'people-politics',
  languages: 'people-politics',
  ecology: 'ecology-climate',
  climate: 'ecology-climate',
  'historic-routes': 'historical',
  tast: 'historical'
};

const PRIMARY_REGION_GROUPS: Array<{
  id: RegionalPrimaryGroup;
  labelKey: string;
  label: string;
  shortKey: string;
  shortLabel: string;
  defaultSection: RegionSectionId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', labelKey: 'regional.group_overview', label: '01. Overview & Nations', shortKey: 'regional.group_overview_short', shortLabel: 'Overview', defaultSection: 'overview', icon: Globe2 },
  { id: 'economy-infra', labelKey: 'regional.group_economy', label: '02. Economy & Grids', shortKey: 'regional.group_economy_short', shortLabel: 'Economy', defaultSection: 'economy', icon: DollarSign },
  { id: 'people-politics', labelKey: 'regional.group_people', label: '03. People & RECs', shortKey: 'regional.group_people_short', shortLabel: 'Society', defaultSection: 'demographics', icon: Users },
  { id: 'ecology-climate', labelKey: 'regional.group_ecology', label: '04. Ecology & Climate', shortKey: 'regional.group_ecology_short', shortLabel: 'Ecology', defaultSection: 'ecology', icon: Trees },
  { id: 'historical', labelKey: 'regional.group_historical', label: '05. Trade & History', shortKey: 'regional.group_historical_short', shortLabel: 'History', defaultSection: 'historic-routes', icon: Compass }
];

const resolveValidSection = (section?: string): RegionSectionId =>
  section && section in GROUP_FOR_SECTION ? (section as RegionSectionId) : 'overview';

export const RegionalView: React.FC<RegionalViewProps> = ({
  onSelectCountry,
  initialRegion = 'Western Africa',
  initialSection,
  initialViewMode,
  onSelectRegion,
  onSectionChange,
  onViewModeChange,
  onNavigateTab
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const tOr = useTOr();
  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  const { loaded: wikiAtlasLoaded, error: wikiAtlasError, retry: retryWikiAtlas } = useWikipediaRegionalAtlasStatus();
  const resolvedInitialSection = resolveValidSection(initialSection);
  const [viewMode, setViewMode] = useState<RegionalTabMode>(initialViewMode || 'region-dossier');
  const [selectedRegion, setSelectedRegion] = useState<AfricanRegion>(initialRegion);
  const [activeSection, setActiveSection] = useState<RegionSectionId>(resolvedInitialSection);
  const [lastSectionByGroup, setLastSectionByGroup] = useState<Record<RegionalPrimaryGroup, RegionSectionId>>(() => {
    const base: Record<RegionalPrimaryGroup, RegionSectionId> = {
      overview: 'overview',
      'economy-infra': 'economy',
      'people-politics': 'demographics',
      'ecology-climate': 'ecology',
      historical: 'historic-routes'
    };
    base[GROUP_FOR_SECTION[resolvedInitialSection]] = resolvedInitialSection;
    return base;
  });

  const activeGroup: RegionalPrimaryGroup = GROUP_FOR_SECTION[activeSection] || 'overview';

  const selectSubSection = (sectionId: RegionSectionId) => {
    const grp = GROUP_FOR_SECTION[sectionId];
    setLastSectionByGroup(prev => ({ ...prev, [grp]: sectionId }));
    setActiveSection(sectionId);
    onSectionChange?.(sectionId);
  };

  const selectPrimaryGroup = (groupId: RegionalPrimaryGroup) => {
    const def = PRIMARY_REGION_GROUPS.find(g => g.id === groupId);
    const target = lastSectionByGroup[groupId] || def?.defaultSection || 'overview';
    setActiveSection(target);
    onSectionChange?.(target);
  };

  const handleRegionChange = (reg: AfricanRegion) => {
    setSelectedRegion(reg);
    setViewMode('region-dossier');
    onSelectRegion?.(reg);
    onViewModeChange?.('region-dossier');
  };

  useEffect(() => {
    if (initialRegion) {
      setSelectedRegion(initialRegion);
      if (initialViewMode !== 'matrix') {
        setViewMode('region-dossier');
      }
    }
  }, [initialRegion, initialViewMode]);

  useEffect(() => {
    if (initialViewMode === 'matrix' || initialViewMode === 'region-dossier') {
      setViewMode(initialViewMode);
    }
  }, [initialViewMode]);

  useEffect(() => {
    if (initialSection) {
      const resolved = resolveValidSection(initialSection);
      const grp = GROUP_FOR_SECTION[resolved];
      setActiveSection(resolved);
      setLastSectionByGroup(prev => ({ ...prev, [grp]: resolved }));
    }
  }, [initialSection]);

  const activeFocusCtx = useOptionalActiveFocus();
  const savedCtx = useOptionalSavedEntities();

  useEffect(() => {
    if (viewMode === 'region-dossier' && selectedRegion && activeFocusCtx) {
      if (activeFocusCtx.focus?.region !== selectedRegion || activeFocusCtx.focus?.countryId) {
        activeFocusCtx.setFocusRegion(selectedRegion, 'regions');
      }
    }
  }, [viewMode, selectedRegion, activeFocusCtx]);

  const regionalSummaries = useMemo(() => getRegionalSummaries(), [extendedLoaded, obsRevision]);
  const blocSummaries = useMemo(() => getBlocSummaries(), [extendedLoaded, obsRevision]);

  const currentRegionSummary = regionalSummaries.find(r => r.region === selectedRegion) || regionalSummaries[0];
  const selectedRegionTonal = getRegionTonalPalette(selectedRegion);
  const wikiDossier: RegionalWikiDossier = WIKIPEDIA_REGIONAL_ATLAS[selectedRegion];
  const selectedRegionCalmClass = getRegionCalmClass(selectedRegion);
  const panAfricanCalmBg = getRegionCalmColor();

  // Member nations sorted by GDP for regional charts
  const sortedMemberCountries = useMemo(() => [...currentRegionSummary.countries].map(c => {
    const gdp = atlas.getIndicatorValue(c.id, 'NY.GDP.MKTP.CD');
    const pop = atlas.getIndicatorValue(c.id, 'SP.POP.TOTL');
    const hdi = atlas.getIndicatorValue(c.id, 'UNDP.HDI.INDEX');
    return {
      id: c.id,
      name: c.name,
      capital: c.capital,
      gdp,
      pop,
      hdi,
      gdpPerCapita: pop !== null && pop > 0 && gdp !== null ? (gdp * 1000) / pop : null
    };
  }).sort((a, b) => (b.gdp ?? -1) - (a.gdp ?? -1)), [currentRegionSummary, obsRevision]);

  const liveSync = useLiveObservationSync(selectedRegion);
  const regionDiffs = useMemo(() => {
    const memberIds = new Set(currentRegionSummary.countries.map((c) => c.id));
    return atlas.getLiveObservationDiffs().filter((d) => memberIds.has(d.override.entityId));
  }, [currentRegionSummary.countries, obsRevision]);

  const topEconomiesChartData = useMemo(() => sortedMemberCountries
    .filter(c => c.gdp !== null && c.pop !== null)
    .slice(0, 8)
    .map(c => ({
      name: c.name.length > 12 ? `${c.name.slice(0, 10)}...` : c.name,
      fullName: c.name,
      gdp: Number((c.gdp as number).toFixed(1)),
      pop: Number((c.pop as number).toFixed(1)),
      gdpPerCapita: Math.round(c.gdpPerCapita ?? 0)
    })), [sortedMemberCountries]);

  const allFiveRegions: AfricanRegion[] = [
    'Northern Africa',
    'Western Africa',
    'Central Africa',
    'Eastern Africa',
    'Southern Africa'
  ];

  const subGroupTabs: Record<Exclude<RegionalPrimaryGroup, 'overview'>, Array<{ id: RegionSectionId; label: string; icon: React.ComponentType<{ className?: string }> }>> = {
    'economy-infra': [
      { id: 'economy', label: tOr('regional.sub_economy', 'Economy & GDP'), icon: DollarSign },
      { id: 'afcfta', label: tOr('regional.sub_afcfta', 'AfCFTA & Trade Corridors'), icon: TrendingUp },
      { id: 'power-pools', label: tOr('regional.sub_power_pools', 'Power Pools & Grids'), icon: Zap }
    ],
    'people-politics': [
      { id: 'demographics', label: tOr('regional.sub_demographics', 'Demographics'), icon: Users },
      { id: 'politics', label: tOr('regional.sub_politics', 'Politics & RECs'), icon: Building2 },
      { id: 'languages', label: tOr('regional.sub_languages', 'Languages & Scripts'), icon: Languages }
    ],
    'ecology-climate': [
      { id: 'ecology', label: tOr('regional.sub_ecology', 'Cross-Border Ecology'), icon: Trees },
      { id: 'climate', label: tOr('regional.sub_climate', 'Climate & Biomes'), icon: CloudSun }
    ],
    historical: [
      { id: 'historic-routes', label: tOr('regional.sub_historic_routes', 'Historic Trade Corridors'), icon: Compass },
      { id: 'tast', label: tOr('regional.sub_tast', 'TAST & History'), icon: Anchor }
    ]
  };

  if (!wikiAtlasLoaded || !wikiDossier) {
    const pulse = 'motion-safe:animate-pulse';
    return (
      <section
        aria-label={tOr('regional.aria_label', 'UN M49 African Regional Portals and Macro-Geoscheme Observatory')}
        aria-busy={!wikiAtlasError}
        className="space-y-6 min-h-[760px]"
      >
        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 sm:p-5 shadow-sm">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className={`h-3.5 w-52 rounded bg-zinc-200 dark:bg-zinc-800 ${pulse}`} />
              <div className={`h-4 w-72 rounded bg-zinc-200/70 dark:bg-zinc-800/70 ${pulse}`} />
            </div>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className={`h-9 w-28 rounded-xl bg-zinc-200/80 dark:bg-zinc-800/80 ${pulse}`} />
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 sm:p-8 shadow-sm space-y-6">
          <DeferredDataIndicator
            variant="banner"
            label={tOr('regional.loading_dossiers', 'Loading UN M49 regional dossiers...')}
            error={wikiAtlasError}
            onRetry={() => void retryWikiAtlas()}
            retryLabel={tOr('regional.retry_loading', 'Retry Loading Regional Dossiers')}
          />
          {!wikiAtlasError && (
            <>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3 max-w-2xl w-full">
                  <div className={`h-3.5 w-44 rounded bg-zinc-200 dark:bg-zinc-800 ${pulse}`} />
                  <div className={`h-9 w-72 rounded-xl bg-zinc-200 dark:bg-zinc-800 ${pulse}`} />
                  <div className={`h-4 w-full rounded bg-zinc-200/70 dark:bg-zinc-800/60 ${pulse}`} />
                  <div className={`h-4 w-5/6 rounded bg-zinc-200/70 dark:bg-zinc-800/60 ${pulse}`} />
                </div>
                <div className={`w-full lg:w-64 h-44 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 ${pulse}`} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-4 h-24 flex flex-col justify-between">
                    <div className={`h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-800 ${pulse}`} />
                    <div className={`h-6 w-28 rounded bg-zinc-200 dark:bg-zinc-800 ${pulse}`} />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className={`lg:col-span-8 h-72 rounded-2xl bg-zinc-100/90 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800 ${pulse}`} />
                <div className={`lg:col-span-4 h-72 rounded-2xl bg-zinc-100/90 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800 ${pulse}`} />
              </div>
            </>
          )}
        </div>
      </section>
    );
  }

  return (
    <section aria-label={tOr('regional.aria_label', 'UN M49 African Regional Portals and Macro-Geoscheme Observatory')} className="density-section space-y-6">
      {/* 1. MASTER REGIONAL SELECTOR PANEL */}
      <RegionalSelectorPanel
        allFiveRegions={allFiveRegions}
        regionalSummaries={regionalSummaries}
        viewMode={viewMode}
        selectedRegion={selectedRegion}
        prefersReducedMotion={prefersReducedMotion}
        onSelectRegion={handleRegionChange}
        onSelectMatrix={() => {
          setViewMode('matrix');
          onViewModeChange?.('matrix');
        }}
        tOr={tOr}
      />

      {/* 2. REGION VIEW MODE */}
      {viewMode === 'region-dossier' && (
        <div
          id="regional-main-tabpanel"
          role="tabpanel"
          aria-labelledby={`btn-region-${selectedRegion.toLowerCase().replace(/\s+/g, '-')}`}
          className="density-section space-y-6"
        >
          {/* Full Hero on Overview; Compact Sticky Regional Header on Deep-Dive Tabs */}
          <RegionalHeaderPanel
            isOverview={activeSection === 'overview'}
            selectedRegion={selectedRegion}
            selectedRegionTonal={selectedRegionTonal}
            selectedRegionCalmClass={selectedRegionCalmClass}
            currentRegionSummary={currentRegionSummary}
            wikiDossier={wikiDossier}
            sortedMemberCountries={sortedMemberCountries}
            regionDiffs={regionDiffs}
            liveSyncStatus={liveSync.status}
            isSaved={savedCtx.isRegionSaved(selectedRegion)}
            onToggleSave={() => savedCtx.toggleSaveRegion(selectedRegion)}
            onSyncLive={() =>
              void liveSync.syncCountries(sortedMemberCountries.slice(0, 4), selectedRegion, 2)
            }
            onDismissStatus={liveSync.dismissMessage}
            onRevertDiffs={liveSync.revertDiffs}
            onBackToOverview={() => selectSubSection('overview')}
            onSelectCountry={onSelectCountry}
            onNavigateTab={onNavigateTab}
            tOr={tOr}
          />

          {/* 3. CONSOLIDATED 5-SECTION PRIMARY TABLIST + IN-PANEL SUB-SWITCHER */}
          <div className="space-y-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <AtlasTabList
              id="region-subtabs-ribbon"
              ariaLabel={tOr('regional.sections_aria', 'Regional dossier thematic sections')}
              value={activeGroup}
              onChange={selectPrimaryGroup}
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-shadow-x p-1.5 rounded-2xl bg-zinc-100/90 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
              items={PRIMARY_REGION_GROUPS.map(grp => {
                const Icon = grp.icon;
                return {
                  id: grp.id,
                  tabId: `region-group-tab-${grp.id}`,
                  controlsId: `region-group-panel-${grp.id}`,
                  label: (
                    <>
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="hidden sm:inline">{tOr(grp.labelKey, grp.label)}</span>
                      <span className="sm:hidden">{tOr(grp.shortKey, grp.shortLabel)}</span>
                    </>
                  ),
                };
              })}
              getTabClassName={(_item, isActive) =>
                `relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer select-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  isActive
                    ? 'text-white dark:text-zinc-950 font-bold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-white/60 dark:hover:bg-zinc-800/70'
                }`
              }
              renderActiveIndicator={() =>
                prefersReducedMotion ? (
                  <span className="absolute inset-0 rounded-xl bg-zinc-900 dark:bg-zinc-100 shadow-xs" aria-hidden="true" />
                ) : (
                  <m.div
                    layoutId="regionalPrimaryGroupPill"
                    className="absolute inset-0 rounded-xl bg-zinc-900 dark:bg-zinc-100 shadow-xs"
                    transition={SPRING_TACTILE}
                  />
                )
              }
              renderItem={({ item, activeIndicator }) => (
                <>
                  {activeIndicator}
                  <span className="relative z-10 flex items-center gap-1.5">{item.label}</span>
                </>
              )}
            />

            {activeGroup !== 'overview' && (
              <AtlasTabList
                ariaLabel={tOr('regional.sub_views_aria', 'Sub-section views')}
                value={activeSection}
                onChange={selectSubSection}
                className="flex items-center gap-1 overflow-x-auto no-scrollbar p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800 w-fit max-w-full"
                items={subGroupTabs[activeGroup].map(tab => {
                  const Icon = tab.icon;
                  return {
                    id: tab.id,
                    tabId: `subtab-${tab.id}`,
                    controlsId: `region-subpanel-${tab.id}`,
                    icon: <Icon className="w-3.5 h-3.5" />,
                    label: tab.label,
                  };
                })}
                getTabClassName={(_item, isActive) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    isActive
                      ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-bold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`
                }
              />
            )}
          </div>

          {/* 4. ACTIVE SECTION CONTENT */}
          <div
            role="tabpanel"
            id={`region-group-panel-${activeGroup}`}
            aria-labelledby={`region-group-tab-${activeGroup}`}
          >

          {/* Section: Overview & Member Nations */}
          {activeSection === 'overview' && (
            <RegionalOverviewSection
              selectedRegion={selectedRegion}
              selectedRegionCalmClass={selectedRegionCalmClass}
              wikiDossier={wikiDossier}
              sortedMemberCountries={sortedMemberCountries}
              onSelectCountry={onSelectCountry}
              tOr={tOr}
            />
          )}

          {/* Section: AfCFTA & Trade Corridors (Suggestion 1) */}
          {activeSection === 'afcfta' && (
            <Suspense
              fallback={
                <div className="min-h-[420px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 motion-safe:animate-pulse" />
              }
            >
              <RegionalAfcftaTradeSection
                region={selectedRegion}
                onSelectCountry={onSelectCountry}
              />
            </Suspense>
          )}

          {/* Section: Historical Trade Corridors (Suggestion 2) */}
          {activeSection === 'historic-routes' && (
            <Suspense
              fallback={
                <div className="min-h-[420px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 motion-safe:animate-pulse" />
              }
            >
              <RegionalHistoricCorridorsSection
                region={selectedRegion}
              />
            </Suspense>
          )}

          {/* Section: Cross-Border Ecological Infrastructure & River Basins (Suggestion 3) */}
          {activeSection === 'ecology' && (
            <Suspense
              fallback={
                <div className="min-h-[420px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 motion-safe:animate-pulse" />
              }
            >
              <RegionalEcologySection
                region={selectedRegion}
              />
            </Suspense>
          )}

          {/* Section: Regional Power Pools & Energy Grids (Suggestion 4) */}
          {activeSection === 'power-pools' && (
            <Suspense
              fallback={
                <div className="min-h-[420px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 motion-safe:animate-pulse" />
              }
            >
              <RegionalPowerPoolsSection
                region={selectedRegion}
              />
            </Suspense>
          )}

          {/* Core Deep-Dive Sections (Economy, Demographics, Politics/RECs, Languages, TAST, Climate) */}
          {(activeSection === 'economy' ||
            activeSection === 'demographics' ||
            activeSection === 'politics' ||
            activeSection === 'languages' ||
            activeSection === 'tast' ||
            activeSection === 'climate') && (
            <Suspense
              fallback={
                <div className="min-h-[420px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 motion-safe:animate-pulse" />
              }
            >
              <RegionalCoreSections
                activeSection={activeSection as RegionalCoreSectionId}
                selectedRegion={selectedRegion}
                selectedRegionCalmClass={selectedRegionCalmClass}
                warmAccentColor={selectedRegionTonal.warmAccent}
                wikiDossier={wikiDossier}
                topEconomiesChartData={topEconomiesChartData}
                prefersReducedMotion={prefersReducedMotion}
                onNavigateTab={onNavigateTab}
              />
            </Suspense>
          )}
          </div>
        </div>
      )}

      {/* 3. CONTINENTAL COMPARATIVE MATRIX MODE (Across All 5 Regions & 8 RECs) */}
      {viewMode === 'matrix' && (
        <Suspense fallback={<DeferredDataIndicator variant="section" label={tOr('regional.loading_matrix', 'Loading Continental Comparative Matrix...')} />}>
          <RegionalMatrixSection
            regionalSummaries={regionalSummaries}
            blocSummaries={blocSummaries}
            panAfricanCalmBg={panAfricanCalmBg}
            prefersReducedMotion={prefersReducedMotion}
            onSelectRegion={handleRegionChange}
            onSelectCountry={onSelectCountry}
          />
        </Suspense>
      )}
    </section>
  );
};

export default RegionalView;
