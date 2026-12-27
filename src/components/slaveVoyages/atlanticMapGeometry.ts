/**
 * atlanticMapGeometry.ts
 * High-precision vector geometry and cartographic projections for the Atlantic Basin Flow Map.
 * Standardized for the 1000x580 SVG viewport covering Latitudes -38° to +58°, Longitudes -105° to +52°.
 * 
 * Uses high-fidelity Natural Earth 1:50m geometries for Europe, the Americas, and the Caribbean.
 */

import { createLazyAssetStore, resolveLazyAssetUrl } from '../../utils/lazyDataLoader';
import {
  useAtlanticPathsLoaded as useNePathsLoaded,
  ensureAtlanticPathsLoaded as ensureNePathsLoaded,
} from './atlanticNaturalEarthPaths';

export {
  NATURAL_EARTH_SOUTH_AMERICA_PATH as SOUTH_AMERICA_PATH,
  NATURAL_EARTH_NORTH_AMERICA_PATH as NORTH_AMERICA_PATH,
  NATURAL_EARTH_EUROPE_MAINLAND_PATH as EUROPE_MAINLAND_PATH,
  NATURAL_EARTH_GREAT_BRITAIN_PATH as GREAT_BRITAIN_PATH,
  NATURAL_EARTH_IRELAND_PATH as IRELAND_PATH,
  NATURAL_EARTH_CUBA_PATH as CUBA_PATH,
  NATURAL_EARTH_HISPANIOLA_PATH as HISPANIOLA_PATH,
  NATURAL_EARTH_JAMAICA_PATH as JAMAICA_PATH,
  NATURAL_EARTH_PUERTO_RICO_PATH as PUERTO_RICO_PATH,
  NATURAL_EARTH_BAHAMAS_PATH as BAHAMAS_PATH,
  NATURAL_EARTH_LESSER_ANTILLES_PATH as LESSER_ANTILLES_PATH,
  NATURAL_EARTH_BALEARIC_PATH as BALEARIC_PATH,
  NATURAL_EARTH_SARDINIA_CORSICA_PATH as SARDINIA_CORSICA_PATH,
  NATURAL_EARTH_SICILY_PATH as SICILY_PATH,
  NATURAL_EARTH_INTERNATIONAL_BORDERS_PATH as INTERNATIONAL_BORDERS_PATH,
} from './atlanticNaturalEarthPaths';

export interface GeoPoint {
  lat: number;
  lng: number;
  label?: string;
}

// Fixed Projection: Geographic (Plate Carrée / Equirectangular covering Lat -38° to +58°, Lng -105° to +52°)
export function projectCoord(lat: number, lng: number): [number, number] {
  const minLng = -105;
  const maxLng = 52;
  const minLat = -38;
  const maxLat = 58;

  let x = ((lng - minLng) / (maxLng - minLng)) * 1000;
  let y = ((maxLat - lat) / (maxLat - minLat)) * 580;
  if (lat >= 35) {
    y += 8.0; // Shift European water/river features down by 8px
    x -= 4.0; // Shift European water/river features left by 4px
  }
  return [x, y];
}

export interface CoastalEmbarkationZone {
  id: string;
  name: string;
  century: string;
  captiveShare: string;
  color: string;
  center: [number, number]; // lat, lng
  polygonCoords: [number, number][];
}

export interface TradeWindVector {
  id: string;
  name: string;
  description: string;
  startLat: number;
  startLng: number;
  ctrlLat: number;
  ctrlLng: number;
  endLat: number;
  endLng: number;
  color: string;
}

export interface HistoricRiver {
  id: string;
  name: string;
  path: string;
}

export interface CoastalAnchorNode {
  name: string;
  lat: number;
  lng: number;
  type: 'african-port' | 'american-port' | 'european-port';
  region: string;
  volume: string;
}

export interface HistoricBoundary {
  id: string;
  name: string;
  region: string;
  path: string;
}

interface AtlanticGeometryPayload {
  AFRICA_PATH: string;
  MADAGASCAR_PATH: string;
  EMBARKATION_ZONES: CoastalEmbarkationZone[];
  TRADE_WINDS: TradeWindVector[];
  HISTORIC_RIVERS: HistoricRiver[];
  HISTORIC_INTERNAL_BOUNDARIES: HistoricBoundary[];
  COASTAL_ANCHORS: CoastalAnchorNode[];
}

const geoDataUrl = resolveLazyAssetUrl(() => new URL('./atlanticMapGeometryData.json', import.meta.url).href);

export let AFRICA_PATH = '';
export let MADAGASCAR_PATH = '';
export const EMBARKATION_ZONES: CoastalEmbarkationZone[] = [];
export const TRADE_WINDS: TradeWindVector[] = [];
export const HISTORIC_RIVERS: HistoricRiver[] = [];
export const HISTORIC_INTERNAL_BOUNDARIES: HistoricBoundary[] = [];
export const COASTAL_ANCHORS: CoastalAnchorNode[] = [];

const atlanticGeometryDataStore = createLazyAssetStore<AtlanticGeometryPayload>(
  [geoDataUrl],
  ([payload]) => {
    if (payload && typeof payload === 'object') {
      const data = payload as Partial<AtlanticGeometryPayload>;
      if (typeof data.AFRICA_PATH === 'string') AFRICA_PATH = data.AFRICA_PATH;
      if (typeof data.MADAGASCAR_PATH === 'string') MADAGASCAR_PATH = data.MADAGASCAR_PATH;
      if (Array.isArray(data.EMBARKATION_ZONES)) {
        EMBARKATION_ZONES.splice(0, EMBARKATION_ZONES.length, ...data.EMBARKATION_ZONES);
      }
      if (Array.isArray(data.TRADE_WINDS)) {
        TRADE_WINDS.splice(0, TRADE_WINDS.length, ...data.TRADE_WINDS);
      }
      if (Array.isArray(data.HISTORIC_RIVERS)) {
        HISTORIC_RIVERS.splice(0, HISTORIC_RIVERS.length, ...data.HISTORIC_RIVERS);
      }
      if (Array.isArray(data.HISTORIC_INTERNAL_BOUNDARIES)) {
        HISTORIC_INTERNAL_BOUNDARIES.splice(0, HISTORIC_INTERNAL_BOUNDARIES.length, ...data.HISTORIC_INTERNAL_BOUNDARIES);
      }
      if (Array.isArray(data.COASTAL_ANCHORS)) {
        COASTAL_ANCHORS.splice(0, COASTAL_ANCHORS.length, ...data.COASTAL_ANCHORS);
      }
    }
    return {
      AFRICA_PATH,
      MADAGASCAR_PATH,
      EMBARKATION_ZONES,
      TRADE_WINDS,
      HISTORIC_RIVERS,
      HISTORIC_INTERNAL_BOUNDARIES,
      COASTAL_ANCHORS,
    };
  },
  () => ({
    AFRICA_PATH,
    MADAGASCAR_PATH,
    EMBARKATION_ZONES,
    TRADE_WINDS,
    HISTORIC_RIVERS,
    HISTORIC_INTERNAL_BOUNDARIES,
    COASTAL_ANCHORS,
  })
);

export function ensureAtlanticPathsLoaded(): Promise<unknown> {
  return Promise.all([ensureNePathsLoaded(), atlanticGeometryDataStore.ensureLoaded()]);
}

export function useAtlanticPathsLoaded(): boolean {
  const neLoaded = useNePathsLoaded();
  const geoLoaded = atlanticGeometryDataStore.useLoaded();
  return neLoaded && geoLoaded;
}
