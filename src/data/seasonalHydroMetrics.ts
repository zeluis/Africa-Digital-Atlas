import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export type HydrodynamicSeasonId = 'q1' | 'q2' | 'q3' | 'q4';

export interface TastCorrelations {
  windName: string;
  windSpeedDisplay: string;
  currentName: string;
  currentSpeedDisplay: string;
  holdTemperature: string;
  mortalityRate: string;
  primaryCorridor: string;
  departureShare: string;
  climateImpactNote: string;
}

export interface SeasonalHydrodynamicMetrics {
  id: HydrodynamicSeasonId;
  name: string;
  quarterLabel: string;
  months: string;
  speedFactor: number;        // Global baseline velocity multiplier
  trailScale: number;         // Trail stroke width multiplier
  activeRatio: number;        // Active particle ratio (0.5 to 1.0)
  dominantVectorNote: string;
  avgPassageDaysLuandaBahia: number;
  avgPassageDaysSenegambiaCaribbean: number;
  harmattanIntensity: 'Severe' | 'Moderate' | 'Low';
  tastCorrelations: TastCorrelations;
}

const seasonalHydroMetricsJsonUrl = resolveLazyAssetUrl(
  () => new URL('./seasonalHydroMetrics.json', import.meta.url).href
);

// Curated quarterly hydrodynamic metrics & TAST mortality correlations (lazily hydrated)
export const SEASONAL_HYDRO_METRICS: Partial<Record<HydrodynamicSeasonId, SeasonalHydrodynamicMetrics>> = {};

const seasonalHydroMetricsStore = createLazyAssetStore<Partial<Record<HydrodynamicSeasonId, SeasonalHydrodynamicMetrics>>>(
  [seasonalHydroMetricsJsonUrl],
  ([payload]) => {
    if (
      payload &&
      typeof payload === 'object' &&
      !Array.isArray(payload) &&
      Object.keys(SEASONAL_HYDRO_METRICS).length === 0
    ) {
      Object.assign(SEASONAL_HYDRO_METRICS, payload);
    }
    return SEASONAL_HYDRO_METRICS;
  },
  () => SEASONAL_HYDRO_METRICS
);

export const ensureSeasonalHydroMetricsLoaded = seasonalHydroMetricsStore.ensureLoaded;
export const isSeasonalHydroMetricsLoaded = seasonalHydroMetricsStore.isLoaded;
export const subscribeSeasonalHydroMetrics = seasonalHydroMetricsStore.subscribe;
export const useSeasonalHydroMetricsLoaded = seasonalHydroMetricsStore.useLoaded;
export const useSeasonalHydroMetricsStatus = seasonalHydroMetricsStore.useStatus;
