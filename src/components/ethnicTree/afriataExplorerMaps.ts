import { extractCspSafeSvg, CspSafeSvgResult } from '../../utils/sanitizeSvg';
import { resolveAssetPath } from '../../utils/assetPath';
import { fetchWithTimeout } from '../../utils/apiClient';
import { AFRIATA_COUNTRY_CONDUITS, type AfriataCountryConduit } from '../../data/afriataMasterTreeData';

export function normalizeCountrySlug(countryName: string): string {
  return countryName
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+$/, '');
}

const SLUG_TO_CONDUIT_ID_ALIASES: Record<string, string> = {
  'cape-verde': 'cape-verde',
  'cabo-verde': 'cape-verde',
  'ivory-coast': 'ivory-coast',
  'cote-d-ivoire': 'ivory-coast',
  'dr-congo': 'dr-congo',
  drc: 'dr-congo',
  'republic-of-the-congo': 'republic-of-the-congo',
  congo: 'republic-of-the-congo',
};

let conduitIndexCache: {
  byNameLower: Map<string, AfriataCountryConduit>;
  byIdLower: Map<string, AfriataCountryConduit>;
  byCodeLower: Map<string, AfriataCountryConduit>;
} | null = null;

function getConduitIndex() {
  if (!conduitIndexCache) {
    const byNameLower = new Map<string, AfriataCountryConduit>();
    const byIdLower = new Map<string, AfriataCountryConduit>();
    const byCodeLower = new Map<string, AfriataCountryConduit>();
    for (const c of AFRIATA_COUNTRY_CONDUITS) {
      byNameLower.set(c.name.toLowerCase(), c);
      byIdLower.set(c.id.toLowerCase(), c);
      byCodeLower.set(c.countryCode.toLowerCase(), c);
    }
    conduitIndexCache = { byNameLower, byIdLower, byCodeLower };
  }
  return conduitIndexCache;
}

export function findConduitForCountry(countryName?: string | null): AfriataCountryConduit | undefined {
  if (!countryName) return undefined;
  const trimmed = countryName.trim();
  if (!trimmed) return undefined;
  const { byNameLower, byIdLower, byCodeLower } = getConduitIndex();
  const lower = trimmed.toLowerCase();
  const cleanSlug = normalizeCountrySlug(trimmed);
  const aliasId = SLUG_TO_CONDUIT_ID_ALIASES[cleanSlug];
  return (
    byNameLower.get(lower) ||
    byIdLower.get(cleanSlug) ||
    byCodeLower.get(cleanSlug) ||
    (aliasId ? byIdLower.get(aliasId) : undefined) ||
    ((cleanSlug === 'cape-verde' || cleanSlug === 'cabo-verde')
      ? AFRIATA_COUNTRY_CONDUITS.find((c) => c.name.toLowerCase().includes('verde'))
      : undefined)
  );
}

export interface SelectedEntityData {
  id: string;
  name: string;
  type: 'ethnic' | 'country' | 'central' | 'cabo-verde' | 'quant';
  country?: string;
  region?: string;
  tastVolumeShare?: number;
  historicalEmbarkation?: string;
  linguisticFamily?: string;
  estimatedDemographicPopulation?: string;
  color?: string;
  count?: string;
  description?: string;
  coords?: { x: number; y: number; r: number };
}

// Known entity map from raw SVG ids to detailed historical / demographic metadata
export const RAW_SVG_ENTITY_MAP: Record<string, Partial<SelectedEntityData>> = {
  'node--origin-africa': {
    name: 'Africa Motherland (Continental Origin)',
    type: 'central',
    region: 'Continental Hub',
    description: 'The deep ancestral epicenter and continental root of all African ethnic lineages and sovereign branches.',
    coords: { x: 2214.2903, y: 2227.8188, r: 42 }
  },
  'node--origin--region--central-midle-africa': {
    name: 'West Central Africa (Congo, Angola, Cabinda)',
    type: 'central',
    region: 'Central Africa',
    tastVolumeShare: 45.2,
    count: '5,691,458 Captives (Cohort 1)',
    description: 'Largest single regional embarkation origin in the transatlantic trade (Kingdom of Kongo, Loango, Ndongo).',
    coords: { x: 2011.6033, y: 2397.0272, r: 24 }
  },
  'node--origin--region--east-guinea': {
    name: 'East Guinea (Bights of Benin & Biafra)',
    type: 'central',
    region: 'Western Africa',
    tastVolumeShare: 38.1,
    count: '4,804,369 Captives (Cohort 2)',
    description: 'Historical corridor encompassing Dahomey, Yoruba kingdoms, Igbo confederations, and the Niger Delta estuaries.',
    coords: { x: 2110.12, y: 2085.34, r: 22 }
  },
  'node--origin--region--west-guinea': {
    name: 'West Guinea (Upper Guinea & Senegambia)',
    type: 'central',
    region: 'Western Africa',
    tastVolumeShare: 16.1,
    count: '2,025,527 Captives (Cohort 3)',
    description: 'Senegambia, Sierra Leone, and Windward Coast maritime corridors; vital source of artisanal and rice-cultivation expertise.',
    coords: { x: 2045.54, y: 1950.12, r: 20 }
  },
  'node--origin--region--west-sahel': {
    name: 'Western Sahel (Mali, Niger, Mauritania)',
    type: 'central',
    region: 'Western Africa',
    tastVolumeShare: 2.8,
    description: 'Trans-Saharan caravan crossroads connecting riverine Mali, desert Mauritania, and the Hausa kingdoms of Niger.',
    coords: { x: 2085.28, y: 950.27, r: 18 }
  },
  'node--origin--region--east-sahel': {
    name: 'Eastern Sahel & Lake Chad Basin',
    type: 'central',
    region: 'Central Africa',
    description: 'Ancient Kanem-Bornu empire domain and cultural crossroads linking Central Africa with the Nile Valley.',
    coords: { x: 2420.15, y: 1860.45, r: 18 }
  },
  'node--origin--region--southern-africa': {
    name: 'Southern Africa & Southeast Coast',
    type: 'central',
    region: 'Southern Africa',
    tastVolumeShare: 4.3,
    description: 'Mozambique Channel and South East African embarkations directed towards Brazil and the Mascarene Islands.',
    coords: { x: 2480.60, y: 2540.30, r: 20 }
  },
  'node--origin--region--northeast-africa': {
    name: 'Northeast Africa & Nile Corridor',
    type: 'central',
    region: 'Eastern Africa',
    description: 'Nubian, Ethiopian highland, and Red Sea trading networks with ancient linguistic continuity.',
    coords: { x: 2550.80, y: 1980.20, r: 18 }
  },
  'node--origin--region--northwest-africa': {
    name: 'Northwest Africa & Maghreb',
    type: 'central',
    region: 'Northern Africa',
    description: 'Berber and trans-Saharan trading frontiers along the Atlas and Atlantic coasts.',
    coords: { x: 1920.40, y: 1750.10, r: 18 }
  },
  'node--country--niger': {
    name: 'Niger',
    type: 'country',
    region: 'Western Africa',
    tastVolumeShare: 1.4,
    description: 'Sovereign Sahelian territory with deep Tuareg, Kanuri, and Hausa cultural genealogies.',
    coords: { x: 2085.2883, y: 950.2763, r: 14 }
  },
  'node--country--mali': {
    name: 'Mali',
    type: 'country',
    region: 'Western Africa',
    tastVolumeShare: 2.1,
    description: 'Heartland of the Mali and Songhai empires, characterized by rich Bambara, Malinke, and Peul traditions.',
    coords: { x: 1840.6133, y: 993.8377, r: 14 }
  },
  'node--country--mauritania': {
    name: 'Mauritania',
    type: 'country',
    region: 'Western Africa',
    tastVolumeShare: 0.9,
    description: 'Atlantic Saharan gateway with mixed Berber-Arab Moorish and Pulaar cultural communities.',
    coords: { x: 1693.6092, y: 1043.5318, r: 14 }
  },
  'node--geo--cabo-verde': {
    name: 'Cabo Verde Crucible Hub',
    type: 'cabo-verde',
    region: 'Western Africa (Macaronesia)',
    description: 'Historical pivot and first Afro-Atlantic Creole crucible, serving as the foundational nexus of transatlantic trade and linguistic diffusion.',
    coords: { x: 924.3822, y: 1842.1054, r: 24 }
  },
  'quant--first--circle--totals--5691458': {
    name: '1st Cohort Volume: 5,691,458 Captives',
    type: 'quant',
    count: '5,691,458 Captives',
    description: 'Documented volume across West-Central Africa (Congo, Angola, Cabinda) embarked to the Americas.',
    coords: { x: 2214.2903, y: 2227.8188, r: 380 }
  },
  'quant--second--circle--totals--4804369': {
    name: '2nd Cohort Volume: 4,804,369 Captives',
    type: 'quant',
    count: '4,804,369 Captives',
    description: 'Documented volume across the Bights of Benin and Biafra embarked to the Americas.',
    coords: { x: 2214.2903, y: 2227.8188, r: 520 }
  },
  'quant--third--circle--totals--2025527': {
    name: '3rd Cohort Volume: 2,025,527 Captives',
    type: 'quant',
    count: '2,025,527 Captives',
    description: 'Documented volume across Gold Coast, Senegambia, and Windward Coast embarked to the Americas.',
    coords: { x: 2214.2903, y: 2227.8188, r: 660 }
  }
};

// UN GeoScheme Africa Sovereign Country ID Map for SVG #geo--Africa--un-geoscheme
export const COUNTRY_TO_GEO_ID_MAP: Record<string, string> = {
  'botswana': 'geo--country--Botswana--bw',
  'namibia': 'geo--country--Namibia--na',
  'south africa': 'geo--country--South-Africa--za',
  'lesotho': 'geo--country--Lesotho--ls',
  'eswatini': 'geo--country--Eswatini--sz',
  'swaziland': 'geo--country--Eswatini--sz',
  'madagascar': 'geo--country--Madagascar--mg',
  'kenya': 'geo--country--Kenya--ke',
  'somalia': 'geo--country--Somalia--so',
  'uganda': 'geo--country--Uganda--ug',
  'mozambique': 'geo--country--Mozambique--mz',
  'zambia': 'geo--country--Zambia--zm',
  'ethiopia': 'geo--country--Ethiopia--et',
  'tanzania': 'geo--country--Tanzania--tz',
  'burundi': 'geo--country--Burundi--bi',
  'djibouti': 'geo--country--Djibouti--dj',
  'rwanda': 'geo--country--Rwanda--rw',
  'malawi': 'geo--country--Malawi--mw',
  'zimbabwe': 'geo--country--Zimbabwe--zw',
  'eritrea': 'geo--country--Eritrea--er',
  'comoros': 'geo--country--Comoros--km',
  'mauritius': 'geo--country--Mauritius--mu',
  'mayotte': 'geo--country--Mayotte--yt',
  'reunion': 'geo--country--Reunion--re',
  'south sudan': 'geo--country--South-Sudan--ss',
  'cameroon': 'geo--country--Cameroon--cm',
  'democratic republic of the congo': 'geo--country--Democratic-Republic-of-the-Congo--cd',
  'drc': 'geo--country--Democratic-Republic-of-the-Congo--cd',
  'angola': 'geo--country--Angola--ao',
  'chad': 'geo--country--Chad--td',
  'equatorial guinea': 'geo--country--Equatorial-Guinea--gq',
  'congo': 'geo--country--Congo--cg',
  'republic of the congo': 'geo--country--Congo--cg',
  'gabon': 'geo--country--Gabon--ga',
  'central african republic': 'geo--country--Central-African-Republic--cf',
  'sao tome and principe': 'geo--country--Sao-Tome-and-Principe--st',
  'burkina faso': 'geo--country--Burkina-Faso--bf',
  "cote d'ivoire": 'geo--country--Cote-Divoire--ci',
  'cote divoire': 'geo--country--Cote-Divoire--ci',
  'ivory coast': 'geo--country--Cote-Divoire--ci',
  'côte d’ivoire': 'geo--country--Cote-Divoire--ci',
  'sierra leone': 'geo--country--Sierra-Leone--sl',
  'mali': 'geo--country--Mali--ml',
  'guinea-bissau': 'geo--country--Guine-Bissau--gw',
  'guine-bissau': 'geo--country--Guine-Bissau--gw',
  'ghana': 'geo--country--Ghana--gh',
  'mauritania': 'geo--country--Mauritania--mr',
  'niger': 'geo--country--Niger--ne',
  'guinea': 'geo--country--Guinea--gn',
  'nigeria': 'geo--country--Nigeria--ng',
  'senegal': 'geo--country--Senegal--sn',
  'togo': 'geo--country--Togo--tg',
  'liberia': 'geo--country--Liberia--lr',
  'benin': 'geo--country--Benin--bj',
  'the gambia': 'geo--country--The-Gambia--gm',
  'gambia': 'geo--country--The-Gambia--gm',
  'cabo verde': 'geo--country--Cabo-Verde--cv',
  'cape verde': 'geo--country--Cabo-Verde--cv',
  'libya': 'geo--country--Libya--ly',
  'algeria': 'geo--country--Algeria--dz',
  'sudan': 'geo--country--Sudan--sd',
  'western sahara': 'geo--country--Western-Sahara--eh',
  'tunisia': 'geo--country--Tunisia--tn',
  'egypt': 'geo--country--Egypt--eg',
  'morocco': 'geo--country--Morocco--ma'
};

export function getGeoCountryId(countryName?: string): string | null {
  if (!countryName) return null;
  const clean = countryName.toLowerCase().trim().replace(/[’']/g, "'");
  if (COUNTRY_TO_GEO_ID_MAP[clean]) return COUNTRY_TO_GEO_ID_MAP[clean];
  for (const [k, v] of Object.entries(COUNTRY_TO_GEO_ID_MAP)) {
    if (clean.includes(k) || k.includes(clean)) return v;
  }
  return null;
}

// Historical & UN GeoScheme Region to Country Mappings for accurate regional filtering
export const HISTORICAL_REGION_COUNTRY_MAP: Record<string, string[]> = {
  'West Sahel': ['senegal', 'cape-verde', 'guinea-bissau', 'guinea-conacry', 'burkina-faso'],
  'East Sahel': ['chad', 'sudan', 'nubia-south-sudan', 'eritrea'],
  'East Guinea': ['nigeria', 'cameroon', 'benin', 'ghana', 'ivory-coast', 'sierra-leone'],
  'Western Africa': ['nigeria', 'benin', 'ghana', 'ivory-coast', 'burkina-faso', 'sierra-leone', 'guinea-conacry', 'guinea-bissau', 'senegal', 'cape-verde'],
  'Central Africa': ['angola', 'drc', 'gabon', 'rc', 'cameroon', 'car', 'chad'],
  'Southern Africa': ['south-africa', 'mozambique'],
  'Northern Africa': ['sudan', 'egypt', 'libya', 'morocco'],
  'Eastern Africa': ['tanzania', 'kenya', 'uganda', 'rwanda', 'nubia-south-sudan', 'ethiopia', 'somalia', 'eritrea']
};

let cachedEthnicTreeSvgResult: CspSafeSvgResult | null = null;
let cachedEthnicTreeSvgPromise: Promise<CspSafeSvgResult | null> | null = null;

export function getCachedEthnicTreeSvg(): CspSafeSvgResult | null {
  return cachedEthnicTreeSvgResult;
}

export function loadSharedEthnicTreeSvg(): Promise<CspSafeSvgResult | null> {
  if (cachedEthnicTreeSvgResult) {
    return Promise.resolve(cachedEthnicTreeSvgResult);
  }
  if (cachedEthnicTreeSvgPromise) {
    return cachedEthnicTreeSvgPromise;
  }

  const assetUrl = resolveAssetPath('afriata-ethnic-tree.svg');

  cachedEthnicTreeSvgPromise = fetchWithTimeout(assetUrl, { timeoutMs: 15000 })
    .then(res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (contentType.includes('text/html')) {
        throw new Error('Unexpected HTML fallback response for SVG asset');
      }
      return res.text();
    })
    .then(svgText => {
      if (svgText && /<svg(?=[\s>])/i.test(svgText)) {
        const safeResult = extractCspSafeSvg(svgText);
        if (safeResult.svgMarkup) {
          cachedEthnicTreeSvgResult = safeResult;
          return safeResult;
        }
      }
      return null;
    })
    .catch(err => {
      cachedEthnicTreeSvgPromise = null;
      if (err?.name !== 'AbortError') {
        console.info('Fallback SVG fetch warning:', err);
      }
      return null;
    });

  return cachedEthnicTreeSvgPromise;
}
