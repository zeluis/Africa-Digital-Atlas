import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface HistoricalMapPlate {
  id: string;
  title: string;
  shortTitle: string;
  cartographer: string;
  year: string;
  century: string;
  region: string;
  imageUrl: string;
  fallbackUrls?: string[];
  thumbnailUrl: string;
  source: string;
  institution: string;
  description: string;
  historicalSignificance: string;
  toponymsToObserve: string[];
  homographyBounds: {
    north: number;
    south: number;
    west: number;
    east: number;
  };
  svgOverlayTransform?: {
    scale: number;
    offsetX: number;
    offsetY: number;
  };
}

export interface PreColonialEntity {
  id: string;
  name: string;
  period: string;
  region: string;
  regionBadge: string;
  capital: string;
  coordinates: [number, number]; // [lat, lng]
  svgCoordinates: [number, number]; // [svgX, svgY] in native 5796x5867 coordinate space
  modernCountries: string[];
  significance: string;
  tradeSpecialty: string;
  color: string;
}

export interface OceanCurrentDef {
  id: string;
  name: string;
  type: 'cold' | 'warm' | 'equatorial';
  flowDirection: string;
  velocityKnots: string;
  description: string;
  historicalImpact: string;
  pathCoordinates: Array<[number, number]>; // [lat, lng]
}

export interface SeasonalWindRegime {
  id: 'q1' | 'q2' | 'q3' | 'q4';
  seasonName: string;
  months: string;
  tradeWindsBehavior: string;
  itczPosition: string;
  transatlanticPassageDurationDays: {
    senegambiaToCaribbean: number;
    bightOfBeninToBahia: number;
    angolaToRioDeJaneiro: number;
    mozambiqueToBrazil: number;
  };
  mortalityImpactNote: string;
  harmattanIntensity: 'Low' | 'Moderate' | 'Severe';
}

const archivalCartographyUrl = resolveLazyAssetUrl(() => new URL('./archivalCartographyData.json', import.meta.url).href);

export const HISTORICAL_MAP_PLATES: HistoricalMapPlate[] = [];
export const PRE_COLONIAL_ENTITIES: PreColonialEntity[] = [];
export const OCEAN_CURRENTS: OceanCurrentDef[] = [];
export const SEASONAL_WIND_REGIMES: SeasonalWindRegime[] = [];

export interface ArchivalCartographyDataset {
  historicalMapPlates: HistoricalMapPlate[];
  preColonialEntities: PreColonialEntity[];
  oceanCurrents: OceanCurrentDef[];
  seasonalWindRegimes: SeasonalWindRegime[];
}

const archivalCartographyStore = createLazyAssetStore<ArchivalCartographyDataset>(
  [archivalCartographyUrl],
  ([payload]) => {
    if (payload && typeof payload === 'object') {
      if (Array.isArray(payload.historicalMapPlates)) {
        HISTORICAL_MAP_PLATES.splice(0, HISTORICAL_MAP_PLATES.length, ...payload.historicalMapPlates);
      }
      if (Array.isArray(payload.preColonialEntities)) {
        PRE_COLONIAL_ENTITIES.splice(0, PRE_COLONIAL_ENTITIES.length, ...payload.preColonialEntities);
      }
      if (Array.isArray(payload.oceanCurrents)) {
        OCEAN_CURRENTS.splice(0, OCEAN_CURRENTS.length, ...payload.oceanCurrents);
      }
      if (Array.isArray(payload.seasonalWindRegimes)) {
        SEASONAL_WIND_REGIMES.splice(0, SEASONAL_WIND_REGIMES.length, ...payload.seasonalWindRegimes);
      }
    }
    return {
      historicalMapPlates: HISTORICAL_MAP_PLATES,
      preColonialEntities: PRE_COLONIAL_ENTITIES,
      oceanCurrents: OCEAN_CURRENTS,
      seasonalWindRegimes: SEASONAL_WIND_REGIMES,
    };
  },
  () => ({
    historicalMapPlates: HISTORICAL_MAP_PLATES,
    preColonialEntities: PRE_COLONIAL_ENTITIES,
    oceanCurrents: OCEAN_CURRENTS,
    seasonalWindRegimes: SEASONAL_WIND_REGIMES,
  })
);

export const ensureArchivalCartographyLoaded = archivalCartographyStore.ensureLoaded;
export const isArchivalCartographyLoaded = archivalCartographyStore.isLoaded;
export const subscribeArchivalCartography = archivalCartographyStore.subscribe;
export const useArchivalCartographyLoaded = archivalCartographyStore.useLoaded;
export const useArchivalCartographyStatus = archivalCartographyStore.useStatus;
export { ensureCountryLandmarkImagesLoaded } from './countryLandmarkImages';
export { ensureDetailedKingdomsLoaded } from './preColonialKingdomsDetailed';
export { ensureHistoricalToponymsLoaded } from './historicalToponymsData';
export { ensureNauticalPortsLoaded } from '../components/cartography/nauticalPortsData';
export { ensureCountryPillarImagesLoaded } from './countryPillarImages';
export { ensureHistoricalPronunciationsLoaded } from './historicalEntityPronunciations';
