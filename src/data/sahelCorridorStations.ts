import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface SahelStation {
  id: string;
  name: string;
  country: string;
  iso3: string;
  kmPosition: number; // 0 to 8000 km
  annualRainfallMm: number;
  rainySeasonMonths: string;
  ndviBaseline: number;
  restorationTargetHa: number;
  restoredHaProgress: number;
  aquiferSystem: string;
  keystoneSpecies: string[];
  vulnerabilityFactor:
    | 'Severe Aridity & Sand Encroachment'
    | 'Rainfall Variability & Agricultural Stress'
    | 'High Transhumance Pressure'
    | 'Erosion & Soil Crust Degradation';
  notes: string;
}

const sahelCorridorStationsJsonUrl = resolveLazyAssetUrl(
  () => new URL('./sahelCorridorStations.json', import.meta.url).href
);

// Curated Great Green Wall corridor stations (lazily hydrated)
export const SAHEL_CORRIDOR_STATIONS: SahelStation[] = [];

const sahelCorridorStationsStore = createLazyAssetStore<SahelStation[]>(
  [sahelCorridorStationsJsonUrl],
  ([payload]) => {
    if (Array.isArray(payload) && SAHEL_CORRIDOR_STATIONS.length === 0) {
      SAHEL_CORRIDOR_STATIONS.push(...payload);
    }
    return SAHEL_CORRIDOR_STATIONS;
  },
  () => SAHEL_CORRIDOR_STATIONS
);

export const ensureSahelCorridorStationsLoaded = sahelCorridorStationsStore.ensureLoaded;
export const isSahelCorridorStationsLoaded = sahelCorridorStationsStore.isLoaded;
export const subscribeSahelCorridorStations = sahelCorridorStationsStore.subscribe;
export const useSahelCorridorStationsLoaded = sahelCorridorStationsStore.useLoaded;
export const useSahelCorridorStationsStatus = sahelCorridorStationsStore.useStatus;
