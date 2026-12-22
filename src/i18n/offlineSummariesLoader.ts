import { useEffect, useState } from 'react';
import * as v from 'valibot';
import type { SupportedLanguage } from './types';
import { fetchWithTimeout } from '../utils/apiClient';
import { resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export const OFFLINE_SUMMARY_LANGUAGES = [
  'en',
  'fr',
  'de',
  'pt',
  'es',
  'it',
  'nl',
  'ar',
  'am',
  'ha',
  'ig',
  'yo',
  'wo',
  'zu',
  'xh',
] as const;
export type OfflineSummaryLanguage = (typeof OFFLINE_SUMMARY_LANGUAGES)[number];

export interface OfflineLanguageSummaryPack {
  lang: OfflineSummaryLanguage;
  badgeLabel: string;
  cachedHint: string;
  continental: {
    title: string;
    summary: string;
    highlights: string[];
  };
  regions: Record<string, string>;
  countryPrefix: string;
  countries: Record<string, string>;
}

const OfflineLanguageSummaryPackSchema = v.object({
  lang: v.picklist(OFFLINE_SUMMARY_LANGUAGES),
  badgeLabel: v.string(),
  cachedHint: v.string(),
  continental: v.object({
    title: v.string(),
    summary: v.string(),
    highlights: v.array(v.string()),
  }),
  regions: v.record(v.string(), v.string()),
  countryPrefix: v.string(),
  countries: v.record(v.string(), v.string()),
});

const OfflineSummariesBundleSchema = v.object({
  version: v.string(),
  languages: v.array(v.string()),
  packs: v.record(v.string(), OfflineLanguageSummaryPackSchema),
});

type OfflineSummariesBundle = v.InferOutput<typeof OfflineSummariesBundleSchema>;

const offlineSummariesJsonUrl = resolveLazyAssetUrl(
  () => new URL('./offlineSummaries.json', import.meta.url).href
);

let cachedBundle: OfflineSummariesBundle | null = null;
let loadPromise: Promise<OfflineSummariesBundle | null> | null = null;

export function hasOfflineSummaryPack(lang: SupportedLanguage): lang is OfflineSummaryLanguage {
  return (OFFLINE_SUMMARY_LANGUAGES as readonly string[]).includes(lang);
}

export async function ensureOfflineSummariesLoaded(): Promise<OfflineSummariesBundle | null> {
  if (cachedBundle) return cachedBundle;
  if (loadPromise) return loadPromise;
  if (typeof fetch === 'undefined' || !offlineSummariesJsonUrl) {
    return null;
  }

  loadPromise = fetchWithTimeout(offlineSummariesJsonUrl, { timeoutMs: 12000 })
    .then(async (res) => {
      if (!res.ok) {
        loadPromise = null;
        return null;
      }
      const raw = await res.json();
      const parsed = v.safeParse(OfflineSummariesBundleSchema, raw);
      if (!parsed.success) {
        loadPromise = null;
        return null;
      }
      cachedBundle = parsed.output;
      return cachedBundle;
    })
    .catch(() => {
      loadPromise = null;
      return null;
    });

  return loadPromise;
}

export async function loadOfflineLanguageSummaries(
  lang: SupportedLanguage
): Promise<OfflineLanguageSummaryPack | null> {
  if (!hasOfflineSummaryPack(lang)) return null;
  const bundle = await ensureOfflineSummariesLoaded();
  return bundle?.packs[lang] ?? null;
}

export function getOfflineLanguagePackSync(
  lang: SupportedLanguage
): OfflineLanguageSummaryPack | null {
  if (!hasOfflineSummaryPack(lang) || !cachedBundle) return null;
  return cachedBundle.packs[lang] ?? null;
}

export function getOfflineContinentalSummary(
  pack: OfflineLanguageSummaryPack | null
): OfflineLanguageSummaryPack['continental'] | null {
  return pack ? pack.continental : null;
}

export function getOfflineCountrySummary(
  pack: OfflineLanguageSummaryPack | null,
  entity: { id: string; name: string; region: string; capital?: string }
): { headline: string; narrative: string; regionContext: string } | null {
  if (!pack) return null;
  const countrySpecific = pack.countries[entity.id];
  const regionContext = pack.regions[entity.region] || pack.continental.summary;
  const narrative = countrySpecific || regionContext;
  const headline = entity.capital
    ? `${pack.countryPrefix} · ${entity.name} (${entity.capital})`
    : `${pack.countryPrefix} · ${entity.name}`;
  return {
    headline,
    narrative,
    regionContext,
  };
}

export function useOfflineLanguageSummary(lang: SupportedLanguage): OfflineLanguageSummaryPack | null {
  const [pack, setPack] = useState<OfflineLanguageSummaryPack | null>(() =>
    getOfflineLanguagePackSync(lang)
  );

  useEffect(() => {
    if (!hasOfflineSummaryPack(lang)) {
      setPack(null);
      return;
    }
    const existing = getOfflineLanguagePackSync(lang);
    if (existing) {
      setPack(existing);
      return;
    }
    let cancelled = false;
    void loadOfflineLanguageSummaries(lang).then((loaded) => {
      if (!cancelled) {
        setPack(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  return pack?.lang === lang ? pack : getOfflineLanguagePackSync(lang);
}

export function __resetOfflineSummariesCacheForTest(): void {
  cachedBundle = null;
  loadPromise = null;
}
