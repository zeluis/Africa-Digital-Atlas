import { SupportedLanguage } from '../i18n/types';

/**
 * Mapping of Afriata supported languages to BCP-47 language tags.
 */
const TRANSLATION_CODE_MAP: Record<SupportedLanguage, string> = {
  en: 'en',
  fr: 'fr',
  de: 'de',
  pt: 'pt',
  es: 'es',
  it: 'it',
  nl: 'nl',
  ar: 'ar',
  am: 'am', // Amharic
  ha: 'ha', // Hausa
  ig: 'ig', // Igbo
  wo: 'wo', // Wolof
  xh: 'xh', // Xhosa
  yo: 'yo', // Yoruba
  zu: 'zu'  // Zulu
};

declare global {
  interface Window {
    __afriataTranslationInitialized?: boolean;
  }
}

function shieldTechnicalTerms(): void {
  if (typeof document === 'undefined') return;
  try {
    document.querySelectorAll<HTMLElement>('code, pre, [data-notranslate="true"]').forEach((el) => {
      if (!el.classList.contains('notranslate')) el.classList.add('notranslate');
      el.setAttribute('translate', 'no');
    });
  } catch {
    // Ignore DOM attribute synchronization errors
  }
}

/**
 * Initializes Afriata's self-hosted localization bridge cleanly without third-party
 * widget scripts, cookies, or injected inline styles.
 */
export function initNativeTranslationEngine(): void {
  if (typeof window === 'undefined' || window.__afriataTranslationInitialized) {
    return;
  }

  window.__afriataTranslationInitialized = true;
  shieldTechnicalTerms();
}

/**
 * Synchronizes document BCP-47 language tag, RTL directionality, technical term
 * isolation, and custom locale change events synchronously online or offline.
 */
export function syncNativeTranslation(targetLang: SupportedLanguage): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  initNativeTranslationEngine();

  const targetCode = TRANSLATION_CODE_MAP[targetLang] || 'en';
  const root = document.documentElement;

  // 1. Synchronize HTML attributes & RTL directionality
  root.lang = targetCode;
  const isRTL = targetLang === 'ar';
  root.dir = isRTL ? 'rtl' : 'ltr';
  if (isRTL) {
    root.classList.add('rtl-mode');
  } else {
    root.classList.remove('rtl-mode');
  }

  // 2. Shield ISO codes, URIs, and monospace provenance blocks
  shieldTechnicalTerms();

  // 3. Dispatch custom event for components listening to locale changes
  try {
    window.dispatchEvent(
      new CustomEvent('afriata-language-changed', {
        detail: { language: targetLang, code: targetCode, isRTL }
      })
    );
  } catch {
    // Ignore event dispatch errors
  }
}
