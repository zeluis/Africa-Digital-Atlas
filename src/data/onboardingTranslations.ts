import { SupportedLanguage } from '../i18n/types';
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface OnboardingScreenTranslation {
  stageBadge: string;
  header: string;
  body: string;
  regionFocus: string;
}

const onboardingTranslationsUrl = resolveLazyAssetUrl(() => new URL('./onboardingTranslations.json', import.meta.url).href);

export const ONBOARDING_TRANSLATIONS = {} as Record<SupportedLanguage, Record<number, OnboardingScreenTranslation>>;

const onboardingTranslationsStore = createLazyAssetStore<Record<SupportedLanguage, Record<number, OnboardingScreenTranslation>>>(
  [onboardingTranslationsUrl],
  ([payload]) => {
    if (payload && typeof payload === 'object') {
      Object.assign(ONBOARDING_TRANSLATIONS, payload);
    }
    return ONBOARDING_TRANSLATIONS;
  },
  () => ONBOARDING_TRANSLATIONS
);

export const ensureOnboardingTranslationsLoaded = onboardingTranslationsStore.ensureLoaded;
export const isOnboardingTranslationsLoaded = onboardingTranslationsStore.isLoaded;
export const subscribeOnboardingTranslations = onboardingTranslationsStore.subscribe;
export const useOnboardingTranslationsLoaded = onboardingTranslationsStore.useLoaded;
export const useOnboardingTranslationsStatus = onboardingTranslationsStore.useStatus;
