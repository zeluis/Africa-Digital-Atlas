import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

/**
 * Curated mapping of all ethnic slugs, branch designations,
 * and label texts to their sovereign African nation.
 * Populated lazily from ethnicToCountryMap.json.
 */
export const AUTHENTIC_ETHNIC_TO_COUNTRY_MAP: Record<string, string> = {};

const ethnicToCountryMapUrl = resolveLazyAssetUrl(
  () => new URL('./ethnicToCountryMap.json', import.meta.url).href
);

const ethnicToCountryMapStore = createLazyAssetStore<Record<string, string>>(
  [ethnicToCountryMapUrl],
  (payloads) => {
    const raw = (payloads[0] || {}) as Record<string, string>;
    Object.assign(AUTHENTIC_ETHNIC_TO_COUNTRY_MAP, raw);
    return AUTHENTIC_ETHNIC_TO_COUNTRY_MAP;
  },
  () => AUTHENTIC_ETHNIC_TO_COUNTRY_MAP
);

export const ensureEthnicToCountryMapLoaded = ethnicToCountryMapStore.ensureLoaded;
export const isEthnicToCountryMapLoaded = ethnicToCountryMapStore.isLoaded;
export const subscribeEthnicToCountryMap = ethnicToCountryMapStore.subscribe;
export const useEthnicToCountryMapLoaded = ethnicToCountryMapStore.useLoaded;

export function getCanonicalCountryForEthnic(identifier: string): string | null {
  if (!identifier) return null;
  const clean = identifier.trim().toLowerCase();
  if (AUTHENTIC_ETHNIC_TO_COUNTRY_MAP[clean]) {
    return AUTHENTIC_ETHNIC_TO_COUNTRY_MAP[clean];
  }

  // Try removing sub-branch suffixes like -n, -c, -e, -s, -w, numbers
  const baseSlug = clean
    .replace(/-(?:[ncesw]|\d+)$/i, "")
    .replace(/\s+[ncesw]$/i, "")
    .replace(/\s+\d+$/i, "")
    .trim();

  if (AUTHENTIC_ETHNIC_TO_COUNTRY_MAP[baseSlug]) {
    return AUTHENTIC_ETHNIC_TO_COUNTRY_MAP[baseSlug];
  }

  // Try extracting the first token before hyphen
  const firstToken = clean.split("-")[0];
  if (firstToken && AUTHENTIC_ETHNIC_TO_COUNTRY_MAP[firstToken]) {
    return AUTHENTIC_ETHNIC_TO_COUNTRY_MAP[firstToken];
  }

  return null;
}

export { ensureMotherTonguesAudioLoaded } from './motherTonguesAudioData';
export { ensureLanguagesCatalogLoaded } from '../components/languages/languagesCatalog';
export { ensureAfricanTypologyLoaded } from './africanLinguisticTypology';
export { ensureCastasArchiveLoaded } from './castasArchive';
export { ensureStaticAudioClipsLoaded } from './staticAfricanAudioClips';
