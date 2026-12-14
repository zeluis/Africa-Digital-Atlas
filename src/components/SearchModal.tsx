import React, { useState, useEffect, useRef, useMemo } from 'react';
import { atlas } from '../data/atlas-store';
import type { AtlasEntity, IndicatorDefinition, AfriataAdmin1 } from '../data/types';
import {
  ensureSlaveTradeIllustrationsHydrated,
  subscribeSlaveTradeIllustrations
} from '../data/slaveTradeIllustrations';
import type { SlaveTradeIllustration } from '../data/slaveTradeIllustrations';
import {
  ensureCastasArchiveLoaded,
  subscribeCastasArchive
} from '../data/castasArchive';
import type { CastasArchivalItem } from '../data/castasArchive';
import type { ResearchReport } from '../data/reportsData';
import { CountryFlag } from './CountryFlag';
import { useSavedEntities } from '../contexts/SavedEntitiesContext';
import { AtlasDialog } from './common/AtlasDialog';
import { normalizeSearchText } from '../utils/textNormalize';
import { navigateToAtlasRoute } from '../utils/urlRouting';
import {
  ensureArchivalCartographyLoaded,
  subscribeArchivalCartography
} from '../data/archivalCartographyData';
import type { PreColonialEntity } from '../data/archivalCartographyData';
import {
  ensureDetailedKingdomsLoaded,
  subscribeDetailedKingdoms
} from '../data/preColonialKingdomsDetailed';
import type { KingdomDetailedRecord, ToponymConcordanceItem } from '../data/preColonialKingdomsDetailed';
import {
  INITIAL_UNESCO_HERITAGE_SITES,
  ensureUnescoHeritageSitesLoaded,
  subscribeUnescoHeritageSites
} from '../data/unescoHeritageRegistry';
import {
  ensureMotherTonguesAudioLoaded,
  subscribeMotherTonguesAudio
} from '../data/motherTonguesAudioData';
import type { MotherTongueEntry } from '../data/motherTonguesAudioData';
import type { WorkingPaperEntry } from '../data/methodologyDossierData';
import { atlasModalStore } from '../stores/useAtlasModalStore';
import {
  ensureEthnicTreeDataLoaded,
  subscribeEthnicTreeData
} from '../data/ethnicTreeData';
import type { EthnicNode } from '../data/ethnicTreeData';
import {
  ensureSlaveVoyagesPortsLoaded,
  subscribeSlaveVoyagesPorts
} from '../data/slaveVoyagesPorts';
import type { AfricanEmbarkationPort } from '../data/slaveVoyagesPorts';
import {
  ensureWikipediaBlocAtlasLoaded,
  subscribeWikipediaBlocAtlas
} from '../data/wikipediaBlocAtlas';
import {
  ensureWikipediaRegionalAtlasLoaded,
  subscribeWikipediaRegionalAtlas
} from '../data/wikipediaRegionalAtlas';
import {
  ensureAfriataGeographyLoaded,
  subscribeAfriataGeography
} from '../data/afriataGeographyData';
import {
  ensureCriticalMineralsLoaded,
  subscribeCriticalMinerals
} from '../data/criticalMineralsData';
import {
  ensureAkpRegistry241Loaded,
  subscribeAkpRegistry241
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
  SearchCommandSpec,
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
  ArrowRight, 
  CornerDownLeft,
  Clock,
  Star,
  Layers,
  Sparkles,
  BookOpen,
  Image as ImageIcon,
  FileText,
  Sliders,
  Palette,
  Crown,
  Volume2,
  Users,
  Anchor,
  Building2,
  Compass,
  MapPin,
  Gem,
  Database,
  Zap,
  Route
} from 'lucide-react';
import { DynamicIcon } from './DynamicIcon';
import { importWithRetry } from '../utils/lazyWithRetry';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCountry: (entityId: string) => void;
  onSelectIndicator: (indicatorId: string) => void;
  onSelectTab?: (tab: string) => void;
  onToggleTheme?: () => void;
}

export type AppCommandItem = SearchCommandSpec;

export const APP_COMMAND_REGISTRY: AppCommandItem[] = [
  { id: 'cmd-overview', title: 'Executive Overview', subtitle: 'Continental dashboard, macro indicators & UN M49 geoscheme', tab: 'overview', iconName: 'Globe', category: 'Views', shortcut: 'G O', keywords: ['overview', 'dashboard', 'home', 'africa', 'un', 'geoscheme'] },
  { id: 'cmd-explore', title: '54 Sovereign Nations Directory', subtitle: 'Card directory, sorting by GDP, population, land area & HDI', tab: 'explore', iconName: 'Layers', category: 'Views', shortcut: 'G E', keywords: ['explore', 'countries', 'nations', 'sovereign', 'states', 'directory'] },
  { id: 'cmd-map', title: 'Vector Cartography Map', subtitle: '5,796 × 5,867 authentic canvas, 1,017 Admin-1 boundaries & graticules', tab: 'map', iconName: 'Compass', category: 'Views', shortcut: 'G M', keywords: ['map', 'cartography', 'admin1', 'provinces', 'gis', 'boundaries', 'graticule'] },
  { id: 'cmd-regions', title: 'UN M49 Regional Benchmarks', subtitle: 'Northern, Western, Central, Eastern & Southern Africa geoscheme dossiers', tab: 'regions', iconName: 'Globe', category: 'Views', shortcut: 'G R', keywords: ['regions', 'un m49', 'geoscheme', 'northern', 'western', 'central', 'eastern', 'southern'] },
  { id: 'cmd-blocs', title: 'Regional Economic Blocs & RECs', subtitle: '21 institutional blocs: ECOWAS, SADC, EAC, COMESA, AMU & monetary unions', tab: 'blocs', iconName: 'Building2', category: 'Views', shortcut: 'G B', keywords: ['blocs', 'ecowas', 'sadc', 'eac', 'comesa', 'waemu', 'cemac', 'amu', 'recs'] },
  { id: 'cmd-compare', title: 'Bilateral Nation Benchmark', subtitle: 'Side-by-side KPI comparison & convergence trajectories', tab: 'compare', iconName: 'Sliders', category: 'Analytics', shortcut: 'G C', keywords: ['compare', 'benchmark', 'bilateral', 'side-by-side', 'convergence'] },
  { id: 'cmd-analytics', title: 'Research Analytics & Regression', subtitle: 'Bivariate scatter matrix, Pearson r, R² variance & time-series', tab: 'analytics', iconName: 'TrendingUp', category: 'Analytics', shortcut: 'G A', keywords: ['analytics', 'regression', 'scatter', 'correlation', 'pearson', 'chart', 'trend'] },
  { id: 'cmd-pillars', title: '8 Thematic Pillars Radar', subtitle: 'Strategic development pillars, radar index & macro drivers', tab: 'pillars', iconName: 'Sparkles', category: 'Analytics', shortcut: 'G P', keywords: ['pillars', 'radar', 'economy', 'infrastructure', 'governance', 'climate'] },
  { id: 'cmd-languages', title: 'Living Languages & Mother Tongues', subtitle: '2,000+ living languages across 6 phyla & audio player', tab: 'languages', iconName: 'BookOpen', category: 'Culture', shortcut: 'G L', keywords: ['languages', 'tongues', 'swahili', 'hausa', 'bantu', 'audio', 'phonemes'] },
  { id: 'cmd-heritage', title: 'UNESCO World Heritage Sites', subtitle: '104 Africa & Arab States cultural, natural, mixed and in-danger monuments', tab: 'heritage', iconName: 'Landmark', category: 'Culture', shortcut: 'G H', keywords: ['heritage', 'unesco', 'monuments', 'cultural', 'natural', 'danger'] },
  { id: 'cmd-ethnic-tree', title: 'Ancestral Tree of Life', subtitle: 'Phylogenetic cladogram, haplogroups L0–L3 and 310+ ethnic lineages', tab: 'ethnic-tree', iconName: 'Sparkles', category: 'Genomics', shortcut: 'G T', keywords: ['tree', 'ethnic', 'cladogram', 'haplogroups', 'ancestry', 'phylogeny'] },
  { id: 'cmd-slave-trade', title: 'Middle Passage & 47 Embarkation Ports', subtitle: 'Geodesic flows, 36,108 voyage records & coastal enclaves', tab: 'slave-trade', iconName: 'Clock', category: 'History', shortcut: 'G S', keywords: ['slave-trade', 'voyages', 'middle passage', 'ports', 'routes', 'enslaved'] },
  { id: 'cmd-iconography', title: 'Digital Iconography & Castas Archive', subtitle: '1,252 archival plates, Brookes 1788 plan & colonial paintings', tab: 'iconography', iconName: 'Palette', category: 'History', shortcut: 'G I', keywords: ['iconography', 'castas', 'plates', 'archives', 'brookes', 'prints'] },
  { id: 'cmd-archival-cartography', title: 'Archival Cartography & Currents', subtitle: 'Antique plate curtain viewer (1688–1851) & 60fps ocean drift', tab: 'archival-cartography', iconName: 'Compass', category: 'History', shortcut: 'G K', keywords: ['archival', 'antique', 'maps', 'curtain', 'ocean', 'currents', 'winds'] },
  { id: 'cmd-dev-foundations', title: 'African Development Foundations Monograph', subtitle: 'Synthesis of macro-geonomics, Nathan Nunn mistrust & UN resolutions', tab: 'african-development-foundations', iconName: 'FileText', category: 'Research', keywords: ['master report', 'foundations', 'development', 'nunn', 'institutions'] },
  { id: 'cmd-molecular-legacies', title: 'Paleogenomic Molecular Legacies', subtitle: '50,000+ genomes, IBD deconvolution & African diaspora genetics', tab: 'molecular-legacies', iconName: 'FileText', category: 'Research', keywords: ['molecular', 'genetics', 'paleogenomics', 'ibd', 'dna', 'legacies'] },
  { id: 'cmd-research-directory', title: 'Working Papers & Policy Briefs', subtitle: 'Peer-reviewed research series, DOIs & executive abstracts', tab: 'research-directory', iconName: 'FileText', category: 'Research', keywords: ['working papers', 'directory', 'doi', 'citations', 'policy'] },
  { id: 'cmd-provenance', title: 'Epistemic Provenance & SHA-256 Verifier', subtitle: 'Cryptographic dataset hashes & 17 multilateral API connectors', tab: 'provenance', iconName: 'ShieldCheck', category: 'System', keywords: ['provenance', 'sha256', 'hash', 'integrity', 'audit', 'connectors'] },
  { id: 'cmd-privacy', title: 'Zero-Telemetry & GDPR Article 17 Wipe', subtitle: 'Transparent privacy notice & local cache reset', tab: 'privacy', iconName: 'ShieldCheck', category: 'System', keywords: ['privacy', 'telemetry', 'gdpr', 'wipe', 'storage'] },
  { id: 'cmd-style-guide', title: 'Universal Living Style Guide', subtitle: 'Japandi-Sahel design tokens, typography & accessibility tokens', tab: 'style-guide', iconName: 'Palette', category: 'System', keywords: ['style guide', 'design', 'tokens', 'japandi', 'theme'] },
  { id: 'cmd-toggle-theme', title: 'Toggle Light / Dark Theme', subtitle: 'Switch Atlas color appearance between daylight and dark mode', tab: 'utility:theme', action: 'toggleTheme', iconName: 'Palette', category: 'Utility', shortcut: 'T', keywords: ['theme', 'dark', 'light', 'mode', 'contrast', 'appearance', 'toggle'] },
  { id: 'cmd-afcfta-sim', title: 'Open AfCFTA Trade Corridor Simulator', subtitle: 'Model intra-African tariff schedules & industrial corridor scenarios', tab: 'utility:afcfta', action: 'openAfcfta', iconName: 'Sliders', category: 'Utility', keywords: ['afcfta', 'simulator', 'tariff', 'corridor', 'trade', 'customs'] },
  { id: 'cmd-academic-export', title: 'Open Academic Export & Cite Publication', subtitle: 'Generate BibTeX, RIS, APA citations & publication bundle exports', tab: 'utility:cite', action: 'openAcademicExport', iconName: 'BookOpen', category: 'Utility', keywords: ['export', 'cite', 'citation', 'bibtex', 'ris', 'apa', 'publication'] },
  { id: 'cmd-doi-verification', title: 'Open DOI Verification Matrix', subtitle: 'Inspect registered Figshare DOIs & bibliographic metadata records', tab: 'utility:doi', action: 'openDoiVerification', iconName: 'ShieldCheck', category: 'Utility', keywords: ['doi', 'verify', 'verification', 'crossref', 'figshare', 'bibliography'] },
];

type SearchCategory =
  | 'all'
  | 'commands'
  | 'countries'
  | 'admin1'
  | 'blocs'
  | 'regions'
  | 'corridors'
  | 'minerals'
  | 'datasets'
  | 'kingdoms'
  | 'toponyms'
  | 'ethnicities'
  | 'ports'
  | 'indicators'
  | 'iconography'
  | 'reports'
  | 'heritage'
  | 'languages';

type SearchIndexBuilderModule = typeof import('./search/searchIndexBuilder');
let loadedIndexBuilder: SearchIndexBuilderModule | null = null;

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectCountry,
  onSelectIndicator,
  onSelectTab,
  onToggleTheme
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<SearchCategory>('all');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lazyDataVersion, setLazyDataVersion] = useState(0);
  const [indexBuilderReady, setIndexBuilderReady] = useState(() => Boolean(loadedIndexBuilder));
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const { recentSearches, addRecentSearch, clearRecentSearches, isCountrySaved, toggleSaveCountry } = useSavedEntities();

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
    const bump = () => setLazyDataVersion(v => v + 1);
    const unsubIllustrations = subscribeSlaveTradeIllustrations(bump);
    const unsubCastas = subscribeCastasArchive(bump);
    const unsubKingdoms = subscribeDetailedKingdoms(bump);
    const unsubArchival = subscribeArchivalCartography(bump);
    const unsubUnesco = subscribeUnescoHeritageSites(bump);
    const unsubTongues = subscribeMotherTonguesAudio(bump);
    const unsubEthnic = subscribeEthnicTreeData(bump);
    const unsubPorts = subscribeSlaveVoyagesPorts(bump);
    const unsubExtended = atlas.subscribeExtendedCatalog(bump);
    const unsubBlocs = subscribeWikipediaBlocAtlas(bump);
    const unsubRegions = subscribeWikipediaRegionalAtlas(bump);
    const unsubGeo = subscribeAfriataGeography(bump);
    const unsubMinerals = subscribeCriticalMinerals(bump);
    const unsubAkp = subscribeAkpRegistry241(bump);
    const unsubRegSpec = subscribeRegionalSpecializedAtlas(bump);
    const unsubAfcfta = subscribeAfcftaSimulatorData(bump);
    ensureAfriataGeographyLoaded();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      unsubIllustrations();
      unsubCastas();
      unsubKingdoms();
      unsubArchival();
      unsubUnesco();
      unsubTongues();
      unsubEthnic();
      unsubPorts();
      unsubExtended();
      unsubBlocs();
      unsubRegions();
      unsubGeo();
      unsubMinerals();
      unsubAkp();
      unsubRegSpec();
      unsubAfcfta();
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
    const bundle = loadedIndexBuilder.buildUnifiedSearchIndex(resolvedCommandRegistry, snapshots);
    return { mod: loadedIndexBuilder, snapshots, bundle };
  }, [isOpen, indexBuilderReady, lazyDataVersion, resolvedCommandRegistry]);

  const groupedResults = useMemo(() => {
    if (!searchState) {
      const fallbackEntities = !q
        ? (selectedCategory === 'all' || selectedCategory === 'countries' ? atlas.getAllEntities().slice(0, 6) : [])
        : (selectedCategory === 'all' || selectedCategory === 'countries'
            ? atlas.getAllEntities().filter(e =>
                normalizeSearchText(`${e.name} ${e.id} ${e.capital}`).includes(q)
              ).slice(0, 6)
            : []);
      const fallbackCommands = !q
        ? (selectedCategory === 'all' || selectedCategory === 'commands' ? resolvedCommandRegistry.slice(0, 4) : [])
        : (selectedCategory === 'all' || selectedCategory === 'commands'
            ? resolvedCommandRegistry.filter(c =>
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

    const allowedKinds = new Set<SearchItemType['type']>(
      selectedCategory === 'all'
        ? ['command', 'entity', 'admin1', 'bloc', 'region', 'powerPool', 'corridor', 'mineral', 'dataset', 'kingdom', 'toponym', 'ethnic', 'port', 'language', 'indicator', 'report', 'workingPaper', 'iconography', 'castas', 'heritage']
        : selectedCategory === 'commands'
        ? ['command']
        : selectedCategory === 'countries'
        ? ['entity']
        : selectedCategory === 'admin1'
        ? ['admin1']
        : selectedCategory === 'blocs'
        ? ['bloc']
        : selectedCategory === 'regions'
        ? ['region', 'powerPool']
        : selectedCategory === 'corridors'
        ? ['corridor']
        : selectedCategory === 'minerals'
        ? ['mineral']
        : selectedCategory === 'datasets'
        ? ['dataset']
        : selectedCategory === 'kingdoms'
        ? ['kingdom']
        : selectedCategory === 'toponyms'
        ? ['toponym']
        : selectedCategory === 'ethnicities'
        ? ['ethnic']
        : selectedCategory === 'ports'
        ? ['port']
        : selectedCategory === 'languages'
        ? ['language']
        : selectedCategory === 'indicators'
        ? ['indicator']
        : selectedCategory === 'reports'
        ? ['report', 'workingPaper']
        : selectedCategory === 'iconography'
        ? ['iconography', 'castas']
        : ['heritage']
    );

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

    return { commands, entities, admin1, blocs, regions, powerPools, corridors, minerals, datasets, kingdoms, toponyms, ethnicities, ports, languages, indicators, reports, workingPapers, iconography, castas, heritage };
  }, [q, selectedCategory, searchState]);

  const {
    commands: matchedCommands,
    entities: matchedEntities,
    admin1: matchedAdmin1,
    blocs: matchedBlocs,
    regions: matchedRegions,
    powerPools: matchedPowerPools = [],
    corridors: matchedCorridors = [],
    minerals: matchedMinerals,
    datasets: matchedDatasets,
    kingdoms: matchedKingdoms,
    toponyms: matchedToponyms,
    ethnicities: matchedEthnicities,
    ports: matchedPorts,
    languages: matchedLanguages,
    indicators: matchedIndicators,
    reports: matchedReports,
    workingPapers: matchedWorkingPapers,
    iconography: matchedIconography,
    castas: matchedCastas,
    heritage: matchedHeritage,
  } = groupedResults;

  // Flatten items for keyboard navigation (Commands first if searching or if > typed)
  const flattenedItems = useMemo<SearchItemType[]>(() => {
    const list: SearchItemType[] = [];
    matchedCommands.forEach(data => list.push({ type: 'command', data }));
    matchedEntities.forEach(data => list.push({ type: 'entity', data }));
    matchedAdmin1.forEach(data => list.push({ type: 'admin1', data }));
    matchedBlocs.forEach(data => list.push({ type: 'bloc', data }));
    matchedRegions.forEach(data => list.push({ type: 'region', data }));
    matchedPowerPools.forEach(data => list.push({ type: 'powerPool', data }));
    matchedCorridors.forEach(data => list.push({ type: 'corridor', data }));
    matchedMinerals.forEach(data => list.push({ type: 'mineral', data }));
    matchedDatasets.forEach(data => list.push({ type: 'dataset', data }));
    matchedKingdoms.forEach(data => list.push({ type: 'kingdom', data }));
    matchedToponyms.forEach(data => list.push({ type: 'toponym', data }));
    matchedEthnicities.forEach(data => list.push({ type: 'ethnic', data }));
    matchedPorts.forEach(data => list.push({ type: 'port', data }));
    matchedReports.forEach(data => list.push({ type: 'report', data }));
    matchedWorkingPapers.forEach(data => list.push({ type: 'workingPaper', data }));
    matchedHeritage.forEach(data => list.push({ type: 'heritage', data }));
    matchedLanguages.forEach(data => list.push({ type: 'language', data }));
    matchedIconography.forEach(data => list.push({ type: 'iconography', data }));
    matchedCastas.forEach(data => list.push({ type: 'castas', data }));
    matchedIndicators.forEach(data => list.push({ type: 'indicator', data }));
    return list;
  }, [
    matchedCommands,
    matchedEntities,
    matchedAdmin1,
    matchedBlocs,
    matchedRegions,
    matchedPowerPools,
    matchedCorridors,
    matchedMinerals,
    matchedDatasets,
    matchedKingdoms,
    matchedToponyms,
    matchedEthnicities,
    matchedPorts,
    matchedReports,
    matchedWorkingPapers,
    matchedHeritage,
    matchedLanguages,
    matchedIconography,
    matchedCastas,
    matchedIndicators,
  ]);

  // Reset selected index when results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [q, selectedCategory]);

  // Scroll active result into view during keyboard navigation
  useEffect(() => {
    if (!isOpen || !listboxRef.current) return;
    const activeEl = listboxRef.current.querySelector<HTMLElement>(`#search-result-option-${selectedIndex}`);
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, selectedIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen || e.isComposing || e.keyCode === 229) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % (flattenedItems.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + (flattenedItems.length || 1)) % (flattenedItems.length || 1));
      } else if (e.key === 'Enter') {
        const target = e.target as HTMLElement | null;
        if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) {
          return;
        }
        e.preventDefault();
        const selected = flattenedItems[selectedIndex];
        if (selected) {
          handleExecuteSelection(selected);
        } else if (q) {
          addRecentSearch(query);
          if (onSelectTab) {
            if (selectedCategory === 'iconography') {
              onSelectTab(`iconography?q=${encodeURIComponent(query)}`);
            } else {
              onSelectTab(`explore`);
            }
          }
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, flattenedItems, q, query, selectedCategory, onClose, onSelectTab, addRecentSearch]);

  const handleExecuteSelection = (item: SearchItemType) => {
    if (item.type === 'command') {
      addRecentSearch(item.data.title);
      if (item.data.action === 'toggleTheme') {
        onToggleTheme?.();
      } else if (item.data.action === 'openAfcfta') {
        atlasModalStore.openAfcftaSimulator();
      } else if (item.data.action === 'openAcademicExport') {
        atlasModalStore.openAcademicExport();
      } else if (item.data.action === 'openDoiVerification') {
        atlasModalStore.openDoiVerification();
      } else {
        navigateToAtlasRoute(item.data.tab, onSelectTab);
      }
      onClose();
    } else if (item.type === 'entity') {
      addRecentSearch(item.data.name);
      onSelectCountry(item.data.id);
      onClose();
    } else if (item.type === 'admin1') {
      addRecentSearch(item.data.name);
      const iso = item.data.iso3 || item.data.parent;
      const target = `map?country=${encodeURIComponent(iso)}&admin1=${encodeURIComponent(item.data.name)}`;
      if (onSelectTab) {
        onSelectTab(target);
      } else {
        onSelectCountry(iso);
      }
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
      const label = item.data.corridor.name;
      addRecentSearch(label);
      if (item.data.source === 'precolonial') {
        const kId = item.data.corridor.kingdomId;
        navigateToAtlasRoute(
          kId ? `archival-cartography?tab=kingdoms&kingdom=${encodeURIComponent(kId)}` : 'archival-cartography?tab=kingdoms',
          onSelectTab
        );
      } else {
        navigateToAtlasRoute(
          `regions/${encodeURIComponent(item.data.corridor.region)}?section=afcfta`,
          onSelectTab
        );
      }
      onClose();
    } else if (item.type === 'powerPool') {
      addRecentSearch(item.data.pool.acronym);
      navigateToAtlasRoute(
        `regions/${encodeURIComponent(item.data.region)}?section=power-pools`,
        onSelectTab
      );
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
      if (item.data.whcId && onSelectTab) {
        onSelectTab(`heritage?id=${item.data.whcId}`);
      } else {
        onSelectCountry(item.data.entityId);
      }
      onClose();
    } else if (item.type === 'iconography') {
      addRecentSearch(item.data.title);
      if (onSelectTab) {
        onSelectTab(`iconography?plate=${item.data.objectId}`);
      }
      onClose();
    } else if (item.type === 'castas') {
      addRecentSearch(item.data.title);
      if (onSelectTab) {
        onSelectTab(`iconography?castas=${item.data.id}`);
      }
      onClose();
    } else if (item.type === 'report') {
      addRecentSearch(item.data.title);
      if (onSelectTab) {
        onSelectTab(item.data.id);
      }
      onClose();
    } else if (item.type === 'workingPaper') {
      addRecentSearch(item.data.title);
      atlasModalStore.openWorkingPapers();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      label="Universal Platform Search & Command Palette"
      initialFocusRef={inputRef}
      overlayClassName="fixed inset-0 z-50 flex items-start justify-center p-2.5 pt-3 sm:p-4 sm:pt-16 md:pt-24 bg-black/75 backdrop-blur-md atlas-modal-backdrop"
      className="w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-2xl text-zinc-900 dark:text-zinc-100 transition-colors atlas-modal-panel"
    >
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {`${flattenedItems.length} result${flattenedItems.length === 1 ? '' : 's'} in ${selectedCategory} index`}
        </div>
        {/* Search Input Bar */}
        <div className="flex items-center gap-2 sm:gap-3 border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-5 py-3 sm:py-4 bg-zinc-50/70 dark:bg-zinc-900/50 shrink-0">
          <Search className="w-5 h-5 text-emerald-500 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={true}
            aria-autocomplete="list"
            aria-controls="search-results-listbox"
            aria-activedescendant={flattenedItems.length > 0 ? `search-result-option-${selectedIndex}` : undefined}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search nations, kingdoms, toponyms, ethnic groups, ports, UNESCO sites..."
            className="w-full bg-transparent text-sm md:text-base text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none font-sans"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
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
            aria-label="Close search modal"
            className="sm:hidden min-touch-target p-2 rounded-xl text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Filter Pills Bar */}
        <div role="group" aria-label="Search category filters" className="flex items-center gap-1.5 px-4 sm:px-5 py-2.5 bg-zinc-50/50 dark:bg-zinc-900/30 border-b border-zinc-200 dark:border-zinc-800/80 overflow-x-auto no-scrollbar scroll-shadow-x shrink-0">
          <button
            type="button"
            aria-pressed={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer shrink-0 whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            All
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'commands'}
            onClick={() => setSelectedCategory('commands')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'commands'
                ? 'bg-emerald-600 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>Commands</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'countries'}
            onClick={() => setSelectedCategory('countries')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'countries'
                ? 'bg-blue-600 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Globe className="w-3 h-3" />
            <span>Nations</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'admin1'}
            onClick={() => setSelectedCategory('admin1')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'admin1'
                ? 'bg-emerald-600 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <MapPin className="w-3 h-3" />
            <span>Admin-1</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'blocs'}
            onClick={() => setSelectedCategory('blocs')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'blocs'
                ? 'bg-sky-600 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Building2 className="w-3 h-3" />
            <span>Blocs</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'regions'}
            onClick={() => setSelectedCategory('regions')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'regions'
                ? 'bg-cyan-600 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Compass className="w-3 h-3" />
            <span>Regions &amp; Grids</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'corridors'}
            onClick={() => setSelectedCategory('corridors')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'corridors'
                ? 'bg-amber-600 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Route className="w-3 h-3" />
            <span>Corridors</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'minerals'}
            onClick={() => setSelectedCategory('minerals')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'minerals'
                ? 'bg-amber-700 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Gem className="w-3 h-3" />
            <span>Minerals</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'datasets'}
            onClick={() => setSelectedCategory('datasets')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'datasets'
                ? 'bg-emerald-700 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Database className="w-3 h-3" />
            <span>AKP Datasets</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'kingdoms'}
            onClick={() => setSelectedCategory('kingdoms')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'kingdoms'
                ? 'bg-purple-600 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Crown className="w-3 h-3" />
            <span>Kingdoms</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'toponyms'}
            onClick={() => setSelectedCategory('toponyms')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'toponyms'
                ? 'bg-amber-700 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Compass className="w-3 h-3" />
            <span>Toponyms</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'ethnicities'}
            onClick={() => setSelectedCategory('ethnicities')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'ethnicities'
                ? 'bg-amber-700 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Users className="w-3 h-3" />
            <span>Ethnic Groups</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'ports'}
            onClick={() => setSelectedCategory('ports')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'ports'
                ? 'bg-rose-600 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Anchor className="w-3 h-3" />
            <span>Ports</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'heritage'}
            onClick={() => setSelectedCategory('heritage')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'heritage'
                ? 'bg-purple-600 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Landmark className="w-3 h-3" />
            <span>Heritage</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'languages'}
            onClick={() => setSelectedCategory('languages')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'languages'
                ? 'bg-teal-600 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <Volume2 className="w-3 h-3" />
            <span>Languages</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'reports'}
            onClick={() => setSelectedCategory('reports')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'reports'
                ? 'bg-indigo-600 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <FileText className="w-3 h-3" />
            <span>Monographs</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'iconography'}
            onClick={() => setSelectedCategory('iconography')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'iconography'
                ? 'bg-amber-700 hover:bg-amber-800 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <ImageIcon className="w-3 h-3" />
            <span>Iconography</span>
          </button>
          <button
            type="button"
            aria-pressed={selectedCategory === 'indicators'}
            onClick={() => setSelectedCategory('indicators')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              selectedCategory === 'indicators'
                ? 'bg-emerald-600 text-white font-bold shadow-xs'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
            }`}
          >
            <TrendingUp className="w-3 h-3" />
            <span>Indicators</span>
          </button>
        </div>

        {/* Results Container with Sleek Scrollbar & Click-Through Bottom Fade */}
        <div className="relative flex-1 min-h-0 overflow-hidden">
          <div
            ref={listboxRef}
            id="search-results-listbox"
            role="listbox"
            aria-label="Search results"
            className="density-grid max-h-[56dvh] overflow-y-auto overscroll-contain stable-gutter sleek-scrollbar p-3 sm:p-4 space-y-2 pb-8"
          >
          {flattenedItems.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <Search className="w-8 h-8 text-zinc-400 mx-auto opacity-50" />
              <p className="text-sm font-sans text-zinc-600 dark:text-zinc-400">
                No matching records found for &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs font-mono text-zinc-500">
                Try searching for &ldquo;Nigeria&rdquo;, &ldquo;Ashanti&rdquo;, &ldquo;Yorùbá&rdquo;, &ldquo;Lalibela&rdquo;, or &ldquo;GDP&rdquo;
              </p>
            </div>
          ) : (
            flattenedItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              const itemKey =
                item.type === 'command'
                  ? `command:${item.data.id}`
                  : item.type === 'entity'
                    ? `entity:${item.data.id}`
                    : item.type === 'admin1'
                      ? `admin1:${item.data.id}`
                      : item.type === 'bloc'
                      ? `bloc:${item.data.id}`
                      : item.type === 'region'
                        ? `region:${item.data.m49Code}`
                        : item.type === 'mineral'
                          ? `mineral:${item.data.iso3}:${item.data.deposit.chemicalSymbol}:${idx}`
                          : item.type === 'dataset'
                            ? `dataset:${item.data.id}`
                            : item.type === 'kingdom'
                              ? `kingdom:${item.data.id}`
                              : item.type === 'toponym'
                                ? `toponym:${item.data.antiqueName}:${idx}`
                                : item.type === 'corridor'
                                  ? `corridor:${item.data.source}:${item.data.corridor.id}:${idx}`
                                  : item.type === 'powerPool'
                                    ? `powerPool:${item.data.pool.id}`
                                    : item.type === 'ethnic'
                        ? `ethnic:${item.data.id}`
                        : item.type === 'port'
                          ? `port:${item.data.id}`
                          : item.type === 'language'
                            ? `language:${item.data.id}`
                            : item.type === 'report'
                              ? `report:${item.data.id}`
                              : item.type === 'workingPaper'
                                ? `workingPaper:${item.data.id}`
                                : item.type === 'iconography'
                                  ? `iconography:${item.data.objectId || item.data.regId}`
                                  : item.type === 'castas'
                                    ? `castas:${item.data.id}`
                                    : item.type === 'indicator'
                                      ? `indicator:${item.data.id}`
                                      : `heritage:${item.data.id}`;
              return (
                <button
                  key={itemKey}
                  id={`search-result-option-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleExecuteSelection(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`density-row w-full p-3 rounded-2xl flex items-center justify-between text-left transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 shadow-sm'
                      : 'border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900/50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 pr-3">
                    {/* Icon Column */}
                    {item.type === 'command' && (
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'entity' && (
                      <CountryFlag entityId={item.data.id} size="sm" />
                    )}
                    {item.type === 'admin1' && (
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'bloc' && (
                      <div className="w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'region' && (
                      <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                        <Compass className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'mineral' && (
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                        <Gem className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'dataset' && (
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <Database className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'kingdom' && (
                      <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                        <Crown className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'toponym' && (
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                        <Compass className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'corridor' && (
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                        <Route className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'powerPool' && (
                      <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 dark:text-cyan-400 flex items-center justify-center shrink-0">
                        <Zap className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'ethnic' && (
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                        <Users className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'port' && (
                      <div className="w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                        <Anchor className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'language' && (
                      <div className="w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                        <Volume2 className="w-4 h-4" />
                      </div>
                    )}
                    {(item.type === 'report' || item.type === 'workingPaper') && (
                      <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'iconography' && (
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'castas' && (
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
                        <Palette className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'indicator' && (
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                    )}
                    {item.type === 'heritage' && (
                      <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-500 flex items-center justify-center shrink-0">
                        <Landmark className="w-4 h-4" />
                      </div>
                    )}

                    {/* Text Column */}
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-sans font-bold text-zinc-900 dark:text-zinc-100 truncate">
                          {item.type === 'command' && item.data.title}
                          {item.type === 'entity' && item.data.name}
                          {item.type === 'admin1' && item.data.name}
                          {item.type === 'bloc' && item.data.shortName}
                          {item.type === 'region' && item.data.region}
                          {item.type === 'mineral' && `${item.data.deposit.mineral} (${item.data.deposit.chemicalSymbol})`}
                          {item.type === 'dataset' && item.data.title}
                          {item.type === 'kingdom' && item.data.name}
                          {item.type === 'toponym' && `${item.data.antiqueName} → ${item.data.modernName}`}
                          {item.type === 'corridor' && item.data.corridor.name}
                          {item.type === 'powerPool' && `${item.data.pool.acronym} — ${item.data.pool.name}`}
                          {item.type === 'ethnic' && item.data.name}
                          {item.type === 'port' && item.data.name}
                          {item.type === 'language' && `${item.data.language} (${item.data.autonym})`}
                          {item.type === 'report' && item.data.title}
                          {item.type === 'workingPaper' && item.data.title}
                          {item.type === 'iconography' && item.data.title}
                          {item.type === 'castas' && item.data.title}
                          {item.type === 'indicator' && item.data.name}
                          {item.type === 'heritage' && item.data.name}
                        </span>
                        {item.type === 'command' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
                            {item.data.category}
                          </span>
                        )}
                        {item.type === 'entity' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-zinc-200/60 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                            {item.data.id}
                          </span>
                        )}
                        {item.type === 'admin1' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                            {item.data.iso3 || item.data.parent} · Admin-1
                          </span>
                        )}
                        {item.type === 'bloc' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300">
                            {item.data.memberCount} States
                          </span>
                        )}
                        {item.type === 'region' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-300">
                            UN M49-{item.data.m49Code}
                          </span>
                        )}
                        {item.type === 'powerPool' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-700 dark:text-cyan-300">
                            {item.data.pool.totalInstalledCapacityMW.toLocaleString()} MW
                          </span>
                        )}
                        {item.type === 'corridor' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-800 dark:text-amber-300">
                            {item.data.source === 'precolonial' ? item.data.corridor.commodity : item.data.corridor.rec}
                          </span>
                        )}
                        {item.type === 'mineral' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-800 dark:text-amber-300">
                            {item.data.countryName} · {item.data.iso3}
                          </span>
                        )}
                        {item.type === 'dataset' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                            {item.data.code}
                          </span>
                        )}
                        {item.type === 'kingdom' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300">
                            {item.data.period}
                          </span>
                        )}
                        {item.type === 'toponym' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-800 dark:text-amber-300">
                            {item.data.indigenousName} · {item.data.category}
                          </span>
                        )}
                        {item.type === 'ethnic' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-800 dark:text-amber-300">
                            {item.data.linguisticFamily}
                          </span>
                        )}
                        {item.type === 'port' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-700 dark:text-rose-300">
                            {item.data.region}
                          </span>
                        )}
                        {item.type === 'language' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-teal-500/10 text-teal-700 dark:text-teal-300">
                            Mother Tongue
                          </span>
                        )}
                        {item.type === 'workingPaper' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">
                            {item.data.seriesNumber}
                          </span>
                        )}
                        {item.type === 'iconography' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            Plate {item.data.regId}
                          </span>
                        )}
                        {item.type === 'castas' && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400">
                            Castas Archive
                          </span>
                        )}
                        {item.type === 'heritage' && item.data.whcId && (
                          <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300">
                            WHC #{item.data.whcId}
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-serif text-zinc-500 dark:text-zinc-400 truncate">
                        {item.type === 'command' && (item.data.action ? item.data.subtitle : `${item.data.subtitle} (Route: #${item.data.tab})`)}
                        {item.type === 'entity' && `${item.data.region} · Capital: ${item.data.capital}`}
                        {item.type === 'admin1' && `${item.data.countryName || item.data.parent} · ${item.data.regionName || 'Subnational'} · ${item.data.admin1Code}`}
                        {item.type === 'bloc' && `${item.data.name} · ${item.data.category}${item.data.headquarters ? ` · HQ: ${item.data.headquarters}` : ''}`}
                        {item.type === 'region' && `${item.data.headline}`}
                        {item.type === 'powerPool' && `${item.data.region} · HQ: ${item.data.pool.headquarters} · ${item.data.pool.participatingNations} nations`}
                        {item.type === 'corridor' && (item.data.source === 'precolonial'
                          ? `${item.data.corridor.startName} ↔ ${item.data.corridor.endName} · ${item.data.corridor.historicalPeriod || 'Trade Corridor'}`
                          : `${item.data.corridor.originPort} → ${item.data.corridor.destinationHub} · ${item.data.corridor.distanceKm} km · ${item.data.corridor.annualTradeVolumeUSD}`)}
                        {item.type === 'mineral' && `${item.data.deposit.category} · ${item.data.deposit.primaryLocations.slice(0, 2).join(', ')} · ${item.data.deposit.refiningStatus}`}
                        {item.type === 'dataset' && `${item.data.leadAgency} · ${item.data.subDomain} · ${item.data.spatialResolution}`}
                        {item.type === 'kingdom' && `${item.data.region} · Capital: ${item.data.capital} · ${item.data.modernCountries.join(', ')}`}
                        {item.type === 'toponym' && `${item.data.modernCountry} · ${item.data.plateSource} · ${item.data.note}`}
                        {item.type === 'ethnic' && `${item.data.country} · ${item.data.region} · ${item.data.historicalEmbarkation}`}
                        {item.type === 'port' && `${item.data.countryModern} · ${item.data.fortOrType} · ${item.data.estimatedEmbarkations.toLocaleString()} embarked`}
                        {item.type === 'language' && `${item.data.family} · ${item.data.country} · “${item.data.greetingText}”`}
                        {item.type === 'report' && `${item.data.categoryLabel} · ${item.data.authors[0]}`}
                        {item.type === 'workingPaper' && `${item.data.type} · ${item.data.author}`}
                        {item.type === 'iconography' && `${item.data.date || 'Historical'} · ${item.data.source}`}
                        {item.type === 'castas' && `${item.data.date} · ${item.data.creator}`}
                        {item.type === 'indicator' && `${item.data.domain} · ${item.data.unit}`}
                        {item.type === 'heritage' && `${item.data.states || item.data.location} · ${item.data.category}`}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-zinc-400 shrink-0">
                    {item.type === 'command' && item.data.shortcut && (
                      <span className="hidden sm:inline-flex text-3xs font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-bold">
                        {item.data.shortcut}
                      </span>
                    )}
                    {isSelected && (
                      <span className="hidden sm:inline-flex text-3xs font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                        Jump ↵
                      </span>
                    )}
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </button>
              );
            })
          )}
          </div>

          {/* Click-Through Bottom Fade Overlay */}
          <div 
            className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white dark:from-zinc-950 to-transparent pointer-events-none z-10" 
            aria-hidden="true" 
          />
        </div>

        {/* Footer Info */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 text-2xs font-mono text-zinc-500">
          <div className="flex items-center gap-3">
            <span>↑↓ to navigate</span>
            <span>↵ to select</span>
            <span>ESC to close</span>
          </div>
          <span>Africa Data Atlas Universal Index</span>
        </div>
    </AtlasDialog>
  );
};

export default SearchModal;
