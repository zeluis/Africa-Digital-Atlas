# Languages & Multilingual Support (i18n)

The platform includes an embedded, code-split, zero-dependency multilingual engine (`src/i18n/`, comprising `LanguageContext.tsx`, `languages.ts`, `translations.ts`, and 15 locale dictionaries under `src/i18n/locales/`), where `en` loads synchronously and all 14 remaining locales load dynamically on demand into dedicated `i18n-<lang>` Vite chunks.

## Supported UI Languages (15 Locales)

- **English (EN)** — default international interface
- **French (FR)** — official administrative language across West & Central Africa
- **Arabic (AR)** — official across North Africa & the Horn of Africa, setting `dir="rtl"` + `.rtl-mode` and loading *Noto Sans Arabic* (`locale-fonts-cache`)
- **Amharic (AM)** — Ethiopian federal working language rendered in Ge'ez script (*Noto Sans Ethiopic*)
- **Portuguese (PT)** — PALOP nations (Angola, Mozambique, Guinea-Bissau, Cabo Verde, São Tomé and Príncipe)
- **Spanish (ES)** — official language of Equatorial Guinea
- **German (DE)**, **Italian (IT)**, and **Dutch (NL)** — European & Horn comparative research locales
- **Hausa (HA)**, **Igbo (IG)**, **Yoruba (YO)**, and **Wolof (WO)** — West African languages rendered with built-in Unicode underdot glyphs (`U+1EA0-1EF9`) in *Plus Jakarta Sans Variable*
- **Zulu (ZU)** and **Xhosa (XH)** — Nguni languages of Southern Africa

## 46-Clip Offline Audio Pack & Three-Tier Voice Engine

- **Two-Tier Audio Catalog (`public/audio/tongues/manifest.json`)**: Houses **46 curated MP3 recordings (704,406 bytes)** with precomputed 48-bin RMS `waveformProfile` arrays, neural/Meta MMS-TTS provenance tags, and explicit `isProxy` transparency:
  - **Tier 1 Precache (32 clips / 563,808 bytes)**: Core greetings and language-family welcomes cached offline at install time.
  - **Tier 2 Runtime Tier (14 clips / 140,598 bytes)**: Extended proverbs and click/phonological articulation examples cached on first play under `local-media`.
- **Hybrid 3-Tier Synthesis (`src/utils/afriataVoiceEngine.ts`)**: Prioritizes local curated MP3 clips, falls back to scored browser `window.speechSynthesis` voices (`en-NG`, `en-ZA`, `en-KE`, `sw`, `fr`, `pt`, `ar`), synthesizes gentle pentatonic kalimba chimes via the Web Audio API if muted/unavailable, and optionally streams server-proxied Gemini `gemini-3.8-flash-lite-tts` narration (`/api/tts/synthesize`).
- **Self-Hosted Localization Bridge (`src/utils/nativeTranslationBridge.ts`)**: Synchronizes `lang`, RTL layout (`dir="rtl"` + `.rtl-mode`), `afriata-language-changed` events, and `code` / `pre` / `[data-notranslate="true"]` bidi isolation purely client-side using bundled locale dictionaries and 6-language offline executive summaries—with zero external widget scripts, third-party cookies, or injected inline styles.

Number, currency, and date formatting adapts automatically via `Intl` APIs to the active locale.
