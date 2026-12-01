/**
 * akpCulturalReserves.ts - UNESCO World Heritage & Continental Sanctuaries
 * Coordinate Space: 5796 x 5867 Native SVG Space
 * Curated Sources: UNESCO World Heritage Centre, IUCN, UNEP-WCMC BIOPAMA
 */
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export type HeritageType = 'cultural' | 'natural' | 'mixed';

export interface HeritageSanctuarySite {
  id: string;
  name: string;
  countryIso3: string;
  countryName: string;
  type: HeritageType;
  x: number;
  y: number;
  areaKm2?: string;
  inscriptionYear: number;
  unescoCriteria: string;
  color: string;
  pulseColor: string;
  radius: number;
  badge: string;
  stats: { label: string; value: string }[];
  description: string;
  source: string;
  labelOffset?: { x: number; y: number };
}

const akpCulturalReservesUrl = resolveLazyAssetUrl(() => new URL('./akpCulturalReserves.json', import.meta.url).href);

export const HERITAGE_SITES_DATA: HeritageSanctuarySite[] = [];

const akpCulturalReservesStore = createLazyAssetStore<HeritageSanctuarySite[]>(
  [akpCulturalReservesUrl],
  ([payload]) => {
    if (Array.isArray(payload) && HERITAGE_SITES_DATA.length === 0) {
      HERITAGE_SITES_DATA.push(...payload);
    }
    return HERITAGE_SITES_DATA;
  },
  () => HERITAGE_SITES_DATA
);

export const ensureAkpCulturalReservesLoaded = akpCulturalReservesStore.ensureLoaded;
export const isAkpCulturalReservesLoaded = akpCulturalReservesStore.isLoaded;
export const subscribeAkpCulturalReserves = akpCulturalReservesStore.subscribe;
export const useAkpCulturalReservesLoaded = akpCulturalReservesStore.useLoaded;
