import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { ATLAS_DOI } from '../data/platformMetadata';
import { SLAVEVOYAGES_METADATA } from '../data/slaveVoyagesData';
import {
  CanonicalVoyage,
  VoyageFilterState,
  EpistemicMode,
  DatabaseType,
  RegionalRouteFlow,
  DEFAULT_FILTERS,
} from '../data/slaveVoyagesTypes';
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
  Scale,
  Download,
  Image as ImageIcon
} from 'lucide-react';
import { m } from 'motion/react';
import { SPRING_TACTILE, usePrefersReducedMotion } from '../utils/motion';
import { useDensity } from '../contexts/DensityContext';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../i18n/LanguageContext';

// Lazy-load overview, heavier GIS mapping engines, archival iconography, and scholarly monographs on demand
const SlaveTradeOverviewSection = lazyWithRetry(
  () => import('../components/slaveVoyages/SlaveTradeOverviewSection').then(m => ({ default: m.SlaveTradeOverviewSection })),
  'SlaveTradeOverviewSection'
);
const AtlanticFlowMap = lazyWithRetry(
  () => import('../components/slaveVoyages/AtlanticFlowMap').then(m => ({ default: m.AtlanticFlowMap })),
  'AtlanticFlowMap'
);
const AfricanPortsMap = lazyWithRetry(
  () => import('../components/slaveVoyages/AfricanPortsMap').then(m => ({ default: m.AfricanPortsMap })),
  'AfricanPortsMap'
);
const VoyageDossierModal = lazyWithRetry(
  () => import('../components/slaveVoyages/VoyageDossierModal').then(m => ({ default: m.VoyageDossierModal })),
  'VoyageDossierModal'
);
const QueryBuilderPanel = lazyWithRetry(
  () => import('../components/slaveVoyages/QueryBuilderPanel').then(m => ({ default: m.QueryBuilderPanel })),
  'QueryBuilderPanel'
);
const SlaveTradeScholarshipSection = lazyWithRetry(
  () => import('../components/slaveVoyages/SlaveTradeScholarshipSection').then(m => ({ default: m.SlaveTradeScholarshipSection })),
  'SlaveTradeScholarshipSection'
);
const SlaveTradeRegistriesSection = lazyWithRetry(
  () => import('../components/slaveVoyages/SlaveTradeRegistriesSection').then(m => ({ default: m.SlaveTradeRegistriesSection })),
  'SlaveTradeRegistriesSection'
);
const SlaveTradeAnalyticsPanel = lazyWithRetry(
  () => import('../components/slaveVoyages/SlaveTradeAnalyticsPanel').then(m => ({ default: m.SlaveTradeAnalyticsPanel })),
  'SlaveTradeAnalyticsPanel'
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
  const prefersReducedMotion = usePrefersReducedMotion();
  const { density } = useDensity();
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const fmtNum = useFormatNumber();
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

  const onSubTabChangeRef = React.useRef(onSubTabChange);
  onSubTabChangeRef.current = onSubTabChange;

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

  const activeSection: SlaveTradePrimarySection = SECTION_FOR_SUBTAB[activeSubTab] || 'overview';

  const selectSubTab = (subTab: SlaveTradeSubTab) => {
    const parentSection = SECTION_FOR_SUBTAB[subTab];
    setLastSubTabBySection(prev => ({ ...prev, [parentSection]: subTab }));
    setActiveSubTab(subTab);
    onSubTabChangeRef.current?.(subTab);
  };

  const selectPrimarySection = (sectionId: SlaveTradePrimarySection) => {
    const def = PRIMARY_SECTIONS.find(s => s.id === sectionId);
    const targetSub = lastSubTabBySection[sectionId] || def?.defaultSubTab || 'overview';
    setActiveSubTab(targetSub);
    onSubTabChangeRef.current?.(targetSub);
  };

  const [filters, setFilters] = useState<VoyageFilterState>(DEFAULT_FILTERS);
  const [selectedVoyage, setSelectedVoyage] = useState<CanonicalVoyage | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<RegionalRouteFlow | null>(null);
  const [activeEssayId, setActiveEssayId] = useState<string>('essay-global-magnitude');
  const [isSeasonalityOpen, setIsSeasonalityOpen] = useState(false);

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
          ? tOr('slave_trade.reg_intra', 'Intra-American Registry')
          : db === 'consolidated'
            ? tOr('slave_trade.reg_consolidated', 'Trans-Atlantic + Intra-American')
            : `${meta.years} ${tOr('slave_trade.reg_transatlantic', 'Trans-Atlantic Registry')}`,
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
      ariaLabel={tOr('slave_trade.tablist_aria', 'Slave voyages research sections')}
      value={activeSection}
      onChange={selectPrimarySection}
      className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1.5 rounded-2xl bg-[#EFE7D5]/80 dark:bg-zinc-900/90 border border-parchment-sand dark:border-zinc-800"
      items={PRIMARY_SECTIONS.map(sec => {
        const Icon = sec.icon;
        const secKey = sec.id === 'analytics-query' ? 'slave_trade.sec_analytics' : `slave_trade.sec_${sec.id}`;
        const translatedLabel = tOr(secKey, sec.label);
        return {
          id: sec.id,
          tabId: `slavetrade-section-tab-${sec.id}`,
          controlsId: `slavetrade-section-panel-${sec.id}`,
          label: (
            <>
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">{translatedLabel}</span>
              <span className="sm:hidden">{tOr(`${secKey}_short`, sec.shortLabel)}</span>
            </>
          ),
        };
      })}
      getTabClassName={(_item, isActive) =>
        `relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
          isActive
            ? 'text-white dark:text-zinc-950 font-bold'
            : 'text-stone-600 dark:text-zinc-400 hover:text-stone-900 dark:hover:text-zinc-100 hover:bg-white/60 dark:hover:bg-zinc-800/70'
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
      title: tOr('slave_trade.comp_molecular_title', 'Molecular & Material Legacies'),
      meta: tOr('slave_trade.comp_molecular_meta', '50K+ Genomes · IBD · Strontium-87'),
      icon: Dna,
      onClick: () => (onNavigateToMolecular ? onNavigateToMolecular() : selectSubTab('molecular'))
    },
    {
      id: 'foundations' as SlaveTradeSubTab,
      title: tOr('slave_trade.comp_foundations_title', 'Foundations of African Development'),
      meta: tOr('slave_trade.comp_foundations_meta', 'Master Report · Ashraf-Galor · Nunn'),
      icon: Scale,
      onClick: () => (onNavigateToFoundations ? onNavigateToFoundations() : selectSubTab('foundations'))
    },
    {
      id: 'iconography' as SlaveTradeSubTab,
      title: tOr('slave_trade.comp_iconography_title', 'Historical Iconography Archive'),
      meta: tOr('slave_trade.comp_iconography_meta', '1,252 Digital Plates · Brookes 1788 · Castas'),
      icon: ImageIcon,
      onClick: () => (onNavigateToIconography ? onNavigateToIconography() : selectSubTab('iconography'))
    },
    {
      id: 'cartography' as SlaveTradeSubTab,
      title: tOr('slave_trade.comp_cartography_title', 'Archival Cartography & Currents GIS'),
      meta: tOr('slave_trade.comp_cartography_meta', '1688–1851 Plates · Ocean Currents'),
      icon: Compass,
      onClick: () => (onNavigateToCartography ? onNavigateToCartography() : selectSubTab('overview'))
    }
  ];

  const analyticsTabs: Array<{ id: 'analytics' | 'query'; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'analytics', label: tOr('slave_trade.tab_charts', 'Comparative Charts'), icon: BarChart3 },
    { id: 'query', label: tOr('slave_trade.tab_query', 'Query Builder & Citations'), icon: SlidersHorizontal }
  ];

  const scholarshipTabs: Array<{ id: 'essays' | 'methodology'; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'essays', label: tOr('slave_trade.tab_essays', 'Essays & Case Studies'), icon: BookOpen },
    { id: 'methodology', label: tOr('slave_trade.tab_methodology', 'Methodology & API'), icon: SlidersHorizontal }
  ];

  return (
    <section
      aria-label={tOr('slave_trade.aria_label', 'Atlantic Slave Trade Data Atlas and Historical Demography Observatory')}
      data-density={density}
      className={isMapActive ? 'w-full flex-1 flex flex-col text-left' : 'density-section text-left'}
    >
      {/* 1. HEADER: Full Atmospheric Hero on Overview, Compact Sticky Workspace Bar on Other Tabs */}
      {!isMapActive && (
        isOverviewActive ? (
          <header className="density-card p-6 md:p-8 rounded-3xl bg-gradient-to-br from-parchment-warm via-[#F5EFE1] to-[#EFE7D5] dark:from-[#1C1815] dark:via-[#161311] dark:to-[#221B16] border border-parchment-sand dark:border-[#3D342A] text-stone-900 dark:text-[#F6F4EE] shadow-sm relative overflow-hidden space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-2 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-stone-500 dark:text-[#A8A29E]">
                  <Anchor className="w-4 h-4 text-orange-700 dark:text-orange-400" />
                  <span className="font-bold text-orange-800 dark:text-[#FDBA74]">
                    SlaveVoyages Consortium (api.slavevoyages.org)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{tOr('slave_trade.snapshot_word', 'Snapshot')} {SLAVEVOYAGES_METADATA.version}</span>
                </div>
                <h1 className="type-headline-lg font-serif-display font-bold tracking-tight text-stone-900 dark:text-[#FAFAF9]">
                  {tOr('slave_trade.title', 'Atlantic Slave Trade Data Atlas')}
                </h1>
                <p className="density-prose type-body-archival font-serif-book text-stone-600 dark:text-[#D6D3D1] leading-relaxed max-w-3xl">
                  {e('slave_trade.subtitle')}
                </p>
              </div>

              {/* Epistemic Certainty Mode Switcher */}
              <div className="shrink-0 space-y-2 bg-white/80 dark:bg-zinc-900/90 p-4 rounded-2xl border border-parchment-sand dark:border-zinc-800 backdrop-blur-xs shadow-xs">
                <p className="text-2xs font-mono uppercase font-bold text-stone-500 dark:text-zinc-400">
                  {tOr('slave_trade.epistemic_mode', 'Epistemic Certainty Mode')}
                </p>
                <EpistemicStatusBadge
                  currentMode={filters.epistemicMode}
                  onSelectMode={handleSelectMode}
                />
              </div>
            </div>

            {/* Headline Statistics Cards */}
            <div className="density-grid grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-1">
              <div className="density-kpi p-4 rounded-2xl bg-white/85 dark:bg-zinc-900/80 border border-parchment-sand dark:border-zinc-800 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-stone-500 dark:text-zinc-400 text-xs">
                  <span className="font-mono uppercase text-3xs font-bold">{tOr('slave_trade.kpi_voyages', 'Documented Voyages')}</span>
                  <Compass className="w-4 h-4 text-orange-700 dark:text-emerald-400" />
                </div>
                <p className="text-xl sm:text-2xl font-black font-mono tabular-nums text-stone-900 dark:text-zinc-100">
                  {fmtNum(headline.voyagesCount)}
                </p>
                <span className="text-3xs text-stone-500 dark:text-zinc-400 block font-mono">
                  {headline.voyagesLabel}
                </span>
              </div>

              <div className="density-kpi p-4 rounded-2xl bg-white/85 dark:bg-zinc-900/80 border border-parchment-sand dark:border-zinc-800 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-stone-500 dark:text-zinc-400 text-xs">
                  <span className="font-mono uppercase text-3xs font-bold">{tOr('slave_trade.kpi_embarked', 'Captives Embarked')}</span>
                  <Users className="w-4 h-4 text-[#D97706] dark:text-amber-400" />
                </div>
                <p className="text-xl sm:text-2xl font-black font-mono tabular-nums text-[#B45309] dark:text-amber-400">
                  {(headline.embarked / 1000000).toFixed(2)}M
                </p>
                <span className="text-3xs text-stone-500 dark:text-zinc-400 block font-mono">
                  {filters.epistemicMode === 'observed' ? tOr('slave_trade.observed_logs', 'Observed in logs') : tOr('slave_trade.observed_imputed', 'Observed + Imputed')}
                </span>
              </div>

              <div className="density-kpi p-4 rounded-2xl bg-white/85 dark:bg-zinc-900/80 border border-parchment-sand dark:border-zinc-800 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-stone-500 dark:text-zinc-400 text-xs">
                  <span className="font-mono uppercase text-3xs font-bold">{tOr('slave_trade.kpi_disembarked', 'Captives Disembarked')}</span>
                  <Building2 className="w-4 h-4 text-[#059669] dark:text-emerald-400" />
                </div>
                <p className="text-xl sm:text-2xl font-black font-mono tabular-nums text-[#047857] dark:text-emerald-400">
                  {(headline.disembarked / 1000000).toFixed(2)}M
                </p>
                <span className="text-3xs text-stone-500 dark:text-zinc-400 block font-mono">
                  {tOr('slave_trade.arrived_americas', 'Arrived in Americas')}
                </span>
              </div>

              <div className="density-kpi p-4 rounded-2xl bg-white/85 dark:bg-zinc-900/80 border border-parchment-sand dark:border-zinc-800 space-y-1 shadow-xs">
                <div className="flex items-center justify-between text-stone-500 dark:text-zinc-400 text-xs">
                  <span className="font-mono uppercase text-3xs font-bold">{tOr('slave_trade.kpi_mortality', 'Shipboard Mortality')}</span>
                  <Skull className="w-4 h-4 text-[#DC2626] dark:text-rose-400" />
                </div>
                <p className="text-xl sm:text-2xl font-black font-mono tabular-nums text-[#B91C1C] dark:text-rose-400">
                  {headline.mortalityRate}%
                </p>
                <span className="text-3xs text-[#991B1B] dark:text-rose-300/80 block font-mono">
                  {(headline.livesLost / 1000000).toFixed(2)}M {tOr('slave_trade.lost_at_sea', 'lost at sea')}
                </span>
              </div>

              <div className="density-kpi p-4 rounded-2xl bg-white/85 dark:bg-zinc-900/80 border border-parchment-sand dark:border-zinc-800 space-y-1 col-span-2 sm:col-span-1 shadow-xs">
                <div className="flex items-center justify-between text-stone-500 dark:text-zinc-400 text-xs">
                  <span className="font-mono uppercase text-3xs font-bold">{tOr('slave_trade.kpi_scope', 'Temporal Scope')}</span>
                  <Calendar className="w-4 h-4 text-[#4F46E5] dark:text-indigo-400" />
                </div>
                <p className="text-xl sm:text-2xl font-black font-mono tabular-nums text-stone-900 dark:text-zinc-100">
                  {tOr('slave_trade.years_label', '352 Years')}
                </p>
                <span className="text-3xs text-stone-500 dark:text-zinc-400 block font-mono">
                  {headline.yearsCovered}
                </span>
              </div>
            </div>

            {/* Unified Navigation + Export Row */}
            <div className="pt-3 border-t border-parchment-sand dark:border-zinc-800/80 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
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
                      doi: ATLAS_DOI,
                      version: SLAVEVOYAGES_METADATA.version,
                    },
                    svgContainerId: 'atlantic-flow-map-svg',
                  });
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 hover:bg-parchment-warm dark:hover:bg-zinc-800 text-stone-900 dark:text-zinc-200 border border-parchment-sand dark:border-zinc-700 text-xs font-semibold cursor-pointer transition-colors shadow-xs shrink-0 self-start xl:self-auto"
              >
                <Download className="w-3.5 h-3.5 text-orange-700 dark:text-emerald-400" />
                <span>{tOr('slave_trade.export_cite', 'Export & Cite')}</span>
              </button>
            </div>
          </header>
        ) : (
          <header className="relative md:sticky md:top-16 z-20 p-3 sm:p-4 rounded-2xl bg-parchment-warm/95 dark:bg-zinc-950/95 backdrop-blur-md border border-parchment-sand dark:border-zinc-800 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <Anchor className="w-4 h-4 text-orange-700 dark:text-orange-400 shrink-0" />
                <div className="min-w-0">
                  <h1 className="text-sm sm:text-base font-serif-display font-bold text-stone-900 dark:text-zinc-100 truncate">
                    {tOr('slave_trade.title', 'Atlantic Slave Trade Data Atlas')}
                  </h1>
                  <p className="text-2xs font-mono text-stone-500 dark:text-zinc-400 truncate">
                    {fmtNum(headline.voyagesCount)} {tOr('slave_trade.voyages_word', 'voyages')} · {(headline.embarked / 1000000).toFixed(2)}M {tOr('slave_trade.embarked_word', 'embarked')} · {headline.mortalityRate}% {tOr('slave_trade.mortality_word', 'mortality')}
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
                        doi: ATLAS_DOI,
                        version: SLAVEVOYAGES_METADATA.version,
                      },
                      svgContainerId: 'atlantic-flow-map-svg',
                    });
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-stone-900 dark:text-zinc-200 border border-parchment-sand dark:border-zinc-700 text-xs font-semibold cursor-pointer transition-colors shadow-xs"
                >
                  <Download className="w-3.5 h-3.5 text-orange-700 dark:text-emerald-400" />
                  <span className="hidden sm:inline">{tOr('slave_trade.export_cite', 'Export & Cite')}</span>
                </button>
              </div>
            </div>

            {renderPrimaryTablist()}
          </header>
        )
      )}

      {/* SECTION 01: OVERVIEW */}
      {activeSection === 'overview' && (
        <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">{tOr('slave_trade.loading_overview', 'Loading SlaveVoyages Overview & Chronology...')}</div>}>
          <SlaveTradeOverviewSection
            epistemicMode={filters.epistemicMode}
            companionLinks={companionLinks}
            onSelectMapTab={(tab) => selectSubTab(tab)}
          />
        </Suspense>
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
                      <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full motion-safe:animate-spin" />
                      <p className="text-xs font-mono text-zinc-400">{tOr('slave_trade.loading_flow_map', 'Loading Atlantic Geodesic Flow Map...')}</p>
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
                    <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full motion-safe:animate-spin" />
                    <p className="text-xs font-mono text-zinc-400">{tOr('slave_trade.loading_ports_gis', 'Loading African Ports & Forts GIS...')}</p>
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
        <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">{tOr('slave_trade.loading_registries', 'Loading SlaveVoyages Archive Registries...')}</div>}>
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
              ariaLabel={tOr('slave_trade.aq_modes_aria', 'Analytics and query modes')}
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
            <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">{tOr('slave_trade.loading_analytics', 'Loading Comparative Analytics...')}</div>}>
              <SlaveTradeAnalyticsPanel
                epistemicMode={filters.epistemicMode}
                onNavigateTab={onNavigateTab}
              />
            </Suspense>
          )}

          {activeSubTab === 'query' && (
            <div
              role="tabpanel"
              id="slavetrade-aq-panel-query"
              aria-labelledby="slavetrade-aq-tab-query"
            >
              <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">{tOr('slave_trade.loading_query', 'Loading Academic Query Builder...')}</div>}>
                <QueryBuilderPanel
                  filters={filters}
                  onUpdateFilters={updateFilters}
                />
              </Suspense>
            </div>
          )}
        </div>
      )}

      {/* SECTION 05: SCHOLARSHIP, METHODOLOGY & COMPANION ARCHIVES */}
      {activeSection === 'scholarship' && (
        <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">{tOr('slave_trade.loading_scholarship', 'Loading Scholarship & Methodology...')}</div>}>
          <SlaveTradeScholarshipSection
            activeSubTab={activeSubTab}
            selectSubTab={(tab) => selectSubTab(tab as SlaveTradeSubTab)}
            scholarshipTabs={scholarshipTabs}
            companionLinks={companionLinks}
            activeEssayId={activeEssayId}
            setActiveEssayId={setActiveEssayId}
            onSelectVoyage={(voyage: CanonicalVoyage) => setSelectedVoyage(voyage)}
          />
        </Suspense>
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
