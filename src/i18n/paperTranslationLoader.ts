import type { SupportedLanguage } from './types';
import { fetchWithTimeout } from '../utils/apiClient';

export interface PaperSectionOverride {
  t?: string;
  c?: string;
  k?: string;
}

export interface PaperTranslationBundle {
  paperId: string;
  lang: SupportedLanguage;
  title?: string;
  subtitle?: string;
  classification?: string;
  executiveSummary?: string;
  bodyLanguageNotice?: string;
  sectionTitles?: Record<string, string>;
  sections?: Record<string, PaperSectionOverride>;
}

// Emits standalone JSON files into dist/assets/ (zero JSON payload in JS overlays or startup bundles).
const PAPER_BUNDLE_URLS = import.meta.glob('./papers/*/*.json', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const bundleCache = new Map<string, PaperTranslationBundle | null>();
const inflightLoads = new Map<string, Promise<PaperTranslationBundle | null>>();

function getBundleKey(paperId: string, lang: SupportedLanguage): string {
  return `./papers/${paperId}/${lang}.json`;
}

export function hasPaperTranslationBundle(paperId: string, lang: SupportedLanguage): boolean {
  if (!paperId || !lang || lang === 'en') return false;
  return Boolean(PAPER_BUNDLE_URLS[getBundleKey(paperId, lang)]);
}

export function getCachedPaperTranslation(
  paperId: string,
  lang: SupportedLanguage
): PaperTranslationBundle | null {
  if (!paperId || lang === 'en') return null;
  return bundleCache.get(getBundleKey(paperId, lang)) ?? null;
}

export async function loadPaperTranslation(
  paperId: string,
  lang: SupportedLanguage
): Promise<PaperTranslationBundle | null> {
  if (!paperId || lang === 'en') return null;
  const key = getBundleKey(paperId, lang);
  const assetUrl = PAPER_BUNDLE_URLS[key];
  if (!assetUrl) return null;

  if (bundleCache.has(key)) {
    return bundleCache.get(key) ?? null;
  }

  const pending = inflightLoads.get(key);
  if (pending) return pending;

  const task = (async (): Promise<PaperTranslationBundle | null> => {
    try {
      const res = await fetchWithTimeout(assetUrl, { timeoutMs: 10000 });
      if (!res.ok) {
        bundleCache.set(key, null);
        return null;
      }
      const parsed = (await res.json()) as PaperTranslationBundle;
      bundleCache.set(key, parsed);
      return parsed;
    } catch {
      return null;
    } finally {
      inflightLoads.delete(key);
    }
  })();

  inflightLoads.set(key, task);
  return task;
}
