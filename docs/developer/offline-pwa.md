# Offline PWA & Caching Strategy

The Afriata (Africa Data Atlas) platform is engineered as an installable Progressive Web App (`vite-plugin-pwa` + Workbox) designed to operate reliably in offline and low-bandwidth field settings.

## Multi-Tier Caching Architecture

- **Tier 1 Precache (`sw.js`, `registerType: 'prompt'`)**: Precaches `index.html`, `manifest.webmanifest`, `favicon.svg`, `icon.svg`, `public/africa-final.svg`, core JS/CSS bundles, self-hosted Latin/Latin-Ext/`U+1EA0-1EF9` variable WOFF2 fonts, and **32 core African mother-tongue greeting/family MP3 clips** (`public/audio/tongues/*.mp3`, 563,808 bytes) immediately on install (3 MiB max per file).
- **Exclusions Keeping Initial Install Lean**: Heavy exhibition plates (`archives/`, `castas/`, `cartography/`, `assets/images/`), `afriata-ethnic-tree.svg`, VitePress static docs (`docs/**`), extended proverb audio (`audio/tongues/extended/`), deferred `Noto Sans Arabic`/`Ethiopic` WOFF2 files, and large lazy JSON payloads (`records-with-descriptions-*.json`, `unescoPhotoRegistry-*.json`, `unescoHeritageSites-*.json`, `africaSvgMap-*.json`, `countrySilhouettes-*.json`, `unRegionalSilhouettes-*.json`, `preColonialKingdomsDetailed-*.json`) are omitted from the install-time precache and served via `deferred-atlas-data-cache` on demand.
- **18 Workbox Runtime Caching Rules**:
  - `locale-fonts-cache` (`CacheFirst`, 365 days): Arabic and Ge'ez WOFF2 font slices loaded only when selecting Arabic or Amharic UI.
  - `deferred-atlas-data-cache` (`CacheFirst`, up to 50 entries): Deferred research stores loaded via `createLazyAssetStore`.
  - `local-media` (`CacheFirst`, up to 250 entries): Same-origin museum plates, extended audio clips (14 MP3s / 140,598 bytes), and vector trees cached as visited.
  - **External API & Media Caches**: Dedicated `NetworkFirst` and `StaleWhileRevalidate` rules for World Bank, IMF, UNESCO WHC, SlaveVoyages, African Union, UN Data, Wikidata, FlagCDN, Wikipedia, Wikimedia Commons, and Unsplash.
- **User-Triggered Offline Pinning (`src/utils/offlineArchivePin.ts`)**: From **Preferences** (`PreferencesDropdown`), users can inspect estimated storage (`navigator.storage.estimate()`) and explicitly pin `afriata-ethnic-tree.svg`, `africa-final.svg`, `audio/tongues/manifest.json`, and core deferred JSON stores (including SVG map geometry and country silhouettes) into a dedicated `afriata-pinned-archive` CacheStorage bucket.
- **Service Worker Lifecycle (`src/main.tsx` + `PWAInstallButton.tsx`)**: Unregisters service workers in development (`DEV`) to prevent interception conflicts, prompts cleanly via `afriata-sw-update-available` in production, and applies atomic `SKIP_WAITING` reloads on user confirmation.

## Verification

Run `npm run build && node scripts/offline-audit.mjs --check` to verify every JS, CSS, font, and required asset against `perf/offline.json`.
