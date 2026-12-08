import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { m, useReducedMotion } from 'motion/react';
import { SPRING_TACTILE, AnimatedTabPanel } from '../utils/motion';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { CountryFlag } from '../components/CountryFlag';
import { CountrySilhouette } from '../components/CountrySilhouette';
import { CountryHeaderInfo } from '../components/CountryHeaderInfo';
import { ClimateEcologySection } from '../components/ClimateEcologySection';
import { MicroSparkline } from '../components/common/MicroSparkline';
import { DataSourceBadge } from '../components/DataSourceBadge';
import { ChartAccessibleTable } from '../components/common/ChartAccessibleTable';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { getRegionCalmColor, getCountryRegionTonalPalette } from '../data/unGeoschemeColors';
import { useTranslation } from '../i18n/LanguageContext';
import { getOfflineCountrySummary, useOfflineLanguageSummary } from '../i18n/offlineSummariesLoader';
import { useSavedEntities } from '../contexts/SavedEntitiesContext';
import { SAFE_EXTERNAL_LINK_PROPS } from '../data/externalLinksRegistry';
import { normalizeSearchText } from '../utils/textNormalize';
import { atlasModalStore } from '../stores/useAtlasModalStore';
import { navigateToAtlasRoute } from '../utils/urlRouting';
import {
  INITIAL_UNESCO_HERITAGE_SITES,
  ISO2_TO_ISO3_MAP,
  ensureUnescoHeritageSitesLoaded,
  subscribeUnescoHeritageSites
} from '../data/unescoHeritageRegistry';
import { PRE_COLONIAL_ENTITIES, ensureArchivalCartographyLoaded, subscribeArchivalCartography } from '../data/archivalCartographyData';
import {
  DETAILED_KINGDOMS_DATA,
  ensureDetailedKingdomsLoaded,
  subscribeDetailedKingdoms
} from '../data/preColonialKingdomsDetailed';
import {
  AFRICAN_EMBARKATION_PORTS,
  ensureSlaveVoyagesPortsLoaded,
  subscribeSlaveVoyagesPorts
} from '../data/slaveVoyagesPorts';
import { REGIONAL_ROUTE_FLOWS } from '../data/slaveVoyagesData';
import { AFRICAN_MOTHER_TONGUES, useMotherTonguesAudioLoaded } from '../data/motherTonguesAudioData';
import { AUTHENTIC_ETHNIC_TO_COUNTRY_MAP } from '../data/ethnicToCountryMap';
import { 
  formatPopulation, 
  formatGDP, 
  formatCurrency, 
  formatPercentage, 
  formatHDI, 
  formatHDICategory, 
  formatArea 
} from '../data/atlas-formatters';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid
} from 'recharts';
import { 
  Globe, 
  DollarSign, 
  Users, 
  HeartHandshake, 
  Zap, 
  ShieldCheck, 
  Landmark, 
  ExternalLink, 
  TrendingUp, 
  Layers, 
  Award, 
  AlertTriangle,
  Sparkles,
  BookOpen,
  Trees,
  Star,
  FileText,
  FileDown,
  ArrowUpRight,
  Volume2,
  ArrowLeft,
  Compass,
  Crown,
  Anchor,
  GitCompare,
  Dna
} from 'lucide-react';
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

const getEntitySearchAliases = (name: string, officialName: string): string[] => {
  const base = [normalizeSearchText(name), normalizeSearchText(officialName)].filter(Boolean);
  const joined = base.join(' ');
  const aliases = new Set(base);
  if (joined.includes('cote d')) aliases.add('ivory coast');
  if (joined.includes('cabo verde')) aliases.add('cape verde');
  if (joined.includes('gambia')) aliases.add('gambia');
  if (joined.includes('congo') && joined.includes('democratic')) {
    aliases.add('dr congo');
    aliases.add('drc');
  } else if (joined.includes('congo')) {
    aliases.add('congo');
  }
  if (joined.includes('eswatini')) aliases.add('swaziland');
  if (joined.includes('tanzania')) aliases.add('tanzania');
  return Array.from(aliases);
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
  const prefersReducedMotion = useReducedMotion();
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

  useEffect(() => {
    const bump = () => setObservatoryVersion(v => v + 1);
    const unsubUnesco = subscribeUnescoHeritageSites(bump);
    const unsubKingdoms = subscribeDetailedKingdoms(bump);
    const unsubPorts = subscribeSlaveVoyagesPorts(bump);
    const unsubArchival = subscribeArchivalCartography(bump);
    const unsubObs = atlas.subscribeObservations(bump);
    ensureUnescoHeritageSitesLoaded();
    ensureDetailedKingdomsLoaded();
    ensureSlaveVoyagesPortsLoaded();
    ensureArchivalCartographyLoaded();
    return () => {
      unsubUnesco();
      unsubKingdoms();
      unsubPorts();
      unsubArchival();
      unsubObs();
    };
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
  const countryCalmBg = getRegionCalmColor(entity.region);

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
    const aliases = getEntitySearchAliases(entity.name, entity.officialName);
    const matchesCountryString = (raw?: string) => {
      if (!raw) return false;
      const norm = normalizeSearchText(raw);
      return aliases.some(alias => alias.length >= 4 && norm.includes(alias));
    };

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

    const matchedKingdomIds = new Set<string>();
    const kingdoms: Array<{ id: string; name: string; period: string; capital: string }> = [];

    for (const k of PRE_COLONIAL_ENTITIES) {
      const detail = DETAILED_KINGDOMS_DATA[k.id];
      const matchesIso = detail?.modernIso3Codes?.includes(entity.id);
      const matchesName = k.modernCountries.some(c => matchesCountryString(c));
      if (matchesIso || matchesName) {
        matchedKingdomIds.add(k.id);
        kingdoms.push({ id: k.id, name: k.name, period: k.period, capital: k.capital });
      }
    }
    for (const detail of Object.values(DETAILED_KINGDOMS_DATA)) {
      if (matchedKingdomIds.has(detail.id)) continue;
      if (detail.modernIso3Codes?.includes(entity.id) || detail.modernCountries.some(c => matchesCountryString(c))) {
        matchedKingdomIds.add(detail.id);
        kingdoms.push({ id: detail.id, name: detail.name, period: detail.period, capital: detail.capital });
      }
    }

    const ports = AFRICAN_EMBARKATION_PORTS.filter(port => matchesCountryString(port.countryModern));
    const portRegions: string[] = Array.from(new Set(ports.map(p => p.region)));
    const totalPortEmbarkations = ports.reduce((acc, p) => acc + (p.estimatedEmbarkations || 0), 0);
    const matchingRouteFlows = REGIONAL_ROUTE_FLOWS.filter(
      flow => portRegions.includes(flow.sourceRegion) || (portRegions.includes('Southeast Africa') && flow.sourceRegion.startsWith('Southeast Africa'))
    );

    const motherTongues = Object.values(AFRICAN_MOTHER_TONGUES).filter(entry =>
      matchesCountryString(entry.country)
    );

    const normName = normalizeSearchText(entity.name);
    const normOfficial = normalizeSearchText(entity.officialName);
    const ethnicGroupSet = new Set<string>();
    const ethnicGroups: string[] = [];
    for (const [slug, mappedCountry] of Object.entries(AUTHENTIC_ETHNIC_TO_COUNTRY_MAP)) {
      const normMapped = normalizeSearchText(mappedCountry);
      const isMatch =
        normMapped === normName ||
        normMapped === normOfficial ||
        (entity.id === 'COD' && normMapped === 'dr congo') ||
        (entity.id === 'COG' && normMapped === 'republic of the congo') ||
        (entity.id === 'CIV' && normMapped === 'cote d ivoire') ||
        (entity.id === 'CPV' && normMapped === 'cape verde') ||
        (entity.id === 'SWZ' && (normMapped === 'eswatini' || normMapped === 'swaziland')) ||
        (entity.id === 'GMB' && (normMapped === 'gambia' || normMapped === 'the gambia')) ||
        (entity.id === 'STP' && normMapped === 'sao tome and principe');
      if (!isMatch) continue;
      const cleanLabel = slug
        .replace(/[-_]+/g, ' ')
        .trim()
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
      const dedupeKey = normalizeSearchText(cleanLabel);
      if (cleanLabel && !ethnicGroupSet.has(dedupeKey)) {
        ethnicGroupSet.add(dedupeKey);
        ethnicGroups.push(cleanLabel);
      }
    }

    const peerId = entity.borders?.[0] || (entity.id === 'NGA' ? 'GHA' : 'NGA');
    const peerEntity = atlas.getEntity(peerId);

    return {
      unescoMatches,
      kingdoms,
      ports,
      portRegions,
      totalPortEmbarkations,
      matchingRouteFlows,
      motherTongues,
      ethnicGroups,
      peerId,
      peerName: peerEntity?.name || peerId,
    };
  }, [entity.id, entity.name, entity.officialName, entity.borders, observatoryVersion, motherTonguesLoaded]);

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
          className="relative md:sticky md:top-16 z-20 rounded-2xl border bg-white/95 dark:bg-zinc-950/95 px-4 py-3 shadow-xs backdrop-blur-md transition-colors"
          style={{
            borderColor: regionPalette.atlasBorder,
          }}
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
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 font-mono tabular-nums truncate">
                  {entity.id} / {entity.iso2} · {entity.region} · Pop {formatPopulation(pop)} · GDP {formatGDP(gdp)} · HDI {formatHDI(hdi)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {qualityFlags.length > 0 && activeTab !== 'provenance' && (
                <button
                  type="button"
                  onClick={() => selectTab('provenance')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/70 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-[11px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>Audit Note</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowFactsheet(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-300 dark:hover:border-emerald-700 text-zinc-700 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-emerald-400 text-[11px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Export 1-Page Executive Factsheet Brief"
              >
                <FileText className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>Factsheet</span>
              </button>
              <button
                type="button"
                onClick={() => exportCountryIntelligenceBriefingPDF(entity)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800/70 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/60 text-[11px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Download 2-Page Intelligence Dossier (PDF)"
              >
                <FileText className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                <span>PDF</span>
              </button>
              <button
                type="button"
                onClick={() => exportCountryDossierBibTeX(entity)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:text-amber-700 dark:hover:text-amber-400 text-[11px] font-mono font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Download BibTeX citation (.bib)"
              >
                .bib
              </button>
              <button
                type="button"
                onClick={() => exportCountryDossierRIS(entity)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:text-purple-700 dark:hover:text-purple-400 text-[11px] font-mono font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Download RIS reference (.ris)"
              >
                .ris
              </button>
              <button
                type="button"
                onClick={() => selectTab('overview')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-[11px] font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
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
          className="density-card relative rounded-3xl p-6 md:p-8 shadow-sm overflow-hidden transition-all duration-300"
          style={{
            background: `linear-gradient(135deg, ${regionPalette.gradientStart} 0%, ${regionPalette.gradientMid} 48%, ${regionPalette.gradientEnd} 100%)`,
            borderColor: regionPalette.atlasBorder,
            borderWidth: '1px'
          }}
        >
          {/* Subtle Ambient Regional Radial Glow in top-left */}
          <div 
            className="pointer-events-none absolute -top-28 -left-28 w-96 h-96 rounded-full blur-3xl opacity-30"
            style={{ background: regionPalette.ambientAura }}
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
                      <span>1-Page Factsheet</span>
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
                      <span>Cite / Export Dossier</span>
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
                        <span className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300">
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
                    <span className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400 font-mono tracking-wider">Population</span>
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
                      className="text-[10px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      aria-label={`Analyze Population rankings across Africa`}
                    >
                      Rankings ↗
                    </button>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400 font-mono tracking-wider">Nominal GDP</span>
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
                      className="text-[10px] font-mono font-semibold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                      aria-label={`Analyze Nominal GDP rankings across Africa`}
                    >
                      Rankings ↗
                    </button>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400 font-mono tracking-wider">GDP Per Capita</span>
                  <div className="font-mono font-bold text-sm text-emerald-700 dark:text-emerald-300 tabular-nums">{formatCurrency(gdpPerCapita)}</div>
                  <div className="flex items-center justify-between gap-1 flex-wrap">
                    <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono">Calculated</span>
                    <button
                      type="button"
                      onClick={() => navigateObservatoryTab('map?metric=NY.GDP.PCAP.CD')}
                      className="text-[10px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                      aria-label={`View GDP Per Capita on continental map`}
                    >
                      Map ↗
                    </button>
                  </div>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase font-bold text-zinc-500 dark:text-zinc-400 font-mono tracking-wider">Human Dev. (HDI)</span>
                  <div className="font-mono font-bold text-sm text-amber-700 dark:text-amber-300 tabular-nums">{formatHDI(hdi)}</div>
                  <div className="flex items-center justify-between gap-1 flex-wrap">
                    <span className="text-[11px] font-sans font-semibold text-zinc-600 dark:text-zinc-300">
                      {hdiCat.label.split(' ')[0]} Development
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectIndicator ? onSelectIndicator('UNDP.HDI.INDEX') : navigateObservatoryTab('analytics?indicator=UNDP.HDI.INDEX')}
                      className="text-[10px] font-mono font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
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
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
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

          {/* Active Live Session Overrides Banner (if any for this country) */}
          {(() => {
            const countryDiffs = atlas.getLiveObservationDiffs().filter((d) => d.override.entityId === entity.id);
            if (countryDiffs.length === 0) return null;
            return (
              <div className="mt-4 rounded-2xl border border-emerald-300/80 dark:border-emerald-800/70 bg-emerald-50/85 dark:bg-emerald-950/50 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="text-emerald-900 dark:text-emerald-200 font-sans">
                  <strong className="font-semibold">Active Live Session Overrides ({countryDiffs.length}):</strong>{' '}
                  <span className="font-mono tabular-nums">
                    {countryDiffs.slice(0, 2).map((d) => `${d.override.indicatorId} (${d.override.period})`).join(' · ')}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {countryDiffs.length === 1 && (
                    <button
                      type="button"
                      onClick={() => atlas.revertLiveObservation(countryDiffs[0].override.entityId, countryDiffs[0].override.indicatorId, countryDiffs[0].override.period)}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      Revert Override
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigateObservatoryTab('provenance')}
                    className="text-emerald-800 dark:text-emerald-300 font-semibold underline underline-offset-2 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    Inspect Diffs →
                  </button>
                </div>
              </div>
            );
          })()}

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
                : 'border border-zinc-200/80 dark:border-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:opacity-90'
            }`
          }
          getTabStyle={(_item, isActive) => (!isActive ? { backgroundColor: countryCalmBg } : undefined)}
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
          <div className="density-grid grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: General Facts Card */}
            <div className="lg:col-span-6 density-section space-y-6">
              {/* Why This Nation Matters: Executive Strategic Insight */}
              <div 
                className="density-card rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-3 shadow-xs transition-colors"
                style={{ backgroundColor: countryCalmBg }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Macroeconomic & Regional Role
                  </span>
                  <span className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400">Harmonized 2024</span>
                </div>
                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 font-display">
                  Why {entity.name} Matters in Pan-African Growth
                </h2>
                <p className="density-prose text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  As a leading constituent of {entity.region}, {entity.name} accounts for an estimated {formatPopulation(pop)} population and {formatGDP(gdp)} in economic output. With membership in {entity.blocs.join(', ')}, the nation plays a central role in regional trade corridors, infrastructure harmonization, and continental workforce dynamics.
                </p>
                <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-zinc-700 dark:text-zinc-300 tabular-nums">
                  <span>Capita: <strong className="text-zinc-900 dark:text-zinc-100">{formatCurrency(gdpPerCapita)}</strong></span>
                  <span aria-hidden="true" className="text-zinc-400">·</span>
                  <span>HDI: <strong className="text-zinc-900 dark:text-zinc-100">{formatHDI(hdi)} ({hdiCat.label.split(' ')[0]})</strong></span>
                  <span aria-hidden="true" className="text-zinc-400">·</span>
                  <span>Grid: <strong className="text-zinc-900 dark:text-zinc-100">{formatPercentage(electricity)}</strong></span>
                </div>
              </div>

              {/* Climate Teaser Banner in Overview */}
              <button
                type="button"
                onClick={() => selectTab('climate')}
                className="w-full text-left rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-white/95 dark:bg-zinc-900/90 p-4 flex items-center justify-between gap-4 cursor-pointer hover:border-emerald-300 dark:hover:border-emerald-700 shadow-xs transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                    <Trees className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider font-mono">
                      {t('tab.climate', 'Climate & Ecology Profile')}
                    </h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300">
                      12-Month Cycles, Live Weather, Vulnerability Matrix &amp; Resilience
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 group-hover:translate-x-1 transition-transform flex items-center gap-1 font-mono shrink-0">
                  Explore →
                </span>
              </button>

              <div 
                className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors"
                style={{ backgroundColor: countryCalmBg }}
              >
                <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2 border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
                  <Globe className="w-4 h-4 text-emerald-500" /> Geographic & National Profile
                </h2>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-zinc-600 dark:text-zinc-400 font-medium">Capital City</span>
                    <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">{entity.capital}</div>
                  </div>
                  <div>
                    <span className="text-zinc-600 dark:text-zinc-400 font-medium">Land Area</span>
                    <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">{formatArea(entity.landAreaKm2)}</div>
                  </div>
                  <div>
                    <span className="text-zinc-600 dark:text-zinc-400 font-medium">Currency</span>
                    <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">
                      {entity.currency.name} ({entity.currency.code}, {entity.currency.symbol})
                    </div>
                  </div>
                  <div>
                    <span className="text-zinc-600 dark:text-zinc-400 font-medium">Income Classification</span>
                    <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">
                      {entity.incomeLevel} • {entity.geographicType}
                    </div>
                  </div>
                  <div>
                    <span className="text-zinc-600 dark:text-zinc-400 font-medium">Official Languages</span>
                    <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">
                      {entity.languages.official.join(', ')}
                    </div>
                  </div>
                  <div>
                    <span className="text-zinc-600 dark:text-zinc-400 font-medium">Government Form</span>
                    <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">{entity.governmentType}</div>
                  </div>
                </div>

                {/* Bordering Nations */}
                <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800">
                  <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">Land Borders ({(entity.borders || []).length}):</span>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {entity.borders && entity.borders.length > 0 ? (
                      entity.borders.map(borderId => {
                        const borderEntity = atlas.getEntity(borderId);
                        return (
                          <button
                            key={borderId}
                            onClick={() => onSelectCountry(borderId)}
                            className="flex items-center gap-1.5 bg-white/80 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs px-2.5 py-1 rounded-lg border border-zinc-200/80 dark:border-zinc-700 transition-colors cursor-pointer shadow-xs"
                          >
                            <CountryFlag entityId={borderId} size="xs" />
                            <span>{borderEntity?.name || borderId}</span>
                          </button>
                        );
                      })
                    ) : (
                      <span className="text-xs text-zinc-600 dark:text-zinc-400 italic">No land borders or regional insular state</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Economic Drivers & Facts */}
              <div 
                className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors"
                style={{ backgroundColor: countryCalmBg }}
              >
                <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2 border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
                  <Award className="w-4 h-4 text-amber-500" /> Strategic Commodities & Exports
                </h2>
                <div className="space-y-3">
                  <div>
                    <span className="text-xs text-zinc-600 dark:text-zinc-400">Key Export Commodities</span>
                    <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 mt-1 leading-relaxed">
                      {Array.isArray(entity.facts.majorExports)
                        ? entity.facts.majorExports.join(' · ')
                        : 'Petroleum · Mineral ores · Agricultural produce'}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800">
                    <span className="text-xs text-zinc-600 dark:text-zinc-400">Major Trading Partners</span>
                    <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mt-1 leading-relaxed">
                      {Array.isArray(entity.facts.majorTradingPartners)
                        ? entity.facts.majorTradingPartners.join(' · ')
                        : 'African Union · EU · Global Partners'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: GDP Trajectory Preview Chart */}
            <div className="lg:col-span-6 density-section space-y-6">
              <div 
                className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors"
                style={{ backgroundColor: countryCalmBg }}
              >
                <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
                  <div>
                    <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-cyan-500" /> Gross Domestic Product Trajectory
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Nominal GDP in USD Billions (2015-2024)</p>
                  </div>
                  <DataSourceBadge entityId={entity.id} indicatorId="NY.GDP.MKTP.CD" />
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={gdpSeries}>
                      <defs>
                        <linearGradient id="gdpGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" className="dark:stroke-zinc-800" />
                      <XAxis dataKey="year" stroke="#71717a" textAnchor="middle" fontSize={11} />
                      <YAxis stroke="#71717a" fontSize={11} tickFormatter={v => `$${v}B`} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '0.75rem', color: '#f4f4f5' }}
                        formatter={(val: unknown) => [val !== null && val !== undefined && Number.isFinite(Number(val)) ? `$${Number(val).toFixed(2)} Billion` : '—', 'Nominal GDP']}
                      />
                      <Area type="monotone" dataKey="gdp" stroke="#06b6d4" strokeWidth={2.5} fill="url(#gdpGrad)" isAnimationActive={!prefersReducedMotion} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <ChartAccessibleTable
                  caption={`${entity.name} nominal GDP trajectory in USD billions`}
                  headers={['Year', 'Nominal GDP (USD Billions)', 'Real Growth (%)']}
                  rows={gdpSeries.map(d => [d.year, d.gdp !== null ? d.gdp.toFixed(2) : '—', d.growth !== null ? d.growth.toFixed(2) : '—'])}
                />
              </div>

              {/* Population Trajectory Chart */}
              <div 
                className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors"
                style={{ backgroundColor: countryCalmBg }}
              >
                <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
                  <div>
                    <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      <Users className="w-4 h-4 text-emerald-500" /> Population Expansion
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Total Population in Millions (2015-2024)</p>
                  </div>
                  <DataSourceBadge entityId={entity.id} indicatorId="SP.POP.TOTL" />
                </div>

                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={popSeries}>
                      <defs>
                        <linearGradient id="popGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" className="dark:stroke-zinc-800" />
                      <XAxis dataKey="year" stroke="#71717a" fontSize={11} />
                      <YAxis stroke="#71717a" fontSize={11} tickFormatter={v => `${v}M`} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '0.75rem', color: '#f4f4f5' }}
                        formatter={(val: any) => [`${Number(val).toFixed(2)} Million`, 'Population']}
                      />
                      <Area type="monotone" dataKey="population" stroke="#10b981" strokeWidth={2.5} fill="url(#popGrad)" isAnimationActive={!prefersReducedMotion} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <ChartAccessibleTable
                  caption={`${entity.name} population expansion in millions`}
                  headers={['Year', 'Population (Millions)']}
                  rows={popSeries.map(d => [d.year, d.population])}
                />
              </div>
            </div>

            {/* Full-Width Connected Observatory Records */}
            <div className="lg:col-span-12">
              <div
                className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 md:p-6 space-y-4 shadow-xs transition-colors"
                style={{ backgroundColor: countryCalmBg }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
                  <div>
                    <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                      <Compass className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Connected Observatory Records</span>
                    </h2>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                      Cross-module historical, heritage, maritime, and linguistic records linked to {entity.name}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigateObservatoryTab(`compare?countries=${entity.id},${connectedObservatory.peerId}`)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-300 dark:hover:border-emerald-700 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      <GitCompare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Compare with {connectedObservatory.peerName}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenCiteDossier}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Cite / Export Dossier</span>
                    </button>
                  </div>
                </div>

                <div className="density-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                  {/* 1. UNESCO Heritage */}
                  <div className="density-card-sm rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                        <Landmark className="w-3.5 h-3.5" />
                        <span>UNESCO Heritage</span>
                      </div>
                      {connectedObservatory.unescoMatches.length > 0 ? (
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {connectedObservatory.unescoMatches.length} documented property{connectedObservatory.unescoMatches.length === 1 ? '' : 'ies'}
                          </div>
                          <div className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                            {connectedObservatory.unescoMatches.slice(0, 2).map(s => s.name).join(' · ')}
                          </div>
                        </div>
                      ) : heritageSites.length > 0 ? (
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {heritageSites.length} curated heritage site{heritageSites.length === 1 ? '' : 's'}
                          </div>
                          <div className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                            {heritageSites.slice(0, 2).map(s => s.name).join(' · ')}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-600 dark:text-zinc-400">
                          Explore continental UNESCO Cultural &amp; Natural inscriptions archive.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const firstWhcId = connectedObservatory.unescoMatches[0]?.id;
                        navigateObservatoryTab(firstWhcId ? `heritage?id=${firstWhcId}` : 'heritage');
                      }}
                      className="inline-flex items-center justify-between text-xs font-semibold text-purple-700 dark:text-purple-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
                    >
                      <span>Open Heritage Archive</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* 2. Pre-Colonial Kingdoms */}
                  <div className="density-card-sm rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                        <Crown className="w-3.5 h-3.5" />
                        <span>Pre-Colonial Polities</span>
                      </div>
                      {connectedObservatory.kingdoms.length > 0 ? (
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap gap-1.5">
                            {connectedObservatory.kingdoms.slice(0, 3).map((k) => (
                              <button
                                key={k.id}
                                type="button"
                                onClick={() => navigateObservatoryTab(`archival-cartography?tab=kingdoms&kingdom=${k.id}`)}
                                className="text-left text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline cursor-pointer"
                              >
                                {k.name}
                              </button>
                            ))}
                          </div>
                          <div className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                            {connectedObservatory.kingdoms[0].period} · Capital {connectedObservatory.kingdoms[0].capital}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-600 dark:text-zinc-400">
                          Inspect 1688–1851 copperplate cartography &amp; pre-colonial state matrices.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const firstK = connectedObservatory.kingdoms[0]?.id;
                        navigateObservatoryTab(
                          firstK ? `archival-cartography?tab=kingdoms&kingdom=${firstK}` : 'archival-cartography'
                        );
                      }}
                      className="inline-flex items-center justify-between text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
                    >
                      <span>Open Archival Cartography</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* 3. SlaveVoyages Maritime Ports & Flows */}
                  <div className="density-card-sm rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                        <Anchor className="w-3.5 h-3.5" />
                        <span>Middle Passage Ports</span>
                      </div>
                      {connectedObservatory.ports.length > 0 ? (
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {connectedObservatory.ports.length} coastal enclave{connectedObservatory.ports.length === 1 ? '' : 's'} · {connectedObservatory.portRegions.join(' / ')}
                          </div>
                          <div className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                            {connectedObservatory.ports.slice(0, 3).map(p => p.name).join(' · ')}
                            {connectedObservatory.totalPortEmbarkations > 0
                              ? ` · ~${connectedObservatory.totalPortEmbarkations.toLocaleString()} est. embarkations`
                              : ''}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-600 dark:text-zinc-400">
                          Explore 36,108 documented voyages &amp; 47 African coastal embarkation enclaves.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const firstPort = connectedObservatory.ports[0]?.id;
                        navigateObservatoryTab(
                          firstPort ? `slave-trade?subtab=ports&port=${encodeURIComponent(firstPort)}` : 'slave-trade'
                        );
                      }}
                      className="inline-flex items-center justify-between text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
                    >
                      <span>Open Voyages Observatory</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* 4. Mother Tongues Audio Clips */}
                  <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Mother Tongue Audio</span>
                      </div>
                      {connectedObservatory.motherTongues.length > 0 ? (
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {connectedObservatory.motherTongues.map(m => `${m.language} (${m.autonym})`).slice(0, 2).join(' · ')}
                          </div>
                          <div className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                            {connectedObservatory.motherTongues[0].family} · &ldquo;{connectedObservatory.motherTongues[0].greetingText}&rdquo;
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-600 dark:text-zinc-400">
                          Listen to 18 documented African mother-tongue waveforms &amp; phonetic typologies.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const firstLangId = connectedObservatory.motherTongues[0]?.id;
                        navigateObservatoryTab(firstLangId ? `languages?lang=${firstLangId}` : 'languages');
                      }}
                      className="inline-flex items-center justify-between text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
                    >
                      <span>Open Languages &amp; Audio</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* 5. Ethnographic Groups & Ancestral Tree */}
                  <div className="rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/80 p-4 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                        <Dna className="w-3.5 h-3.5" />
                        <span>Ethnic Lineages</span>
                      </div>
                      {connectedObservatory.ethnicGroups.length > 0 ? (
                        <div className="space-y-1">
                          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {connectedObservatory.ethnicGroups.length} mapped group{connectedObservatory.ethnicGroups.length === 1 ? '' : 's'}
                          </div>
                          <div className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                            {connectedObservatory.ethnicGroups.slice(0, 4).join(' · ')}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-600 dark:text-zinc-400">
                          Inspect 310+ documented African ethnic groups &amp; phylogenetic cladograms.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const firstGroup = connectedObservatory.ethnicGroups[0];
                        navigateObservatoryTab(
                          firstGroup ? `ethnic-tree?group=${encodeURIComponent(firstGroup)}` : 'ethnic-tree'
                        );
                      }}
                      className="inline-flex items-center justify-between text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
                    >
                      <span>Open Ethnic Tree</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CLIMATE & ECOLOGY */}
        {activeTab === 'climate' && (
          <ClimateEcologySection entityId={entity.id} countryName={entity.name} />
        )}

        {/* SECONDARY COUNTRY DOSSIER TABS (Lazy-loaded chunk) */}
        {activeTab !== 'overview' && activeTab !== 'climate' && (
          <Suspense
            fallback={
              <div className="py-12 text-center text-xs font-mono text-zinc-500 animate-pulse">
                Loading {entity.name} dossier section…
              </div>
            }
          >
            <CountrySecondaryTabs
              activeTab={activeTab}
              entity={entity}
              countryCalmBg={countryCalmBg}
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
