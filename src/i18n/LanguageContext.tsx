import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from 'react';
import { SupportedLanguage, LanguageOption, TranslationDictionary } from './types';
import {
  getContentNamespaceMergedSync,
  hasContentNamespaceCached,
  namespaceCacheKey,
  type ContentNamespace,
} from './contentRegistry';
import { LANGUAGE_OPTIONS } from './languages';
import { initNativeTranslationEngine, syncNativeTranslation } from '../utils/nativeTranslationBridge';
import { readStorageString, writeStorageString } from '../utils/storageCache';

export { LANGUAGE_OPTIONS };

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  isRTL: boolean;
  t: (key: string, fallback?: string) => string;
  currentLanguageOption: LanguageOption;
  availableLanguages: LanguageOption[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY = 'atlas_language_v1';

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    const saved = readStorageString(STORAGE_KEY);
    if (saved && LANGUAGE_OPTIONS.some(l => l.code === saved)) {
      return saved as SupportedLanguage;
    }
    return 'en';
  });

  const [loadedTranslations, setLoadedTranslations] = useState<Partial<Record<SupportedLanguage, TranslationDictionary>>>({});
  const loadedTranslationsRef = useRef(loadedTranslations);
  loadedTranslationsRef.current = loadedTranslations;

  const isRTL = language === 'ar';

  // Initialize self-hosted localization metadata when active language changes
  useEffect(() => {
    if (language !== 'en') {
      initNativeTranslationEngine();
    }
  }, [language]);

  // Dynamically load active locale dictionary (or warm en on idle so startup entry excludes en.ts)
  useEffect(() => {
    let cancelled = false;
    const hydrate = () => {
      import('./translations')
        .then(async (m) => {
          const dict = await m.loadLocaleTranslations(language);
          if (!cancelled) {
            setLoadedTranslations(prev => (prev[language] ? prev : { ...prev, [language]: dict }));
          }
          if (language !== 'en' && !loadedTranslationsRef.current.en) {
            const enDict = await m.loadLocaleTranslations('en');
            if (!cancelled) {
              setLoadedTranslations(prev => (prev.en ? prev : { ...prev, en: enDict }));
            }
          }
        })
        .catch(() => {});
    };

    if (language !== 'en' && !loadedTranslationsRef.current[language]) {
      hydrate();
      return () => {
        cancelled = true;
      };
    }

    if (language === 'en' && !loadedTranslationsRef.current.en) {
      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        const idleId = window.requestIdleCallback(hydrate, { timeout: 2500 });
        return () => {
          cancelled = true;
          window.cancelIdleCallback(idleId);
        };
      }
      const timer = setTimeout(hydrate, 1200);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }
  }, [language]);

  const setLanguage = useCallback((lang: SupportedLanguage) => {
    setLanguageState(lang);
    writeStorageString(STORAGE_KEY, lang);
    if (lang !== 'en') {
      initNativeTranslationEngine();
    }
    syncNativeTranslation(lang);
  }, []);

  // Synchronize document dir, lang attribute, and localization events on state changes
  useEffect(() => {
    syncNativeTranslation(language);
  }, [language]);

  const currentLanguageOption = useMemo(
    () => LANGUAGE_OPTIONS.find(l => l.code === language) || LANGUAGE_OPTIONS[0],
    [language]
  );

  const t = useCallback(
    (key: string, fallback?: string): string => {
      if (language !== 'en') {
        const langDict = loadedTranslations[language];
        if (langDict && langDict[key]) {
          return langDict[key];
        }
      } else if (fallback) {
        return fallback;
      }
      const enDict = loadedTranslations.en;
      if (enDict && enDict[key]) {
        return enDict[key];
      }
      return fallback || key;
    },
    [language, loadedTranslations]
  );

  const contextValue = useMemo<LanguageContextType>(
    () => ({
      language,
      setLanguage,
      isRTL,
      t,
      currentLanguageOption,
      availableLanguages: LANGUAGE_OPTIONS,
    }),
    [language, setLanguage, isRTL, t, currentLanguageOption]
  );

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
};

export const useOptionalTranslation = (): LanguageContextType | null => {
  return useContext(LanguageContext) ?? null;
};

export function useTOr(): (key: string, fallback: string) => string {
  const i18n = useOptionalTranslation();
  return useCallback(
    (key: string, fallback: string) => {
      if (!i18n || i18n.language === 'en') return fallback;
      const translated = i18n.t(key);
      return translated === key ? fallback : translated;
    },
    [i18n]
  );
}

export function useLocaleNamespace(
  ns: ContentNamespace
): (
  key: string,
  fallbackOrParams?: string | Record<string, string | number>,
  params?: Record<string, string | number>
) => string {
  const i18n = useOptionalTranslation();
  const lang = i18n?.language ?? 'en';
  const cacheId = namespaceCacheKey(ns, lang);
  const [state, setState] = useState<{ key: string; dict: TranslationDictionary }>(() => ({
    key: cacheId,
    dict: getContentNamespaceMergedSync(ns, lang) ?? {},
  }));

  useEffect(() => {
    let cancelled = false;
    if (hasContentNamespaceCached(ns, lang)) {
      const merged = getContentNamespaceMergedSync(ns, lang) ?? {};
      setState((prev) => (prev.key === cacheId && prev.dict === merged ? prev : { key: cacheId, dict: merged }));
      return;
    }
    void import('./contentLoader')
      .then(async (mod) => {
        if (cancelled) return;
        const [enDict, langDict] = await Promise.all([
          mod.loadContentNamespace(ns, 'en'),
          lang !== 'en' ? mod.loadContentNamespace(ns, lang) : Promise.resolve<TranslationDictionary>({}),
        ]);
        if (!cancelled) {
          setState({
            key: cacheId,
            dict: lang === 'en' ? enDict : { ...enDict, ...langDict },
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [ns, lang, cacheId]);

  const activeDict = useMemo(
    () => (state.key === cacheId ? state.dict : getContentNamespaceMergedSync(ns, lang) ?? {}),
    [state, cacheId, ns, lang]
  );

  return useCallback(
    (
      key: string,
      fallbackOrParams?: string | Record<string, string | number>,
      params?: Record<string, string | number>
    ) => {
      const fallback = typeof fallbackOrParams === 'string' ? fallbackOrParams : undefined;
      const vars =
        typeof fallbackOrParams === 'object' && fallbackOrParams !== null
          ? fallbackOrParams
          : params;
      let val = activeDict[key] || fallback || '';
      if (vars && val) {
        for (const [k, v] of Object.entries(vars)) {
          val = val.replaceAll(`{${k}}`, String(v));
        }
      }
      return val;
    },
    [activeDict]
  );
}

export function formatLocaleNumber(
  value: number,
  locale = 'en',
  options?: Intl.NumberFormatOptions
): string {
  try {
    return new Intl.NumberFormat(locale, options).format(value);
  } catch {
    return value.toLocaleString();
  }
}

export function useFormatNumber(): (value: number, options?: Intl.NumberFormatOptions) => string {
  const i18n = useOptionalTranslation();
  const locale = i18n?.language ?? 'en';
  return useCallback(
    (value: number, options?: Intl.NumberFormatOptions) => formatLocaleNumber(value, locale, options),
    [locale]
  );
}
