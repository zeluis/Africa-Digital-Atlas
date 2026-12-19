import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from 'react';
import { SupportedLanguage, LanguageOption, TranslationDictionary } from './types';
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

