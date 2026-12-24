import { extractCspSafeSvg, CspSafeSvgResult } from '../../utils/sanitizeSvg';
import { resolveAssetPath } from '../../utils/assetPath';
import { fetchWithTimeout } from '../../utils/apiClient';
import { createLazyAssetStore, resolveLazyAssetUrl } from '../../utils/lazyDataLoader';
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

interface AfriataExplorerMapsPayload {
  rawSvgEntityMap: Record<string, Partial<SelectedEntityData>>;
  countryToGeoIdMap: Record<string, string>;
  historicalRegionCountryMap: Record<string, string[]>;
}

const afriataExplorerMapsJsonUrl = resolveLazyAssetUrl(
  () => new URL('../../data/afriataExplorerMaps.json', import.meta.url).href
);

// Known entity map from raw SVG ids to detailed historical / demographic metadata (lazily hydrated)
export const RAW_SVG_ENTITY_MAP: Record<string, Partial<SelectedEntityData>> = {};

// UN GeoScheme Africa Sovereign Country ID Map for SVG #geo--Africa--un-geoscheme (lazily hydrated)
export const COUNTRY_TO_GEO_ID_MAP: Record<string, string> = {};

// Historical & UN GeoScheme Region to Country Mappings for accurate regional filtering (lazily hydrated)
export const HISTORICAL_REGION_COUNTRY_MAP: Record<string, string[]> = {};

const afriataExplorerMapsStore = createLazyAssetStore<AfriataExplorerMapsPayload>(
  [afriataExplorerMapsJsonUrl],
  ([payload]) => {
    if (payload?.rawSvgEntityMap && Object.keys(RAW_SVG_ENTITY_MAP).length === 0) {
      Object.assign(RAW_SVG_ENTITY_MAP, payload.rawSvgEntityMap);
    }
    if (payload?.countryToGeoIdMap && Object.keys(COUNTRY_TO_GEO_ID_MAP).length === 0) {
      Object.assign(COUNTRY_TO_GEO_ID_MAP, payload.countryToGeoIdMap);
    }
    if (payload?.historicalRegionCountryMap && Object.keys(HISTORICAL_REGION_COUNTRY_MAP).length === 0) {
      Object.assign(HISTORICAL_REGION_COUNTRY_MAP, payload.historicalRegionCountryMap);
    }
    return {
      rawSvgEntityMap: RAW_SVG_ENTITY_MAP,
      countryToGeoIdMap: COUNTRY_TO_GEO_ID_MAP,
      historicalRegionCountryMap: HISTORICAL_REGION_COUNTRY_MAP,
    };
  },
  () => ({
    rawSvgEntityMap: RAW_SVG_ENTITY_MAP,
    countryToGeoIdMap: COUNTRY_TO_GEO_ID_MAP,
    historicalRegionCountryMap: HISTORICAL_REGION_COUNTRY_MAP,
  })
);

export const ensureAfriataExplorerMapsLoaded = afriataExplorerMapsStore.ensureLoaded;
export const isAfriataExplorerMapsLoaded = afriataExplorerMapsStore.isLoaded;
export const subscribeAfriataExplorerMaps = afriataExplorerMapsStore.subscribe;
export const useAfriataExplorerMapsLoaded = afriataExplorerMapsStore.useLoaded;
export const useAfriataExplorerMapsStatus = afriataExplorerMapsStore.useStatus;

export function getGeoCountryId(countryName?: string): string | null {
  if (!countryName) return null;
  const clean = countryName.toLowerCase().trim().replace(/[’']/g, "'");
  if (COUNTRY_TO_GEO_ID_MAP[clean]) return COUNTRY_TO_GEO_ID_MAP[clean];
  for (const [k, v] of Object.entries(COUNTRY_TO_GEO_ID_MAP)) {
    if (clean.includes(k) || k.includes(clean)) return v;
  }
  return null;
}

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
