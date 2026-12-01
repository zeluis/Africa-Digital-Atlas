/**
 * akpTelecomCables.ts - Subsea Oceanic Fiber-Optic Cables & Landing Stations
 * Curated Coordinate Engine: 5796 x 5867 Native SVG Space
 * Data Sources: ITU, Submarine Cable Map, TeleGeography & EC JRC AKP
 */
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface SubseaCablePath {
  id: string;
  name: string;
  operator: string;
  lengthKm: number;
  designCapacityTbps: number;
  rfsYear: number;
  color: string;
  strokeWidth: number;
  speedSec: number;
  dashArray?: string;
  d: string;
  description: string;
  landingCountries: string[];
  stats: { label: string; value: string }[];
  source: string;
}

export interface CableLandingStation {
  id: string;
  name: string;
  city: string;
  countryIso3: string;
  x: number;
  y: number;
  cablesConnected: string[];
  totalBandwidthTbps: number;
  status: 'Operational' | 'Upgraded' | 'Expanding';
  operator: string;
  description: string;
  labelOffset?: { x: number; y: number };
}

const akpTelecomCablesUrl = resolveLazyAssetUrl(() => new URL('./akpTelecomCables.json', import.meta.url).href);

export const SUBSEA_CABLES_DATA: SubseaCablePath[] = [];
export const SUBSEA_LANDING_STATIONS: CableLandingStation[] = [];

const akpTelecomCablesStore = createLazyAssetStore<{
  cables: SubseaCablePath[];
  stations: CableLandingStation[];
}>(
  [akpTelecomCablesUrl],
  ([payload]) => {
    if (payload && typeof payload === 'object') {
      if (Array.isArray(payload.cables) && SUBSEA_CABLES_DATA.length === 0) {
        SUBSEA_CABLES_DATA.push(...payload.cables);
      }
      if (Array.isArray(payload.stations) && SUBSEA_LANDING_STATIONS.length === 0) {
        SUBSEA_LANDING_STATIONS.push(...payload.stations);
      }
    }
    return { cables: SUBSEA_CABLES_DATA, stations: SUBSEA_LANDING_STATIONS };
  },
  () => ({ cables: SUBSEA_CABLES_DATA, stations: SUBSEA_LANDING_STATIONS })
);

export const ensureAkpTelecomCablesLoaded = akpTelecomCablesStore.ensureLoaded;
export const isAkpTelecomCablesLoaded = akpTelecomCablesStore.isLoaded;
export const subscribeAkpTelecomCables = akpTelecomCablesStore.subscribe;
export const useAkpTelecomCablesLoaded = akpTelecomCablesStore.useLoaded;
