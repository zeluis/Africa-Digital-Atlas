import { useEffect, useState } from 'react';
import type { SupportedLanguage, TranslationDictionary } from './types';
import { fetchWithTimeout, isPermittedJsonContentType } from '../utils/apiClient';
import { resolveLazyAssetUrl } from '../utils/lazyDataLoader';
import {
  type ContentNamespace,
  namespaceCache,
  namespaceCacheKey as cacheKey,
  seedContentNamespaceForTest,
  getContentNamespaceSync,
  getContentNamespaceMergedSync,
  hasContentNamespaceCached,
} from './contentRegistry';

export type { ContentNamespace };
export { seedContentNamespaceForTest, getContentNamespaceSync };

const NAMESPACE_URLS: Record<ContentNamespace, Partial<Record<SupportedLanguage, string>>> = {
  indicators: {
    en: resolveLazyAssetUrl(() => new URL('./content/indicators/en.json', import.meta.url).href),
    fr: resolveLazyAssetUrl(() => new URL('./content/indicators/fr.json', import.meta.url).href),
    pt: resolveLazyAssetUrl(() => new URL('./content/indicators/pt.json', import.meta.url).href),
    es: resolveLazyAssetUrl(() => new URL('./content/indicators/es.json', import.meta.url).href),
    ar: resolveLazyAssetUrl(() => new URL('./content/indicators/ar.json', import.meta.url).href),
    de: resolveLazyAssetUrl(() => new URL('./content/indicators/de.json', import.meta.url).href),
    it: resolveLazyAssetUrl(() => new URL('./content/indicators/it.json', import.meta.url).href),
    nl: resolveLazyAssetUrl(() => new URL('./content/indicators/nl.json', import.meta.url).href),
    am: resolveLazyAssetUrl(() => new URL('./content/indicators/am.json', import.meta.url).href),
    ha: resolveLazyAssetUrl(() => new URL('./content/indicators/ha.json', import.meta.url).href),
    ig: resolveLazyAssetUrl(() => new URL('./content/indicators/ig.json', import.meta.url).href),
    wo: resolveLazyAssetUrl(() => new URL('./content/indicators/wo.json', import.meta.url).href),
    xh: resolveLazyAssetUrl(() => new URL('./content/indicators/xh.json', import.meta.url).href),
    yo: resolveLazyAssetUrl(() => new URL('./content/indicators/yo.json', import.meta.url).href),
    zu: resolveLazyAssetUrl(() => new URL('./content/indicators/zu.json', import.meta.url).href),
  },
  reports: {
    en: resolveLazyAssetUrl(() => new URL('./content/reports/en.json', import.meta.url).href),
    fr: resolveLazyAssetUrl(() => new URL('./content/reports/fr.json', import.meta.url).href),
    pt: resolveLazyAssetUrl(() => new URL('./content/reports/pt.json', import.meta.url).href),
    es: resolveLazyAssetUrl(() => new URL('./content/reports/es.json', import.meta.url).href),
    ar: resolveLazyAssetUrl(() => new URL('./content/reports/ar.json', import.meta.url).href),
    de: resolveLazyAssetUrl(() => new URL('./content/reports/de.json', import.meta.url).href),
    it: resolveLazyAssetUrl(() => new URL('./content/reports/it.json', import.meta.url).href),
    nl: resolveLazyAssetUrl(() => new URL('./content/reports/nl.json', import.meta.url).href),
    am: resolveLazyAssetUrl(() => new URL('./content/reports/am.json', import.meta.url).href),
    ha: resolveLazyAssetUrl(() => new URL('./content/reports/ha.json', import.meta.url).href),
    ig: resolveLazyAssetUrl(() => new URL('./content/reports/ig.json', import.meta.url).href),
    wo: resolveLazyAssetUrl(() => new URL('./content/reports/wo.json', import.meta.url).href),
    xh: resolveLazyAssetUrl(() => new URL('./content/reports/xh.json', import.meta.url).href),
    yo: resolveLazyAssetUrl(() => new URL('./content/reports/yo.json', import.meta.url).href),
    zu: resolveLazyAssetUrl(() => new URL('./content/reports/zu.json', import.meta.url).href),
  },
  editorial: {
    en: resolveLazyAssetUrl(() => new URL('./content/editorial/en.json', import.meta.url).href),
    fr: resolveLazyAssetUrl(() => new URL('./content/editorial/fr.json', import.meta.url).href),
    pt: resolveLazyAssetUrl(() => new URL('./content/editorial/pt.json', import.meta.url).href),
    es: resolveLazyAssetUrl(() => new URL('./content/editorial/es.json', import.meta.url).href),
    ar: resolveLazyAssetUrl(() => new URL('./content/editorial/ar.json', import.meta.url).href),
    de: resolveLazyAssetUrl(() => new URL('./content/editorial/de.json', import.meta.url).href),
    it: resolveLazyAssetUrl(() => new URL('./content/editorial/it.json', import.meta.url).href),
    nl: resolveLazyAssetUrl(() => new URL('./content/editorial/nl.json', import.meta.url).href),
    am: resolveLazyAssetUrl(() => new URL('./content/editorial/am.json', import.meta.url).href),
    ha: resolveLazyAssetUrl(() => new URL('./content/editorial/ha.json', import.meta.url).href),
    ig: resolveLazyAssetUrl(() => new URL('./content/editorial/ig.json', import.meta.url).href),
    wo: resolveLazyAssetUrl(() => new URL('./content/editorial/wo.json', import.meta.url).href),
    xh: resolveLazyAssetUrl(() => new URL('./content/editorial/xh.json', import.meta.url).href),
    yo: resolveLazyAssetUrl(() => new URL('./content/editorial/yo.json', import.meta.url).href),
    zu: resolveLazyAssetUrl(() => new URL('./content/editorial/zu.json', import.meta.url).href),
  },
};

const namespaceInFlight = new Map<string, Promise<TranslationDictionary>>();

export function registerContentNamespaceUrl(
  ns: ContentNamespace,
  lang: SupportedLanguage,
  url: string
): void {
  NAMESPACE_URLS[ns][lang] = url;
}

export async function loadContentNamespace(
  ns: ContentNamespace,
  lang: SupportedLanguage
): Promise<TranslationDictionary> {
  const key = cacheKey(ns, lang);
  const cached = namespaceCache.get(key);
  if (cached) return cached;

  const existing = namespaceInFlight.get(key);
  if (existing) return existing;

  const targetLang: SupportedLanguage = NAMESPACE_URLS[ns][lang] ? lang : 'en';
  const targetKey = cacheKey(ns, targetLang);
  const targetCached = namespaceCache.get(targetKey);
  if (targetCached) {
    return targetCached;
  }

  const url = NAMESPACE_URLS[ns][targetLang];
  if (!url || typeof fetch === 'undefined') {
    return {};
  }

  const task = (async () => {
    try {
      const response = await fetchWithTimeout(url, { timeoutMs: 12000 });
      if (!response.ok) {
        return {};
      }
      const contentType = response.headers?.get?.('content-type');
      if (contentType && !isPermittedJsonContentType(contentType)) {
        return {};
      }
      const dict = (await response.json()) as TranslationDictionary;
      namespaceCache.set(targetKey, dict);
      return dict;
    } catch {
      return {};
    }
  })();

  namespaceInFlight.set(key, task);
  try {
    return await task;
  } finally {
    namespaceInFlight.delete(key);
  }
}

export function useContentNamespaceDict(
  ns: ContentNamespace,
  lang: SupportedLanguage
): TranslationDictionary {
  const key = cacheKey(ns, lang);
  const [state, setState] = useState<{ key: string; dict: TranslationDictionary }>(() => ({
    key,
    dict: getContentNamespaceMergedSync(ns, lang) ?? {},
  }));

  useEffect(() => {
    let cancelled = false;
    if (hasContentNamespaceCached(ns, lang)) {
      const merged = getContentNamespaceMergedSync(ns, lang) ?? {};
      setState({ key, dict: merged });
      return;
    }

    void Promise.all([
      loadContentNamespace(ns, 'en'),
      lang !== 'en' ? loadContentNamespace(ns, lang) : Promise.resolve<TranslationDictionary>({}),
    ]).then(([enDict, langDict]) => {
      if (cancelled) return;
      setState({ key, dict: lang === 'en' ? enDict : { ...enDict, ...langDict } });
    });

    return () => {
      cancelled = true;
    };
  }, [ns, lang, key]);

  return state.key === key ? state.dict : getContentNamespaceMergedSync(ns, lang) ?? {};
}
