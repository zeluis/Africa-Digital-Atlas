import type { CanonicalNavTab } from '../components/NavigationDrawer';
import { AfricanRegion } from '../data/types';
import { UN_REGIONS, COUNTRY_NAV_TITLES } from '../data/africaRegionsCore';
import {
  Compass,
  Map as MapIcon,
  BarChart3,
  Layers,
  BookOpen,
  Anchor,
  GitCompare,
  Database,
  Languages as LanguagesIcon,
  Landmark,
  Grid3X3,
  Boxes,
  Dna,
  Scale,
  FileText,
  MapPin,
  LucideIcon,
} from 'lucide-react';
import { toCanonicalReportId } from './reportLocalization';

// [title, shortTitle, isWorkingPaper?]
const KNOWN_REPORTS_META: Record<string, [string, string, true?]> = {
  'report-genetic-linguistic-blueprints': ['Genetic and Linguistic Blueprints of the African Atlantic Creole', 'Creole Blueprints'],
  'report-genetic-social-structure-cape-verde': ['Genetic and Social Structure of Cape Verde', 'Cape Verde Genetics'],
  'report-creole-admixture-cabo-verde': ['The Trans-Atlantic Slave Trade and Creole Admixture: Cabo Verde & São Tomé', 'Creole Admixture'],
  'report-latest-developments-genetic-legacy': ['Latest Developments: Genetic Legacy of Transatlantic Slave Trade', 'Genetic Legacy'],
  'report-slavery-international-law-reparatory': ['Scholarly Analysis: Slavery, International Law, and Reparatory Justice', 'Reparatory Justice'],
  'report-sovereign-responsibility-reparations': ['Sovereign Responsibility and the Jurisprudence of Global Reparations', 'Sovereign Responsibility'],
  'report-reparations-debt-anthropocene': ['Reparations, Debt & Anthropocene Report', 'Anthropocene Debt'],
  'report-ancestry-ideology-underdevelopment': ['Ancestry, Ideology, and Underdevelopment', 'Ancestry & Development'],
  'report-rao-model-socioeconomic': ['Research: RAO Model and African Socioeconomic Legacies', 'RAO Model'],
  'report-sociological-origins-racism': ['Sociological Origins of Racism and African Underdevelopment', 'Sociological Origins'],
  'report-bantu-expansion-genomics': ['Archaeogenomics of the Bantu Expansion & Continental Demography', 'Bantu Expansion'],
  'rep-bantu-expansion-genomics': ['Archaeogenomics of the Bantu Expansion & Continental Demography', 'Bantu Expansion'],
  'report-trans-saharan-jurisprudence': ['Trans-Saharan Commercial Jurisprudence & Timbuktu Manuscript Charters', 'Trans-Saharan Law'],
  'rep-trans-saharan-jurisprudence': ['Trans-Saharan Commercial Jurisprudence & Timbuktu Manuscript Charters', 'Trans-Saharan Law'],
  'rep-economics-europe-atlantic-2026': ['Atlantic Extraction and European Capital Accumulation (1500–1850)', 'Atlantic Capital', true],
  'wkp-economics-europe-atlantic-2026': ['Atlantic Extraction and European Capital Accumulation (1500–1850)', 'Atlantic Capital', true],
};

export function isReportOrPaperTab(tabId: string): boolean {
  if (!tabId) return false;
  if (tabId.startsWith('report-') || tabId.startsWith('rep-') || tabId.startsWith('wp-') || tabId.startsWith('wkp-')) {
    return true;
  }
  return Boolean(KNOWN_REPORTS_META[tabId]);
}

export interface PageInfo {
  title: string;
  shortTitle: string;
  fullTitle: string;
  category?: string;
  Icon: LucideIcon;
  badge?: string;
}

const REGION_TITLE_MAP: Record<string, AfricanRegion> = {
  'region-northern': 'Northern Africa',
  'region-western': 'Western Africa',
  'region-central': 'Central Africa',
  'region-eastern': 'Eastern Africa',
  'region-southern': 'Southern Africa',
};

// [title, shortTitle, fullTitle, category, Icon]
type PageMetaTuple = [string, string, string, string, LucideIcon];

const STATIC_PAGE_META: Record<string, PageMetaTuple> = {
  overview: ['Overview', 'Overview', 'Continental Overview & Macro Synthesis', 'Afriata Continental Atlas', Compass],
  explore: ['Explore Africa', 'Explore', 'Explore Africa — Interactive Cross-Section', 'Exploration & Geography', Compass],
  map: ['Interactive Atlas Map', 'Atlas Map', 'Interactive Vector Atlas Map & Geospatial Cartography', 'Cartography & Geoscheme', MapIcon],
  analytics: ['Analytics & Indicators', 'Analytics', 'Comparative Macro Analytics & Indicator Benchmarks', 'Comparative Indicators', BarChart3],
  'slave-trade': ['Atlantic Slave Trade', 'Slave Trade', 'Transatlantic & Regional Slave Trade Legacies (1514–1866)', 'Historical Legacies', Anchor],
  iconography: ['Archival Iconography', 'Iconography', 'Transatlantic & Pan-African Archival Iconography (1,220+ Plates)', 'Historical Archives', BookOpen],
  'archival-cartography': ['Archival Cartography', 'Cartography', 'Archival Cartography & Seasonal Maritime Streamlines (16th–19th C.)', 'Historical Cartography GIS', MapIcon],
  'molecular-legacies': ['Molecular Legacies', 'Genomics', 'Molecular & Population Genetics of the Transatlantic Diaspora', 'Population Genomics', Dna],
  'african-development-foundations': ['Development Foundations', 'Development', 'Historical Foundations of African Economic Development', 'Economic History', Landmark],
  pillars: ['Thematic Pillars', 'Pillars', 'Thematic Strategic Development Pillars', 'Strategic Framework', Grid3X3],
  blocs: ['Economic Blocs', 'RECs & Blocs', 'Regional Economic Communities & Integration Blocs (RECs)', 'Regional Integration', Boxes],
  languages: ['Linguistic Heritage', 'Languages', 'African Language Phyla & Linguistic Demography', 'Cultural Heritage', LanguagesIcon],
  heritage: ['UNESCO World Heritage', 'Heritage', 'UNESCO Cultural & Natural World Heritage Sites in Africa', 'Cultural Preservation', Landmark],
  'ethnic-tree': ['Ethnic Tree of Life', 'Tree of Life', 'African Ethnic Phylogeny & Population Genetics Tree', 'Anthropology & Genetics', Dna],
  'research-directory': ['Research Reports', 'Research', 'Afriata Academic Research Monographs & Monographs Directory', 'Monographs & Papers', BookOpen],
  compare: ['Comparative Analysis', 'Compare', 'Cross-Country Comparative Matrix & Analytics', 'Cross-Country Comparison', GitCompare],
  provenance: ['Data Provenance', 'Provenance', 'Multilateral Data Sources, Methodologies & Quality Verification', 'Methodology & Trust', Database],
  privacy: ['Privacy & Data Terms', 'Privacy', 'Privacy Policy, Offline Caching & Data Consent', 'Terms & Compliance', Scale],
};

export function getPageInfo(
  tab: CanonicalNavTab,
  selectedEntityId?: string,
  activeRegion?: AfricanRegion
): PageInfo {
  const regTitle = REGION_TITLE_MAP[tab];
  if (regTitle) {
    return {
      title: regTitle,
      shortTitle: regTitle,
      fullTitle: `${regTitle} — UN M49 Regional Profile`,
      category: 'UN M49 Subregion',
      Icon: Layers,
    };
  }

  if (tab === 'countries') {
    const normalizedId = selectedEntityId?.toUpperCase();
    const entry = normalizedId ? COUNTRY_NAV_TITLES[normalizedId] : null;
    if (entry && normalizedId) {
      const [name, regionIdx] = entry;
      const region = UN_REGIONS[regionIdx];
      return {
        title: name,
        shortTitle: name,
        fullTitle: `${name} (${normalizedId}) — Sovereign Country Dossier`,
        category: `${region} • ${normalizedId}`,
        Icon: MapPin,
        badge: normalizedId,
      };
    }
    return {
      title: 'Country Dossier',
      shortTitle: 'Country',
      fullTitle: 'Sovereign Country Dossier & In-Depth Data',
      category: 'Country Profile',
      Icon: MapPin,
    };
  }

  if (tab === 'regions') {
    const title = activeRegion || 'Regional Profiles';
    return {
      title,
      shortTitle: title,
      fullTitle: `${title} — Continental Geography & Macro Profiles`,
      category: 'UN M49 Subregions',
      Icon: Layers,
    };
  }

  const staticMeta = STATIC_PAGE_META[tab];
  if (staticMeta) {
    const [title, shortTitle, fullTitle, category, Icon] = staticMeta;
    return { title, shortTitle, fullTitle, category, Icon };
  }

  if (typeof tab === 'string' && isReportOrPaperTab(tab)) {
    const meta = KNOWN_REPORTS_META[tab];
    if (meta) {
      return {
        title: meta[0],
        shortTitle: meta[1],
        fullTitle: meta[0],
        category: meta[2] ? 'Afriata Working Paper' : 'Research Monograph',
        Icon: FileText,
      };
    }
  }

  const formattedTitle = String(tab)
    .replace(/^(report-|region-)/, '')
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    title: formattedTitle,
    shortTitle: formattedTitle,
    fullTitle: formattedTitle,
    category: 'Afriata Atlas',
    Icon: FileText,
  };
}

export type NamespaceLookupFn = (
  key: string,
  fallback?: string
) => string;

const REGION_TO_NAV_KEY: Record<string, string> = {
  'Northern Africa': 'region-northern',
  'Western Africa': 'region-western',
  'Central Africa': 'region-central',
  'Eastern Africa': 'region-eastern',
  'Southern Africa': 'region-southern',
};

export function resolvePageText(
  tab: CanonicalNavTab | string,
  field: 't' | 'ft' | 'cat',
  fallback: string,
  ed: NamespaceLookupFn,
  rep: NamespaceLookupFn,
  activeRegion?: AfricanRegion
): string {
  const effectiveTab =
    tab === 'regions' && activeRegion && REGION_TO_NAV_KEY[activeRegion]
      ? REGION_TO_NAV_KEY[activeRegion]
      : tab;
  const edVal = ed(`nav_page.${effectiveTab}.${field}`, '');
  if (edVal) return edVal;
  if (typeof tab === 'string' && isReportOrPaperTab(tab)) {
    const canonical = toCanonicalReportId(tab);
    if (field === 't' || field === 'ft') {
      const repTitle = rep(`rd.${canonical}.t`, '');
      if (repTitle) return repTitle;
    } else if (field === 'cat') {
      const isWp = canonical.startsWith('wkp-') || canonical.startsWith('wp-');
      return rep(isWp ? 'wp.type.working_paper' : 'ra.cat.monograph', fallback);
    }
  }
  return fallback;
}
