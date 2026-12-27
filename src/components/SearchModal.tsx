import React, { useState, useEffect, useRef, useMemo } from 'react';
import { atlas } from '../data/atlas-store';
import type { AtlasEntity, IndicatorDefinition, AfriataAdmin1 } from '../data/types';
import {
  ensureSlaveTradeIllustrationsHydrated,
  subscribeSlaveTradeIllustrations,
} from '../data/slaveTradeIllustrations';
import type { SlaveTradeIllustration } from '../data/slaveTradeIllustrations';
import {
  ensureCastasArchiveLoaded,
  subscribeCastasArchive,
} from '../data/castasArchive';
import type { CastasArchivalItem } from '../data/castasArchive';
import type { ResearchReport } from '../data/reportsData';
import { useSavedEntities } from '../contexts/SavedEntitiesContext';
import { useTOr, useOptionalTranslation } from '../i18n/LanguageContext';
import { AtlasDialog } from './common/AtlasDialog';
import { normalizeSearchText } from '../utils/textNormalize';
import { navigateToAtlasRoute } from '../utils/urlRouting';
import { isImeComposingEvent } from '../hooks/panZoomCore';
import {
  ensureArchivalCartographyLoaded,
  subscribeArchivalCartography,
} from '../data/archivalCartographyData';
import type { PreColonialEntity } from '../data/archivalCartographyData';
import {
  ensureDetailedKingdomsLoaded,
  subscribeDetailedKingdoms,
} from '../data/preColonialKingdomsDetailed';
import type { KingdomDetailedRecord, ToponymConcordanceItem } from '../data/preColonialKingdomsDetailed';
import {
  INITIAL_UNESCO_HERITAGE_SITES,
  ensureUnescoHeritageSitesLoaded,
  subscribeUnescoHeritageSites,
} from '../data/unescoHeritageRegistry';
import {
  ensureMotherTonguesAudioLoaded,
  subscribeMotherTonguesAudio,
} from '../data/motherTonguesAudioData';
import type { MotherTongueEntry } from '../data/motherTonguesAudioData';
import type { WorkingPaperEntry } from '../data/methodologyDossierData';
import { atlasModalStore } from '../stores/useAtlasModalStore';
import {
  ensureEthnicTreeDataLoaded,
  subscribeEthnicTreeData,
} from '../data/ethnicTreeData';
import type { EthnicNode } from '../data/ethnicTreeData';
import {
  ensureSlaveVoyagesPortsLoaded,
  subscribeSlaveVoyagesPorts,
} from '../data/slaveVoyagesPorts';
import type { AfricanEmbarkationPort } from '../data/slaveVoyagesPorts';
import {
  ensureWikipediaBlocAtlasLoaded,
  subscribeWikipediaBlocAtlas,
} from '../data/wikipediaBlocAtlas';
import {
  ensureEntityBlocsLoaded,
  subscribeEntityBlocs,
} from '../data/entityBlocs';
import {
  ensureWikipediaRegionalAtlasLoaded,
  subscribeWikipediaRegionalAtlas,
} from '../data/wikipediaRegionalAtlas';
import {
  ensureAfriataGeographyLoaded,
  subscribeAfriataGeography,
} from '../data/afriataGeographyData';
import {
  ensureCriticalMineralsLoaded,
  subscribeCriticalMinerals,
} from '../data/criticalMineralsData';
import {
  ensureAkpRegistry241Loaded,
  subscribeAkpRegistry241,
} from '../data/akpRegistry241';
import type { AkpDatasetRecord } from '../data/akpRegistry241';
import {
  ensureRegionalSpecializedAtlasLoaded,
  subscribeRegionalSpecializedAtlas,
} from '../data/regionalSpecializedAtlas';
import {
  ensureAfcftaSimulatorDataLoaded,
  subscribeAfcftaSimulatorData,
} from '../data/afcftaSimulatorData';
import type {
  IndexedHeritageRecord,
  SearchBlocRecord,
  SearchCorridorRecord,
  SearchItemType,
  SearchMineralRecord,
  SearchPowerPoolRecord,
  SearchRegionRecord,
} from './search/searchIndexBuilder';
import {
  Search,
  Globe,
  Landmark,
  TrendingUp,
  X,
  Sparkles,
  Image as ImageIcon,
  FileText,
  Crown,
  Volume2,
  Users,
  Anchor,
  Building2,
  Compass,
  MapPin,
  Gem,
  Database,
  Route,
  type LucideIcon,
} from 'lucide-react';
import { importWithRetry } from '../utils/lazyWithRetry';
import { subscribeMany } from '../utils/lazyDataLoader';
import {
  ALLOWED_KINDS_BY_CATEGORY,
  APP_COMMAND_REGISTRY,
  SEARCH_CATEGORY_BUTTONS,
  type AppCommandItem,
  type SearchCategory,
  type SearchCategoryButtonSpec,
} from './search/searchCategoryConfig';
import { SearchResultsList } from './search/SearchResultsList';

export { APP_COMMAND_REGISTRY, type AppCommandItem };

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCountry: (entityId: string) => void;
  onSelectIndicator: (indicatorId: string) => void;
  onSelectTab?: (tab: string) => void;
  onToggleTheme?: () => void;
}

const CATEGORY_ICON_MAP: Record<NonNullable<SearchCategoryButtonSpec['iconName']>, LucideIcon> = {
  Sparkles,
  Globe,
  MapPin,
  Building2,
  Compass,
  Route,
  Gem,
  Database,
  Crown,
  Users,
  Anchor,
  Landmark,
  Volume2,
  FileText,
  Image: ImageIcon,
  TrendingUp,
};

type SearchIndexBuilderModule = typeof import('./search/searchIndexBuilder');
let loadedIndexBuilder: SearchIndexBuilderModule | null = null;

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectCountry,
  onSelectIndicator,
  onSelectTab,
  onToggleTheme,
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SearchCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lazyDataVersion, setLazyDataVersion] = useState(0);
  const [indexBuilderReady, setIndexBuilderReady] = useState(() => Boolean(loadedIndexBuilder));
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const { addRecentSearch } = useSavedEntities();
  const tOr = useTOr();
  const activeLanguage = useOptionalTranslation()?.language ?? 'en';

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setSelectedCategory('all');
      return;
    }
    let cancelled = false;
    if (!loadedIndexBuilder) {
      void importWithRetry(() => import('./search/searchIndexBuilder'), 2, 300)
        .then((mod) => {
          loadedIndexBuilder = mod;
          if (!cancelled) {
            setIndexBuilderReady(true);
          }
        })
        .catch((err) => {
          console.debug('[SearchModal] Deferred search index preload skipped:', err?.message || err);
        });
    } else if (!indexBuilderReady) {
      setIndexBuilderReady(true);
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 50);
    setSelectedIndex(0);
    const bump = () => setLazyDataVersion((v) => v + 1);
    const unsubLazyDatasets = subscribeMany(
      [
        subscribeSlaveTradeIllustrations,
        subscribeCastasArchive,
        subscribeDetailedKingdoms,
        subscribeArchivalCartography,
        subscribeUnescoHeritageSites,
        subscribeMotherTonguesAudio,
        subscribeEthnicTreeData,
        subscribeSlaveVoyagesPorts,
        (cb) => atlas.subscribeExtendedCatalog(cb),
        subscribeWikipediaBlocAtlas,
        subscribeEntityBlocs,
        subscribeWikipediaRegionalAtlas,
        subscribeAfriataGeography,
        subscribeCriticalMinerals,
        subscribeAkpRegistry241,
        subscribeRegionalSpecializedAtlas,
        subscribeAfcftaSimulatorData,
      ],
      bump
    );
    ensureAfriataGeographyLoaded();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      unsubLazyDatasets();
    };
  }, [isOpen, indexBuilderReady]);

  useEffect(() => {
    if (!isOpen) return;
    const hasQuery = query.trim().length >= 2;
    if (selectedCategory === 'indicators' || selectedCategory === 'all' || hasQuery) {
      void atlas.ensureExtendedCatalogLoaded();
    }
    if (selectedCategory === 'admin1' || query.trim().length >= 3) {
      ensureAfriataGeographyLoaded();
    }
    if (selectedCategory === 'blocs' || hasQuery) {
      ensureWikipediaBlocAtlasLoaded();
      void ensureEntityBlocsLoaded();
    }
    if (selectedCategory === 'regions' || selectedCategory === 'corridors' || hasQuery) {
      ensureWikipediaRegionalAtlasLoaded();
      void ensureRegionalSpecializedAtlasLoaded();
      void ensureAfcftaSimulatorDataLoaded();
    }
    if (selectedCategory === 'minerals' || hasQuery) {
      void ensureCriticalMineralsLoaded();
    }
    if (selectedCategory === 'datasets' || hasQuery) {
      void ensureAkpRegistry241Loaded();
    }
    if (selectedCategory === 'iconography' || hasQuery) {
      ensureSlaveTradeIllustrationsHydrated();
    }
    if (selectedCategory === 'iconography' || selectedCategory === 'all' || hasQuery) {
      ensureCastasArchiveLoaded();
    }
    if (selectedCategory === 'kingdoms' || selectedCategory === 'corridors' || selectedCategory === 'all' || hasQuery) {
      ensureArchivalCartographyLoaded();
    }
    if (selectedCategory === 'kingdoms' || selectedCategory === 'toponyms' || selectedCategory === 'corridors' || hasQuery) {
      ensureDetailedKingdomsLoaded();
    }
    if (selectedCategory === 'heritage' || selectedCategory === 'all' || hasQuery) {
      ensureUnescoHeritageSitesLoaded();
    }
    if (selectedCategory === 'languages' || selectedCategory === 'all' || hasQuery) {
      ensureMotherTonguesAudioLoaded();
    }
    if (selectedCategory === 'ethnicities' || hasQuery) {
      ensureEthnicTreeDataLoaded();
    }
    if (selectedCategory === 'ports' || hasQuery) {
      ensureSlaveVoyagesPortsLoaded();
    }
  }, [isOpen, selectedCategory, query]);

  const rawTrimmed = query.trim();
  const isCommandPrefix = rawTrimmed.startsWith('>');
  const normalizedQuery = normalizeSearchText(isCommandPrefix ? rawTrimmed.slice(1) : rawTrimmed);
  const q = normalizedQuery;

  const resolvedCommandRegistry = useMemo(() => {
    const connectorCount = atlas.getTotalApiConnectorCount();
    const unescoCount = INITIAL_UNESCO_HERITAGE_SITES.length > 0 ? INITIAL_UNESCO_HERITAGE_SITES.length : 156;
    return APP_COMMAND_REGISTRY.map((cmd) => {
      if (cmd.id === 'cmd-provenance') {
        return {
          ...cmd,
          subtitle: `Cryptographic dataset hashes & ${connectorCount} multilateral API connectors`,
        };
      }
      if (cmd.id === 'cmd-heritage') {
        return {
          ...cmd,
          subtitle: `${unescoCount} Africa & Arab States cultural, natural, mixed and in-danger monuments`,
        };
      }
      return cmd;
    });
  }, [lazyDataVersion]);

  const searchState = useMemo(() => {
    if (!isOpen || !indexBuilderReady || !loadedIndexBuilder) {
      return null;
    }
    const snapshots = loadedIndexBuilder.buildSearchDatasetSnapshots();
    const bundle = loadedIndexBuilder.buildUnifiedSearchIndex(resolvedCommandRegistry, snapshots, activeLanguage);
    return { mod: loadedIndexBuilder, snapshots, bundle };
  }, [isOpen, indexBuilderReady, lazyDataVersion, resolvedCommandRegistry, activeLanguage]);

  const groupedResults = useMemo(() => {
    if (!searchState) {
      const fallbackEntities = !q
        ? (selectedCategory === 'all' || selectedCategory === 'countries' ? atlas.getAllEntities().slice(0, 6) : [])
        : (selectedCategory === 'all' || selectedCategory === 'countries'
            ? atlas.getAllEntities().filter((e) =>
                normalizeSearchText(`${e.name} ${e.id} ${e.capital}`).includes(q)
              ).slice(0, 6)
            : []);
      const fallbackCommands = !q
        ? (selectedCategory === 'all' || selectedCategory === 'commands' ? resolvedCommandRegistry.slice(0, 4) : [])
        : (selectedCategory === 'all' || selectedCategory === 'commands'
            ? resolvedCommandRegistry.filter((c) =>
                normalizeSearchText(`${c.title} ${c.subtitle} ${c.keywords.join(' ')}`).includes(q)
              ).slice(0, 5)
            : []);
      return {
        commands: fallbackCommands,
        entities: fallbackEntities,
        admin1: [] as AfriataAdmin1[],
        blocs: [] as SearchBlocRecord[],
        regions: [] as SearchRegionRecord[],
        minerals: [] as SearchMineralRecord[],
        datasets: [] as AkpDatasetRecord[],
        kingdoms: [] as Array<PreColonialEntity & { detail?: KingdomDetailedRecord }>,
        toponyms: [] as ToponymConcordanceItem[],
        corridors: [] as SearchCorridorRecord[],
        powerPools: [] as SearchPowerPoolRecord[],
        ethnicities: [] as EthnicNode[],
        ports: [] as AfricanEmbarkationPort[],
        languages: [] as MotherTongueEntry[],
        indicators: [] as IndicatorDefinition[],
        reports: [] as ResearchReport[],
        workingPapers: [] as WorkingPaperEntry[],
        iconography: [] as SlaveTradeIllustration[],
        castas: [] as CastasArchivalItem[],
        heritage: [] as IndexedHeritageRecord[],
      };
    }

    if (!q) {
      return searchState.mod.getUnfilteredSearchGroups(
        resolvedCommandRegistry,
        searchState.snapshots,
        selectedCategory
      );
    }

    const allowedKinds = new Set<SearchItemType['type']>(ALLOWED_KINDS_BY_CATEGORY[selectedCategory]);
    const hits = searchState.bundle.mini.search(q, {
      prefix: true,
      fuzzy: q.length >= 3 ? 0.2 : false,
      boost: { primary: 3, code: 3.5, secondary: 1.5, meta: 1 },
      combineWith: 'OR',
      filter: (res) => allowedKinds.has(res.kind as SearchItemType['type']),
    });

    const commands: AppCommandItem[] = [];
    const entities: AtlasEntity[] = [];
    const admin1: AfriataAdmin1[] = [];
    const blocs: SearchBlocRecord[] = [];
    const regions: SearchRegionRecord[] = [];
    const minerals: SearchMineralRecord[] = [];
    const datasets: AkpDatasetRecord[] = [];
    const kingdoms: Array<PreColonialEntity & { detail?: KingdomDetailedRecord }> = [];
    const toponyms: ToponymConcordanceItem[] = [];
    const corridors: SearchCorridorRecord[] = [];
    const powerPools: SearchPowerPoolRecord[] = [];
    const ethnicities: EthnicNode[] = [];
    const ports: AfricanEmbarkationPort[] = [];
    const languages: MotherTongueEntry[] = [];
    const indicators: IndicatorDefinition[] = [];
    const reports: ResearchReport[] = [];
    const workingPapers: WorkingPaperEntry[] = [];
    const iconography: SlaveTradeIllustration[] = [];
    const castas: CastasArchivalItem[] = [];
    const heritage: IndexedHeritageRecord[] = [];

    const maxEthnic = selectedCategory === 'ethnicities' ? 8 : 5;
    const maxPorts = selectedCategory === 'ports' ? 8 : 5;
    const maxBlocs = selectedCategory === 'blocs' ? 12 : 4;
    const maxAdmin1 = selectedCategory === 'admin1' ? 10 : 6;
    const maxMinerals = selectedCategory === 'minerals' ? 8 : 4;
    const maxDatasets = selectedCategory === 'datasets' ? 8 : 4;
    const maxToponyms = selectedCategory === 'toponyms' ? 10 : 4;
    const maxCorridors = selectedCategory === 'corridors' ? 10 : 4;

    for (const hit of hits) {
      const doc = searchState.bundle.docsById.get(String(hit.id));
      if (!doc) continue;
      const { payload } = doc;
      if (payload.type === 'command' && commands.length < 5) commands.push(payload.data);
      else if (payload.type === 'entity' && entities.length < 6) entities.push(payload.data);
      else if (payload.type === 'admin1' && admin1.length < maxAdmin1) admin1.push(payload.data);
      else if (payload.type === 'bloc' && blocs.length < maxBlocs) blocs.push(payload.data);
      else if (payload.type === 'region' && regions.length < 5) regions.push(payload.data);
      else if (payload.type === 'powerPool' && powerPools.length < 5) powerPools.push(payload.data);
      else if (payload.type === 'corridor' && corridors.length < maxCorridors) corridors.push(payload.data);
      else if (payload.type === 'mineral' && minerals.length < maxMinerals) minerals.push(payload.data);
      else if (payload.type === 'dataset' && datasets.length < maxDatasets) datasets.push(payload.data);
      else if (payload.type === 'kingdom' && kingdoms.length < 4) kingdoms.push(payload.data);
      else if (payload.type === 'toponym' && toponyms.length < maxToponyms) toponyms.push(payload.data);
      else if (payload.type === 'ethnic' && ethnicities.length < maxEthnic) ethnicities.push(payload.data);
      else if (payload.type === 'port' && ports.length < maxPorts) ports.push(payload.data);
      else if (payload.type === 'language' && languages.length < 4) languages.push(payload.data);
      else if (payload.type === 'indicator' && indicators.length < 5) indicators.push(payload.data);
      else if (payload.type === 'report' && reports.length < 4) reports.push(payload.data);
      else if (payload.type === 'workingPaper' && workingPapers.length < 3) workingPapers.push(payload.data);
      else if (payload.type === 'iconography' && iconography.length < 4) iconography.push(payload.data);
      else if (payload.type === 'castas' && castas.length < 3) castas.push(payload.data);
      else if (payload.type === 'heritage' && heritage.length < 5) heritage.push(payload.data);
    }

    return {
      commands, entities, admin1, blocs, regions, powerPools, corridors, minerals, datasets,
      kingdoms, toponyms, ethnicities, ports, languages, indicators, reports, workingPapers,
      iconography, castas, heritage,
    };
  }, [q, selectedCategory, searchState, resolvedCommandRegistry]);

  const flattenedItems = useMemo<SearchItemType[]>(() => {
    const {
      commands, entities, admin1, blocs, regions, powerPools = [], corridors = [],
      minerals, datasets, kingdoms, toponyms, ethnicities, ports, languages,
      indicators, reports, workingPapers, iconography, castas, heritage,
    } = groupedResults;
    return [
      ...commands.map((data): SearchItemType => ({ type: 'command', data })),
      ...entities.map((data): SearchItemType => ({ type: 'entity', data })),
      ...admin1.map((data): SearchItemType => ({ type: 'admin1', data })),
      ...blocs.map((data): SearchItemType => ({ type: 'bloc', data })),
      ...regions.map((data): SearchItemType => ({ type: 'region', data })),
      ...powerPools.map((data): SearchItemType => ({ type: 'powerPool', data })),
      ...corridors.map((data): SearchItemType => ({ type: 'corridor', data })),
      ...minerals.map((data): SearchItemType => ({ type: 'mineral', data })),
      ...datasets.map((data): SearchItemType => ({ type: 'dataset', data })),
      ...kingdoms.map((data): SearchItemType => ({ type: 'kingdom', data })),
      ...toponyms.map((data): SearchItemType => ({ type: 'toponym', data })),
      ...ethnicities.map((data): SearchItemType => ({ type: 'ethnic', data })),
      ...ports.map((data): SearchItemType => ({ type: 'port', data })),
      ...reports.map((data): SearchItemType => ({ type: 'report', data })),
      ...workingPapers.map((data): SearchItemType => ({ type: 'workingPaper', data })),
      ...heritage.map((data): SearchItemType => ({ type: 'heritage', data })),
      ...languages.map((data): SearchItemType => ({ type: 'language', data })),
      ...iconography.map((data): SearchItemType => ({ type: 'iconography', data })),
      ...castas.map((data): SearchItemType => ({ type: 'castas', data })),
      ...indicators.map((data): SearchItemType => ({ type: 'indicator', data })),
    ];
  }, [groupedResults]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [q, selectedCategory]);

  useEffect(() => {
    if (!isOpen || !listboxRef.current) return;
    const activeEl = listboxRef.current.querySelector<HTMLElement>(`#search-result-option-${selectedIndex}`);
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, selectedIndex]);

  const handleExecuteSelection = (item: SearchItemType) => {
    if (item.type === 'command') {
      addRecentSearch(item.data.title);
      if (item.data.action === 'toggleTheme') onToggleTheme?.();
      else if (item.data.action === 'openAfcfta') atlasModalStore.openAfcftaSimulator();
      else if (item.data.action === 'openAcademicExport') atlasModalStore.openAcademicExport();
      else if (item.data.action === 'openDoiVerification') atlasModalStore.openDoiVerification();
      else navigateToAtlasRoute(item.data.tab, onSelectTab);
      onClose();
    } else if (item.type === 'entity') {
      addRecentSearch(item.data.name);
      onSelectCountry(item.data.id);
      onClose();
    } else if (item.type === 'admin1') {
      addRecentSearch(item.data.name);
      const iso = item.data.iso3 || item.data.parent;
      const target = `map?country=${encodeURIComponent(iso)}&admin1=${encodeURIComponent(item.data.name)}`;
      if (onSelectTab) onSelectTab(target);
      else onSelectCountry(iso);
      onClose();
    } else if (item.type === 'bloc') {
      addRecentSearch(item.data.shortName);
      navigateToAtlasRoute(`blocs?bloc=${encodeURIComponent(item.data.id)}`, onSelectTab);
      onClose();
    } else if (item.type === 'region') {
      addRecentSearch(item.data.region);
      navigateToAtlasRoute(`regions/${encodeURIComponent(item.data.region)}`, onSelectTab);
      onClose();
    } else if (item.type === 'mineral') {
      addRecentSearch(`${item.data.deposit.mineral} (${item.data.countryName})`);
      navigateToAtlasRoute(`countries/${encodeURIComponent(item.data.iso3)}?tab=economy`, onSelectTab);
      onClose();
    } else if (item.type === 'dataset') {
      addRecentSearch(item.data.title);
      const route = searchState?.mod.resolveDatasetRoute
        ? searchState.mod.resolveDatasetRoute(item.data)
        : (item.data.choroplethMetricId
            ? `map?metric=${encodeURIComponent(item.data.choroplethMetricId)}`
            : `pillars?pillar=${encodeURIComponent(item.data.pillar)}`);
      navigateToAtlasRoute(route, onSelectTab);
      onClose();
    } else if (item.type === 'kingdom') {
      addRecentSearch(item.data.name);
      navigateToAtlasRoute(`archival-cartography?tab=kingdoms&kingdom=${item.data.id}`, onSelectTab);
      onClose();
    } else if (item.type === 'toponym') {
      addRecentSearch(item.data.antiqueName);
      navigateToAtlasRoute(`archival-cartography?tab=curtain&toponym=${encodeURIComponent(item.data.antiqueName)}`, onSelectTab);
      onClose();
    } else if (item.type === 'corridor') {
      addRecentSearch(item.data.corridor.name);
      if (item.data.source === 'precolonial') {
        const kId = item.data.corridor.kingdomId;
        navigateToAtlasRoute(
          kId ? `archival-cartography?tab=kingdoms&kingdom=${encodeURIComponent(kId)}` : 'archival-cartography?tab=kingdoms',
          onSelectTab
        );
      } else {
        navigateToAtlasRoute(`regions/${encodeURIComponent(item.data.corridor.region)}?section=afcfta`, onSelectTab);
      }
      onClose();
    } else if (item.type === 'powerPool') {
      addRecentSearch(item.data.pool.acronym);
      navigateToAtlasRoute(`regions/${encodeURIComponent(item.data.region)}?section=power-pools`, onSelectTab);
      onClose();
    } else if (item.type === 'ethnic') {
      addRecentSearch(item.data.name);
      navigateToAtlasRoute(`ethnic-tree?group=${encodeURIComponent(item.data.name || item.data.id)}`, onSelectTab);
      onClose();
    } else if (item.type === 'port') {
      addRecentSearch(item.data.name);
      navigateToAtlasRoute(`slave-trade?subtab=ports&port=${encodeURIComponent(item.data.id)}`, onSelectTab);
      onClose();
    } else if (item.type === 'language') {
      addRecentSearch(item.data.language);
      navigateToAtlasRoute(`languages?lang=${item.data.id}`, onSelectTab);
      onClose();
    } else if (item.type === 'indicator') {
      addRecentSearch(item.data.name);
      onSelectIndicator(item.data.id);
      onClose();
    } else if (item.type === 'heritage') {
      addRecentSearch(item.data.name);
      if (item.data.whcId && onSelectTab) onSelectTab(`heritage?id=${item.data.whcId}`);
      else onSelectCountry(item.data.entityId);
      onClose();
    } else if (item.type === 'iconography') {
      addRecentSearch(item.data.title);
      if (onSelectTab) onSelectTab(`iconography?plate=${item.data.objectId}`);
      onClose();
    } else if (item.type === 'castas') {
      addRecentSearch(item.data.title);
      if (onSelectTab) onSelectTab(`iconography?castas=${item.data.id}`);
      onClose();
    } else if (item.type === 'report') {
      addRecentSearch(item.data.title);
      if (onSelectTab) onSelectTab(item.data.id);
      onClose();
    } else if (item.type === 'workingPaper') {
      addRecentSearch(item.data.title);
      atlasModalStore.openWorkingPapers();
      onClose();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen || isImeComposingEvent(e)) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (flattenedItems.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + (flattenedItems.length || 1)) % (flattenedItems.length || 1));
      } else if (e.key === 'Enter') {
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) return;
        e.preventDefault();
        const selected = flattenedItems[selectedIndex];
        if (selected) {
          handleExecuteSelection(selected);
        } else if (q) {
          addRecentSearch(query);
          if (onSelectTab) {
            onSelectTab(selectedCategory === 'iconography' ? `iconography?q=${encodeURIComponent(query)}` : 'explore');
          }
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!isOpen) return null;

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      label={tOr('search.dialog_label', 'Universal Platform Search & Command Palette')}
      initialFocusRef={inputRef}
      overlayClassName="fixed inset-0 z-50 flex items-start justify-center p-2.5 pt-3 sm:p-4 sm:pt-16 md:pt-24 bg-black/75 backdrop-blur-md atlas-modal-backdrop"
      className="w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl text-zinc-900 dark:text-zinc-100 transition-colors atlas-modal-panel"
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {tOr('search.live_count', '{count} results in {category} index')
          .replace('{count}', String(flattenedItems.length))
          .replace('{category}', tOr(`search.cat_${selectedCategory}`, selectedCategory))}
      </div>

      {/* Search Input Bar */}
      <div className="flex items-center gap-2 sm:gap-3 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-5 py-3 sm:py-4 bg-zinc-50/70 dark:bg-zinc-900/50 shrink-0 focus-within:ring-2 focus-within:ring-inset focus-within:ring-emerald-500/60">
        <Search className="w-5 h-5 text-emerald-500 flex-shrink-0" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={true}
          aria-autocomplete="list"
          aria-controls="search-results-listbox"
          aria-activedescendant={flattenedItems.length > 0 ? `search-result-option-${selectedIndex}` : undefined}
          aria-label={tOr('search.placeholder', 'Search nations, kingdoms, toponyms, ethnic groups, ports, UNESCO sites...')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tOr('search.placeholder', 'Search nations, kingdoms, toponyms, ethnic groups, ports, UNESCO sites...')}
          className="w-full bg-transparent text-sm md:text-base text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none font-sans"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={tOr('search.clear_aria', 'Clear search query')}
            className="min-touch-target text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1.5 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <span className="hidden sm:flex items-center gap-1 text-3xs font-mono text-zinc-500 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 rounded-lg">
          ESC
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label={tOr('search.close_aria', 'Close search modal')}
          className="sm:hidden min-touch-target p-2 rounded-xl text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Category Filter Pills Bar */}
      <div role="group" aria-label={tOr('search.filters_aria', 'Search category filters')} className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 bg-zinc-50/50 dark:bg-zinc-900/30 border-b border-zinc-200 dark:border-zinc-800/80 overflow-x-auto no-scrollbar scroll-shadow-x shrink-0">
        {SEARCH_CATEGORY_BUTTONS.map((cat) => {
          const IconComponent = cat.iconName ? CATEGORY_ICON_MAP[cat.iconName] : null;
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
                isActive ? cat.activeClass : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
              }`}
            >
              {IconComponent && <IconComponent className="w-3 h-3" />}
              <span>{tOr(`search.cat_${cat.id}`, cat.label)}</span>
            </button>
          );
        })}
      </div>

      <SearchResultsList
        listboxRef={listboxRef}
        items={flattenedItems}
        selectedIndex={selectedIndex}
        query={query}
        onSelectItem={handleExecuteSelection}
        onHoverIndex={setSelectedIndex}
        onSelectSuggestion={(term) => {
          setQuery(term);
          inputRef.current?.focus();
        }}
      />

      {/* Footer Info */}
      <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 text-2xs font-mono text-zinc-500">
        <div className="flex items-center gap-3">
          <span>{tOr('search.hint_navigate', '↑↓ to navigate')}</span>
          <span>{tOr('search.hint_select', '↵ to select')}</span>
          <span>{tOr('search.hint_close', 'ESC to close')}</span>
        </div>
        <span>{tOr('search.index_brand', 'Africa Data Atlas Universal Index')}</span>
      </div>
    </AtlasDialog>
  );
};

export default SearchModal;
