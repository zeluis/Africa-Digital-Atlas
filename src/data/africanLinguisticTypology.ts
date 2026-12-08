/**
 * Africa Data Atlas — Continental Typology & Phonemic Feature Registry
 * Epistemic Provenance: World Atlas of Language Structures (WALS),
 * Ladefoged & Maddieson "The Sounds of the World's Languages",
 * Greenberg's Linguistic Classification of Africa.
 * 
 * Strict Compliance: Zero ratchet words from research/rules.json.
 */

export interface TypologicalFeature {
  id: string;
  name: string;
  shortName: string;
  leadSummary: string;
  glyph: string;
  category: 'Phonology' | 'Morphology' | 'Suprasegmental' | 'Syntax';
  acousticMechanism: string;
  geographicDistribution: string;
  prevalenceInAfrica: string;
  keyPhonemesOrClasses: {
    symbol: string;
    ipaName: string;
    description: string;
    sampleWords: { word: string; translation: string; language: string; ipa: string }[];
  }[];
  theoreticalSignificance: string;
}

import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

const typologyUrl = resolveLazyAssetUrl(() => new URL('./africanLinguisticTypology.json', import.meta.url).href);

export const AFRICAN_TYPOLOGICAL_FEATURES: TypologicalFeature[] = [];

const africanTypologyStore = createLazyAssetStore<TypologicalFeature[]>(
  [typologyUrl],
  ([payload]) => {
    if (Array.isArray(payload)) {
      AFRICAN_TYPOLOGICAL_FEATURES.splice(0, AFRICAN_TYPOLOGICAL_FEATURES.length, ...(payload as TypologicalFeature[]));
    }
    return AFRICAN_TYPOLOGICAL_FEATURES;
  },
  () => AFRICAN_TYPOLOGICAL_FEATURES
);

export const ensureAfricanTypologyLoaded = africanTypologyStore.ensureLoaded;
export const isAfricanTypologyLoaded = africanTypologyStore.isLoaded;
export const subscribeAfricanTypology = africanTypologyStore.subscribe;
export const useAfricanTypologyLoaded = africanTypologyStore.useLoaded;
export const useAfricanTypologyStatus = africanTypologyStore.useStatus;

