import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import {
  SLAVEVOYAGES_METADATA,
  TIMELINE_MILESTONES,
  CENTURY_TIME_SERIES,
} from '../data/slaveVoyagesData';
import {
  CanonicalVoyage,
  VoyageFilterState,
  EpistemicMode,
  DatabaseType,
  RegionalRouteFlow,
} from '../data/slaveVoyagesTypes';
import { filterVoyages, DEFAULT_FILTERS } from '../services/slaveVoyagesApi';
import { EpistemicStatusBadge } from '../components/slaveVoyages/EpistemicStatusBadge';
import { AtlasTabList } from '../components/common/AtlasTabList';
import {
  Anchor,
  Compass,
  Users,
  Layers,
  BarChart3,
  Calendar,
  BookOpen,
  SlidersHorizontal,
  Building2,
  Skull,
  Globe,
  Dna,
  ArrowRight,
  Scale,
  Download,
  Castle,
  Image as ImageIcon,
  ExternalLink
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { m, useReducedMotion } from 'motion/react';
import { SPRING_TACTILE } from '../utils/motion';
import { ChartAccessibleTable } from '../components/common/ChartAccessibleTable';
import { useDensity } from '../contexts/DensityContext';

// Lazy-load heavier GIS mapping engines, archival iconography, and scholarly monographs on demand
const AtlanticFlowMap = lazyWithRetry(
  () => import('../components/slaveVoyages/AtlanticFlowMap').then(m => ({ default: m.AtlanticFlowMap || (m as any).default })),
  'AtlanticFlowMap'
);
const AfricanPortsMap = lazyWithRetry(
  () => import('../components/slaveVoyages/AfricanPortsMap').then(m => ({ default: m.AfricanPortsMap || (m as any).default })),
  'AfricanPortsMap'
);
const VoyageDossierModal = lazyWithRetry(
  () => import('../components/slaveVoyages/VoyageDossierModal').then(m => ({ default: m.VoyageDossierModal || (m as any).default })),
  'VoyageDossierModal'
);
const QueryBuilderPanel = lazyWithRetry(
  () => import('../components/slaveVoyages/QueryBuilderPanel').then(m => ({ default: m.QueryBuilderPanel || (m as any).default })),
  'QueryBuilderPanel'
);
const MolecularLegaciesView = lazyWithRetry(
  () => import('../components/slaveVoyages/MolecularLegaciesView').then(m => ({ default: m.MolecularLegaciesView || (m as any).default })),
  'MolecularLegaciesView'
);
const AfricanDevelopmentMasterReportView = lazyWithRetry(
  () => import('./AfricanDevelopmentMasterReportView').then(m => ({ default: m.AfricanDevelopmentMasterReportView || (m as any).default })),
  'AfricanDevelopmentMasterReportView'
);
const SlaveVoyagesEssaysViewer = lazyWithRetry(
  () => import('../components/slaveVoyages/SlaveVoyagesEssaysViewer').then(m => ({ default: m.SlaveVoyagesEssaysViewer || (m as any).default })),
  'SlaveVoyagesEssaysViewer'
);
const StorytellingGallery = lazyWithRetry(
  () => import('../components/slaveVoyages/StorytellingGallery').then(m => ({ default: m.StorytellingGallery || (m as any).default })),
  'StorytellingGallery'
);
const SlaveTradeIconography = lazyWithRetry(
  () => import('../components/slaveVoyages/SlaveTradeIconography').then(m => ({ default: m.SlaveTradeIconography || (m as any).default })),
  'SlaveTradeIconography'
);
const SlaveTradeRegistriesSection = lazyWithRetry(
  () => import('../components/slaveVoyages/SlaveTradeRegistriesSection').then(m => ({ default: m.SlaveTradeRegistriesSection || (m as any).default })),
  'SlaveTradeRegistriesSection'
);
const SlaveTradeAnalyticsPanel = lazyWithRetry(
  () => import('../components/slaveVoyages/SlaveTradeAnalyticsPanel').then(m => ({ default: m.SlaveTradeAnalyticsPanel || (m as any).default })),
  'SlaveTradeAnalyticsPanel'
);
const SlaveTradeMethodologyPanel = lazyWithRetry(
  () => import('../components/slaveVoyages/SlaveTradeMethodologyPanel').then(m => ({ default: m.SlaveTradeMethodologyPanel || (m as any).default })),
  'SlaveTradeMethodologyPanel'
);

export type SlaveTradeSubTab =
  | 'overview'
  | 'flow-map'
  | 'ports'
  | 'essays'
  | 'voyages'
  | 'routes'
  | 'people'
  | 'enslavers'
  | 'analytics'
  | 'query'
  | 'methodology'
  | 'molecular'
  | 'foundations'
  | 'iconography'
  | 'cartography';

export type SlaveTradePrimarySection =
  | 'overview'
  | 'maps'
  | 'registries'
  | 'analytics-query'
  | 'scholarship';

export interface SlaveTradeViewProps {
  onNavigateToMolecular?: () => void;
  onNavigateToFoundations?: () => void;
  onNavigateToIconography?: () => void;
  onNavigateToCartography?: () => void;
  onSubTabChange?: (subTab: SlaveTradeSubTab) => void;
  initialSubTab?: SlaveTradeSubTab;
  initialPortId?: string;
  onSelectCountry?: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

const SECTION_FOR_SUBTAB: Record<SlaveTradeSubTab, SlaveTradePrimarySection> = {
  overview: 'overview',
  'flow-map': 'maps',
  ports: 'maps',
  voyages: 'registries',
  routes: 'registries',
  people: 'registries',
  enslavers: 'registries',
  analytics: 'analytics-query',
  query: 'analytics-query',
  essays: 'scholarship',
  methodology: 'scholarship',
  molecular: 'scholarship',
  foundations: 'scholarship',
  iconography: 'scholarship',
  cartography: 'scholarship'
};

const PRIMARY_SECTIONS: Array<{
  id: SlaveTradePrimarySection;
  label: string;
  shortLabel: string;
  defaultSubTab: SlaveTradeSubTab;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: '01. Overview', shortLabel: 'Overview', defaultSubTab: 'overview', icon: Globe },
  { id: 'maps', label: '02. GIS Maps', shortLabel: 'GIS Maps', defaultSubTab: 'flow-map', icon: Compass },
  { id: 'registries', label: '03. Registries', shortLabel: 'Registries', defaultSubTab: 'voyages', icon: Layers },
  { id: 'analytics-query', label: '04. Analytics & Query', shortLabel: 'Analytics', defaultSubTab: 'analytics', icon: BarChart3 },
  { id: 'scholarship', label: '05. Scholarship & Provenance', shortLabel: 'Scholarship', defaultSubTab: 'essays', icon: BookOpen }
];

const EMBARKATION_MATRIX = [
  { name: 'West Central Africa', embarked: 5694574, pct: 45.5, dest: 'Brazil (90%) · Spanish Caribbean', mortality: '10.8%' },
  { name: 'Bight of Benin', embarked: 1999060, pct: 16.0, dest: 'Bahia · Saint-Domingue · Cuba', mortality: '14.2%' },
  { name: 'Bight of Biafra', embarked: 1595960, pct: 12.8, dest: 'British Caribbean · Virginia', mortality: '15.6%' },
  { name: 'Gold Coast', embarked: 1209321, pct: 9.7, dest: 'Jamaica · Barbados · Guianas', mortality: '12.4%' },
  { name: 'Senegambia', embarked: 755713, pct: 6.0, dest: 'French Caribbean · Chesapeake', mortality: '13.1%' },
  { name: 'SE Africa & Indian Ocean', embarked: 542748, pct: 4.3, dest: 'Rio de Janeiro · Mascarenes', mortality: '18.9%' },
  { name: 'Sierra Leone', embarked: 388771, pct: 3.1, dest: 'Carolinas · British Caribbean', mortality: '11.9%' },
  { name: 'Windward Coast', embarked: 336868, pct: 2.7, dest: 'Caribbean · North America', mortality: '13.7%' }
];
const MAX_EMBARKATION_VOLUME = Math.max(...EMBARKATION_MATRIX.map(r => r.embarked));

export const SlaveTradeView: React.FC<SlaveTradeViewProps> = ({
  onNavigateToMolecular,
  onNavigateToFoundations,
  onNavigateToIconography,
  onNavigateToCartography,
  onSubTabChange,
  initialSubTab,
  initialPortId,
  onSelectCountry,
  onNavigateTab
}) => {
  const prefersReducedMotion = useReducedMotion();
  const { density } = useDensity();
  const [activeSubTab, setActiveSubTab] = useState<SlaveTradeSubTab>(
    initialSubTab || (initialPortId ? 'ports' : 'overview')
  );
  const [lastSubTabBySection, setLastSubTabBySection] = useState<Record<SlaveTradePrimarySection, SlaveTradeSubTab>>({
    overview: 'overview',
    maps: initialPortId ? 'ports' : 'flow-map',
    registries: 'voyages',
    'analytics-query': 'analytics',
    scholarship: 'essays'
  });

  useEffect(() => {
    if (initialSubTab) {
      setActiveSubTab(initialSubTab);
      const parentSection = SECTION_FOR_SUBTAB[initialSubTab];
      setLastSubTabBySection(prev => ({ ...prev, [parentSection]: initialSubTab }));
    } else if (initialPortId) {
      setActiveSubTab('ports');
      setLastSubTabBySection(prev => ({ ...prev, maps: 'ports' }));
    }
  }, [initialSubTab, initialPortId]);

  useEffect(() => {
    onSubTabChange?.(activeSubTab);
  }, [activeSubTab, onSubTabChange]);

  const activeSection: SlaveTradePrimarySection = SECTION_FOR_SUBTAB[activeSubTab] || 'overview';

  const selectSubTab = (subTab: SlaveTradeSubTab) => {
    const parentSection = SECTION_FOR_SUBTAB[subTab];
    setLastSubTabBySection(prev => ({ ...prev, [parentSection]: subTab }));
    setActiveSubTab(subTab);
  };

  const selectPrimarySection = (sectionId: SlaveTradePrimarySection) => {
    const def = PRIMARY_SECTIONS.find(s => s.id === sectionId);
    const targetSub = lastSubTabBySection[sectionId] || def?.defaultSubTab || 'overview';
    setActiveSubTab(targetSub);
  };

  const [filters, setFilters] = useState<VoyageFilterState>(DEFAULT_FILTERS);
  const [selectedVoyage, setSelectedVoyage] = useState<CanonicalVoyage | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<RegionalRouteFlow | null>(null);
  const [activeEssayId, setActiveEssayId] = useState<string>('essay-global-magnitude');
  const [isSeasonalityOpen, setIsSeasonalityOpen] = useState(false);

  const filterResult = useMemo(() => filterVoyages(filters), [filters]);

  const updateFilters = (newPartial: Partial<VoyageFilterState>) => {
    setFilters(prev => ({ ...prev, ...newPartial }));
  };

  const handleSelectMode = (mode: EpistemicMode) => {
    updateFilters({ epistemicMode: mode });
  };

  const handleSelectDatabase = (db: DatabaseType) => {
    updateFilters({ database: db });
  };

  const headline = useMemo(() => {
    const mode = filters.epistemicMode;
    const meta = SLAVEVOYAGES_METADATA.headlineTotals[mode];
    const db = filters.database;
    const voyagesCount =
      db === 'intra_american'
        ? SLAVEVOYAGES_METADATA.intraAmericanVoyages
        : db === 'consolidated'
          ? meta.voyages + SLAVEVOYAGES_METADATA.intraAmericanVoyages
          : meta.voyages;

    return {
      voyagesCount,
      voyagesLabel:
        db === 'intra_american'
          ? 'Intra-American Registry'
          : db === 'consolidated'
            ? 'Trans-Atlantic + Intra-American'
            : `${meta.years} Trans-Atlantic Registry`,
      embarked: meta.embarked,
      disembarked: meta.disembarked,
      mortalityRate: meta.mortalityRate,
      livesLost: meta.embarked - meta.disembarked,
      yearsCovered: meta.years
    };
  }, [filters.epistemicMode, filters.database]);

  const isPortsActive = activeSubTab === 'ports';
  const isFlowMapActive = activeSubTab === 'flow-map';
  const isMapActive = isPortsActive || isFlowMapActive;
  const isOverviewActive = activeSubTab === 'overview';

  const renderPrimaryTablist = () => (
    <AtlasTabList
      ariaLabel="Slave voyages research sections"
      value={activeSection}
      onChange={selectPrimarySection}
      className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1.5 rounded-2xl bg-[#EFE7D5]/80 dark:bg-zinc-900/90 border border-[#DCD3C1] dark:border-zinc-800"
      items={PRIMARY_SECTIONS.map(sec => {
        const Icon = sec.icon;
        return {
          id: sec.id,
          tabId: `slavetrade-section-tab-${sec.id}`,
          controlsId: `slavetrade-section-panel-${sec.id}`,
          label: (
            <>
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{sec.label}</span>
              <span className="sm:hidden">{sec.shortLabel}</span>
            </>
          ),
        };
      })}
      getTabClassName={(_item, isActive) =>
        `relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
          isActive
            ? 'text-white dark:text-zinc-950 font-bold'
            : 'text-[#57534E] dark:text-zinc-400 hover:text-[#1C1917] dark:hover:text-zinc-100 hover:bg-white/60 dark:hover:bg-zinc-800/70'
        }`
      }
      renderActiveIndicator={() =>
        prefersReducedMotion ? (
          <span className="absolute inset-0 rounded-xl bg-zinc-900 dark:bg-zinc-100 shadow-sm" aria-hidden="true" />
        ) : (
          <m.div
            layoutId="slaveVoyagesPrimaryTabPill"
            className="absolute inset-0 rounded-xl bg-zinc-900 dark:bg-zinc-100 shadow-sm"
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
  );

  const companionLinks = [
    {
      id: 'molecular' as SlaveTradeSubTab,
      title: 'Molecular & Material Legacies',
      meta: '50K+ Genomes · IBD · Strontium-87',
      icon: Dna,
      onClick: () => (onNavigateToMolecular ? onNavigateToMolecular() : selectSubTab('molecular'))
    },
    {
      id: 'foundations' as SlaveTradeSubTab,
      title: 'Foundations of African Development',
      meta: 'Master Report · Ashraf-Galor · Nunn',
      icon: Scale,
      onClick: () => (onNavigateToFoundations ? onNavigateToFoundations() : selectSubTab('foundations'))
    },
    {
      id: 'iconography' as SlaveTradeSubTab,
      title: 'Historical Iconography Archive',
      meta: '1,252 Digital Plates · Brookes 1788 · Castas',
      icon: ImageIcon,
      onClick: () => (onNavigateToIconography ? onNavigateToIconography() : selectSubTab('iconography'))
    },
    {
      id: 'cartography' as SlaveTradeSubTab,
      title: 'Archival Cartography & Currents GIS',
      meta: '1688–1851 Plates · Ocean Currents',
      icon: Compass,
      onClick: () => (onNavigateToCartography ? onNavigateToCartography() : selectSubTab('overview'))
    }
  ];

  const analyticsTabs: Array<{ id: 'analytics' | 'query'; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'analytics', label: 'Comparative Charts', icon: BarChart3 },
    { id: 'query', label: 'Query Builder & Citations', icon: SlidersHorizontal }
  ];

  const scholarshipTabs: Array<{ id: 'essays' | 'methodology'; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'essays', label: 'Essays & Case Studies', icon: BookOpen },
    { id: 'methodology', label: 'Methodology & API', icon: SlidersHorizontal }
  ];

  return (
    <section
      aria-label="Atlantic Slave Trade Data Atlas and Historical Demography Observatory"
      data-density={density}
      className={isMapActive ? 'w-full flex-1 flex flex-col animate-in fade-in duration-200 text-left' : 'density-section animate-in fade-in duration-200 text-left'}
    >
      {/* 1. HEADER: Full Atmospheric Hero on Overview, Compact Sticky Workspace Bar on Other Tabs */}
      {!isMapActive && (
        isOverviewActive ? (
          <header className="density-card p-6 md:p-8 rounded-3xl bg-gradient-to-br from-[#FAF6EE] via-[#F5EFE1] to-[#EFE7D5] dark:from-[#1C1815] dark:via-[#161311] dark:to-[#221B16] border border-[#DCD3C1] dark:border-[#3D342A] text-[#1C1917] dark:text-[#F6F4EE] shadow-sm relative overflow-hidden space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-2 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#78716C] dark:text-[#A8A29E]">
                  <Anchor className="w-4 h-4 text-[#C2410C] dark:text-[#FB923C]" />
                  <span className="font-bold text-[#9A3412] dark:text-[#FDBA74]">
                    SlaveVoyages Consortium (api.slavevoyages.org)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Snapshot {SLAVEVOYAGES_METADATA.version}</span>
                </div>
                <h1 className="type-headline-lg font-serif-display font-bold tracking-tight text-[#1C1917] dark:text-[#FAFAF9]">
                  Atlantic Slave Trade Data Atlas
                </h1>
                <p className="density-prose type-body-archival font-serif-book text-[#57534E] dark:text-[#D6D3D1] leading-relaxed max-w-3xl">
                  A curated research repository and geospatial analytics engine documenting four centuries of forced trans-Atlantic and intra-American maritime migrations (1514–1866), grounded in surviving archival records and statistical imputation.
                </p>
              </div>

              {/* Epistemic Certainty Mode Switcher */}
              <div className="shrink-0 space-y-2 bg-white/80 dark:bg-zinc-900/90 p-4 rounded-2xl border border-[#DCD3C1] dark:border-zinc-800 backdrop-blur-xs shadow-xs">
                <p className="text-[11px] font-mono uppercase font-bold text-[#78716C] dark:text-zinc-400">
                  Epistemic Certainty Mode
                </p>
                <EpistemicStatusBadge
                  currentMode={filters.epistemicMode}
                  onSelectMode={handleSelectMode}
                />
              </div>
            </div>

            {/* Headline Statistics Cards */}
            <div className="density-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-1">
              <div className="density-kpi p-4 rounded-2xl bg-white/85 dark:bg-zinc-900/80 border border-[#DCD3C1] dark:border-zinc-800 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-[#78716C] dark:text-zinc-400 text-xs">
                  <span className="font-mono uppercase text-[10px] font-bold">Documented Voyages</span>
                  <Compass className="w-4 h-4 text-[#C2410C] dark:text-emerald-400" />
                </div>
                <p className="text-xl sm:text-2xl font-black font-mono tabular-nums text-[#1C1917] dark:text-zinc-100">
                  {headline.voyagesCount.toLocaleString()}
                </p>
                <span className="text-[10px] text-[#78716C] dark:text-zinc-400 block font-mono">
                  {headline.voyagesLabel}
                </span>
              </div>

              <div className="density-kpi p-4 rounded-2xl bg-white/85 dark:bg-zinc-900/80 border border-[#DCD3C1] dark:border-zinc-800 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-[#78716C] dark:text-zinc-400 text-xs">
                  <span className="font-mono uppercase text-[10px] font-bold">Captives Embarked</span>
                  <Users className="w-4 h-4 text-[#D97706] dark:text-amber-400" />
                </div>
                <p className="text-xl sm:text-2xl font-black font-mono tabular-nums text-[#B45309] dark:text-amber-400">
                  {(headline.embarked / 1000000).toFixed(2)}M
                </p>
                <span className="text-[10px] text-[#78716C] dark:text-zinc-400 block font-mono">
                  {filters.epistemicMode === 'observed' ? 'Observed in logs' : 'Observed + Imputed'}
                </span>
              </div>

              <div className="density-kpi p-4 rounded-2xl bg-white/85 dark:bg-zinc-900/80 border border-[#DCD3C1] dark:border-zinc-800 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-[#78716C] dark:text-zinc-400 text-xs">
                  <span className="font-mono uppercase text-[10px] font-bold">Captives Disembarked</span>
                  <Building2 className="w-4 h-4 text-[#059669] dark:text-emerald-400" />
                </div>
                <p className="text-xl sm:text-2xl font-black font-mono tabular-nums text-[#047857] dark:text-emerald-400">
                  {(headline.disembarked / 1000000).toFixed(2)}M
                </p>
                <span className="text-[10px] text-[#78716C] dark:text-zinc-400 block font-mono">
                  Arrived in Americas
                </span>
              </div>

              <div className="density-kpi p-4 rounded-2xl bg-white/85 dark:bg-zinc-900/80 border border-[#DCD3C1] dark:border-zinc-800 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-[#78716C] dark:text-zinc-400 text-xs">
                  <span className="font-mono uppercase text-[10px] font-bold">Shipboard Mortality</span>
                  <Skull className="w-4 h-4 text-[#DC2626] dark:text-rose-400" />
                </div>
                <p className="text-xl sm:text-2xl font-black font-mono tabular-nums text-[#B91C1C] dark:text-rose-400">
                  {headline.mortalityRate}%
                </p>
                <span className="text-[10px] text-[#991B1B] dark:text-rose-300/80 block font-mono">
                  {(headline.livesLost / 1000000).toFixed(2)}M lost at sea
                </span>
              </div>

              <div className="density-kpi p-4 rounded-2xl bg-white/85 dark:bg-zinc-900/80 border border-[#DCD3C1] dark:border-zinc-800 space-y-1 col-span-2 sm:col-span-1 shadow-xs">
                <div className="flex items-center justify-between text-[#78716C] dark:text-zinc-400 text-xs">
                  <span className="font-mono uppercase text-[10px] font-bold">Temporal Scope</span>
                  <Calendar className="w-4 h-4 text-[#4F46E5] dark:text-indigo-400" />
                </div>
                <p className="text-xl sm:text-2xl font-black font-mono tabular-nums text-[#1C1917] dark:text-zinc-100">
                  352 Years
                </p>
                <span className="text-[10px] text-[#78716C] dark:text-zinc-400 block font-mono">
                  {headline.yearsCovered}
                </span>
              </div>
            </div>

            {/* Unified Navigation + Export Row */}
            <div className="pt-3 border-t border-[#DCD3C1] dark:border-zinc-800/80 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              {renderPrimaryTablist()}
              <button
                type="button"
                onClick={async () => {
                  const { atlasModalStore } = await import('../stores/useAtlasModalStore');
                  atlasModalStore.openAcademicExport({
                    title: 'Atlantic Slave Trade Data Atlas & Maritime Flow Corridors',
                    sourceContext: 'SlaveVoyages Consortium (api.slavevoyages.org), TAST Database v2026.1',
                    citationMetadata: {
                      authors: ['SlaveVoyages Consortium', 'Afriata Historical Analytics Group', 'Eltis et al.'],
                      year: 2026,
                      datasetName: 'Trans-Atlantic and Intra-American Slave Trade Databases',
                      url: typeof window !== 'undefined' ? window.location.href : 'https://zeluis.github.io/Africa-Digital-Atlas/#slave-trade',
                      doi: '10.6084/m9.figshare.34065711',
                      version: SLAVEVOYAGES_METADATA.version,
                    },
                    svgContainerId: 'atlantic-flow-map-svg',
                  });
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 hover:bg-[#FAF6EE] dark:hover:bg-zinc-800 text-[#1C1917] dark:text-zinc-200 border border-[#DCD3C1] dark:border-zinc-700 text-xs font-semibold cursor-pointer transition-colors shadow-xs shrink-0 self-start xl:self-auto"
              >
                <Download className="w-3.5 h-3.5 text-[#C2410C] dark:text-emerald-400" />
                <span>Export &amp; Cite</span>
              </button>
            </div>
          </header>
        ) : (
          <header className="relative md:sticky md:top-16 z-20 p-3 sm:p-4 rounded-2xl bg-[#FAF6EE]/95 dark:bg-zinc-950/95 backdrop-blur-md border border-[#DCD3C1] dark:border-zinc-800 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Anchor className="w-4 h-4 text-[#C2410C] dark:text-[#FB923C] shrink-0" />
                <div className="min-w-0">
                  <h1 className="text-sm sm:text-base font-serif-display font-bold text-[#1C1917] dark:text-zinc-100 truncate">
                    Atlantic Slave Trade Data Atlas
                  </h1>
                  <p className="text-[11px] font-mono text-[#78716C] dark:text-zinc-400 truncate">
                    {headline.voyagesCount.toLocaleString()} voyages · {(headline.embarked / 1000000).toFixed(2)}M embarked · {headline.mortalityRate}% mortality
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <EpistemicStatusBadge
                  currentMode={filters.epistemicMode}
                  onSelectMode={handleSelectMode}
                />
                <button
                  type="button"
                  onClick={async () => {
                    const { atlasModalStore } = await import('../stores/useAtlasModalStore');
                    atlasModalStore.openAcademicExport({
                      title: 'Atlantic Slave Trade Data Atlas & Maritime Flow Corridors',
                      sourceContext: 'SlaveVoyages Consortium (api.slavevoyages.org), TAST Database v2026.1',
                      citationMetadata: {
                        authors: ['SlaveVoyages Consortium', 'Afriata Historical Analytics Group', 'Eltis et al.'],
                        year: 2026,
                        datasetName: 'Trans-Atlantic and Intra-American Slave Trade Databases',
                        url: typeof window !== 'undefined' ? window.location.href : 'https://zeluis.github.io/Africa-Digital-Atlas/#slave-trade',
                        doi: '10.6084/m9.figshare.34065711',
                        version: SLAVEVOYAGES_METADATA.version,
                      },
                      svgContainerId: 'atlantic-flow-map-svg',
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-[#1C1917] dark:text-zinc-200 border border-[#DCD3C1] dark:border-zinc-700 text-xs font-semibold cursor-pointer transition-colors shadow-xs"
                >
                  <Download className="w-3.5 h-3.5 text-[#C2410C] dark:text-emerald-400" />
                  <span className="hidden sm:inline">Export &amp; Cite</span>
                </button>
              </div>
            </div>

            {renderPrimaryTablist()}
          </header>
        )
      )}

      {/* SECTION 01: OVERVIEW */}
      {activeSection === 'overview' && (
        <div
          role="tabpanel"
          id="slavetrade-section-panel-overview"
          aria-labelledby="slavetrade-section-tab-overview"
          className="space-y-8"
        >
          {/* Standalone GIS Map Launchpad */}
          <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#FAF5EE] via-[#F3EADB] to-[#E9DEC9] dark:from-zinc-900 dark:via-zinc-900/90 dark:to-zinc-950 border border-[#D5C6AC] dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-amber-900 dark:text-amber-300">
                  <Compass className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  <span className="font-bold uppercase tracking-wider">Interactive Geodesic Flow Engine</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#78716C] dark:text-zinc-400">Dedicated Full-Bleed Workspace</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-[#1C1917] dark:text-zinc-100 tracking-tight">
                  Atlantic Geodesic Network: 36,108 Transatlantic Voyage Trajectories
                </h2>
                <p className="text-xs sm:text-sm text-[#57534E] dark:text-zinc-300 leading-relaxed">
                  Inspect embarkation corridors, landing ports, and shipboard mortality across 352 years of maritime logbooks in a full-screen cartographic workstation with timeline scrubbing and 47 mapped African forts.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-[#78716C] dark:text-zinc-400 font-mono">
                  <span>36,108 Voyages</span>
                  <span aria-hidden="true">·</span>
                  <span>8 African Embarkation Coasts</span>
                  <span aria-hidden="true">·</span>
                  <span>47 Mapped Forts &amp; Enclaves</span>
                  <span aria-hidden="true">·</span>
                  <span>Observed vs Imputed Data</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => selectSubTab('flow-map')}
                  className="px-5 py-3 rounded-2xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-700/20 cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>Launch Atlantic Flow Map</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => selectSubTab('ports')}
                  className="px-5 py-2.5 rounded-2xl bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Castle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Inspect Forts &amp; Enclaves GIS</span>
                </button>
              </div>
            </div>
          </div>

          {/* Coastal African Embarkation Demographics (1501–1866) Matrix */}
          <div className="density-card p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div>
                <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                  African Embarkation Coasts: Cumulative Demographic Volume (1501–1866)
                </h2>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Estimated distribution of 12,521,336 embarked captives across 8 macro-coastal zones documented by the SlaveVoyages database
                </p>
              </div>
              <EpistemicStatusBadge currentMode={filters.epistemicMode} interactive={false} />
            </div>

            <div className="density-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {EMBARKATION_MATRIX.map((region) => {
                const relativePct = Math.round((region.embarked / MAX_EMBARKATION_VOLUME) * 100);
                return (
                  <div
                    key={region.name}
                    className="density-card-sm p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 hover:border-amber-500/40 transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-zinc-900 dark:text-zinc-100">{region.name}</span>
                      <span className="font-mono tabular-nums text-[11px] font-bold text-amber-700 dark:text-amber-400">
                        {region.pct}%
                      </span>
                    </div>
                    <div
                      className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden"
                      role="progressbar"
                      aria-label={`${region.name} embarkation share`}
                      aria-valuenow={region.pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                        ref={(el) => {
                          if (el) el.style.width = `${relativePct}%`;
                        }}
                      />
                    </div>
                    <div className="flex items-baseline justify-between pt-1">
                      <span className="text-sm font-black font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                        {(region.embarked / 1000000).toFixed(2)}M
                      </span>
                      <span className="text-[10px] font-mono tabular-nums text-rose-700 dark:text-rose-400">
                        avg {region.mortality} mort.
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                      Destination: <span className="font-medium text-zinc-700 dark:text-zinc-300">{region.dest}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Temporal Volume Chart over Centuries */}
          <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div>
                <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                  Century-by-Century Captives Transported (1501–1866)
                </h2>
                <p className="text-xs text-zinc-500">
                  Comparing Observed vs Imputed vs Historical Estimate bounds
                </p>
              </div>
              <EpistemicStatusBadge currentMode={filters.epistemicMode} interactive={false} />
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={CENTURY_TIME_SERIES}>
                  <defs>
                    <linearGradient id="colorImputed" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorEstimates" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" opacity={0.4} />
                  <XAxis dataKey="century" stroke="#71717a" fontSize={11} />
                  <YAxis
                    stroke="#71717a"
                    fontSize={11}
                    tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M`}
                  />
                  <Tooltip
                    formatter={(val: any) => [val.toLocaleString(), 'Captives']}
                    contentStyle={{ backgroundColor: '#18181b', borderRadius: '12px', border: '1px solid #27272a', color: '#fff' }}
                  />
                  <Legend formatter={(value) => <span className="text-zinc-700 dark:text-zinc-300 font-medium text-xs">{value}</span>} />
                  <Area type="monotone" dataKey="estimates" name="Macro Estimates" stroke="#6366f1" fillOpacity={1} fill="url(#colorEstimates)" isAnimationActive={!prefersReducedMotion} />
                  <Area type="monotone" dataKey="imputed" name="Observed + Imputed" stroke="#10b981" fillOpacity={1} fill="url(#colorImputed)" isAnimationActive={!prefersReducedMotion} />
                  <Area type="monotone" dataKey="observed" name="Observed Logbooks" stroke="#f59e0b" fillOpacity={0.3} fill="#f59e0b" isAnimationActive={!prefersReducedMotion} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <ChartAccessibleTable
              caption="Century-by-century captives transported from 1501 to 1866"
              headers={['Century', 'Observed Logbooks', 'Observed + Imputed', 'Macro Estimates']}
              rows={CENTURY_TIME_SERIES.map(c => [
                c.century,
                c.observed.toLocaleString(),
                c.imputed.toLocaleString(),
                c.estimates.toLocaleString()
              ])}
            />
          </div>

          {/* Consolidated Companion Modules & Monograph Band */}
          <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <div>
                <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                  Companion Archives &amp; Research Monographs
                </h2>
                <p className="text-xs text-zinc-500">
                  Direct gateways to specialized paleogenomics, economic history, iconography, and antique GIS modules
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {companionLinks.map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50 text-left space-y-2 transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-zinc-500">
                        <Icon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                        {item.meta}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Key Historical Milestones */}
          <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
              <Calendar className="w-5 h-5 text-emerald-500" />
              <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                Major Historical Milestones &amp; Legislation (1518–1866)
              </h2>
            </div>

            <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-4">
              {TIMELINE_MILESTONES.map((m, idx) => (
                <div
                  key={idx}
                  className="density-card-sm p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 hover:border-emerald-500/40 transition-colors"
                >
                  <div className="flex items-center gap-2 text-xs font-mono">
                    <span className="font-black text-emerald-700 dark:text-emerald-400">{m.year}</span>
                    <span aria-hidden="true" className="text-zinc-400">·</span>
                    <span className="uppercase text-[11px] text-zinc-500 dark:text-zinc-400 font-semibold">
                      {m.category}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                    {m.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {m.description}
                  </p>
                  <div className="pt-1 text-[11px] text-zinc-500 font-medium border-t border-zinc-200 dark:border-zinc-800/80">
                    <strong>Impact on Trade:</strong> {m.impactOnTrade}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 02: GIS MAPS (FULL-BLEED WITH 1-CLICK SWITCHER) */}
      {activeSection === 'maps' && (
        <div
          role="tabpanel"
          id="slavetrade-section-panel-maps"
          aria-labelledby="slavetrade-section-tab-maps"
          className={isPortsActive ? 'w-full flex-1 h-[calc(100vh-68px)] max-h-[calc(100vh-68px)] min-h-[600px] flex flex-col overflow-hidden' : 'w-full flex-1 min-h-[calc(100vh-80px)] flex flex-col'}
        >
          {isFlowMapActive && (
            <div className="w-full flex-1">
              <Suspense
                fallback={
                  <div className="w-full h-[640px] flex items-center justify-center bg-zinc-900/40 rounded-2xl border border-zinc-800">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                      <p className="text-xs font-mono text-zinc-400">Loading Atlantic Geodesic Flow Map...</p>
                    </div>
                  </div>
                }
              >
                <AtlanticFlowMap
                  epistemicMode={filters.epistemicMode}
                  selectedRouteId={selectedRoute?.id}
                  onSelectRoute={(r: RegionalRouteFlow) => setSelectedRoute(r)}
                  onNavigateToCartography={onNavigateToCartography}
                  isSeasonalityOpen={isSeasonalityOpen}
                  onToggleSeasonality={() => setIsSeasonalityOpen(prev => !prev)}
                  onBackToOverview={() => selectSubTab('overview')}
                  onSwitchToPorts={() => selectSubTab('ports')}
                />
              </Suspense>
            </div>
          )}

          {isPortsActive && (
            <Suspense
              fallback={
                <div className="w-full h-[640px] flex items-center justify-center bg-zinc-900/40 rounded-2xl border border-zinc-800">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs font-mono text-zinc-400">Loading African Ports &amp; Forts GIS...</p>
                  </div>
                </div>
              }
            >
              <AfricanPortsMap
                initialPortId={initialPortId}
                onSelectCountry={onSelectCountry}
                onNavigateTab={onNavigateTab}
                onClose={() => selectSubTab('overview')}
                onSwitchToFlowMap={() => selectSubTab('flow-map')}
              />
            </Suspense>
          )}
        </div>
      )}

      {/* SECTION 03: REGISTRIES (VOYAGES, CORRIDORS, AFRICAN ORIGINS, ENSLAVERS) */}
      {activeSection === 'registries' && (
        <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">Loading SlaveVoyages Archive Registries...</div>}>
          <SlaveTradeRegistriesSection
            activeSubTab={
              activeSubTab === 'routes' || activeSubTab === 'people' || activeSubTab === 'enslavers'
                ? activeSubTab
                : 'voyages'
            }
            onSelectSubTab={(sub) => selectSubTab(sub)}
            filters={filters}
            onUpdateFilters={updateFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            onSelectDatabase={handleSelectDatabase}
            onSelectVoyage={(v) => setSelectedVoyage(v)}
          />
        </Suspense>
      )}

      {/* SECTION 04: ANALYTICS & QUERY BUILDER */}
      {activeSection === 'analytics-query' && (
        <div
          role="tabpanel"
          id="slavetrade-section-panel-analytics-query"
          aria-labelledby="slavetrade-section-tab-analytics-query"
          className="space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <AtlasTabList
              ariaLabel="Analytics and query modes"
              value={activeSubTab}
              onChange={selectSubTab}
              className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
              items={analyticsTabs.map(tab => {
                const Icon = tab.icon;
                return {
                  id: tab.id,
                  tabId: `slavetrade-aq-tab-${tab.id}`,
                  controlsId: `slavetrade-aq-panel-${tab.id}`,
                  icon: <Icon className="w-3.5 h-3.5 shrink-0" />,
                  label: tab.label,
                };
              })}
              getTabClassName={(_item, isActive) =>
                `px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  isActive
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-bold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`
              }
            />
          </div>

          {activeSubTab === 'analytics' && (
            <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">Loading Comparative Analytics...</div>}>
              <SlaveTradeAnalyticsPanel epistemicMode={filters.epistemicMode} />
            </Suspense>
          )}

          {activeSubTab === 'query' && (
            <div
              role="tabpanel"
              id="slavetrade-aq-panel-query"
              aria-labelledby="slavetrade-aq-tab-query"
            >
              <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">Loading Academic Query Builder...</div>}>
                <QueryBuilderPanel
                  filters={filters}
                  onUpdateFilters={updateFilters}
                  filteredVoyages={filterResult.voyages}
                  aggregateStats={filterResult.aggregateStats}
                />
              </Suspense>
            </div>
          )}
        </div>
      )}

      {/* SECTION 05: SCHOLARSHIP, METHODOLOGY & COMPANION ARCHIVES */}
      {activeSection === 'scholarship' && (
        <div
          role="tabpanel"
          id="slavetrade-section-panel-scholarship"
          aria-labelledby="slavetrade-section-tab-scholarship"
          className="space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <AtlasTabList
              ariaLabel="Scholarship and methodology views"
              value={activeSubTab}
              onChange={selectSubTab}
              className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800"
              items={scholarshipTabs.map(tab => {
                const Icon = tab.icon;
                return {
                  id: tab.id,
                  tabId: `slavetrade-sch-tab-${tab.id}`,
                  controlsId: `slavetrade-sch-panel-${tab.id}`,
                  icon: <Icon className="w-3.5 h-3.5 shrink-0" />,
                  label: tab.label,
                };
              })}
              getTabClassName={(_item, isActive) =>
                `px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  isActive
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs font-bold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`
              }
            />

            {/* Companion Module Quick Links */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {companionLinks.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 hover:bg-amber-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 font-semibold transition-colors cursor-pointer"
                >
                  <span>{item.title}</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </button>
              ))}
            </div>
          </div>

          {activeSubTab === 'essays' && (
            <div
              role="tabpanel"
              id="slavetrade-sch-panel-essays"
              aria-labelledby="slavetrade-sch-tab-essays"
            >
              <Suspense
                fallback={
                  <div className="p-12 text-center text-xs font-mono text-zinc-400">
                    Loading Scholarly Essays &amp; Visual Storytelling...
                  </div>
                }
              >
                <div className="space-y-12">
                  <StorytellingGallery
                    onSelectVoyage={(voyage: CanonicalVoyage) => setSelectedVoyage(voyage)}
                    onSelectEssay={(essayId: string) => {
                      setActiveEssayId(essayId);
                      const element = document.getElementById('academic-essay-reader');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                  />
                  <div id="academic-essay-reader" className="pt-4">
                    <SlaveVoyagesEssaysViewer
                      activeEssayId={activeEssayId}
                      onSelectEssay={(id: string) => setActiveEssayId(id)}
                    />
                  </div>
                </div>
              </Suspense>
            </div>
          )}

          {activeSubTab === 'methodology' && (
            <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">Loading Methodology &amp; API Specification...</div>}>
              <SlaveTradeMethodologyPanel />
            </Suspense>
          )}

          {/* Inline Fallbacks when Standalone Route Callbacks Are Not Provided */}
          {activeSubTab === 'molecular' && (
            <div role="tabpanel" id="slavetrade-sch-panel-molecular">
              <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">Loading Paleogenomics Synthesis...</div>}>
                <MolecularLegaciesView />
              </Suspense>
            </div>
          )}

          {activeSubTab === 'foundations' && (
            <div role="tabpanel" id="slavetrade-sch-panel-foundations">
              <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">Loading Foundations of African Development Monograph...</div>}>
                <AfricanDevelopmentMasterReportView />
              </Suspense>
            </div>
          )}

          {activeSubTab === 'iconography' && (
            <div role="tabpanel" id="slavetrade-sch-panel-iconography">
              <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">Loading Historical Iconography Archive...</div>}>
                <SlaveTradeIconography />
              </Suspense>
            </div>
          )}
        </div>
      )}

      {/* Voyage Dossier Modal */}
      {selectedVoyage && (
        <Suspense fallback={null}>
          <VoyageDossierModal
            voyage={selectedVoyage}
            onClose={() => setSelectedVoyage(null)}
          />
        </Suspense>
      )}
    </section>
  );
};

export default SlaveTradeView;
