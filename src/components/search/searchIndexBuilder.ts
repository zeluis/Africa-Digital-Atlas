import MiniSearch from 'minisearch';
import { atlas } from '../../data/atlas-store';
import { AtlasEntity, IndicatorDefinition, HeritageSite, AfricanRegion, AfriataAdmin1 } from '../../data/types';
import { SLAVE_TRADE_ILLUSTRATIONS, SlaveTradeIllustration } from '../../data/slaveTradeIllustrations';
import { CASTAS_ARCHIVE_ITEMS, CastasArchivalItem } from '../../data/castasArchive';
import { ResearchReport } from '../../data/reportsData';
import { getAllReports } from '../../data/reportsDataLoader';
import { normalizeSearchText, tokenizeSearchText } from '../../utils/textNormalize';
import { PRE_COLONIAL_ENTITIES, PreColonialEntity } from '../../data/archivalCartographyData';
import {
  DETAILED_KINGDOMS_DATA,
  KingdomDetailedRecord,
  TOPONYM_CONCORDANCE_INDEX,
  ToponymConcordanceItem,
  ALL_TRADE_CORRIDORS,
  TradeCorridorPath,
} from '../../data/preColonialKingdomsDetailed';
import { INITIAL_UNESCO_HERITAGE_SITES, ISO2_TO_ISO3_MAP } from '../../data/unescoHeritageRegistry';
import { AFRICAN_MOTHER_TONGUES, MotherTongueEntry } from '../../data/motherTonguesAudioData';
import { WORKING_PAPERS_SERIES, WorkingPaperEntry } from '../../data/methodologyDossierData';
import { ETHNIC_NODES, EthnicNode } from '../../data/ethnicTreeData';
import { AFRICAN_EMBARKATION_PORTS, AfricanEmbarkationPort } from '../../data/slaveVoyagesPorts';
import { getAllBlocs, EntityBlocDefinition } from '../../data/entityBlocs';
import { WIKIPEDIA_BLOC_DOSSIERS, BlocWikiDossier } from '../../data/wikipediaBlocAtlas';
import { WIKIPEDIA_REGIONAL_ATLAS, RegionalWikiDossier } from '../../data/wikipediaRegionalAtlas';
import { REGIONAL_POWER_POOLS, RegionalPowerPool } from '../../data/regionalSpecializedAtlas';
import { AFCFTA_CORRIDOR_PRESETS, TradeCorridorPreset } from '../../data/afcftaSimulatorData';
import { ALL_ADMIN1_SUBDIVISIONS, isAfriataGeographyLoaded } from '../../data/afriataGeographyData';
import { CRITICAL_MINERALS_REGISTRY, CriticalMineralDeposit } from '../../data/criticalMineralsData';
import { AKP_REGISTRY_241_DATASETS, AkpDatasetRecord } from '../../data/akpRegistry241';

export interface IndexedHeritageRecord extends HeritageSite {
  whcId?: number;
  states?: string;
}

export interface SearchRegionRecord {
  region: AfricanRegion;
  m49Code: string;
  auRegion: string;
  headline: string;
  keywords: string;
  wiki?: RegionalWikiDossier;
}

export interface SearchBlocRecord extends EntityBlocDefinition {
  wiki?: BlocWikiDossier;
}

const CANONICAL_UN_REGION_BASELINES: Array<Omit<SearchRegionRecord, 'wiki'>> = [
  {
    region: 'Northern Africa',
    m49Code: '015',
    auRegion: 'North Africa',
    headline: 'Mediterranean & Saharan northern tier (DZA, EGY, LBY, MAR, SDN, TUN)',
    keywords: 'maghreb nile sahara arab union cairo casablanca algiers tunis',
  },
  {
    region: 'Western Africa',
    m49Code: '011',
    auRegion: 'West Africa',
    headline: 'ECOWAS & Sahel-Atlantic corridor (16 sovereign states from CPV to NGA)',
    keywords: 'ecowas uemoa niger river guinea savanna sahel lagos dakar accra abidjan',
  },
  {
    region: 'Central Africa',
    m49Code: '017',
    auRegion: 'Central Africa',
    headline: 'Congo Basin & ECCAS/CEMAC states (9 sovereign nations)',
    keywords: 'congo basin rainforest eccas cemac kinshasa yaounde libreville luanda',
  },
  {
    region: 'Eastern Africa',
    m49Code: '014',
    auRegion: 'East Africa',
    headline: 'Horn of Africa, Great Lakes & Indian Ocean islands (18 sovereign nations)',
    keywords: 'eac igad rift valley horn ethiopia kenya tanzania rwanda nairobi addis ababa',
  },
  {
    region: 'Southern Africa',
    m49Code: '018',
    auRegion: 'Southern Africa',
    headline: 'SACU & Kalahari-Zambezi southern tier (BWA, SWZ, LSO, NAM, ZAF)',
    keywords: 'sacu sadc kalahari zambezi johannesburg gaborone windhoek maseru mbabane',
  },
];

export interface SearchCommandSpec {
  id: string;
  title: string;
  subtitle: string;
  tab: string;
  action?: 'toggleTheme' | 'openAfcfta' | 'openAcademicExport' | 'openDoiVerification';
  iconName: string;
  category: string;
  shortcut?: string;
  keywords: string[];
}

export interface SearchMineralRecord {
  iso3: string;
  countryName: string;
  deposit: CriticalMineralDeposit;
  profileSummary: string;
}

const AKP_PILLAR_TO_THEMATIC: Record<AkpDatasetRecord['pillar'], string> = {
  demographics: 'demographics',
  energy_infra: 'energy',
  environment: 'climate',
  agriculture: 'agriculture',
  economic: 'trade',
};

export function resolveDatasetRoute(dataset: AkpDatasetRecord): string {
  if (dataset.choroplethMetricId) {
    return `map?metric=${encodeURIComponent(dataset.choroplethMetricId)}`;
  }
  const pillar = AKP_PILLAR_TO_THEMATIC[dataset.pillar] || 'geography';
  return `pillars?pillar=${encodeURIComponent(pillar)}`;
}

export type SearchCorridorRecord =
  | { source: 'precolonial'; corridor: TradeCorridorPath }
  | { source: 'afcfta'; corridor: TradeCorridorPreset };

export interface SearchPowerPoolRecord {
  region: AfricanRegion;
  pool: RegionalPowerPool;
}

export type SearchItemType =
  | { type: 'command'; data: SearchCommandSpec }
  | { type: 'entity'; data: AtlasEntity }
  | { type: 'admin1'; data: AfriataAdmin1 }
  | { type: 'bloc'; data: SearchBlocRecord }
  | { type: 'region'; data: SearchRegionRecord }
  | { type: 'mineral'; data: SearchMineralRecord }
  | { type: 'dataset'; data: AkpDatasetRecord }
  | { type: 'kingdom'; data: PreColonialEntity & { detail?: KingdomDetailedRecord } }
  | { type: 'toponym'; data: ToponymConcordanceItem }
  | { type: 'corridor'; data: SearchCorridorRecord }
  | { type: 'powerPool'; data: SearchPowerPoolRecord }
  | { type: 'ethnic'; data: EthnicNode }
  | { type: 'port'; data: AfricanEmbarkationPort }
  | { type: 'language'; data: MotherTongueEntry }
  | { type: 'indicator'; data: IndicatorDefinition }
  | { type: 'heritage'; data: IndexedHeritageRecord }
  | { type: 'iconography'; data: SlaveTradeIllustration }
  | { type: 'castas'; data: CastasArchivalItem }
  | { type: 'report'; data: ResearchReport }
  | { type: 'workingPaper'; data: WorkingPaperEntry };

export interface UnifiedSearchDoc {
  id: string;
  kind: SearchItemType['type'];
  primary: string;
  code: string;
  secondary: string;
  meta: string;
  payload: SearchItemType;
}

export interface SearchDatasetSnapshots {
  kingdoms: Array<PreColonialEntity & { detail?: KingdomDetailedRecord }>;
  heritage: IndexedHeritageRecord[];
  languages: MotherTongueEntry[];
  reports: ResearchReport[];
  blocs?: SearchBlocRecord[];
  regions?: SearchRegionRecord[];
  minerals?: SearchMineralRecord[];
  datasets?: AkpDatasetRecord[];
  toponyms?: ToponymConcordanceItem[];
  corridors?: SearchCorridorRecord[];
  powerPools?: SearchPowerPoolRecord[];
}

export interface UnifiedSearchBundle {
  mini: MiniSearch<UnifiedSearchDoc>;
  docsById: Map<string, UnifiedSearchDoc>;
}

let cachedSearchIndex: {
  key: string;
  mini: MiniSearch<UnifiedSearchDoc>;
  docsById: Map<string, UnifiedSearchDoc>;
} | null = null;

export function buildSearchDatasetSnapshots(): SearchDatasetSnapshots {
  const kingdomMap = new Map<string, PreColonialEntity & { detail?: KingdomDetailedRecord }>();
  for (const entity of PRE_COLONIAL_ENTITIES) {
    kingdomMap.set(entity.id, { ...entity, detail: DETAILED_KINGDOMS_DATA[entity.id] });
  }
  for (const detail of Object.values(DETAILED_KINGDOMS_DATA)) {
    if (!kingdomMap.has(detail.id)) {
      kingdomMap.set(detail.id, {
        id: detail.id,
        name: detail.name,
        period: detail.period,
        region: detail.region,
        regionBadge: detail.regionBadge,
        capital: detail.capital,
        coordinates: detail.coordinates,
        svgCoordinates: detail.svgCoordinates,
        modernCountries: detail.modernCountries,
        significance: detail.summaryNarrative,
        tradeSpecialty: detail.majorCommodities.join(', '),
        color: detail.color,
        detail,
      });
    }
  }

  const mergedHeritage: IndexedHeritageRecord[] = [];
  const seenKeys = new Set<string>();
  for (const site of INITIAL_UNESCO_HERITAGE_SITES) {
    const firstIso2 = (site.isoCode || '').split(',')[0]?.trim().toLowerCase() || '';
    const mappedEntityId = site.entityId || ISO2_TO_ISO3_MAP[firstIso2] || 'AFR';
    const normKey = normalizeSearchText(site.site);
    seenKeys.add(normKey);
    mergedHeritage.push({
      id: `whc-${site.idNumber}`,
      unescoId: site.idNumber,
      whcId: site.idNumber,
      entityId: mappedEntityId,
      name: site.site,
      category: site.category,
      inscribedYear: site.dateInscribed,
      description: site.shortDescription || `${site.category} UNESCO World Heritage site in ${site.states}`,
      location: site.location || site.states,
      states: site.states,
      criteria: site.criteriaTxt,
      endangered: Boolean(site.danger),
    });
  }
  for (const site of atlas.getHeritageSites()) {
    const normKey = normalizeSearchText(site.name);
    if (seenKeys.has(normKey)) continue;
    seenKeys.add(normKey);
    mergedHeritage.push(site);
  }

  const blocs: SearchBlocRecord[] = getAllBlocs().map((b) => ({
    ...b,
    wiki: WIKIPEDIA_BLOC_DOSSIERS[b.id],
  }));

  const regions: SearchRegionRecord[] = CANONICAL_UN_REGION_BASELINES.map((base) => ({
    ...base,
    wiki: WIKIPEDIA_REGIONAL_ATLAS[base.region],
  }));

  const minerals: SearchMineralRecord[] = [];
  for (const profile of Object.values(CRITICAL_MINERALS_REGISTRY)) {
    const countryName = atlas.getEntity(profile.iso3)?.name || profile.iso3;
    for (const deposit of profile.keyMinerals || []) {
      minerals.push({
        iso3: profile.iso3,
        countryName,
        deposit,
        profileSummary: profile.summary,
      });
    }
  }

  const corridors: SearchCorridorRecord[] = [
    ...ALL_TRADE_CORRIDORS.map((corridor): SearchCorridorRecord => ({ source: 'precolonial', corridor })),
    ...AFCFTA_CORRIDOR_PRESETS.map((corridor): SearchCorridorRecord => ({ source: 'afcfta', corridor })),
  ];

  const powerPools: SearchPowerPoolRecord[] = Object.entries(REGIONAL_POWER_POOLS)
    .filter(([, pool]) => Boolean(pool && pool.acronym))
    .map(([region, pool]) => ({
      region: region as AfricanRegion,
      pool,
    }));

  return {
    kingdoms: Array.from(kingdomMap.values()),
    heritage: mergedHeritage,
    languages: Object.values(AFRICAN_MOTHER_TONGUES),
    reports: Object.values(getAllReports()),
    blocs,
    regions,
    minerals,
    datasets: [...AKP_REGISTRY_241_DATASETS],
    toponyms: [...TOPONYM_CONCORDANCE_INDEX],
    corridors,
    powerPools,
  };
}

export function buildUnifiedSearchIndex(
  commands: SearchCommandSpec[],
  snapshots: SearchDatasetSnapshots,
  locale = 'en'
): UnifiedSearchBundle {
  const {
    kingdoms,
    heritage,
    languages,
    reports,
    blocs = [],
    regions = [],
    minerals = [],
    datasets = [],
    toponyms = [],
    corridors = [],
    powerPools = [],
  } = snapshots;
  const indicatorCount = atlas.getAllIndicators().length;
  const blocWikiCount = Object.keys(WIKIPEDIA_BLOC_DOSSIERS).length;
  const regionWikiCount = Object.keys(WIKIPEDIA_REGIONAL_ATLAS).length;
  const admin1Count = isAfriataGeographyLoaded() ? ALL_ADMIN1_SUBDIVISIONS.length : 0;
  const cacheKey = `${kingdoms.length}:${heritage.length}:${languages.length}:${reports.length}:${SLAVE_TRADE_ILLUSTRATIONS.length}:${ETHNIC_NODES.length}:${AFRICAN_EMBARKATION_PORTS.length}:${indicatorCount}:${blocs.length}:${blocWikiCount}:${regionWikiCount}:${admin1Count}:${minerals.length}:${datasets.length}:${toponyms.length}:${corridors.length}:${powerPools.length}`;
  if (cachedSearchIndex && cachedSearchIndex.key === cacheKey) {
    return { mini: cachedSearchIndex.mini, docsById: cachedSearchIndex.docsById };
  }

  const docs: UnifiedSearchDoc[] = [];

  for (const cmd of commands) {
    docs.push({
      id: `cmd:${cmd.id}`,
      kind: 'command',
      primary: cmd.title,
      code: cmd.tab,
      secondary: cmd.subtitle,
      meta: `${cmd.category} ${cmd.keywords.join(' ')}`,
      payload: { type: 'command', data: cmd },
    });
  }
  for (const e of atlas.getAllEntities()) {
    docs.push({
      id: `ent:${e.id}`,
      kind: 'entity',
      primary: e.name,
      code: `${e.id} ${e.iso2 || ''}`,
      secondary: `${e.officialName} ${e.capital}`,
      meta: `${e.region} ${e.subregion || ''}`,
      payload: { type: 'entity', data: e },
    });
  }
  for (const bloc of blocs) {
    const wikiText = bloc.wiki
      ? `${bloc.wiki.foundingTreaty} ${bloc.wiki.headquartersCity} ${bloc.wiki.extract}`
      : '';
    docs.push({
      id: `blc:${bloc.id}`,
      kind: 'bloc',
      primary: `${bloc.shortName} ${bloc.name}`,
      code: `${bloc.id} ${bloc.headquarters || ''}`,
      secondary: `${bloc.category} ${bloc.memberCount} states`,
      meta: `${bloc.description} ${bloc.memberIso3s.join(' ')} ${wikiText}`,
      payload: { type: 'bloc', data: bloc },
    });
  }
  for (const reg of regions) {
    const wikiText = reg.wiki
      ? `${reg.wiki.extract} ${reg.wiki.economy.topCommodities.join(' ')} ${reg.wiki.politics.primaryRecs.map((r) => r.acronym).join(' ')}`
      : '';
    docs.push({
      id: `reg:${reg.m49Code}`,
      kind: 'region',
      primary: reg.region,
      code: `M49 ${reg.m49Code} ${reg.auRegion}`,
      secondary: reg.headline,
      meta: `${reg.keywords} ${wikiText}`,
      payload: { type: 'region', data: reg },
    });
  }
  for (const kingdom of kingdoms) {
    docs.push({
      id: `kng:${kingdom.id}`,
      kind: 'kingdom',
      primary: kingdom.name,
      code: `${kingdom.capital} ${(kingdom.detail?.modernIso3Codes || []).join(' ')}`,
      secondary: `${kingdom.period} ${kingdom.region} ${kingdom.tradeSpecialty}`,
      meta: `${kingdom.modernCountries.join(' ')} ${kingdom.significance} ${kingdom.detail?.nativeName || ''} ${kingdom.detail?.dynasty || ''}`,
      payload: { type: 'kingdom', data: kingdom },
    });
  }
  for (const lang of languages) {
    docs.push({
      id: `lng:${lang.id}`,
      kind: 'language',
      primary: `${lang.language} ${lang.autonym}`,
      code: `${lang.isoCode} ${lang.bcp47Tag}`,
      secondary: `${lang.family} ${lang.country}`,
      meta: `${lang.greetingText} ${lang.greetingMeaning} ${lang.proverbTranslation} ${lang.provenanceBadge}`,
      payload: { type: 'language', data: lang },
    });
  }
  for (const ind of atlas.getAllIndicators()) {
    docs.push({
      id: `ind:${ind.id}`,
      kind: 'indicator',
      primary: ind.name,
      code: ind.id,
      secondary: ind.domain,
      meta: ind.definition || '',
      payload: { type: 'indicator', data: ind },
    });
  }
  const seenReportTitles = new Set<string>();
  for (const rep of reports) {
    seenReportTitles.add(normalizeSearchText(rep.title));
    docs.push({
      id: `rep:${rep.id}`,
      kind: 'report',
      primary: rep.title,
      code: `${rep.seriesNumber || rep.id} ${rep.doi || ''}`,
      secondary: rep.subtitle || rep.categoryLabel,
      meta: `${rep.authors.join(' ')} ${rep.categoryLabel} ${rep.isWorkingPaper ? 'working paper policy brief' : 'monograph'}`,
      payload: { type: 'report', data: rep },
    });
  }
  for (const wp of WORKING_PAPERS_SERIES) {
    if (seenReportTitles.has(normalizeSearchText(wp.title))) continue;
    docs.push({
      id: `wkp:${wp.id}`,
      kind: 'workingPaper',
      primary: wp.title,
      code: `${wp.seriesNumber} ${wp.jelCodes.join(' ')}`,
      secondary: `${wp.type} ${wp.subtitle}`,
      meta: `${wp.author} ${wp.abstract} ${wp.keyFindings.join(' ')}`,
      payload: { type: 'workingPaper', data: wp },
    });
  }
  for (const ill of SLAVE_TRADE_ILLUSTRATIONS) {
    docs.push({
      id: `ill:${ill.objectId || ill.regId}`,
      kind: 'iconography',
      primary: ill.title,
      code: ill.regId,
      secondary: ill.source,
      meta: `${ill.researchers.join(' ')} ${ill.collectionNames.join(' ')}`,
      payload: { type: 'iconography', data: ill },
    });
  }
  for (const c of CASTAS_ARCHIVE_ITEMS) {
    docs.push({
      id: `cas:${c.id}`,
      kind: 'castas',
      primary: c.title,
      code: c.id,
      secondary: `${c.creator} ${c.category}`,
      meta: c.description,
      payload: { type: 'castas', data: c },
    });
  }
  for (const site of heritage) {
    docs.push({
      id: `her:${site.id}`,
      kind: 'heritage',
      primary: site.name,
      code: `${site.entityId} ${site.whcId ? `WHC ${site.whcId}` : ''}`,
      secondary: `${site.location} ${site.states || ''} ${site.category}`,
      meta: site.description || '',
      payload: { type: 'heritage', data: site },
    });
  }
  for (const node of ETHNIC_NODES) {
    docs.push({
      id: `eth:${node.id}`,
      kind: 'ethnic',
      primary: node.name,
      code: `${node.countryCode} ${node.id}`,
      secondary: `${node.country} ${node.region} ${node.linguisticFamily}`,
      meta: `${node.tastContext} ${node.historicalEmbarkation}`,
      payload: { type: 'ethnic', data: node },
    });
  }
  for (const port of AFRICAN_EMBARKATION_PORTS) {
    docs.push({
      id: `prt:${port.id}`,
      kind: 'port',
      primary: `${port.name} ${port.historicalAliases.join(' ')}`,
      code: port.id,
      secondary: `${port.countryModern} ${port.region} ${port.fortOrType}`,
      meta: `${port.indigenousPolity} ${port.primaryEthnicGroups.join(' ')} ${port.primaryDestinations.join(' ')}`,
      payload: { type: 'port', data: port },
    });
  }
  if (admin1Count > 0) {
    for (const adm of ALL_ADMIN1_SUBDIVISIONS) {
      docs.push({
        id: `adm:${adm.id}`,
        kind: 'admin1',
        primary: adm.name,
        code: `${adm.iso3 || adm.parent} ${adm.admin1Code}`,
        secondary: `${adm.countryName || adm.parent} ${adm.regionName || ''}`,
        meta: `${adm.sourceName || ''} admin1 province state region subdivision`,
        payload: { type: 'admin1', data: adm },
      });
    }
  }

  for (let mIdx = 0; mIdx < minerals.length; mIdx++) {
    const min = minerals[mIdx];
    docs.push({
      id: `min:${min.iso3}:${mIdx}`,
      kind: 'mineral',
      primary: `${min.deposit.mineral} ${min.countryName}`,
      code: `${min.iso3} ${min.deposit.chemicalSymbol}`,
      secondary: `${min.deposit.category} ${min.deposit.primaryLocations.join(' ')}`,
      meta: `${min.deposit.strategicApplication} ${min.deposit.refiningStatus} ${min.profileSummary} critical mineral economy`,
      payload: { type: 'mineral', data: min },
    });
  }
  for (const ds of datasets) {
    docs.push({
      id: `akp:${ds.id}`,
      kind: 'dataset',
      primary: ds.title,
      code: `${ds.code} ${ds.choroplethMetricId || ''}`,
      secondary: `${ds.leadAgency} ${ds.subDomain}`,
      meta: `${ds.description} ${ds.tags.join(' ')} ${ds.pillar} akp dataset`,
      payload: { type: 'dataset', data: ds },
    });
  }
  for (let tIdx = 0; tIdx < toponyms.length; tIdx++) {
    const tp = toponyms[tIdx];
    docs.push({
      id: `top:${tIdx}:${normalizeSearchText(tp.antiqueName)}`,
      kind: 'toponym',
      primary: `${tp.antiqueName} ${tp.indigenousName} ${tp.modernName}`,
      code: `${tp.category} ${tp.plateSource}`,
      secondary: `${tp.modernCountry} ${tp.modernName}`,
      meta: `${tp.note} historical toponym concordance antique map`,
      payload: { type: 'toponym', data: tp },
    });
  }
  for (let cIdx = 0; cIdx < corridors.length; cIdx++) {
    const cor = corridors[cIdx];
    if (cor.source === 'precolonial') {
      const c = cor.corridor;
      docs.push({
        id: `cor:pre:${c.id}:${cIdx}`,
        kind: 'corridor',
        primary: c.name,
        code: `${c.commodity} ${c.startName} ${c.endName}`,
        secondary: `${c.kingdomName || 'Trans-Regional'} · ${c.historicalPeriod || ''}`,
        meta: `${c.volumeDescription} ${c.economicSignificance || ''} ${(c.cargoTypes || []).join(' ')} trade corridor caravan route`,
        payload: { type: 'corridor', data: cor },
      });
    } else {
      const c = cor.corridor;
      docs.push({
        id: `cor:afcfta:${c.id}:${cIdx}`,
        kind: 'corridor',
        primary: c.name,
        code: `${c.rec} ${c.originCountry} ${c.destinationCountry}`,
        secondary: `${c.region} · ${c.originPort} → ${c.destinationHub}`,
        meta: `${c.transitCountries.join(' ')} ${c.strategicLogisticsNote} afcfta trade corridor customs border`,
        payload: { type: 'corridor', data: cor },
      });
    }
  }
  for (const pp of powerPools) {
    docs.push({
      id: `pwr:${pp.pool.id}`,
      kind: 'powerPool',
      primary: `${pp.pool.acronym} ${pp.pool.name}`,
      code: `${pp.region} ${pp.pool.headquarters}`,
      secondary: `${pp.pool.participatingNations} nations · ${new Intl.NumberFormat(locale).format(pp.pool.totalInstalledCapacityMW)} MW`,
      meta: `${pp.pool.strategicVision} ${pp.pool.flagshipTransmissionProjects.map((p) => p.name).join(' ')} power pool electricity grid transmission`,
      payload: { type: 'powerPool', data: pp },
    });
  }

  const docsById = new Map<string, UnifiedSearchDoc>(docs.map((d) => [d.id, d]));
  const mini = new MiniSearch<UnifiedSearchDoc>({
    fields: ['primary', 'code', 'secondary', 'meta'],
    storeFields: ['id', 'kind'],
    tokenize: (text) => tokenizeSearchText(text),
    processTerm: (term) => (term.length >= 1 ? term : null),
  });
  mini.addAll(docs);
  cachedSearchIndex = { key: cacheKey, mini, docsById };
  return { mini, docsById };
}

export function getUnfilteredSearchGroups(
  commands: SearchCommandSpec[],
  snapshots: SearchDatasetSnapshots,
  selectedCategory: string
) {
  return {
    commands: (selectedCategory === 'all' || selectedCategory === 'commands') ? commands.slice(0, selectedCategory === 'commands' ? 8 : 4) : [],
    entities: (selectedCategory === 'all' || selectedCategory === 'countries') ? atlas.getAllEntities().slice(0, 6) : [],
    admin1: selectedCategory === 'admin1' ? ALL_ADMIN1_SUBDIVISIONS.slice(0, 8) : [],
    blocs: (selectedCategory === 'all' || selectedCategory === 'blocs') ? (snapshots.blocs || []).slice(0, selectedCategory === 'blocs' ? 12 : 2) : [],
    regions: (selectedCategory === 'all' || selectedCategory === 'regions') ? (snapshots.regions || []).slice(0, 5) : [],
    minerals: selectedCategory === 'minerals' ? (snapshots.minerals || []).slice(0, 8) : [],
    datasets: selectedCategory === 'datasets' ? (snapshots.datasets || []).slice(0, 8) : [],
    kingdoms: (selectedCategory === 'all' || selectedCategory === 'kingdoms') ? snapshots.kingdoms.slice(0, selectedCategory === 'kingdoms' ? 8 : 2) : [],
    toponyms: (selectedCategory === 'all' || selectedCategory === 'toponyms') ? (snapshots.toponyms || []).slice(0, selectedCategory === 'toponyms' ? 10 : 2) : [],
    corridors: selectedCategory === 'corridors' ? (snapshots.corridors || []).slice(0, 10) : [],
    powerPools: selectedCategory === 'regions' ? (snapshots.powerPools || []).slice(0, 5) : [],
    ethnicities: (selectedCategory === 'all' || selectedCategory === 'ethnicities') ? ETHNIC_NODES.slice(0, selectedCategory === 'ethnicities' ? 8 : 2) : [],
    ports: (selectedCategory === 'all' || selectedCategory === 'ports') ? AFRICAN_EMBARKATION_PORTS.slice(0, selectedCategory === 'ports' ? 8 : 2) : [],
    languages: (selectedCategory === 'all' || selectedCategory === 'languages') ? snapshots.languages.slice(0, selectedCategory === 'languages' ? 8 : 2) : [],
    indicators: (selectedCategory === 'all' || selectedCategory === 'indicators') ? atlas.getAllIndicators().slice(0, 4) : [],
    reports: (selectedCategory === 'all' || selectedCategory === 'reports') ? snapshots.reports.slice(0, 3) : [],
    workingPapers: (selectedCategory === 'all' || selectedCategory === 'reports') ? WORKING_PAPERS_SERIES.slice(0, 2) : [],
    iconography: (selectedCategory === 'all' || selectedCategory === 'iconography') ? SLAVE_TRADE_ILLUSTRATIONS.slice(0, 3) : [],
    castas: (selectedCategory === 'all' || selectedCategory === 'iconography') ? CASTAS_ARCHIVE_ITEMS.slice(0, 2) : [],
    heritage: (selectedCategory === 'all' || selectedCategory === 'heritage') ? snapshots.heritage.slice(0, selectedCategory === 'heritage' ? 8 : 2) : [],
  };
}
