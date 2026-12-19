import type { SupportedLanguage, TranslationDictionary } from './types';
import { fetchWithTimeout, isPermittedJsonContentType } from '../utils/apiClient';
import { resolveLazyAssetUrl } from '../utils/lazyDataLoader';
export { LANGUAGE_OPTIONS } from './languages';

const JSON_LOCALE_URLS: Record<Exclude<SupportedLanguage, 'en'>, string> = {
  fr: resolveLazyAssetUrl(() => new URL('./locales/fr.json', import.meta.url).href),
  de: resolveLazyAssetUrl(() => new URL('./locales/de.json', import.meta.url).href),
  pt: resolveLazyAssetUrl(() => new URL('./locales/pt.json', import.meta.url).href),
  es: resolveLazyAssetUrl(() => new URL('./locales/es.json', import.meta.url).href),
  it: resolveLazyAssetUrl(() => new URL('./locales/it.json', import.meta.url).href),
  nl: resolveLazyAssetUrl(() => new URL('./locales/nl.json', import.meta.url).href),
  ar: resolveLazyAssetUrl(() => new URL('./locales/ar.json', import.meta.url).href),
  am: resolveLazyAssetUrl(() => new URL('./locales/am.json', import.meta.url).href),
  ha: resolveLazyAssetUrl(() => new URL('./locales/ha.json', import.meta.url).href),
  ig: resolveLazyAssetUrl(() => new URL('./locales/ig.json', import.meta.url).href),
  yo: resolveLazyAssetUrl(() => new URL('./locales/yo.json', import.meta.url).href),
  wo: resolveLazyAssetUrl(() => new URL('./locales/wo.json', import.meta.url).href),
  zu: resolveLazyAssetUrl(() => new URL('./locales/zu.json', import.meta.url).href),
  xh: resolveLazyAssetUrl(() => new URL('./locales/xh.json', import.meta.url).href),
};

const localeCache = new Map<SupportedLanguage, TranslationDictionary>();
const localeInFlight = new Map<SupportedLanguage, Promise<TranslationDictionary>>();

export async function loadLocaleTranslations(lang: SupportedLanguage): Promise<TranslationDictionary> {
  const cached = localeCache.get(lang);
  if (cached) return cached;

  const existing = localeInFlight.get(lang);
  if (existing) return existing;

  const task = (async () => {
    if (lang === 'en' || !(lang in JSON_LOCALE_URLS)) {
      const mod = await import('./locales/en');
      localeCache.set('en', mod.default);
      return mod.default;
    }

    const url = JSON_LOCALE_URLS[lang];
    if (!url || typeof fetch === 'undefined') {
      const enMod = await import('./locales/en');
      return enMod.default;
    }

    const response = await fetchWithTimeout(url, { timeoutMs: 12000 });
    if (!response.ok) {
      throw new Error(`Failed to load locale dictionary "${lang}" (${response.status})`);
    }
    const contentType = response.headers?.get?.('content-type');
    if (contentType && !isPermittedJsonContentType(contentType)) {
      throw new Error(`Unexpected locale Content-Type for "${lang}" (${contentType})`);
    }
    const dict = (await response.json()) as TranslationDictionary;
    localeCache.set(lang, dict);
    return dict;
  })();

  localeInFlight.set(lang, task);
  try {
    return await task;
  } finally {
    localeInFlight.delete(lang);
  }
}
