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

export const OFFLINE_COUNTRY_BRIEF_LOCALES = OFFLINE_SUMMARY_LANGUAGES;
export type OfflineCountryBriefLocale = OfflineSummaryLanguage;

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

const OfflineCountryBriefsBundleSchema = v.object({
  version: v.string(),
  lang: v.string(),
  count: v.number(),
  briefs: v.record(v.string(), v.string()),
});

type OfflineSummariesBundle = v.InferOutput<typeof OfflineSummariesBundleSchema>;
type OfflineCountryBriefsBundle = v.InferOutput<typeof OfflineCountryBriefsBundleSchema>;

const offlineSummariesJsonUrl = resolveLazyAssetUrl(
  () => new URL('./offlineSummaries.json', import.meta.url).href
);

const OFFLINE_COUNTRY_BRIEF_URLS: Record<OfflineCountryBriefLocale, string> = {
  en: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.json', import.meta.url).href),
  fr: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.fr.json', import.meta.url).href),
  de: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.de.json', import.meta.url).href),
  pt: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.pt.json', import.meta.url).href),
  es: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.es.json', import.meta.url).href),
  it: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.it.json', import.meta.url).href),
  nl: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.nl.json', import.meta.url).href),
  ar: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.ar.json', import.meta.url).href),
  am: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.am.json', import.meta.url).href),
  ha: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.ha.json', import.meta.url).href),
  ig: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.ig.json', import.meta.url).href),
  yo: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.yo.json', import.meta.url).href),
  wo: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.wo.json', import.meta.url).href),
  zu: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.zu.json', import.meta.url).href),
  xh: resolveLazyAssetUrl(() => new URL('./offlineCountryBriefs.xh.json', import.meta.url).href),
};

let cachedBundle: OfflineSummariesBundle | null = null;
let loadPromise: Promise<OfflineSummariesBundle | null> | null = null;
const cachedCountryBriefsByLang = new Map<OfflineCountryBriefLocale, OfflineCountryBriefsBundle>();
const countryBriefsPromises = new Map<OfflineCountryBriefLocale, Promise<OfflineCountryBriefsBundle | null>>();

export function hasOfflineSummaryPack(lang: SupportedLanguage): lang is OfflineSummaryLanguage {
  return (OFFLINE_SUMMARY_LANGUAGES as readonly string[]).includes(lang);
}

export function resolveOfflineCountryBriefLocale(lang: SupportedLanguage | string): OfflineCountryBriefLocale {
  return (OFFLINE_COUNTRY_BRIEF_LOCALES as readonly string[]).includes(lang)
    ? (lang as OfflineCountryBriefLocale)
    : 'en';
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

export async function ensureOfflineCountryBriefsLoaded(
  lang: SupportedLanguage | string = 'en'
): Promise<OfflineCountryBriefsBundle | null> {
  const targetLang = resolveOfflineCountryBriefLocale(lang);
  const existing = cachedCountryBriefsByLang.get(targetLang);
  if (existing) return existing;
  const inflight = countryBriefsPromises.get(targetLang);
  if (inflight) return inflight;

  const url = OFFLINE_COUNTRY_BRIEF_URLS[targetLang];
  if (typeof fetch === 'undefined' || !url) {
    return null;
  }

  const promise = fetchWithTimeout(url, { timeoutMs: 12000 })
    .then(async (res) => {
      if (!res.ok) {
        countryBriefsPromises.delete(targetLang);
        return null;
      }
      const raw = await res.json();
      const parsed = v.safeParse(OfflineCountryBriefsBundleSchema, raw);
      if (!parsed.success) {
        countryBriefsPromises.delete(targetLang);
        return null;
      }
      cachedCountryBriefsByLang.set(targetLang, parsed.output);
      return parsed.output;
    })
    .catch(() => {
      countryBriefsPromises.delete(targetLang);
      return null;
    });

  countryBriefsPromises.set(targetLang, promise);
  return promise;
}

export function getOfflineCountryBriefsSync(
  lang: SupportedLanguage | string = 'en'
): Record<string, string> | null {
  const targetLang = resolveOfflineCountryBriefLocale(lang);
  return cachedCountryBriefsByLang.get(targetLang)?.briefs ?? null;
}

export function useOfflineCountryBriefs(
  lang: SupportedLanguage | string = 'en'
): Record<string, string> | null {
  const targetLang = resolveOfflineCountryBriefLocale(lang);
  const [state, setState] = useState<{ lang: OfflineCountryBriefLocale; briefs: Record<string, string> } | null>(
    () => {
      const existing = cachedCountryBriefsByLang.get(targetLang);
      return existing ? { lang: targetLang, briefs: existing.briefs } : null;
    }
  );

  useEffect(() => {
    const existing = cachedCountryBriefsByLang.get(targetLang);
    if (existing) {
      setState({ lang: targetLang, briefs: existing.briefs });
      return;
    }
    let cancelled = false;
    void ensureOfflineCountryBriefsLoaded(targetLang).then((bundle) => {
      if (!cancelled && bundle) {
        setState({ lang: targetLang, briefs: bundle.briefs });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [targetLang]);

  return state?.lang === targetLang ? state.briefs : getOfflineCountryBriefsSync(targetLang);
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
  entity: { id: string; name: string; region: string; capital?: string },
  extendedBriefs?: Record<string, string> | null
): { headline: string; narrative: string; regionContext: string } | null {
  if (!pack) return null;
  const localizedBriefLang = resolveOfflineCountryBriefLocale(pack.lang);
  const countrySpecific =
    pack.countries[entity.id] ||
    extendedBriefs?.[entity.id] ||
    cachedCountryBriefsByLang.get(localizedBriefLang)?.briefs[entity.id] ||
    cachedCountryBriefsByLang.get('en')?.briefs[entity.id];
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
  cachedCountryBriefsByLang.clear();
  countryBriefsPromises.clear();
}
