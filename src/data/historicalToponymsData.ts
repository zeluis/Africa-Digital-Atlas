/**
 * Archival Toponym & Pre-Colonial Kingdom Spatial Reference Coordinates
 * Extracted from HistoricalMapCurtainViewer for modular cartographic data separation.
 */

import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface ToponymLocation {
  x: number;
  y: number;
  zoom: number;
  note: string;
}

export interface PreColonialEraSpan {
  id: string;
  start: number;
  end: number;
}

export interface ChronologyMilestone {
  year: number;
  title: string;
  desc: string;
}

interface HistoricalToponymsPayload {
  TOPONYM_LOCATIONS: Record<string, ToponymLocation>;
  KINGDOM_CHRONOLOGY: Record<string, PreColonialEraSpan>;
  CHRONOLOGY_MILESTONES: ChronologyMilestone[];
  KINGDOM_SPATIAL_COORDINATES: Record<string, { zoom: number; panOffset: { x: number; y: number } }>;
}

const toponymsUrl = resolveLazyAssetUrl(() => new URL('./historicalToponymsData.json', import.meta.url).href);

export const TOPONYM_LOCATIONS: Record<string, ToponymLocation> = {};
export const KINGDOM_CHRONOLOGY: Record<string, PreColonialEraSpan> = {};
export const CHRONOLOGY_MILESTONES: ChronologyMilestone[] = [];
export const KINGDOM_SPATIAL_COORDINATES: Record<string, { zoom: number; panOffset: { x: number; y: number } }> = {};

const historicalToponymsStore = createLazyAssetStore<HistoricalToponymsPayload>(
  [toponymsUrl],
  ([payload]) => {
    if (payload && typeof payload === 'object') {
      const data = payload as Partial<HistoricalToponymsPayload>;
      if (data.TOPONYM_LOCATIONS) Object.assign(TOPONYM_LOCATIONS, data.TOPONYM_LOCATIONS);
      if (data.KINGDOM_CHRONOLOGY) Object.assign(KINGDOM_CHRONOLOGY, data.KINGDOM_CHRONOLOGY);
      if (Array.isArray(data.CHRONOLOGY_MILESTONES)) {
        CHRONOLOGY_MILESTONES.splice(0, CHRONOLOGY_MILESTONES.length, ...data.CHRONOLOGY_MILESTONES);
      }
      if (data.KINGDOM_SPATIAL_COORDINATES) {
        Object.assign(KINGDOM_SPATIAL_COORDINATES, data.KINGDOM_SPATIAL_COORDINATES);
      }
    }
    return {
      TOPONYM_LOCATIONS,
      KINGDOM_CHRONOLOGY,
      CHRONOLOGY_MILESTONES,
      KINGDOM_SPATIAL_COORDINATES,
    };
  },
  () => ({
    TOPONYM_LOCATIONS,
    KINGDOM_CHRONOLOGY,
    CHRONOLOGY_MILESTONES,
    KINGDOM_SPATIAL_COORDINATES,
  })
);

export const ensureHistoricalToponymsLoaded = historicalToponymsStore.ensureLoaded;
export const isHistoricalToponymsLoaded = historicalToponymsStore.isLoaded;
export const subscribeHistoricalToponyms = historicalToponymsStore.subscribe;
export const useHistoricalToponymsLoaded = historicalToponymsStore.useLoaded;
export const useHistoricalToponymsStatus = historicalToponymsStore.useStatus;
