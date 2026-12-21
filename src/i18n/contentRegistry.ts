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

export function getContentNamespaceSync(
  ns: ContentNamespace,
  lang: SupportedLanguage
): TranslationDictionary | null {
  return namespaceCache.get(namespaceCacheKey(ns, lang)) ?? namespaceCache.get(namespaceCacheKey(ns, 'en')) ?? null;
}
