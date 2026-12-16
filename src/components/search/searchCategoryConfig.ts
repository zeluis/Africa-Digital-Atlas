import type { SearchCommandSpec, SearchItemType } from './searchIndexBuilder';

export type AppCommandItem = SearchCommandSpec;

export type SearchCategory =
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

export interface SearchCategoryButtonSpec {
  id: SearchCategory;
  label: string;
  activeClass: string;
  iconName?:
    | 'Sparkles'
    | 'Globe'
    | 'MapPin'
    | 'Building2'
    | 'Compass'
    | 'Route'
    | 'Gem'
    | 'Database'
    | 'Crown'
    | 'Users'
    | 'Anchor'
    | 'Landmark'
    | 'Volume2'
    | 'FileText'
    | 'Image'
    | 'TrendingUp';
}

export const SEARCH_CATEGORY_BUTTONS: ReadonlyArray<SearchCategoryButtonSpec> = [
  { id: 'all', label: 'All', activeClass: 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold shadow-xs' },
  { id: 'commands', label: 'Commands', iconName: 'Sparkles', activeClass: 'bg-emerald-600 text-white font-bold shadow-xs' },
  { id: 'countries', label: 'Nations', iconName: 'Globe', activeClass: 'bg-blue-600 text-white font-bold shadow-xs' },
  { id: 'admin1', label: 'Admin-1', iconName: 'MapPin', activeClass: 'bg-emerald-600 text-white font-bold shadow-xs' },
  { id: 'blocs', label: 'Blocs', iconName: 'Building2', activeClass: 'bg-sky-600 text-white font-bold shadow-xs' },
  { id: 'regions', label: 'Regions & Grids', iconName: 'Compass', activeClass: 'bg-cyan-600 text-white font-bold shadow-xs' },
  { id: 'corridors', label: 'Corridors', iconName: 'Route', activeClass: 'bg-amber-600 text-white font-bold shadow-xs' },
  { id: 'minerals', label: 'Minerals', iconName: 'Gem', activeClass: 'bg-amber-700 text-white font-bold shadow-xs' },
  { id: 'datasets', label: 'AKP Datasets', iconName: 'Database', activeClass: 'bg-emerald-700 text-white font-bold shadow-xs' },
  { id: 'kingdoms', label: 'Kingdoms', iconName: 'Crown', activeClass: 'bg-purple-600 text-white font-bold shadow-xs' },
  { id: 'toponyms', label: 'Toponyms', iconName: 'Compass', activeClass: 'bg-amber-700 text-white font-bold shadow-xs' },
  { id: 'ethnicities', label: 'Ethnic Groups', iconName: 'Users', activeClass: 'bg-amber-700 text-white font-bold shadow-xs' },
  { id: 'ports', label: 'Ports', iconName: 'Anchor', activeClass: 'bg-rose-600 text-white font-bold shadow-xs' },
  { id: 'heritage', label: 'Heritage', iconName: 'Landmark', activeClass: 'bg-purple-600 text-white font-bold shadow-xs' },
  { id: 'languages', label: 'Languages', iconName: 'Volume2', activeClass: 'bg-teal-600 text-white font-bold shadow-xs' },
  { id: 'reports', label: 'Monographs', iconName: 'FileText', activeClass: 'bg-indigo-600 text-white font-bold shadow-xs' },
  { id: 'iconography', label: 'Iconography', iconName: 'Image', activeClass: 'bg-amber-700 hover:bg-amber-800 text-white font-bold shadow-xs' },
  { id: 'indicators', label: 'Indicators', iconName: 'TrendingUp', activeClass: 'bg-emerald-600 text-white font-bold shadow-xs' },
];

export const ALL_SEARCH_ITEM_TYPES: ReadonlyArray<SearchItemType['type']> = [
  'command', 'entity', 'admin1', 'bloc', 'region', 'powerPool', 'corridor',
  'mineral', 'dataset', 'kingdom', 'toponym', 'ethnic', 'port', 'language',
  'indicator', 'report', 'workingPaper', 'iconography', 'castas', 'heritage',
];

export const ALLOWED_KINDS_BY_CATEGORY: Record<SearchCategory, ReadonlyArray<SearchItemType['type']>> = {
  all: ALL_SEARCH_ITEM_TYPES,
  commands: ['command'],
  countries: ['entity'],
  admin1: ['admin1'],
  blocs: ['bloc'],
  regions: ['region', 'powerPool'],
  corridors: ['corridor'],
  minerals: ['mineral'],
  datasets: ['dataset'],
  kingdoms: ['kingdom'],
  toponyms: ['toponym'],
  ethnicities: ['ethnic'],
  ports: ['port'],
  languages: ['language'],
  indicators: ['indicator'],
  reports: ['report', 'workingPaper'],
  iconography: ['iconography', 'castas'],
  heritage: ['heritage'],
};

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
