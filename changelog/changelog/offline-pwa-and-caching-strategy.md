---
icon: wifi
---

# Offline PWA & Caching Strategy

The Africa Digital Atlas is built as an installable, offline-capable Progressive Web App (`vite-plugin-pwa` + Workbox) engineered for low-bandwidth and disconnected environments.

## How it works

* **Tier 1 Precache (`sw.js`, `registerType: 'prompt'`)**: Precaches `index.html`, `manifest.webmanifest`, `africa-final.svg`, PWA icons, JS/CSS app chunks, Latin variable WOFF2 fonts (`U+1EA0-1EF9`), and **32 Tier-1 African mother-tongue MP3 clips** (`public/audio/tongues/*.mp3`) on first load.
* **Runtime Media, Audio & Font Rules (18 Workbox Strategies)**:
  * `deferred-atlas-data-cache` (`CacheFirst`, up to 50 entries): Deferred research JSON bundles loaded on demand via `createLazyAssetStore`.
  * `local-media` (`CacheFirst`, up to 250 entries): Same-origin exhibition plates, `afriata-ethnic-tree.svg`, and the **14-clip extended audio tier** (`audio/tongues/extended/`).
  * `locale-fonts-cache` (`CacheFirst`, 365 days): `Noto Sans Arabic` and `Noto Sans Ethiopic` WOFF2 chunks loaded conditionally.
  * Institutional open-data endpoints (World Bank, IMF, UNESCO, SlaveVoyages, UN Data, AU, Wikidata, Wikipedia) cache transparently with offline fallback baselines.
* **Pin for Offline Archive (`src/utils/offlineArchivePin.ts`)**: Interactive control in **Preferences** stores the high-detail ethnic tree SVG, continental map, audio manifest, and deferred JSON stores into `afriata-pinned-archive` CacheStorage while reporting browser storage quota usage.
* **Clean App Updates**: `src/main.tsx` coordinates `SKIP_WAITING` and `PWAInstallButton.tsx` prompts cleanly without interrupting active research sessions.
