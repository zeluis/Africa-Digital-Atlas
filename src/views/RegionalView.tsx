import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { m, useReducedMotion } from 'motion/react';
import { SPRING_TACTILE } from '../utils/motion';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { getRegionalSummaries, getBlocSummaries } from '../data/atlas-selectors';
import { AfricanRegion, UNRegionName } from '../data/types';
import { CountryFlag } from '../components/CountryFlag';
import { RegionalSilhouette } from '../components/RegionalSilhouette';
import { RegionalLivingCanvas } from '../components/regional/RegionalLivingCanvas';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { LiveOverridesBanner } from '../components/common/LiveOverridesBanner';
import { useLiveObservationSync } from '../hooks/useLiveObservationSync';
import { UN_M49_REGIONS, UN_M49_NUMERIC_CODES } from '../data/svgGeographySystem';
import { getRegionTonalPalette, getRegionCalmColor, getRegionCalmClass } from '../data/unGeoschemeColors';
import { useOptionalTranslation } from '../i18n/LanguageContext';
import { formatPopulation, formatGDP, formatHDI } from '../data/atlas-formatters';
import { WIKIPEDIA_REGIONAL_ATLAS, RegionalWikiDossier, useWikipediaRegionalAtlasStatus } from '../data/wikipediaRegionalAtlas';
import {
  Globe2,
  Layers,
  DollarSign,
  Users,
  TrendingUp,
  Building2,
  Compass,
  BookOpen,
  ExternalLink,
  Trees,
  CloudSun,
  Anchor,
  Languages,
  TableProperties,
  Zap,
  RefreshCw,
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
import { navigateToAtlasRoute } from '../utils/urlRouting';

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
  label: string;
  shortLabel: string;
  defaultSection: RegionSectionId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: '01. Overview & Nations', shortLabel: 'Overview', defaultSection: 'overview', icon: Globe2 },
  { id: 'economy-infra', label: '02. Economy & Grids', shortLabel: 'Economy', defaultSection: 'economy', icon: DollarSign },
  { id: 'people-politics', label: '03. People & RECs', shortLabel: 'Society', defaultSection: 'demographics', icon: Users },
  { id: 'ecology-climate', label: '04. Ecology & Climate', shortLabel: 'Ecology', defaultSection: 'ecology', icon: Trees },
  { id: 'historical', label: '05. Trade & History', shortLabel: 'History', defaultSection: 'historic-routes', icon: Compass }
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
  const prefersReducedMotion = useReducedMotion();
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) =>
    i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact;
  const REGION_KEY_MAP: Record<AfricanRegion, string> = {
    'Northern Africa': 'nav.northern_africa',
    'Western Africa': 'nav.western_africa',
    'Central Africa': 'nav.central_africa',
    'Eastern Africa': 'nav.eastern_africa',
    'Southern Africa': 'nav.southern_africa',
  };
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
  const [hoveredMapRegion, setHoveredMapRegion] = useState<UNRegionName | null>(null);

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

  const regionalSummaries = useMemo(() => getRegionalSummaries(), [extendedLoaded, obsRevision]);
  const blocSummaries = useMemo(() => getBlocSummaries(), [extendedLoaded, obsRevision]);

  const currentRegionSummary = regionalSummaries.find(r => r.region === selectedRegion) || regionalSummaries[0];
  const m49RegionMeta = UN_M49_REGIONS[selectedRegion];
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
      { id: 'economy', label: 'Economy & GDP', icon: DollarSign },
      { id: 'afcfta', label: 'AfCFTA & Trade Corridors', icon: TrendingUp },
      { id: 'power-pools', label: 'Power Pools & Grids', icon: Zap }
    ],
    'people-politics': [
      { id: 'demographics', label: 'Demographics', icon: Users },
      { id: 'politics', label: 'Politics & RECs', icon: Building2 },
      { id: 'languages', label: 'Languages & Scripts', icon: Languages }
    ],
    'ecology-climate': [
      { id: 'ecology', label: 'Cross-Border Ecology', icon: Trees },
      { id: 'climate', label: 'Climate & Biomes', icon: CloudSun }
    ],
    historical: [
      { id: 'historic-routes', label: 'Historic Trade Corridors', icon: Compass },
      { id: 'tast', label: 'TAST & History', icon: Anchor }
    ]
  };

  if (!wikiAtlasLoaded || !wikiDossier) {
    const pulse = prefersReducedMotion ? '' : 'animate-pulse';
    return (
      <section
        aria-label="UN M49 African Regional Portals and Macro-Geoscheme Observatory"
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
          {wikiAtlasError ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-sm font-mono text-zinc-600 dark:text-zinc-300">
                Unable to load UN M49 regional encyclopedia dossiers ({wikiAtlasError.message}).
              </p>
              <button
                type="button"
                onClick={() => void retryWikiAtlas()}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold cursor-pointer"
              >
                Retry Loading Regional Dossiers
              </button>
            </div>
          ) : (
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
    <section aria-label="UN M49 African Regional Portals and Macro-Geoscheme Observatory" className="density-section space-y-6 animate-in fade-in duration-200">
      {/* 1. MASTER REGIONAL SELECTOR PANEL */}
      <div 
        id="regional-selector-panel"
        className="density-card-sm rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 sm:p-5 shadow-sm transition-all"
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-2xs font-mono font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-emerald-500" />
              {tOr('nav.regions', 'African Regional Portal')} · UN Geoscheme M49
            </span>
            <div className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              Select an African Region or Comparative Matrix:
            </div>
          </div>

          <AtlasTabList
            ariaLabel="Select regional dossier"
            value={viewMode === 'matrix' ? '__matrix__' : selectedRegion}
            onChange={(val) => {
              if (val === '__matrix__') {
                setViewMode('matrix');
                onViewModeChange?.('matrix');
              } else {
                handleRegionChange(val as AfricanRegion);
              }
            }}
            className="flex flex-wrap items-center gap-2 w-full lg:w-auto"
            items={[
              ...allFiveRegions.map(reg => {
                const tonal = getRegionTonalPalette(reg);
                const summary = regionalSummaries.find(r => r.region === reg);
                return {
                  id: reg,
                  tabId: `btn-region-${reg.toLowerCase().replace(/\s+/g, '-')}`,
                  controlsId: 'regional-main-tabpanel',
                  label: (
                    <>
                      <span
                        className={`relative z-10 w-2.5 h-2.5 rounded-full shrink-0 shadow-xs ${tonal.badge.dot}`}
                      />
                      <span className="relative z-10">{tOr(REGION_KEY_MAP[reg], reg)}</span>
                      <span className="relative z-10 text-3xs font-mono tabular-nums opacity-70 font-normal">
                        ({summary?.countryCount || 0})
                      </span>
                    </>
                  ),
                };
              }),
              {
                id: '__matrix__',
                tabId: 'btn-regional-matrix-all',
                controlsId: 'regional-main-tabpanel',
                label: (
                  <>
                    <TableProperties className="relative z-10 w-3.5 h-3.5 text-emerald-500" />
                    <span className="relative z-10">Comparative Matrix (All Regions &amp; Blocs)</span>
                  </>
                ),
              },
            ]}
            getTabClassName={(item, isSelected) => {
              if (item.id === '__matrix__') {
                return `relative inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold cursor-pointer select-none transition-colors duration-150 border border-zinc-200 dark:border-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  isSelected
                    ? 'text-white dark:text-zinc-950 font-bold shadow-xs'
                    : 'bg-zinc-100 dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800'
                }`;
              }
              const tonal = getRegionTonalPalette(item.id as AfricanRegion);
              return `relative inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold cursor-pointer select-none transition-colors duration-150 border border-zinc-200 dark:border-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                isSelected
                  ? `${tonal.badge.text} font-bold shadow-xs`
                  : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              }`;
            }}
            renderActiveIndicator={(item) => {
              if (item.id === '__matrix__') {
                return prefersReducedMotion ? (
                  <span className="absolute inset-0 rounded-2xl bg-zinc-900 dark:bg-zinc-100 border border-zinc-900 dark:border-zinc-100 shadow-xs" aria-hidden="true" />
                ) : (
                  <m.div
                    layoutId="regionalActiveSelector"
                    className="absolute inset-0 rounded-2xl bg-zinc-900 dark:bg-zinc-100 border border-zinc-900 dark:border-zinc-100 shadow-xs"
                    transition={SPRING_TACTILE}
                  />
                );
              }
              const tonal = getRegionTonalPalette(item.id as AfricanRegion);
              return prefersReducedMotion ? (
                <span className={`absolute inset-0 rounded-2xl ${tonal.badge.bg} ${tonal.badge.border} border shadow-xs`} aria-hidden="true" />
              ) : (
                <m.div
                  layoutId="regionalActiveSelector"
                  className={`absolute inset-0 rounded-2xl ${tonal.badge.bg} ${tonal.badge.border} border shadow-xs`}
                  transition={SPRING_TACTILE}
                />
              );
            }}
            renderItem={({ item, activeIndicator }) => (
              <>
                {activeIndicator}
                {item.label}
              </>
            )}
          />
        </div>
      </div>

      {/* 2. REGION VIEW MODE */}
      {viewMode === 'region-dossier' && (
        <div
          id="regional-main-tabpanel"
          role="tabpanel"
          aria-labelledby={`btn-region-${selectedRegion.toLowerCase().replace(/\s+/g, '-')}`}
          className="density-section space-y-6 animate-in fade-in duration-200"
        >
          {/* Full Hero on Overview; Compact Sticky Regional Header on Deep-Dive Tabs */}
          {activeSection === 'overview' ? (
            <div 
              id="region-intro-hero"
              className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-gradient-to-br from-zinc-50 via-white to-zinc-100 dark:from-zinc-900/90 dark:via-zinc-950 dark:to-zinc-950 p-6 md:p-8 shadow-sm relative overflow-hidden"
            >
              <div 
                aria-hidden="true"
                className={`absolute -top-24 -left-24 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-20 dark:opacity-25 ${selectedRegionTonal.badge.dot}`}
              />

              <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-8 relative z-10">
                <div className="flex-1 space-y-4 max-w-3xl">
                  {/* Clean Unboxed Metadata */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-zinc-600 dark:text-zinc-400">
                    <span className={`font-bold ${selectedRegionTonal.badge.text}`}>
                      UN M49: {wikiDossier.m49Code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{wikiDossier.auRegion}</span>
                    <span aria-hidden="true">·</span>
                    <span>{currentRegionSummary.countryCount} Member States &amp; Territories</span>
                  </div>

                  <div>
                    <h1 className="text-3xl md:text-5xl font-black text-zinc-900 dark:text-zinc-100 font-display tracking-tight">
                      {selectedRegion}
                    </h1>
                    <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400 mt-1 font-medium">
                      Geographic, Economic, and Demographic Division of the African Continent
                    </p>
                  </div>

                  <div 
                    className={`density-card-sm p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-2.5 transition-colors ${selectedRegionCalmClass}`}
                  >
                    <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                      <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-3xs">
                        <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        Wikipedia Encyclopedic Overview
                      </span>
                      <a
                        href={wikiDossier.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-2xs font-mono text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                      >
                        <span>Article: {wikiDossier.canonicalTitle}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <p className="density-prose text-xs md:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {wikiDossier.extract}
                    </p>
                  </div>

                  {/* Quick Indicators Capsule */}
                  <div className="density-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1 font-mono text-xs tabular-nums">
                    <div className="density-kpi bg-white/90 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xs">
                      <span className="text-zinc-600 dark:text-zinc-400 block text-4xs uppercase font-bold">Total GDP</span>
                      <span className="font-bold text-cyan-700 dark:text-cyan-400 text-sm">
                        {formatGDP(currentRegionSummary.totalGdp)}
                      </span>
                    </div>
                    <div className="density-kpi bg-white/90 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xs">
                      <span className="text-zinc-600 dark:text-zinc-400 block text-4xs uppercase font-bold">Population</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                        {formatPopulation(currentRegionSummary.totalPopulation)}
                      </span>
                    </div>
                    <div className="density-kpi bg-white/90 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xs">
                      <span className="text-zinc-600 dark:text-zinc-400 block text-4xs uppercase font-bold">GDP Per Capita</span>
                      <span className="font-bold text-zinc-800 dark:text-zinc-200 text-sm">
                        ${wikiDossier.economy.gdpPerCapitaAvg.toLocaleString()}
                      </span>
                    </div>
                    <div className="density-kpi bg-white/90 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xs">
                      <span className="text-zinc-600 dark:text-zinc-400 block text-4xs uppercase font-bold">Avg HDI</span>
                      <span className="font-bold text-amber-700 dark:text-amber-400 text-sm">
                        {formatHDI(currentRegionSummary.averageHdi)}
                      </span>
                    </div>
                    <div className="density-kpi bg-white/90 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xs">
                      <span className="text-zinc-600 dark:text-zinc-400 block text-4xs uppercase font-bold">Land Area</span>
                      <span className="font-bold text-zinc-800 dark:text-zinc-200 text-xs">
                        {wikiDossier.geography.landAreaFormatted}
                      </span>
                    </div>
                    <div className="density-kpi bg-white/90 dark:bg-zinc-950/80 border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-xl shadow-xs">
                      <span className="text-zinc-600 dark:text-zinc-400 block text-4xs uppercase font-bold">Urbanization</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 text-xs">
                        {wikiDossier.demographics.urbanizationRate}
                      </span>
                    </div>
                  </div>

                  {/* Quick Deep-Link Launchers to Compare & Regression Correlation */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {sortedMemberCountries.length >= 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          navigateToAtlasRoute(
                            `compare?countries=${sortedMemberCountries.slice(0, 4).map(c => c.id).join(',')}`,
                            onNavigateTab
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-400 dark:hover:border-emerald-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Compare Top {Math.min(4, sortedMemberCountries.length)} Regional Economies</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        navigateToAtlasRoute('analytics?tab=correlation&x=NY.GDP.MKTP.CD&y=UNDP.HDI.INDEX', onNavigateTab)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-indigo-400 dark:hover:border-indigo-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer"
                    >
                      <TrendingUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>GDP vs HDI Correlation</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void liveSync.syncCountries(sortedMemberCountries.slice(0, 4), selectedRegion, 2)
                      }
                      disabled={liveSync.status.state === 'syncing'}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-400 dark:hover:border-emerald-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer disabled:opacity-60"
                      title={`Sync live direct CORS indicators across leading economies in ${selectedRegion}`}
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 ${liveSync.status.state === 'syncing' ? 'animate-spin' : ''}`} />
                      <span>{liveSync.status.state === 'syncing' ? 'Syncing…' : 'Sync Live Data'}</span>
                    </button>
                  </div>

                  <LiveOverridesBanner
                    diffs={regionDiffs}
                    syncStatus={liveSync.status}
                    onDismissStatus={liveSync.dismissMessage}
                    onRevertDiffs={liveSync.revertDiffs}
                    onNavigateTab={onNavigateTab}
                    includeEntityInSummary
                    className="pt-1"
                  />
                </div>

                <div className="flex-shrink-0 flex items-center justify-center lg:justify-end">
                  <RegionalSilhouette
                    region={selectedRegion}
                    size="header"
                    onSelectCountry={onSelectCountry}
                    showMemberList={false}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="relative md:sticky md:top-16 z-20 p-3 sm:p-4 rounded-2xl bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`w-3 h-3 rounded-full shrink-0 ${selectedRegionTonal.badge.dot}`} />
                <div className="min-w-0">
                  <h1 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-zinc-100 font-display truncate">
                    {selectedRegion}
                  </h1>
                  <p className="text-2xs font-mono text-zinc-500 dark:text-zinc-400 truncate tabular-nums">
                    UN M49 {wikiDossier.m49Code} · {currentRegionSummary.countryCount} States · {formatGDP(currentRegionSummary.totalGdp)} · {formatPopulation(currentRegionSummary.totalPopulation)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => selectSubSection('overview')}
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer shrink-0"
              >
                ← Full Regional Overview
              </button>
            </div>
          )}

          {/* 3. CONSOLIDATED 5-SECTION PRIMARY TABLIST + IN-PANEL SUB-SWITCHER */}
          <div className="space-y-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <AtlasTabList
              id="region-subtabs-ribbon"
              ariaLabel="Regional dossier thematic sections"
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
                      <span className="hidden sm:inline">{grp.label}</span>
                      <span className="sm:hidden">{grp.shortLabel}</span>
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
                ariaLabel="Sub-section views"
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
            <div className="density-section space-y-6 animate-in fade-in duration-150">
              {/* Narrative Pillars */}
              <div className="density-grid grid grid-cols-1 md:grid-cols-3 gap-4">
                {wikiDossier.summaryNarrative.map((para, idx) => (
                  <div 
                    key={idx} 
                    className={`density-card p-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-2 transition-colors ${selectedRegionCalmClass}`}
                  >
                    <div className="text-3xs font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase">
                      Pillar 0{idx + 1}
                    </div>
                    <p className="density-prose text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {para}
                    </p>
                  </div>
                ))}
              </div>

              {/* Master Regional Living Atlas Stage (Hardware-Accelerated 60 FPS Vector Canvas) */}
              <RegionalLivingCanvas
                region={selectedRegion}
                onSelectCountry={onSelectCountry}
              />

              {/* Member Nations Grid */}
              <div 
                className={`density-card rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 md:p-8 space-y-4 shadow-sm transition-colors ${selectedRegionCalmClass}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800/60 pb-4">
                  <div>
                    <h2 className="font-extrabold text-lg text-zinc-900 dark:text-zinc-100 font-display">
                      Member Nations & Jurisdictions ({sortedMemberCountries.length})
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Click any sovereign state to inspect its full national profile and economic indicators
                    </p>
                  </div>

                  <span className="text-xs font-mono text-zinc-500">
                    Sorted by GDP (Nominal)
                  </span>
                </div>

                <div className="density-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {sortedMemberCountries.map(country => {
                    const countryM49 = UN_M49_NUMERIC_CODES[country.id] || '—';
                    return (
                      <button
                        key={country.id}
                        type="button"
                        id={`member-card-${country.id.toLowerCase()}`}
                        onClick={() => onSelectCountry(country.id)}
                        className="p-3.5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all cursor-pointer group flex items-center justify-between text-left shadow-xs hover:border-emerald-500/50 dark:hover:border-emerald-500/40 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      >
                        <div className="flex items-center gap-3">
                          <CountryFlag entityId={country.id} size="md" />
                          <div>
                            <div className="font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors">
                              {country.name}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400">
                              Cap: {country.capital} · <span className="font-mono">M49: {countryM49}</span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right font-mono tabular-nums text-xs">
                          <div className="font-bold text-zinc-900 dark:text-zinc-100">
                            {country.gdp !== null ? `$${country.gdp.toFixed(1)}B` : '—'}
                          </div>
                          <div className="text-3xs text-zinc-500 dark:text-zinc-400 font-mono">
                            {country.pop !== null ? `${country.pop.toFixed(1)}M pop` : '—'}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Section: AfCFTA & Trade Corridors (Suggestion 1) */}
          {activeSection === 'afcfta' && (
            <Suspense
              fallback={
                <div className={`min-h-[420px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 ${prefersReducedMotion ? '' : 'animate-pulse'}`} />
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
                <div className={`min-h-[420px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 ${prefersReducedMotion ? '' : 'animate-pulse'}`} />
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
                <div className={`min-h-[420px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 ${prefersReducedMotion ? '' : 'animate-pulse'}`} />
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
                <div className={`min-h-[420px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 ${prefersReducedMotion ? '' : 'animate-pulse'}`} />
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
                <div className={`min-h-[420px] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 ${prefersReducedMotion ? '' : 'animate-pulse'}`} />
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
        <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">Loading Continental Comparative Matrix...</div>}>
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
