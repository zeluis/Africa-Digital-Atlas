/**
 * Taxonomic dictionaries, geographic normalization, and pillar/publication
 * inference helpers extracted from notebookIngestionPipeline.ts (Wave 86).
 */

import {
  AfriataPillar,
  AfriataPublicationType,
  CONTROLLED_PILLARS,
  CONTROLLED_UN_REGIONS,
  CONTROLLED_TAST_HISTORICAL_REGIONS,
} from '../types/afriataReport';

/**
 * Common ISO-3 Country dictionary for African and diaspora homelands
 */
export const COUNTRY_TO_ISO3_MAP: Record<string, string> = {
  nigeria: 'NGA',
  cameroon: 'CMR',
  cameroun: 'CMR',
  senegal: 'SEN',
  ghana: 'GHA',
  kenya: 'KEN',
  ethiopia: 'ETH',
  congo: 'COG',
  'dr congo': 'COD',
  'democratic republic of the congo': 'COD',
  zaire: 'COD',
  angola: 'AGO',
  'south africa': 'ZAF',
  'cabo verde': 'CPV',
  'cape verde': 'CPV',
  mali: 'MLI',
  guinea: 'GIN',
  'guinea-bissau': 'GNB',
  'sierra leone': 'SLE',
  liberia: 'LBR',
  "cote d'ivoire": 'CIV',
  'ivory coast': 'CIV',
  togo: 'TGO',
  benin: 'BEN',
  gabon: 'GAB',
  tanzania: 'TZA',
  uganda: 'UGA',
  rwanda: 'RWA',
  burundi: 'BDI',
  mozambique: 'MOZ',
  zambia: 'ZMB',
  zimbabwe: 'ZWE',
  namibia: 'NAM',
  botswana: 'BWA',
  egypt: 'EGY',
  morocco: 'MAR',
  algeria: 'DZA',
  tunisia: 'TUN',
  sudan: 'SDN',
  'south sudan': 'SSD',
  somalia: 'SOM',
  madagascar: 'MDG',
  mauritius: 'MUS',
  haiti: 'HTI',
  brazil: 'BRA',
  cuba: 'CUB',
  jamaica: 'JAM',
  'trinidad and tobago': 'TTO',
  barbados: 'BRB',
  colombia: 'COL',
  'united states': 'USA',
  usa: 'USA',
};

/**
 * Weighted dictionary for taxonomic pillar classification
 */
export const PILLAR_KEYWORD_WEIGHTS: Record<AfriataPillar, string[]> = {
  genetics: [
    'genetics', 'genomic', 'genome', 'paleogenomics', 'dna', 'admixture', 'haplogroup',
    'mitochondrial', 'y-chromosome', 'allele', 'identity-by-descent', 'ibd', 'strata',
    'lineage', 'molecular', 'mutation', 'sequencing', 'bioarchaeology', 'coancestry',
  ],
  law: [
    'sovereignty', 'treaty', 'jurisprudence', 'customary law', 'liability', 'reparations',
    'international law', 'decolonization', 'jurisdiction', 'un charter', 'african union',
    'arbitration', 'legal', 'doctrine', 'statute', 'chattel', 'berlin conference',
  ],
  development: [
    'development', 'counterfactual', 'industrialization', 'divergence', 'capital accumulation',
    'value added', 'net surplus', 'colonial extraction', 'econometric', 'shapley',
    'productivity', 'manufacturing', 'wages', 'general-equilibrium', 'economic growth',
  ],
  macroeconomics: [
    'macroeconomics', 'gdp', 'debt', 'trade', 'currency', 'monetary', 'inflation',
    'ecowas', 'afcfta', 'structural adjustment', 'fiscal', 'imf', 'world bank',
    'banking', 'commodities', 'extractive', 'taxation', 'capital flight',
  ],
  history: [
    'transatlantic', 'slave trade', 'voyages', 'resistance', 'plantation', 'maroon',
    'middle passage', 'emancipation', 'colonial', 'archival', 'historiography',
    '18th century', '19th century', '17th century', '16th century', 'kingdom', 'empire',
  ],
  heritage: [
    'unesco', 'monument', 'archaeology', 'artefact', 'intangible heritage', 'preservation',
    'material culture', 'sanctuary', 'sacred', 'restitution', 'museum', 'excavation',
  ],
  climate: [
    'climate', 'sahel', 'rainfall', 'drought', 'desertification', 'lake chad', 'cop',
    'biodiversity', 'ecology', 'carbon', 'hydrology', 'renewable', 'pastoralism',
  ],
  demography: [
    'demography', 'demographic', 'census', 'population', 'mortality', 'fertility',
    'density', 'urbanization', 'embarkation', 'disembarkation', 'captives',
  ],
  migration: [
    'migration', 'diaspora', 'refugee', 'trans-saharan', 'corridor', 'displacement',
    'exile', 'creole', 'remittances', 'cross-border', 'mobility',
  ],
  culture: [
    'linguistics', 'bantu', 'mande', 'creole', 'syntax', 'phonology', 'oral tradition',
    'musicology', 'cosmology', 'griot', 'proverb', 'dialects', 'morphosyntax',
  ],
  geography: [
    'cartography', 'geoscheme', 'gis', 'spatial', 'topography', 'watershed', 'river basin',
    'rift valley', 'coastal', 'geomorphology', 'boundary', 'territory',
  ],
};

/**
 * Normalizes any pillar or category string from YAML frontmatter into a canonical AfriataPillar
 */
export function normalizePillarKey(rawPillar?: string, rawCategory?: string): AfriataPillar | null {
  const candidates = [rawPillar, rawCategory].filter(Boolean).map(s => String(s).trim().toLowerCase());
  for (const val of candidates) {
    if (val in CONTROLLED_PILLARS) {
      return val as AfriataPillar;
    }
    if (['development', 'economic-development', 'development-sociology', 'economics', 'historical-economics', 'political-economy'].includes(val)) {
      return 'development';
    }
    if (['macroeconomics', 'trade', 'finance', 'monetary'].includes(val)) {
      return 'macroeconomics';
    }
    if (['law', 'international-law', 'international law', 'jurisprudence', 'reparations', 'sovereignty', 'legal'].includes(val)) {
      return 'law';
    }
    if (['genetics', 'genomics', 'dna', 'admixture', 'paleogenomics', 'archaeogenomics', 'molecular'].includes(val)) {
      return 'genetics';
    }
    if (['history', 'atlantic-history', 'african-history', 'historical-sociology', 'slave-trade', 'tast'].includes(val)) {
      return 'history';
    }
    if (['heritage', 'bioarchaeology', 'archaeology', 'cultural-heritage'].includes(val)) {
      return 'heritage';
    }
    if (['climate', 'environment', 'ecology', 'anthropocene'].includes(val)) {
      return 'climate';
    }
    if (['demography', 'population', 'voyages'].includes(val)) {
      return 'demography';
    }
    if (['migration', 'diaspora'].includes(val)) {
      return 'migration';
    }
    if (['culture', 'linguistics', 'languages'].includes(val)) {
      return 'culture';
    }
    if (['geography', 'cartography', 'spatial'].includes(val)) {
      return 'geography';
    }
  }
  return null;
}

/**
 * Extracts and normalizes ISO-3 country codes and UN/TAST regions from document text
 */
export function extractGeographicMetadata(
  text: string,
  frontmatter: { countries?: string[]; regions?: string[] }
): {
  regions: string[];
  countries: string[];
  historical_regions: string[];
  confidence: number;
} {
  const lower = text.toLowerCase();
  const foundCountries = new Set<string>();
  const foundRegions = new Set<string>();
  const foundHistoricalRegions = new Set<string>();

  if (Array.isArray(frontmatter.countries)) {
    frontmatter.countries.forEach(c => {
      const normalized = COUNTRY_TO_ISO3_MAP[c.toLowerCase()] || (c.length === 3 ? c.toUpperCase() : null);
      if (normalized) foundCountries.add(normalized);
    });
  }

  for (const [countryName, iso3] of Object.entries(COUNTRY_TO_ISO3_MAP)) {
    const regex = new RegExp(`\\b${countryName}\\b`, 'i');
    if (regex.test(lower)) {
      foundCountries.add(iso3);
    }
  }

  if (Array.isArray(frontmatter.regions)) {
    frontmatter.regions.forEach(r => foundRegions.add(r));
  }
  for (const region of CONTROLLED_UN_REGIONS) {
    if (new RegExp(`\\b${region.toLowerCase()}\\b`, 'i').test(lower)) {
      foundRegions.add(region);
    }
  }

  for (const histRegion of CONTROLLED_TAST_HISTORICAL_REGIONS) {
    if (lower.includes(histRegion.toLowerCase())) {
      foundHistoricalRegions.add(histRegion);
    }
  }

  const confidence = foundCountries.size > 0 || foundRegions.size > 0 ? 0.95 : 0.60;

  return {
    regions: Array.from(foundRegions),
    countries: Array.from(foundCountries),
    historical_regions: Array.from(foundHistoricalRegions),
    confidence,
  };
}

export function inferPublicationType(body: string): AfriataPublicationType {
  const wordCount = body.split(/\s+/).length;
  if (wordCount >= 20000) return 'research_monograph';
  if (wordCount >= 8000) return 'research_study';
  if (wordCount >= 3000) return 'research_report';
  return 'research_article';
}

export function inferDisciplines(pillar: AfriataPillar): string[] {
  switch (pillar) {
    case 'genetics':
      return ['Population Genetics', 'Paleogenomics', 'Bioarchaeology', 'Human Evolutionary Biology'];
    case 'law':
      return ['International Law', 'Human Rights Law', 'Postcolonial Jurisprudence', 'Diplomatic History'];
    case 'development':
      return ['Historical Economics', 'Development Economics', 'Atlantic Economy', 'Quantitative Economic History'];
    case 'macroeconomics':
      return ['Development Economics', 'Political Economy', 'Monetary Policy', 'Trade Integration'];
    case 'history':
      return ['African History', 'Atlantic History', 'Historical Sociology', 'Diaspora Studies'];
    case 'heritage':
      return ['Heritage Studies', 'Archaeology', 'Landscape Archaeology', 'Museum Studies'];
    case 'climate':
      return ['Environmental Science', 'Historical Climatology', 'Sahelian Ecology', 'Hydrology'];
    case 'demography':
      return ['Historical Demography', 'Migration Studies', 'Demographic Reconstruction'];
    case 'culture':
      return ['Comparative Linguistics', 'Ethnomusicology', 'Sociolinguistics', 'Digital Humanities'];
    default:
      return ['Interdisciplinary African Studies', 'Digital Humanities'];
  }
}

export function inferJelCodes(pillar: AfriataPillar): string[] {
  switch (pillar) {
    case 'development':
    case 'macroeconomics':
      return ['N17', 'O10', 'O43', 'F54'];
    case 'law':
      return ['K33', 'N47', 'F53', 'P48'];
    case 'genetics':
    case 'demography':
      return ['J15', 'N37', 'I15', 'Z13'];
    default:
      return ['N17', 'O55', 'Z13'];
  }
}
