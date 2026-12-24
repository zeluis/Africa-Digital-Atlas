import { createLazyAssetStore, resolveLazyAssetUrl } from '../../utils/lazyDataLoader';

export interface LanguageFamily {
  id: string;
  name: string;
  nativeScript?: string;
  speakers: string;
  languagesCount: string;
  primaryRegions: string[];
  description: string;
  majorBranches: string[];
  keyLanguages: string[];
  color: string;
}

export interface IndigenousLinguaFranca {
  motherTongueId: string;
  name: string;
  nativeName: string;
  family: string;
  speakers: string;
  writingSystems: string[];
  countriesSpoken: string[];
  status: string;
  description: string;
}

export interface LanguageTypologyProfile {
  id: string;
  name: string;
  nativeName: string;
  family: string;
  branch: string;
  speakers: string;
  nounClasses: string;
  nounClassCount: number;
  wordOrder: 'SVO' | 'SOV' | 'VSO';
  toneSystem: 'Poly-tone (3+ registers)' | 'Two-tone (High/Low)' | 'Pitch Accent' | 'Non-tonal';
  hasClicks: boolean;
  hasImplosives: boolean;
  hasLabialVelars: boolean;
  morphologyType: 'Agglutinative / Polysynthetic' | 'Fusional / Introflexive' | 'Isolating / Analytic';
  writingTraditions: string[];
  greetingWord: string;
  greetingIpa: string;
  greetingMeaning: string;
  bcp47Tag: string;
  audioClipId: string;
}

interface LanguagesCatalogPayload {
  families: LanguageFamily[];
  linguaFrancas: IndigenousLinguaFranca[];
  comparativeLanguages: LanguageTypologyProfile[];
}

const languagesCatalogJsonUrl = resolveLazyAssetUrl(
  () => new URL('../../data/languagesCatalogData.json', import.meta.url).href
);

export const LANGUAGE_FAMILIES: LanguageFamily[] = [];
export const INDIGENOUS_LINGUA_FRANCAS: IndigenousLinguaFranca[] = [];
export const COMPARATIVE_LANGUAGES: LanguageTypologyProfile[] = [];

const languagesCatalogStore = createLazyAssetStore<LanguagesCatalogPayload>(
  [languagesCatalogJsonUrl],
  ([payload]) => {
    if (payload && Array.isArray(payload.families) && LANGUAGE_FAMILIES.length === 0) {
      LANGUAGE_FAMILIES.push(...payload.families);
    }
    if (payload && Array.isArray(payload.linguaFrancas) && INDIGENOUS_LINGUA_FRANCAS.length === 0) {
      INDIGENOUS_LINGUA_FRANCAS.push(...payload.linguaFrancas);
    }
    if (payload && Array.isArray(payload.comparativeLanguages) && COMPARATIVE_LANGUAGES.length === 0) {
      COMPARATIVE_LANGUAGES.push(...payload.comparativeLanguages);
    }
    return {
      families: LANGUAGE_FAMILIES,
      linguaFrancas: INDIGENOUS_LINGUA_FRANCAS,
      comparativeLanguages: COMPARATIVE_LANGUAGES,
    };
  },
  () => ({
    families: LANGUAGE_FAMILIES,
    linguaFrancas: INDIGENOUS_LINGUA_FRANCAS,
    comparativeLanguages: COMPARATIVE_LANGUAGES,
  })
);

export const ensureLanguagesCatalogLoaded = languagesCatalogStore.ensureLoaded;
export const isLanguagesCatalogLoaded = languagesCatalogStore.isLoaded;
export const subscribeLanguagesCatalog = languagesCatalogStore.subscribe;
export const useLanguagesCatalogLoaded = languagesCatalogStore.useLoaded;
export const useLanguagesCatalogStatus = languagesCatalogStore.useStatus;

export const FAMILY_ETHNIC_SEED: Record<string, string> = {
  'niger-congo': 'Yoruba',
  afroasiatic: 'Amhara',
  'nilo-saharan': 'Luo',
  austronesian: 'Merina',
  khoisan: 'San',
  'indo-european': 'Cabo Verde',
};

export const UN_REGION_LIST = [
  'Northern Africa',
  'Western Africa',
  'Central Africa',
  'Eastern Africa',
  'Southern Africa',
] as const;
