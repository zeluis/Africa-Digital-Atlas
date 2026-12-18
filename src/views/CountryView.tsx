import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { m } from 'motion/react';
import { SPRING_TACTILE, AnimatedTabPanel, usePrefersReducedMotion } from '../utils/motion';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { CountryFlag } from '../components/CountryFlag';
import { CountrySilhouette } from '../components/CountrySilhouette';
import { CountryHeaderInfo } from '../components/CountryHeaderInfo';
import { ClimateEcologySection } from '../components/ClimateEcologySection';
import { MicroSparkline } from '../components/common/MicroSparkline';
import { DataSourceBadge } from '../components/DataSourceBadge';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { LiveOverridesBanner } from '../components/common/LiveOverridesBanner';
import { getRegionCalmClass, getCountryRegionTonalPalette } from '../data/unGeoschemeColors';
import { useTranslation } from '../i18n/LanguageContext';
import { getOfflineCountrySummary, useOfflineLanguageSummary } from '../i18n/offlineSummariesLoader';
import { useSavedEntities } from '../contexts/SavedEntitiesContext';
import { useLiveObservationSync } from '../hooks/useLiveObservationSync';
import {
  getCountryKingdomMatches,
  getCountryToponymMatches,
  getCountryMotherTongueMatches,
  getCountryEthnicGroupMatches,
  matchesEntityCountryText,
} from '../data/atlasCrossLinks';
import { atlasModalStore } from '../stores/useAtlasModalStore';
import { navigateToAtlasRoute } from '../utils/urlRouting';
import {
  INITIAL_UNESCO_HERITAGE_SITES,
  ISO2_TO_ISO3_MAP,
  ensureUnescoHeritageSitesLoaded,
  subscribeUnescoHeritageSites
} from '../data/unescoHeritageRegistry';
import { ensureArchivalCartographyLoaded, subscribeArchivalCartography } from '../data/archivalCartographyData';
import {
  ensureDetailedKingdomsLoaded,
  subscribeDetailedKingdoms
} from '../data/preColonialKingdomsDetailed';
import {
  AFRICAN_EMBARKATION_PORTS,
  ensureSlaveVoyagesPortsLoaded,
  subscribeSlaveVoyagesPorts
} from '../data/slaveVoyagesPorts';
import { REGIONAL_ROUTE_FLOWS } from '../data/slaveVoyagesData';
import { useMotherTonguesAudioLoaded } from '../data/motherTonguesAudioData';
import { useEthnicToCountryMapLoaded } from '../data/ethnicToCountryMap';
import {
  formatPopulation,
  formatGDP,
  formatCurrency,
  formatHDI,
  formatHDICategory,
} from '../data/atlas-formatters';
import {
  Globe,
  DollarSign,
  Users,
  HeartHandshake,
  Zap,
  ShieldCheck,
  Landmark,
  Layers,
  AlertTriangle,
  BookOpen,
  Trees,
  Star,
  FileText,
  FileDown,
  Volume2,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { CountryOverviewTab } from '../components/country/CountryOverviewTab';
const CountryFactsheetModal = lazyWithRetry(
  () => import('../components/CountryFactsheetModal').then(m => ({ default: m.CountryFactsheetModal })),
  'CountryFactsheetModal'
);
const CountrySecondaryTabs = lazyWithRetry(
  () => import('../components/country/CountrySecondaryTabs').then(m => ({ default: m.CountrySecondaryTabs })),
  'CountrySecondaryTabs'
);
import { getCountryMineralsProfile, getCountryTradeFlows, useCriticalMineralsLoaded } from '../data/criticalMineralsData';
import { 
  exportCountryIntelligenceBriefingPDF,
  exportCountryDossierBibTeX,
  exportCountryDossierRIS
} from '../utils/academicExport';
import { speakAcademicNarration, stopAfriataSpeech } from '../utils/afriataVoiceEngine';
import { getCountryHeaderData, useCountryHeaderDataLoaded } from '../data/countryHeaderData';
import { subscribeMany } from '../utils/lazyDataLoader';
import '../components/country/countryHeader.css';

export type CountryTabType = 'overview' | 'climate' | 'economy' | 'demographics' | 'health_edu' | 'infrastructure' | 'governance' | 'heritage' | 'subnational' | 'provenance';

interface CountryViewProps {
  entityId: string;
  initialTab?: CountryTabType;
  onTabChange?: (tab: CountryTabType) => void;
  onSelectCountry: (entityId: string) => void;
  onSelectIndicator?: (indicatorId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

type TabType = CountryTabType;
type PrimaryGroup = 'overview' | 'economy-infra' | 'people-society' | 'territory-heritage' | 'provenance';

const TAB_TO_GROUP: Record<TabType, PrimaryGroup> = {
  overview: 'overview',
  economy: 'economy-infra',
  infrastructure: 'economy-infra',
  demographics: 'people-society',
  health_edu: 'people-society',
  governance: 'people-society',
  climate: 'territory-heritage',
  subnational: 'territory-heritage',
  heritage: 'territory-heritage',
  provenance: 'provenance',
};

const GROUP_SUBTABS: Record<PrimaryGroup, TabType[]> = {
  overview: ['overview'],
  'economy-infra': ['economy', 'infrastructure'],
  'people-society': ['demographics', 'health_edu', 'governance'],
  'territory-heritage': ['climate', 'subnational', 'heritage'],
  provenance: ['provenance'],
};

export const CountryView: React.FC<CountryViewProps> = ({
  entityId,
  initialTab = 'overview',
  onTabChange,
  onSelectCountry,
  onSelectIndicator,
  onNavigateTab
}) => {
  const { t, language, isRTL } = useTranslation();
  const offlineSummaryPack = useOfflineLanguageSummary(language);
  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  useCountryHeaderDataLoaded();
  const motherTonguesLoaded = useMotherTonguesAudioLoaded();
  const criticalMineralsLoaded = useCriticalMineralsLoaded();
  const ethnicMapLoaded = useEthnicToCountryMapLoaded();
  const prefersReducedMotion = usePrefersReducedMotion();
  const { isCountrySaved, toggleSaveCountry } = useSavedEntities();
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [lastTabByGroup, setLastTabByGroup] = useState<Record<PrimaryGroup, TabType>>({
    overview: 'overview',
    'economy-infra': 'economy',
    'people-society': 'demographics',
    'territory-heritage': 'climate',
    provenance: 'provenance',
  });

  useEffect(() => {
    if (initialTab && initialTab !== activeTab) {
      setActiveTab(initialTab);
      const group = TAB_TO_GROUP[initialTab];
      setLastTabByGroup((prev) => ({ ...prev, [group]: initialTab }));
    }
  }, [initialTab]);
  const [showFactsheet, setShowFactsheet] = useState<boolean>(false);
  const [isSpeakingName, setIsSpeakingName] = useState<boolean>(false);
  const [observatoryVersion, setObservatoryVersion] = useState<number>(0);
  const liveSync = useLiveObservationSync(entityId);

  useEffect(() => {
    const bump = () => setObservatoryVersion(v => v + 1);
    const unsubObservatory = subscribeMany(
      [
        subscribeUnescoHeritageSites,
        subscribeDetailedKingdoms,
        subscribeSlaveVoyagesPorts,
        subscribeArchivalCartography,
        (cb) => atlas.subscribeObservations(cb),
      ],
      bump
    );
    ensureUnescoHeritageSitesLoaded();
    ensureDetailedKingdomsLoaded();
    ensureSlaveVoyagesPortsLoaded();
    ensureArchivalCartographyLoaded();
    return unsubObservatory;
  }, [entityId]);
  
  const entity = atlas.getEntity(entityId) || atlas.getEntity('NGA')!;
  const isSaved = isCountrySaved(entity.id);
  const media = atlas.getMedia(entity.id);
  const heritageSites = atlas.getHeritageSites(entity.id);
  const subnationalUnits = atlas.getSubnationalUnits(entity.id);
  const qualityFlags = atlas.getQualityFlags(entity.id);

  // Key Indicators
  const pop = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL');
  const gdp = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.CD');
  const gdpGrowth = atlas.getIndicatorValue(entity.id, 'NY.GDP.MKTP.KD.ZG');
  const hdi = atlas.getIndicatorValue(entity.id, 'UNDP.HDI.INDEX');
  const life = atlas.getIndicatorValue(entity.id, 'SP.DYN.LE00.IN');
  const electricity = atlas.getIndicatorValue(entity.id, 'EG.ELC.ACCS.ZS');
  const inflation = atlas.getIndicatorValue(entity.id, 'FP.CPI.TOTL.ZG');
  const debtGdp = atlas.getIndicatorValue(entity.id, 'GC.DOD.TOTL.GD.ZS');
  const literacy = atlas.getIndicatorValue(entity.id, 'SE.ADT.LITR.ZS');
  const peaceIndex = atlas.getIndicatorValue(entity.id, 'IEP.GPI.SCORE');
  const ibrahimScore = atlas.getIndicatorValue(entity.id, 'MO.IIAG.SCORE');

  const gdpPerCapita = pop && gdp ? Math.round((gdp * 1e9) / (pop * 1e6)) : null;
  const hdiCat = formatHDICategory(hdi);
  const countryDiffs = useMemo(
    () => atlas.getLiveObservationDiffs().filter((d) => d.override.entityId === entity.id),
    [entity.id, obsRevision, observatoryVersion]
  );
  const popLiveDiff = countryDiffs.find((d) => d.override.indicatorId === 'SP.POP.TOTL');
  const gdpLiveDiff = countryDiffs.find((d) => d.override.indicatorId === 'NY.GDP.MKTP.CD');
  const hasDerivedLiveGdpPc = Boolean(popLiveDiff || gdpLiveDiff);

  // Historical GDP Trend Data
  const gdpSeries = useMemo(() => {
    const obs = atlas.getObservations(entity.id, 'NY.GDP.MKTP.CD');
    return obs.map(o => ({
      year: o.period.toString(),
      gdp: o.value,
      growth: atlas.getObservations(entity.id, 'NY.GDP.MKTP.KD.ZG').find(g => g.period === o.period)?.value ?? null
    }));
  }, [entity.id, extendedLoaded, observatoryVersion, obsRevision]);

  // Historical Population Trend Data
  const popSeries = useMemo(() => {
    const obs = atlas.getObservations(entity.id, 'SP.POP.TOTL');
    return obs.map(o => ({
      year: o.period.toString(),
      population: o.value
    }));
  }, [entity.id, extendedLoaded, observatoryVersion, obsRevision]);

  // Critical Energy Transition Minerals Profile
  const mineralsProfile = useMemo(() => {
    return getCountryMineralsProfile(entity.id, entity.name);
  }, [entity.id, entity.name, criticalMineralsLoaded]);

  // Bilateral & Regional Trade Flow Profile
  const tradeProfile = useMemo(() => {
    return getCountryTradeFlows(entity.id, entity.name);
  }, [entity.id, entity.name, criticalMineralsLoaded]);

  const activeGroup = TAB_TO_GROUP[activeTab];

  const selectTab = (tab: TabType) => {
    const group = TAB_TO_GROUP[tab];
    setActiveTab(tab);
    setLastTabByGroup((prev) => ({ ...prev, [group]: tab }));
    onTabChange?.(tab);
  };

  const selectGroup = (group: PrimaryGroup) => {
    const preferred = lastTabByGroup[group] || GROUP_SUBTABS[group][0];
    setActiveTab(preferred);
    onTabChange?.(preferred);
  };

  const primaryGroups: { id: PrimaryGroup; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: t('tab.overview', 'Overview'), icon: <Globe className="w-4 h-4" /> },
    { id: 'economy-infra', label: 'Economy & Infra', icon: <DollarSign className="w-4 h-4" /> },
    { id: 'people-society', label: 'People & Policy', icon: <Users className="w-4 h-4" /> },
    { id: 'territory-heritage', label: 'Climate & Territory', icon: <Trees className="w-4 h-4 text-emerald-500" /> },
    { id: 'provenance', label: t('tab.provenance', 'Provenance'), icon: <BookOpen className="w-4 h-4" /> },
  ];

  const subTabMeta: Record<TabType, { label: string; icon: React.ReactNode }> = {
    overview: { label: t('tab.overview', 'Overview & Facts'), icon: <Globe className="w-3.5 h-3.5" /> },
    economy: { label: t('tab.economy', 'Economy & Trade'), icon: <DollarSign className="w-3.5 h-3.5" /> },
    infrastructure: { label: t('tab.infrastructure', 'Infrastructure & Tech'), icon: <Zap className="w-3.5 h-3.5" /> },
    demographics: { label: t('tab.demographics', 'Demographics'), icon: <Users className="w-3.5 h-3.5" /> },
    health_edu: { label: t('tab.health_edu', 'Health & Education'), icon: <HeartHandshake className="w-3.5 h-3.5" /> },
    governance: { label: t('tab.governance', 'Governance & Peace'), icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    climate: { label: t('tab.climate', 'Climate & Ecology'), icon: <Trees className="w-3.5 h-3.5 text-emerald-500" /> },
    subnational: { label: `${t('tab.subnational', 'Regions')} (${subnationalUnits.length})`, icon: <Layers className="w-3.5 h-3.5" /> },
    heritage: { label: `${t('tab.heritage', 'UNESCO Heritage')} (${heritageSites.length})`, icon: <Landmark className="w-3.5 h-3.5" /> },
    provenance: { label: t('tab.provenance', 'Provenance & Sources'), icon: <BookOpen className="w-3.5 h-3.5" /> },
  };

  const activeGroupSubTabs = GROUP_SUBTABS[activeGroup];
  const regionPalette = getCountryRegionTonalPalette(entity.id);
  const countryCalmClass = getRegionCalmClass(entity.region);

  const navigateObservatoryTab = (target: string) => {
    navigateToAtlasRoute(target, onNavigateTab);
  };

  const handleOpenCiteDossier = () => {
    atlasModalStore.openAcademicExport({
      title: `${entity.name} (${entity.id}) — Sovereign Country Dossier`,
      sourceContext: `${entity.region} · ${entity.officialName} · Harmonized Multilateral Observatory`,
      citationMetadata: {
        year: 2026,
        datasetName: `Afriata Country Observatory: ${entity.name} (${entity.id})`,
        version: '2026.1',
      },
    });
  };

  const connectedObservatory = useMemo(() => {
    const matchesCountryString = (raw?: string) => matchesEntityCountryText(entity, raw);

    const unescoMatches = INITIAL_UNESCO_HERITAGE_SITES.filter(site => {
      const isoMatches = (site.isoCode || '')
        .split(',')
        .map(code => ISO2_TO_ISO3_MAP[code.trim().toLowerCase()])
        .includes(entity.id);
      return isoMatches || site.entityId === entity.id || matchesCountryString(site.states);
    }).map(site => ({
      id: site.idNumber,
      name: site.site,
      category: site.category,
      danger: Boolean(site.danger),
    }));

    const kingdoms = getCountryKingdomMatches(entity);
    const toponyms = getCountryToponymMatches(entity);

    const ports = AFRICAN_EMBARKATION_PORTS.filter(port => matchesCountryString(port.countryModern));
    const portRegions: string[] = Array.from(new Set(ports.map(p => p.region)));
    const totalPortEmbarkations = ports.reduce((acc, p) => acc + (p.estimatedEmbarkations || 0), 0);
    const matchingRouteFlows = REGIONAL_ROUTE_FLOWS.filter(
      flow => portRegions.includes(flow.sourceRegion) || (portRegions.includes('Southeast Africa') && flow.sourceRegion.startsWith('Southeast Africa'))
    );

    const motherTongues = getCountryMotherTongueMatches(entity);
    const ethnicGroups = getCountryEthnicGroupMatches(entity);

    const peerId = entity.borders?.[0] || (entity.id === 'NGA' ? 'GHA' : 'NGA');
    const peerEntity = atlas.getEntity(peerId);

    return {
      unescoMatches,
      kingdoms,
      toponyms,
      ports,
      portRegions,
      totalPortEmbarkations,
      matchingRouteFlows,
      motherTongues,
      ethnicGroups,
      peerId,
      peerName: peerEntity?.name || peerId,
    };
  }, [entity.id, entity.name, entity.officialName, entity.borders, observatoryVersion, motherTonguesLoaded, ethnicMapLoaded]);

  const handleSpeakCountry = () => {
    if (isSpeakingName) {
      stopAfriataSpeech();
      setIsSpeakingName(false);
    } else {
      const headerMeta = getCountryHeaderData(entity.id);
      const speechText = `${entity.name}. Capital city: ${headerMeta.capital || entity.capital}. Located in ${entity.region}.`;
      speakAcademicNarration({
        text: speechText,
        onStart: () => setIsSpeakingName(true),
        onEnd: () => setIsSpeakingName(false),
        onError: () => setIsSpeakingName(false)
      });
    }
  };

  return (
    <section aria-label={`${entity.name} Sovereign Country Dossier and Demographic Observatory`} className="density-section space-y-6 animate-in fade-in duration-200">
      {/* Compact Sticky Country Bar on Deep-Dive Tabs */}
      {activeGroup !== 'overview' ? (
        <header
          id="country-compact-header-bar"
          data-region={regionPalette.cssVarKey}
          className="relative md:sticky md:top-16 z-20 rounded-2xl border region-compact-border bg-white/95 dark:bg-zinc-950/95 px-4 py-3 shadow-xs backdrop-blur-md transition-colors"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <CountryFlag entityId={entity.id} size="sm" className="shadow-xs shrink-0" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-base md:text-lg font-extrabold text-zinc-900 dark:text-zinc-100 font-display truncate">
                    {entity.name}
                  </h1>
                  <button
                    type="button"
                    onClick={handleSpeakCountry}
                    className={`p-1 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                      isSpeakingName
                        ? 'bg-emerald-500 text-white border-emerald-600'
                        : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400'
                    }`}
                    title={isSpeakingName ? 'Stop pronunciation' : 'Listen to country name and capital pronunciation'}
                    aria-label={`Pronounce ${entity.name}`}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSaveCountry(entity.id)}
                    className={`p-1 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                      isSaved
                        ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-300 dark:border-amber-700 text-amber-500 dark:text-amber-400'
                        : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-700 text-zinc-400 hover:text-amber-500 dark:hover:text-amber-400'
                    }`}
                    title={isSaved ? 'Remove from Saved Countries' : 'Save Country to Quick Access'}
                    aria-label={isSaved ? `Remove ${entity.name} from saved countries` : `Save ${entity.name} to quick access`}
                  >
                    <Star className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-400 text-amber-500 dark:text-amber-400' : ''}`} />
                  </button>
                </div>
                <p className="text-2xs text-zinc-600 dark:text-zinc-400 font-mono tabular-nums truncate">
                  {entity.id} / {entity.iso2} · {entity.region} · Pop {formatPopulation(pop)} · GDP {formatGDP(gdp)} · HDI {formatHDI(hdi)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {qualityFlags.length > 0 && activeTab !== 'provenance' && (
                <button
                  type="button"
                  onClick={() => selectTab('provenance')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/70 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-2xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>Audit Note</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowFactsheet(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-300 dark:hover:border-emerald-700 text-zinc-700 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-emerald-400 text-2xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Export 1-Page Executive Factsheet Brief"
              >
                <FileText className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>Factsheet</span>
              </button>
              <button
                type="button"
                onClick={() => exportCountryIntelligenceBriefingPDF(entity)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800/70 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-2xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Download 2-Page Intelligence Dossier (PDF)"
              >
                <FileText className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                <span>PDF</span>
              </button>
              <button
                type="button"
                onClick={() => exportCountryDossierBibTeX(entity)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:text-amber-700 dark:hover:text-amber-400 text-2xs font-mono font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Download BibTeX citation (.bib)"
              >
                .bib
              </button>
              <button
                type="button"
                onClick={() => exportCountryDossierRIS(entity)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:text-purple-700 dark:hover:text-purple-400 text-2xs font-mono font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Download RIS reference (.ris)"
              >
                .ris
              </button>
              <button
                type="button"
                onClick={() => selectTab('overview')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-2xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Overview</span>
              </button>
            </div>
          </div>
        </header>
      ) : (
        /* Top Country Dossier Header Card with Pure Regional Tonal Directional Gradient */
        <header
          id="country-dossier-header-card"
          data-region={regionPalette.cssVarKey}
          className="density-card relative rounded-3xl p-6 md:p-8 shadow-sm overflow-hidden transition-all duration-300 region-header-card"
        >
          {/* Subtle Ambient Regional Radial Glow in top-left */}
          <div
            data-region={regionPalette.cssVarKey}
            className="pointer-events-none absolute -top-28 -left-28 w-96 h-96 rounded-full blur-3xl opacity-30 region-header-aura"
          />

          <div className="relative z-10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6">
            {/* Left Side: Country Identity & Key Metrics Capsule */}
            <div className="flex-1 space-y-5">
              {/* Country Identity Block */}
              <div className="flex items-start gap-5">
                <CountryFlag entityId={entity.id} size="xl" className="shadow-md mt-1" />
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-50 font-display">
                      {entity.name}
                    </h1>
                    <button
                      type="button"
                      onClick={handleSpeakCountry}
                      className={`p-1.5 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                        isSpeakingName
                          ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                          : 'bg-white/90 dark:bg-zinc-900/90 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-300 dark:hover:border-emerald-600'
                      }`}
                      title={isSpeakingName ? 'Stop pronunciation' : 'Listen to country name and capital pronunciation'}
                      aria-label={`Pronounce ${entity.name}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSaveCountry(entity.id)}
                      className={`p-1.5 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                        isSaved
                          ? 'bg-amber-50 dark:bg-amber-950/80 border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-300 shadow-xs'
                          : 'bg-white/90 dark:bg-zinc-900/90 border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-300 hover:text-amber-500 dark:hover:text-amber-300'
                      }`}
                      title={isSaved ? 'Remove from Saved Countries' : 'Save Country to Quick Access'}
                      aria-label={isSaved ? `Remove ${entity.name} from saved countries` : `Save ${entity.name} to quick access`}
                    >
                      <Star className={`w-4 h-4 ${isSaved ? 'fill-amber-400 text-amber-500 dark:text-amber-300' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowFactsheet(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-700 hover:border-emerald-300 dark:hover:border-emerald-600 text-zinc-700 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-semibold shadow-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      title="Export 1-Page Executive Factsheet Brief (Printable PDF / SVG / HTML)"
                    >
                      <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{language !== 'en' ? t('country.factsheet', '1-Page Factsheet') : '1-Page Factsheet'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => exportCountryIntelligenceBriefingPDF(entity, { headerElementId: 'country-dossier-header-card' })}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-xs font-semibold shadow-xs transition-all cursor-pointer hover:bg-purple-100 dark:hover:bg-purple-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      title="Download Publication-Grade 2-Page Intelligence Dossier (PDF)"
                    >
                      <FileText className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>2-Page Dossier (PDF)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => exportCountryDossierBibTeX(entity)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:text-amber-700 dark:hover:text-amber-300 text-xs font-mono font-semibold shadow-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      title="Download BibTeX citation (.bib) for this sovereign country dossier"
                    >
                      <FileDown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>.bib</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => exportCountryDossierRIS(entity)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:text-purple-700 dark:hover:text-purple-300 text-xs font-mono font-semibold shadow-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      title="Download RIS reference (.ris) for Zotero and EndNote"
                    >
                      <FileDown className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                      <span>.ris</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenCiteDossier}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-xs font-semibold shadow-xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      title="Cite or Export Dossier via Academic Export Studio"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{language !== 'en' ? t('country.cite_export', 'Cite / Export Dossier') : 'Cite / Export Dossier'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => void liveSync.syncCountry(entity.id, entity.name, 3)}
                      disabled={liveSync.status.state === 'syncing'}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-700 hover:border-emerald-300 dark:hover:border-emerald-600 text-zinc-700 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-emerald-300 text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      title={`Sync live direct CORS indicators (World Bank WDI, IMF, WHO) for ${entity.name}`}
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 ${liveSync.status.state === 'syncing' ? 'motion-safe:animate-spin' : ''}`} />
                      <span>{liveSync.status.state === 'syncing' ? 'Syncing…' : 'Sync Live APIs'}</span>
                    </button>
                  </div>

                  <p className="text-xs md:text-sm text-zinc-700 dark:text-zinc-200 font-medium">
                    {entity.officialName}
                  </p>

                  {/* Unboxed Typographic Identity & Bloc Metadata */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-0.5 text-xs text-zinc-600 dark:text-zinc-300">
                    <span className="font-mono font-semibold text-zinc-800 dark:text-zinc-100">{entity.id} / {entity.iso2}</span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-semibold ${entity.sovereign ? 'text-emerald-800 dark:text-emerald-300' : 'text-indigo-800 dark:text-indigo-300'}`}>
                      {entity.sovereign ? 'Sovereign AU Member' : 'Autonomous Territory'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={`font-semibold ${regionPalette.badge.text}`}>{entity.region}</span>
                    {entity.blocs.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-2xs text-zinc-700 dark:text-zinc-300">
                          {entity.blocs.join(' · ')}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Core Metrics Capsule - Elevated Crisp White / Dark Slate Tile */}
              <div className="density-grid density-kpi grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 p-3.5 rounded-2xl shadow-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 font-mono tracking-wider">Population</span>
                    {atlas.getObservations(entity.id, 'SP.POP.TOTL').length > 1 && (
                      <MicroSparkline 
                        data={atlas.getObservations(entity.id, 'SP.POP.TOTL').map(o => o.value).filter((v): v is number => v !== null)} 
                        width={44} 
                        height={14} 
                        color="#059669" 
                      />
                    )}
                  </div>
                  <div className="font-mono font-bold text-sm text-zinc-900 dark:text-zinc-50 tabular-nums">{formatPopulation(pop)}</div>
                  <div className="flex items-center justify-between gap-1 flex-wrap">
                    <DataSourceBadge entityId={entity.id} indicatorId="SP.POP.TOTL" />
                    <button
                      type="button"
                      onClick={() => onSelectIndicator ? onSelectIndicator('SP.POP.TOTL') : navigateObservatoryTab('analytics?indicator=SP.POP.TOTL')}
                      className="text-3xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      aria-label={`Analyze Population rankings across Africa`}
                    >
                      Rankings ↗
                    </button>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 font-mono tracking-wider">Nominal GDP</span>
                    {atlas.getObservations(entity.id, 'NY.GDP.MKTP.CD').length > 1 && (
                      <MicroSparkline 
                        data={atlas.getObservations(entity.id, 'NY.GDP.MKTP.CD').map(o => o.value).filter((v): v is number => v !== null)} 
                        width={44} 
                        height={14} 
                        color="#0284c7" 
                      />
                    )}
                  </div>
                  <div className="font-mono font-bold text-sm text-cyan-700 dark:text-cyan-300 tabular-nums">{formatGDP(gdp)}</div>
                  <div className="flex items-center justify-between gap-1 flex-wrap">
                    <DataSourceBadge entityId={entity.id} indicatorId="NY.GDP.MKTP.CD" />
                    <button
                      type="button"
                      onClick={() => onSelectIndicator ? onSelectIndicator('NY.GDP.MKTP.CD') : navigateObservatoryTab('analytics?indicator=NY.GDP.MKTP.CD')}
                      className="text-3xs font-mono font-semibold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                      aria-label={`Analyze Nominal GDP rankings across Africa`}
                    >
                      Rankings ↗
                    </button>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 font-mono tracking-wider">GDP Per Capita</span>
                  <div className="font-mono font-bold text-sm text-emerald-700 dark:text-emerald-300 tabular-nums">{formatCurrency(gdpPerCapita)}</div>
                  <div className="flex items-center justify-between gap-1 flex-wrap">
                    <span
                      className={`text-3xs font-mono ${
                        hasDerivedLiveGdpPc
                          ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                          : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                      title={
                        hasDerivedLiveGdpPc
                          ? `Recomputed from live session overrides (${[
                              popLiveDiff ? `Pop ${popLiveDiff.override.period}` : '',
                              gdpLiveDiff ? `GDP ${gdpLiveDiff.override.period}` : '',
                            ]
                              .filter(Boolean)
                              .join(' · ')})`
                          : 'Calculated from latest Nominal GDP and Population series'
                      }
                    >
                      {hasDerivedLiveGdpPc ? 'Live-Derived' : 'Calculated'}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigateObservatoryTab('map?metric=NY.GDP.PCAP.CD')}
                      className="text-3xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      aria-label={`View GDP Per Capita on continental map`}
                    >
                      Map ↗
                    </button>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 font-mono tracking-wider">Human Dev. (HDI)</span>
                  <div className="font-mono font-bold text-sm text-amber-700 dark:text-amber-300 tabular-nums">{formatHDI(hdi)}</div>
                  <div className="flex items-center justify-between gap-1 flex-wrap">
                    <span className="text-2xs font-sans font-semibold text-zinc-600 dark:text-zinc-300">
                      {hdiCat.label.split(' ')[0]} Development
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectIndicator ? onSelectIndicator('UNDP.HDI.INDEX') : navigateObservatoryTab('analytics?indicator=UNDP.HDI.INDEX')}
                      className="text-3xs font-mono font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      aria-label={`Analyze HDI rankings across Africa`}
                    >
                      Rankings ↗
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side: Prominent Country SVG Silhouette Plaque */}
            <div className="flex-shrink-0 flex items-center justify-center lg:justify-end">
              <CountrySilhouette entityId={entity.id} size="header" />
            </div>
          </div>

          {/* Detailed Country Header Metadata: Capital, Government, Independence, UN Member, Languages, Religion, Live Time & Temperature */}
          <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80">
            <CountryHeaderInfo entityId={entity.id} />
          </div>

          {offlineSummaryPack && language !== 'en' && (() => {
            const countryBrief = getOfflineCountrySummary(offlineSummaryPack, entity);
            if (!countryBrief) return null;
            return (
              <aside
                aria-label={countryBrief.headline}
                dir={isRTL ? 'rtl' : 'ltr'}
                lang={offlineSummaryPack.lang}
                className="mt-4 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/60 bg-white/80 dark:bg-zinc-900/70 p-3.5 space-y-1.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-2xs">
                  <span className="font-bold text-emerald-900 dark:text-emerald-300">
                    {countryBrief.headline}
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {offlineSummaryPack.badgeLabel} · {offlineSummaryPack.cachedHint}
                  </span>
                </div>
                <p className="text-zinc-800 dark:text-zinc-200 leading-relaxed">
                  {countryBrief.narrative}
                </p>
              </aside>
            );
          })()}

          {/* Inline Live Sync Feedback & Active Live Session Overrides Banner */}
          <LiveOverridesBanner
            diffs={countryDiffs}
            syncStatus={liveSync.status}
            onDismissStatus={liveSync.dismissMessage}
            onRevertDiffs={liveSync.revertDiffs}
            onNavigateTab={onNavigateTab}
          />

          {/* Quality Alerts Banner if applicable */}
          {qualityFlags.length > 0 && (
            <div className="mt-6 rounded-2xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/60 p-3.5 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                <span>
                  <strong>Data Reconciliation Note:</strong> {qualityFlags[0].description}
                </span>
              </div>
              <button
                type="button"
                onClick={() => selectTab('provenance')}
                className="text-amber-800 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100 font-semibold underline underline-offset-2 flex-shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
              >
                View Provenance Audit →
              </button>
            </div>
          )}
        </header>
      )}

      {/* Primary Consolidated 5-Section WAI-ARIA Tablist */}
      <div className="space-y-3 border-b border-zinc-200 dark:border-zinc-800 pb-3">
        <AtlasTabList<PrimaryGroup>
          ariaLabel="Country dossier primary sections"
          className="flex flex-wrap items-center gap-2"
          value={activeGroup}
          onChange={selectGroup}
          items={primaryGroups.map((group) => ({
            id: group.id,
            tabId: `country-group-tab-${group.id}`,
            controlsId: `country-group-panel-${group.id}`,
            icon: group.icon,
            label: group.label,
          }))}
          getTabClassName={(_item, isActive) =>
            `relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-semibold whitespace-nowrap cursor-pointer select-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
              isActive
                ? 'text-white dark:text-zinc-950 font-bold shadow-xs'
                : `${countryCalmClass} border border-zinc-200/80 dark:border-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:opacity-90`
            }`
          }
          renderActiveIndicator={() => (
            <m.div
              layoutId="countryDossierTabPill"
              className="absolute inset-0 rounded-xl bg-emerald-700 dark:bg-zinc-100 shadow-xs"
              transition={prefersReducedMotion ? { duration: 0 } : SPRING_TACTILE}
            />
          )}
          renderItem={({ item, activeIndicator }) => (
            <>
              {activeIndicator}
              <span className="relative z-10">{item.icon}</span>
              <span className="relative z-10">{item.label}</span>
            </>
          )}
        />

        {/* Contextual In-Panel Sub-Switcher for multi-view groups */}
        {activeGroupSubTabs.length > 1 && (
          <AtlasTabList<TabType>
            ariaLabel="Section sub-views"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-zinc-100/90 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800"
            value={activeTab}
            onChange={selectTab}
            items={activeGroupSubTabs.map((subId) => ({
              id: subId,
              tabId: `country-subtab-${subId}`,
              controlsId: `country-subpanel-${subId}`,
              icon: subTabMeta[subId].icon,
              label: subTabMeta[subId].label,
            }))}
            getTabClassName={(_item, isSelected) =>
              `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isSelected
                  ? 'bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-300 shadow-2xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`
            }
          />
        )}
      </div>

      {/* Tab Content Container with WAI-ARIA Tabpanel Role */}
      <div
        id={`country-group-panel-${activeGroup}`}
        role="tabpanel"
        aria-labelledby={`country-group-tab-${activeGroup}`}
      >
        <div
          id={`country-subpanel-${activeTab}`}
          role={activeGroupSubTabs.length > 1 ? 'tabpanel' : undefined}
          aria-labelledby={activeGroupSubTabs.length > 1 ? `country-subtab-${activeTab}` : undefined}
        >
      <AnimatedTabPanel tabKey={activeTab} className="density-section space-y-6">
        {/* TAB 1: OVERVIEW & KEY FACTS */}
        {activeTab === 'overview' && (
          <CountryOverviewTab
            entity={entity}
            pop={pop}
            gdp={gdp}
            gdpPerCapita={gdpPerCapita}
            hdi={hdi}
            hdiCatLabel={hdiCat.label}
            electricity={electricity}
            countryCalmClass={countryCalmClass}
            gdpSeries={gdpSeries}
            popSeries={popSeries}
            prefersReducedMotion={prefersReducedMotion}
            heritageSites={heritageSites}
            connectedObservatory={connectedObservatory}
            climateTeaserLabel={t('tab.climate', 'Climate & Ecology Profile')}
            onSelectTab={(tab) => selectTab(tab)}
            onSelectCountry={onSelectCountry}
            onNavigateObservatory={navigateObservatoryTab}
            onOpenCiteDossier={handleOpenCiteDossier}
          />
        )}

        {/* TAB 2: CLIMATE & ECOLOGY */}
        {activeTab === 'climate' && (
          <ClimateEcologySection entityId={entity.id} countryName={entity.name} />
        )}

        {/* SECONDARY COUNTRY DOSSIER TABS (Lazy-loaded chunk) */}
        {activeTab !== 'overview' && activeTab !== 'climate' && (
          <Suspense
            fallback={
              <div className="py-12 text-center text-xs font-mono text-zinc-500 motion-safe:animate-pulse">
                Loading {entity.name} dossier section…
              </div>
            }
          >
            <CountrySecondaryTabs
              activeTab={activeTab}
              entity={entity}
              countryCalmBg={countryCalmClass}
              gdpGrowth={gdpGrowth}
              inflation={inflation}
              debtGdp={debtGdp}
              life={life}
              literacy={literacy}
              electricity={electricity}
              ibrahimScore={ibrahimScore}
              peaceIndex={peaceIndex}
              gdpSeries={gdpSeries}
              prefersReducedMotion={prefersReducedMotion}
              mineralsProfile={mineralsProfile}
              tradeProfile={tradeProfile}
              heritageSites={heritageSites}
              subnationalUnits={subnationalUnits}
              media={media}
              onSelectIndicator={onSelectIndicator}
              onNavigateTab={onNavigateTab}
            />
          </Suspense>
        )}
      </AnimatedTabPanel>
        </div>
      </div>

      {/* 1-Page Printable Executive Country Factsheet Modal */}
      {showFactsheet && (
        <Suspense fallback={null}>
          <CountryFactsheetModal
            entityId={entity.id}
            isOpen={showFactsheet}
            onClose={() => setShowFactsheet(false)}
          />
        </Suspense>
      )}
    </section>
  );
};

export default CountryView;
