import { STATIC_AFRICAN_AUDIO_CLIPS } from '../data/staticAfricanAudioClips';

// Male voice keywords to avoid for the default persona
const MALE_VOICE_NAMES = [
  'male', 'david', 'george', 'james', 'daniel', 'thomas', 'mark', 'paul',
  'guy', 'stefan', 'oliver', 'rishi', 'alex', 'fred', 'jorge', 'diego',
  'juan', 'pablo', 'manuel', 'carlos', 'enrique', 'alberto', 'pedro',
  'goncalo', 'duarte', 'tiago', 'joao', 'afonso', 'antonio', 'jean',
  'pierre', 'louis', 'michel', 'mathieu', 'alain', 'lucas', 'leo',
  'max', 'hans', 'klaus', 'stephan', 'michael', 'brian', 'arthur',
  'carlo', 'marco', 'luca', 'giuseppe', 'roberto', 'jan', 'willem',
  'dries', 'ruben', 'yannick', 'tariq', 'youssef', 'hassan',
  'ameha', 'rafiki', 'daudi', 'themba', 'abeo', 'maged',
  'man', 'boy', 'sir', 'mr'
];

// Preferred high-clarity female and natural/neural voice indicators across macOS, iOS, Windows, Edge, Android, ChromeOS
const PREMIUM_NATURAL_VOICES = [
  'online (natural)', 'natural', 'neural', 'premium', 'enhanced', 'siri',
  'zuri', 'rehema', 'thando', 'mekdes', 'ezinne', 'asilia', 'leah', 'mouna',
  'karen', 'samantha', 'victoria', 'moira', 'fiona', 'tessa', 'zira', 'ayanda',
  'monica', 'lucia', 'elsa', 'alice', 'joana', 'raquel', 'paola', 'helena',
  'catarina', 'francisca', 'leonor', 'ines', 'matilde', 'beatriz',
  'maria', 'ana', 'clara', 'camila', 'laura', 'sara', 'eva',
  'marta', 'sofia', 'carmen', 'elena', 'isabel', 'julie', 'marie',
  'charlotte', 'amelie', 'lea', 'manon', 'chloe', 'camille', 'celine',
  'audrey', 'denise', 'amira', 'fatima', 'yasmin', 'amina', 'leila', 'nour',
  'salma', 'mariam', 'aicha', 'khadija', 'jenny', 'sonia', 'serena', 'kore', 'zephyr'
];

/**
 * Validates that a speech synthesis voice is natural and non-male
 */
export function isNaturalFemaleVoice(voice: SpeechSynthesisVoice): boolean {
  if (!voice || !voice.name) return false;
  const name = voice.name.toLowerCase();

  for (const maleKeyword of MALE_VOICE_NAMES) {
    const regex = new RegExp(`\\b${maleKeyword}\\b`, 'i');
    if (regex.test(name) || name.includes(` ${maleKeyword}`) || name.startsWith(maleKeyword)) {
      return false;
    }
  }

  for (const femaleKeyword of PREMIUM_NATURAL_VOICES) {
    if (name.includes(femaleKeyword)) {
      return true;
    }
  }

  return true;
}

/**
 * Clean and format text for natural rhythmic pauses without robotic cadence
 */
export function formatSpeechTextWithNaturalBreaths(rawText: string): string {
  return rawText
    .replace(/[—–]/g, ', ')
    .replace(/\s*:\s*/g, ', ')
    .replace(/\s*\.\.\.\s*/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const AFRICAN_ENGLISH_LOCALES = ['en-ng', 'en-ke', 'en-gh', 'en-za', 'en-tz', 'en-ug'];

function normalizeVoiceLang(lang: string): string {
  return (lang || '').trim().toLowerCase().replace(/_/g, '-');
}

function getPreferredTargetLocales(langLower: string): {
  exactTargets: string[];
  secondaryTargets: string[];
  fallbackLangCode: string;
  rate: number;
} {
  const baseLang = langLower.split('-')[0];

  // Cape Verdean Creole (Kabuverdianu) -> native kea / pt-CV first, then non-palatalizing pt-PT
  if (langLower === 'kea' || langLower === 'pt-cv' || langLower === 'kea-cv') {
    return {
      exactTargets: ['kea-cv', 'kea', 'pt-cv'],
      secondaryTargets: ['pt-pt', 'pt-gw', 'pt-st', 'pt-ao', 'pt-mz', 'pt'],
      fallbackLangCode: 'pt-PT',
      rate: 0.95,
    };
  }

  // European & Lusophone Portuguese
  if (baseLang === 'pt') {
    return {
      exactTargets: ['pt-pt', 'pt-ao', 'pt-mz', 'pt-cv'],
      secondaryTargets: ['pt'],
      fallbackLangCode: 'pt-PT',
      rate: 0.98,
    };
  }

  // Akan (Twi / Fante)
  if (baseLang === 'ak' || baseLang === 'tw') {
    return {
      exactTargets: ['ak-gh', 'ak', 'tw-gh', 'tw'],
      secondaryTargets: ['en-gh', 'en-ng'],
      fallbackLangCode: 'en-GH',
      rate: 0.94,
    };
  }

  // Amharic
  if (baseLang === 'am') {
    return {
      exactTargets: ['am-et', 'am'],
      secondaryTargets: ['en-ke', 'en-ng'],
      fallbackLangCode: 'am-ET',
      rate: 0.94,
    };
  }

  // Kiswahili
  if (baseLang === 'sw') {
    return {
      exactTargets: ['sw-ke', 'sw-tz', 'sw-ug', 'sw'],
      secondaryTargets: ['en-ke', 'en-tz', 'en-ng'],
      fallbackLangCode: 'sw-KE',
      rate: 0.95,
    };
  }

  // isiZulu & Nguni
  if (baseLang === 'zu' || baseLang === 'xh') {
    return {
      exactTargets: [`${baseLang}-za`, baseLang],
      secondaryTargets: ['en-za'],
      fallbackLangCode: `${baseLang}-ZA`,
      rate: 0.95,
    };
  }

  // West African indigenous -> regional voice pack first, then Nigerian/Ghanaian English
  if (baseLang === 'yo' || baseLang === 'ig' || baseLang === 'ha') {
    return {
      exactTargets: [`${baseLang}-ng`, `${baseLang}-ne`, baseLang],
      secondaryTargets: ['en-ng', 'en-gh'],
      fallbackLangCode: `${baseLang}-NG`,
      rate: 0.94,
    };
  }

  // Wolof / Fon -> regional voice pack first, then Francophone West Africa
  if (baseLang === 'wo' || baseLang === 'fon') {
    return {
      exactTargets: [langLower, baseLang],
      secondaryTargets: ['fr-sn', 'fr-bj', 'fr-ci', 'fr-fr', 'fr'],
      fallbackLangCode: 'fr-FR',
      rate: 0.96,
    };
  }

  // Afaan Oromoo & Somali -> Horn of Africa voices first
  if (baseLang === 'om' || baseLang === 'so') {
    return {
      exactTargets: [langLower, baseLang, 'so-so', 'so-ke', 'om-et'],
      secondaryTargets: ['am-et', 'en-ke', 'en-ng'],
      fallbackLangCode: baseLang === 'so' ? 'so-SO' : 'om-ET',
      rate: 0.95,
    };
  }

  // Lingála / Fula -> Central & West African Francophone voice packs
  if (baseLang === 'ln' || baseLang === 'ff') {
    return {
      exactTargets: [langLower, baseLang],
      secondaryTargets: ['fr-cd', 'fr-cg', 'fr-sn', 'fr-gn', 'fr-fr', 'fr'],
      fallbackLangCode: 'fr-FR',
      rate: 0.95,
    };
  }

  // Khoekhoegowab & Afrikaans -> Southern African voices
  if (baseLang === 'naq' || baseLang === 'af') {
    return {
      exactTargets: [langLower, baseLang, 'af-za'],
      secondaryTargets: ['en-za', 'zu-za', 'xh-za'],
      fallbackLangCode: baseLang === 'af' ? 'af-ZA' : 'en-ZA',
      rate: 0.95,
    };
  }

  // Tamazight / Kabyle / Berber -> Maghrebi voices
  if (baseLang === 'kab' || baseLang === 'zgh' || baseLang === 'ber') {
    return {
      exactTargets: [langLower, baseLang, 'kab-dz', 'zgh-ma'],
      secondaryTargets: ['fr-dz', 'fr-ma', 'ar-dz', 'ar-ma', 'fr-fr'],
      fallbackLangCode: 'kab-DZ',
      rate: 0.95,
    };
  }

  // Dholuo -> East African voices
  if (baseLang === 'luo') {
    return {
      exactTargets: [langLower, 'luo-ke', 'luo'],
      secondaryTargets: ['sw-ke', 'sw-tz', 'en-ke'],
      fallbackLangCode: 'sw-KE',
      rate: 0.95,
    };
  }

  // Malagasy -> Indian Ocean / Francophone fallback
  if (baseLang === 'mg') {
    return {
      exactTargets: [langLower, 'mg-mg', 'mg'],
      secondaryTargets: ['fr-mg', 'fr-fr', 'fr'],
      fallbackLangCode: 'mg-MG',
      rate: 0.96,
    };
  }

  // Maghrebi & North African Arabic -> Moroccan/Algerian/Tunisian/Egyptian before Gulf Arabic
  if (baseLang === 'ar') {
    return {
      exactTargets: [langLower, 'ar-ma', 'ar-dz', 'ar-tn', 'ar-eg', 'ar-sa'],
      secondaryTargets: ['ar'],
      fallbackLangCode: 'ar-MA',
      rate: 0.95,
    };
  }

  if (baseLang === 'fr') {
    return {
      exactTargets: [langLower, 'fr-sn', 'fr-ci', 'fr-cm', 'fr-fr'],
      secondaryTargets: ['fr'],
      fallbackLangCode: 'fr-FR',
      rate: 0.98,
    };
  }

  if (['es', 'de', 'it', 'nl'].includes(baseLang)) {
    const defaultRegion = baseLang === 'es' ? 'es-ES' : baseLang === 'de' ? 'de-DE' : baseLang === 'it' ? 'it-IT' : 'nl-NL';
    return {
      exactTargets: [langLower, defaultRegion.toLowerCase()],
      secondaryTargets: [baseLang],
      fallbackLangCode: defaultRegion,
      rate: baseLang === 'de' ? 0.98 : 1.0,
    };
  }

  // English -> prioritize African English (en-NG, en-KE, en-GH, en-ZA)
  return {
    exactTargets: [langLower, ...AFRICAN_ENGLISH_LOCALES].filter(Boolean),
    secondaryTargets: ['en-gb', 'en-us', 'en'],
    fallbackLangCode: preferredLocaleFromEnglish(langLower),
    rate: 0.96,
  };
}

function preferredLocaleFromEnglish(langLower: string): string {
  if (langLower.startsWith('en-')) return langLower.replace(/-([a-z]{2})$/, (_, r) => `-${r.toUpperCase()}`);
  return 'en-NG';
}

function scoreSystemVoice(
  voice: SpeechSynthesisVoice,
  exactTargets: string[],
  secondaryTargets: string[]
): number {
  const vLang = normalizeVoiceLang(voice.lang);
  const vName = (voice.name || '').toLowerCase();
  let score = 0;

  // 1. Language & regional priority
  const exactIdx = exactTargets.findIndex((t) => vLang === t);
  if (exactIdx !== -1) {
    score += 1000 - exactIdx * 25;
  } else {
    const prefixIdx = exactTargets.findIndex((t) => vLang.startsWith(`${t.split('-')[0]}-`) || vLang === t.split('-')[0]);
    if (prefixIdx !== -1) {
      score += 750 - prefixIdx * 20;
    } else {
      const secExact = secondaryTargets.findIndex((t) => vLang === t);
      if (secExact !== -1) {
        score += 550 - secExact * 20;
      } else {
        const secPrefix = secondaryTargets.findIndex((t) => vLang.startsWith(`${t.split('-')[0]}-`) || vLang === t.split('-')[0]);
        if (secPrefix !== -1) {
          score += 420 - secPrefix * 20;
        } else if (AFRICAN_ENGLISH_LOCALES.includes(vLang)) {
          score += 240;
        } else if (vLang.startsWith('en')) {
          score += 120;
        }
      }
    }
  }

  // 2. Engine tier quality (Edge Online Natural, Apple Siri/Enhanced, Google Neural)
  if (vName.includes('online (natural)') || vName.includes('neural')) score += 160;
  else if (vName.includes('natural') || vName.includes('siri') || vName.includes('enhanced') || vName.includes('premium')) score += 130;
  else if (vName.includes('google')) score += 70;

  // 3. Natural female persona weighting
  if (isNaturalFemaleVoice(voice)) {
    score += 90;
    if (PREMIUM_NATURAL_VOICES.some((p) => vName.includes(p))) {
      score += 40;
    }
  } else {
    score -= 80;
  }

  // 4. Avoid robotic espeak/legacy robotic tags when better options exist
  if (vName.includes('espeak') || vName.includes('compact')) {
    score -= 100;
  }

  return score;
}

/**
 * Finds the most natural, native OS voice for a target locale using ranked regional + neural scoring.
 */
export function getBestSystemVoice(preferredLang?: string): { voice: SpeechSynthesisVoice | null; langCode: string; rate: number; pitch: number } {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { voice: null, langCode: preferredLang || 'en-US', rate: 1.0, pitch: 1.0 };
  }

  const rawVoices = window.speechSynthesis.getVoices();
  const langLower = normalizeVoiceLang(preferredLang || 'en');
  const targets = getPreferredTargetLocales(langLower);

  if (!rawVoices || rawVoices.length === 0) {
    return { voice: null, langCode: preferredLang || targets.fallbackLangCode, rate: targets.rate, pitch: 1.0 };
  }

  let bestVoice: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;

  for (const voice of rawVoices) {
    const score = scoreSystemVoice(voice, targets.exactTargets, targets.secondaryTargets);
    if (score > bestScore) {
      bestScore = score;
      bestVoice = voice;
    }
  }

  if (bestVoice) {
    return {
      voice: bestVoice,
      langCode: bestVoice.lang || targets.fallbackLangCode,
      rate: targets.rate,
      pitch: 1.0,
    };
  }

  return { voice: rawVoices[0] || null, langCode: targets.fallbackLangCode, rate: 1.0, pitch: 1.0 };
}

/**
 * Returns diagnostic summary of installed OS native voices vs static African audio clips.
 */
export function getOsVoiceInventorySummary(preferredLang?: string): {
  totalOsVoices: number;
  africanLocaleOsVoices: number;
  selectedVoiceName: string | null;
  selectedVoiceLang: string;
  staticClipsCount: number;
} {
  const rawVoices =
    typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis.getVoices() : [];
  const africanTags = [
    'sw', 'zu', 'xh', 'am', 'yo', 'ig', 'ha', 'ak', 'tw', 'wo', 'fon', 'om', 'so', 'ln', 'ff',
    'naq', 'kab', 'zgh', 'mg', 'luo', 'af', 'ar-ma', 'ar-dz', 'ar-tn', 'ar-eg',
    'en-ng', 'en-ke', 'en-gh', 'en-za', 'en-tz', 'fr-sn', 'fr-bj', 'fr-cd', 'kea', 'pt-cv',
  ];
  const africanLocaleOsVoices = rawVoices.filter((v) => {
    const l = normalizeVoiceLang(v.lang);
    return africanTags.some((tag) => l === tag || l.startsWith(`${tag}-`));
  }).length;
  const best = getBestSystemVoice(preferredLang);
  return {
    totalOsVoices: rawVoices.length,
    africanLocaleOsVoices,
    selectedVoiceName: best.voice?.name || null,
    selectedVoiceLang: best.langCode,
    staticClipsCount: Object.keys(STATIC_AFRICAN_AUDIO_CLIPS).length,
  };
}

/**
 * Backward compatibility alias for legacy callers
 */
export function getAfricanFemaleVoice(preferredLang?: string): SpeechSynthesisVoice | null {
  return getBestSystemVoice(preferredLang).voice;
}
