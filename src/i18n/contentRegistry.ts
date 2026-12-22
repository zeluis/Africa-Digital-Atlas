import type { SupportedLanguage, TranslationDictionary } from './types';

export type ContentNamespace = 'indicators' | 'reports' | 'editorial';

export const namespaceCache = new Map<string, TranslationDictionary>();

export function namespaceCacheKey(ns: ContentNamespace, lang: SupportedLanguage): string {
  return `${ns}:${lang}`;
}

export function seedContentNamespaceForTest(
  ns: ContentNamespace,
  lang: SupportedLanguage,
  dict: TranslationDictionary
): void {
  namespaceCache.set(namespaceCacheKey(ns, lang), dict);
}

export function hasContentNamespaceCached(
  ns: ContentNamespace,
  lang: SupportedLanguage
): boolean {
  if (lang === 'en') {
    return namespaceCache.has(namespaceCacheKey(ns, 'en'));
  }
  return (
    namespaceCache.has(namespaceCacheKey(ns, 'en')) &&
    namespaceCache.has(namespaceCacheKey(ns, lang))
  );
}

export function getContentNamespaceSync(
  ns: ContentNamespace,
  lang: SupportedLanguage
): TranslationDictionary | null {
  return namespaceCache.get(namespaceCacheKey(ns, lang)) ?? namespaceCache.get(namespaceCacheKey(ns, 'en')) ?? null;
}

export function getContentNamespaceMergedSync(
  ns: ContentNamespace,
  lang: SupportedLanguage
): TranslationDictionary | null {
  const enDict = namespaceCache.get(namespaceCacheKey(ns, 'en'));
  if (lang === 'en') return enDict ?? null;
  const langDict = namespaceCache.get(namespaceCacheKey(ns, lang));
  if (enDict && langDict) return { ...enDict, ...langDict };
  return langDict ?? enDict ?? null;
}
