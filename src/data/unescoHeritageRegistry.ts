import { SlaveTradeIllustration, UnescoSiteMetadata } from './slaveTradeIllustrations';
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

const unescoSitesJsonUrl = resolveLazyAssetUrl(() => new URL('./unescoHeritageSites.json', import.meta.url).href);
const unescoPhotoRegistryUrl = resolveLazyAssetUrl(() => new URL('./unescoPhotoRegistry.json', import.meta.url).href);

/**
 * ISO-2 to ISO-3 mapping for African & Arab States Parties
 * to enable seamless cross-linking with Africa Data Atlas country dossiers.
 */
export const ISO2_TO_ISO3_MAP: Record<string, string> = {
  dz: 'DZA', eg: 'EGY', ly: 'LBY', ma: 'MAR', mr: 'MRT', sd: 'SDN', tn: 'TUN',
  ao: 'AGO', bj: 'BEN', bw: 'BWA', bf: 'BFA', bi: 'BDI', cv: 'CPV', cm: 'CMR',
  cf: 'CAF', td: 'TCD', km: 'COM', cg: 'COG', cd: 'COD', ci: 'CIV', dj: 'DJI',
  gq: 'GNQ', er: 'ERI', sz: 'SWZ', et: 'ETH', ga: 'GAB', gm: 'GMB', gh: 'GHA',
  gn: 'GIN', gw: 'GNB', ke: 'KEN', ls: 'LSO', lr: 'LBR', mg: 'MDG', mw: 'MWI',
  ml: 'MLI', mu: 'MUS', mz: 'MOZ', na: 'NAM', ne: 'NER', ng: 'NGA', rw: 'RWA',
  st: 'STP', sn: 'SEN', sc: 'SYC', sl: 'SLE', so: 'SOM', za: 'ZAF', ss: 'SSD',
  tz: 'TZA', tg: 'TGO', ug: 'UGA', zm: 'ZMB', zw: 'ZWE',
  // Non-African Arab States ISO-2 -> ISO-3
  bh: 'BHR', iq: 'IRQ', jo: 'JOR', kw: 'KWT', lb: 'LBN', om: 'OMN', ps: 'PSE',
  qa: 'QAT', sa: 'SAU', sy: 'SYR', ae: 'ARE', ye: 'YEM'
};

interface UnescoPhotoCandidate {
  thumbUrl?: string;
  fileUrl?: string;
  author?: string;
  copyright?: string;
  attribution?: string;
  licenseShort?: string;
  licenseUrl?: string;
}

interface UnescoPhotoEntry {
  whcId: number;
  suggestedHero?: UnescoPhotoCandidate;
  otherOpenCandidates?: UnescoPhotoCandidate[];
}

const photoMap = new Map<number, UnescoPhotoEntry>();

export const UNESCO_DEFAULT_META = {
  photographer: 'UNESCO Photobank / Official Inscription Archives',
  authorRole: 'Official UNESCO Documentation & Inscription Registry',
  institution: 'UNESCO World Heritage Centre',
  license: 'CC BY-SA 3.0 IGO',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/igo/',
  rightsStatement: 'https://rightsstatements.org/vocab/InC-EDU/1.0/',
} as const;

/**
 * Enriches UNESCO site metadata with curated photo registry metadata (photographer, licenses, attribution, URLs).
 */
export const enrichWithPhotoRegistry = (site: UnescoSiteMetadata): UnescoSiteMetadata => {
  const photoData = photoMap.get(site.idNumber);
  const hero = photoData?.suggestedHero;
  const copyright = hero?.copyright || 'UNESCO';
  const licenseShort = hero?.licenseShort || site.license || UNESCO_DEFAULT_META.license;

  return {
    ...site,
    imageUrl: hero?.thumbUrl || hero?.fileUrl || site.imageUrl,
    creator: hero?.author ? `${hero.author}, ${copyright}` : (site.creator || `UNESCO / State Party of ${site.states}`),
    photographer: hero?.author || site.photographer || UNESCO_DEFAULT_META.photographer,
    authorRole: site.authorRole || UNESCO_DEFAULT_META.authorRole,
    attributionText: hero?.attribution || site.attributionText || `Photo © ${copyright} / WHC (${site.states}) • WHC #${site.idNumber} (${licenseShort})`,
    institution: site.institution || UNESCO_DEFAULT_META.institution,
    collectionOrRegistryId: site.collectionOrRegistryId || `WHC-${site.idNumber}`,
    license: licenseShort,
    licenseUrl: hero?.licenseUrl || site.licenseUrl || UNESCO_DEFAULT_META.licenseUrl,
    rightsStatement: site.rightsStatement || UNESCO_DEFAULT_META.rightsStatement,
    primaryUrl: hero?.fileUrl || site.primaryUrl || site.httpUrl,
    highResDownloadUrl: hero?.fileUrl || site.highResDownloadUrl || site.imageUrl
  };
};

/**
 * Helper to strip HTML tags & decode common entities from UNESCO XML fields.
 */
export const cleanUnescoHtml = (raw?: string | null): string => {
  if (!raw) return '';
  let str = String(raw);
  str = str.replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  str = str.replace(/<\/p>\s*<p[^>]*>/gi, '\n\n');
  str = str.replace(/<br\s*\/?>/gi, '\n');
  str = str.replace(/<[^>]+>/g, '');
  str = str
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&rsquo;/g, '’')
    .replace(/&lsquo;/g, '‘')
    .replace(/&ldquo;/g, '“')
    .replace(/&rdquo;/g, '”')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCharCode(parseInt(dec, 10)))
    .trim();
  return str;
};

/**
 * Normalize UNESCO HTTP URLs to HTTPS
 */
export const normalizeUnescoUrl = (url?: string | null): string => {
  if (!url) return '';
  return url.trim().replace(/^http:\/\/whc\.unesco\.org/i, 'https://whc.unesco.org');
};

/**
 * Converts a UnescoSiteMetadata record into a SlaveTradeIllustration compatible with ArchivalImageViewer.
 */
export const unescoSiteToIllustration = (site: UnescoSiteMetadata): SlaveTradeIllustration => {
  const descriptionParts: string[] = [];
  if (site.shortDescription) {
    descriptionParts.push(site.shortDescription);
  }
  if (site.longDescription && site.longDescription !== site.shortDescription) {
    descriptionParts.push(site.longDescription);
  }

  const officialSiteImg = `https://whc.unesco.org/uploads/sites/site_${site.idNumber}.jpg`;
  const photoData = photoMap.get(site.idNumber);
  const hero = photoData?.suggestedHero;

  const imageCandidates: Array<string | undefined> = [site.imageUrl, hero?.fileUrl, hero?.thumbUrl, officialSiteImg];
  if (photoData?.otherOpenCandidates) {
    for (const cand of photoData.otherOpenCandidates) {
      if (cand.fileUrl) imageCandidates.push(cand.fileUrl);
      if (cand.thumbUrl) imageCandidates.push(cand.thumbUrl);
    }
  }

  const candidateImages = Array.from(
    new Set(imageCandidates.filter((u): u is string => Boolean(u && u.trim())))
  );

  return {
    objectId: 50000 + site.idNumber,
    sourceFile: `unesco-whc-${site.idNumber}.xml`,
    sourceSha256: `unesco-whc-sha256-${site.idNumber}`,
    regId: `WHC-${site.idNumber}`,
    identifier: `UNESCO-WHC-${site.idNumber}`,
    title: site.site,
    date: `Inscribed ${site.dateInscribed}${site.secondaryDates ? ` (${site.secondaryDates})` : ''}`,
    source: `${site.states}${site.location ? ` • ${site.location}` : ''} (${site.region})`,
    imageUrls: candidateImages,
    collectionNames: [
      `${site.category} Heritage`,
      site.region,
      `Criteria ${site.criteriaTxt}`
    ],
    collectionIds: [site.idNumber],
    itemSets: [
      'UNESCO World Heritage Registry',
      ...(site.danger ? ['World Heritage in Danger'] : []),
      ...(site.transboundary ? ['Transboundary Property'] : [])
    ],
    researchers: [
      'UNESCO World Heritage Centre',
      site.category === 'Natural'
        ? 'IUCN Advisory Body'
        : site.category === 'Cultural'
        ? 'ICOMOS Advisory Body'
        : 'ICOMOS & IUCN Advisory Bodies',
      `State Party: ${site.states}`
    ],
    description: descriptionParts.join('\n\n'),
    slaveryImagesPage: site.httpUrl || `https://whc.unesco.org/en/list/${site.idNumber}`,
    coordinates:
      site.latitude !== undefined && site.longitude !== undefined
        ? [site.longitude, site.latitude]
        : undefined,
    unescoMeta: site,
    creator: site.creator || `UNESCO / State Party of ${site.states}`,
    photographer: site.photographer || UNESCO_DEFAULT_META.photographer,
    authorRole: site.authorRole || UNESCO_DEFAULT_META.authorRole,
    attributionText: site.attributionText || `Photo © UNESCO / WHC (${site.states}) • WHC #${site.idNumber} (${UNESCO_DEFAULT_META.license})`,
    institution: site.institution || UNESCO_DEFAULT_META.institution,
    collectionOrRegistryId: site.collectionOrRegistryId || `WHC-${site.idNumber}`,
    license: site.license || UNESCO_DEFAULT_META.license,
    licenseUrl: site.licenseUrl || UNESCO_DEFAULT_META.licenseUrl,
    rightsStatement: site.rightsStatement || UNESCO_DEFAULT_META.rightsStatement,
    primaryUrl: site.primaryUrl || site.httpUrl || `https://whc.unesco.org/en/list/${site.idNumber}`,
    highResDownloadUrl: site.highResDownloadUrl || site.imageUrl
  };
};

/**
 * Curated initial UNESCO World Heritage registry covering Africa and Arab States enriched with photo registry metadata.
 * Hydrated lazily via ensureUnescoHeritageSitesLoaded() to keep initial JS bundle lean while preserving offline precache of JSON assets.
 */
export const INITIAL_UNESCO_HERITAGE_SITES: UnescoSiteMetadata[] = [];

const unescoHeritageStore = createLazyAssetStore<UnescoSiteMetadata[]>(
  [unescoSitesJsonUrl, unescoPhotoRegistryUrl],
  (payloads) => {
    const [sitesRaw, photoRaw] = payloads as [UnescoSiteMetadata[], { sites?: UnescoPhotoEntry[] } | null];
    if (photoRaw && Array.isArray(photoRaw.sites)) {
      for (const s of photoRaw.sites) {
        photoMap.set(s.whcId, s);
      }
    }
    const enriched = (Array.isArray(sitesRaw) ? sitesRaw : []).map(enrichWithPhotoRegistry);
    INITIAL_UNESCO_HERITAGE_SITES.splice(0, INITIAL_UNESCO_HERITAGE_SITES.length, ...enriched);
    return INITIAL_UNESCO_HERITAGE_SITES;
  },
  () => INITIAL_UNESCO_HERITAGE_SITES
);

export const isUnescoHeritageSitesLoaded = unescoHeritageStore.isLoaded;
export const subscribeUnescoHeritageSites = unescoHeritageStore.subscribe;
export const ensureUnescoHeritageSitesLoaded = unescoHeritageStore.ensureLoaded;
export const retryUnescoHeritageSitesLoaded = unescoHeritageStore.retry;
export const useUnescoHeritageSitesLoaded = unescoHeritageStore.useLoaded;
export const useUnescoHeritageSitesStatus = unescoHeritageStore.useStatus;

export const BIOME_OPTIONS = [
  'All Biomes',
  'Hyper-Arid & Desert Erg',
  'Congo Basin Rainforest',
  'Marine & Coastal Atoll',
  'Savanna & Alluvial Delta',
  'Afroalpine & Rift Montane',
  'Cape Floral Mediterranean',
  'Equatorial Biosphere Reserve',
  'Cultural Landscape'
] as const;

export type BiomeFilter = (typeof BIOME_OPTIONS)[number];

export function deriveSiteBiome(site: UnescoSiteMetadata): string {
  const text = `${site.site} ${site.shortDescription || ''} ${site.states} ${site.location || ''}`.toLowerCase();
  if (text.includes('desert') || text.includes('sahara') || text.includes('tenere') || text.includes('dune') || text.includes('wadi') || text.includes('namib')) {
    return 'Hyper-Arid & Desert Erg';
  }
  if (text.includes('rainforest') || text.includes('forest') || text.includes('congo') || text.includes('dja') || text.includes('lopé') || text.includes('salonga') || text.includes('taï') || text.includes('ituri')) {
    return 'Congo Basin Rainforest';
  }
  if (text.includes('marine') || text.includes('coral') || text.includes('atoll') || text.includes('aldabra') || text.includes('coastal') || text.includes('d\'arguin') || text.includes('island')) {
    return 'Marine & Coastal Atoll';
  }
  if (text.includes('savanna') || text.includes('serengeti') || text.includes('masai') || text.includes('ngorongoro') || text.includes('mara') || text.includes('crater') || text.includes('okavango') || text.includes('delta')) {
    return 'Savanna & Alluvial Delta';
  }
  if (text.includes('rift') || text.includes('mountain') || text.includes('kilimanjaro') || text.includes('kenya') || text.includes('simien') || text.includes('drakensberg') || text.includes('rwenzori') || text.includes('volcano') || text.includes('virunga')) {
    return 'Afroalpine & Rift Montane';
  }
  if (text.includes('fynbos') || text.includes('cape floral') || text.includes('succulent')) {
    return 'Cape Floral Mediterranean';
  }
  if (site.category === 'Natural') {
    return 'Equatorial Biosphere Reserve';
  }
  return 'Cultural Landscape';
}

