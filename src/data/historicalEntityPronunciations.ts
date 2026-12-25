import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface HistoricalEntityPronunciation {
  id: string;
  name: string;
  polity: string;
  era: string;
  phonetic: string;
  title: string;
  contextSummary: string;
}

const historicalEntityPronunciationsJsonUrl = resolveLazyAssetUrl(
  () => new URL('./historicalEntityPronunciations.json', import.meta.url).href
);

// Curated phonetic guides and historical biographies for Afriata voice synthesis (lazily hydrated)
export const HISTORICAL_ENTITY_PRONUNCIATIONS: Record<string, HistoricalEntityPronunciation> = {};

const historicalPronunciationsStore = createLazyAssetStore<Record<string, HistoricalEntityPronunciation>>(
  [historicalEntityPronunciationsJsonUrl],
  ([payload]) => {
    if (
      payload &&
      typeof payload === 'object' &&
      !Array.isArray(payload) &&
      Object.keys(HISTORICAL_ENTITY_PRONUNCIATIONS).length === 0
    ) {
      Object.assign(HISTORICAL_ENTITY_PRONUNCIATIONS, payload);
    }
    return HISTORICAL_ENTITY_PRONUNCIATIONS;
  },
  () => HISTORICAL_ENTITY_PRONUNCIATIONS
);

export const ensureHistoricalPronunciationsLoaded = historicalPronunciationsStore.ensureLoaded;
export const isHistoricalPronunciationsLoaded = historicalPronunciationsStore.isLoaded;
export const subscribeHistoricalPronunciations = historicalPronunciationsStore.subscribe;
export const useHistoricalPronunciationsLoaded = historicalPronunciationsStore.useLoaded;
export const useHistoricalPronunciationsStatus = historicalPronunciationsStore.useStatus;
