---
icon: language
---

# Languages

The platform features a code-split, zero-dependency multilingual engine (`src/i18n/`, comprising `LanguageContext.tsx`, `languages.ts`, `translations.ts`, and 15 locale modules under `src/i18n/locales/`): English loads eagerly while all 14 additional UI locales load dynamically as isolated `i18n-<lang>` chunks.

## Supported UI Languages (15 Locales)

* **English (EN)** — default
* **French (FR)** — official administrative language across West & Central Africa
* **Arabic (AR)** — sets `dir="rtl"` and `.rtl-mode` on the document root and loads *Noto Sans Arabic* via `locale-fonts-cache`
* **Amharic (AM)** — Ethiopian federal working language rendered in Ge'ez script (*Noto Sans Ethiopic*)
* **Portuguese (PT)** — PALOP nations (Angola, Mozambique, Guinea-Bissau, Cabo Verde, São Tomé and Príncipe)
* **Spanish (ES)** — official language of Equatorial Guinea
* **German (DE)**, **Italian (IT)**, and **Dutch (NL)** — European & Horn comparative research locales
* **Hausa (HA)**, **Igbo (IG)**, **Yoruba (YO)**, and **Wolof (WO)** — supported with built-in Unicode Latin-Ext underdot glyphs (`U+1EA0-1EF9`)
* **Zulu (ZU)** and **Xhosa (XH)** — Nguni languages of Southern Africa

## 46-Clip Offline Audio Pack & Three-Tier Voice Engine

* **Two-Tier Audio Catalog (`public/audio/tongues/manifest.json`)**: **46 MP3 recordings (704,406 bytes)** across **32 precached core greeting/family clips (563,808 B)** and **14 runtime extended proverbs/phonology samples (140,598 B)** with 48-bin RMS waveforms and transparent proxy notes.
* **Hybrid Narration (`afriataVoiceEngine.ts`)**: Plays curated MP3 assets first, cascades to scored browser Web Speech voices or Web Audio kalimba synthesis, and supports optional transient `/api/tts/synthesize` narration.
* **Optional Page Translation Bridge (`nativeTranslationBridge.ts`)**: Loads on demand while preserving `[data-notranslate="true"]`, `code`, and `pre` elements.

Number, currency, and date formatting adapts automatically to the selected language.
