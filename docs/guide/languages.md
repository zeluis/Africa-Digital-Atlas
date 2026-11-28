# Languages & Multilingual Support (i18n)

The platform includes an embedded, zero-dependency multilingual engine (`src/i18n/`, comprising `LanguageContext.tsx`, `languages.ts`, `translations.ts`, and 15 code-split locale dictionaries under `src/i18n/locales/`).

## Supported UI languages (15 locales)

- **English (EN)** — default international interface
- **French (FR)** — official administrative language across West & Central Africa
- **Arabic (AR)** — official across North Africa & the Horn of Africa, with automatic right-to-left (`dir="rtl"`) layout and *Noto Sans Arabic* typography
- **Amharic (AM)** — Ethiopian federal working language rendered in Ge'ez script (*Noto Sans Ethiopic*)
- **Portuguese (PT)** — PALOP nations (Angola, Mozambique, Guinea-Bissau, Cabo Verde, São Tomé and Príncipe)
- **Spanish (ES)** — official language of Equatorial Guinea
- **German (DE)**, **Italian (IT)**, and **Dutch (NL)** — European & Horn comparative research locales
- **Hausa (HA)**, **Igbo (IG)**, **Yoruba (YO)**, and **Wolof (WO)** — major West African national and vehicular languages
- **Zulu (ZU)** and **Xhosa (XH)** — Nguni languages of Southern Africa

## Offline African Mother-Tongue Audio & Typology

In addition to the 15 UI locales, the **Languages & Phonemic Typology Lab** includes an offline **46-clip Mother-Tongue Audio Pack** (`public/audio/tongues/`) spanning **Kiswahili (SW)**, Somali, Afaan Oromo, Amazigh/Tamazight, Malagasy, Akan, Fon, Lingala, Amharic, Yoruba, Zulu, Hausa, and related continental tongues, complete with real RMS waveform scrubbers and explicit proxy disclosures.

Number, currency, and date formatting adapts automatically to the chosen language (e.g. decimal separators, Latin vs. Arabic numerals).
