# Architecture & Tech Stack

## Stack

- **React 19** (`19.0.1`) with **TypeScript 5.8** (`~5.8.2`, strict mode)
- **Vite 6** (`^6.2.3`) with Rollup manual chunking, unused dependency aliasing (`emptyModuleStub.ts`), and custom CSS utility deduplication (`optimize-tailwind-css-output`)
- **Tailwind CSS v4** (`^4.1.14`) with CSS custom properties, `@container` queries, `@starting-style`, Popover Top-Layer stacking, `color-mix(in oklch, ...)`, and blocking pre-paint theme hydration
- **Motion (`motion/react` `^12.23`)** for spring-physics transitions wrapped by `useAnimationActive` and `@media (prefers-reduced-motion: reduce)`
- **Pure SVG** for all continental, Admin-1, and phylogenetic cartography (no external map-tile dependency)
- **Self-Hosted Subsetted Fonts (`src/fonts.css`)** bundling variable WOFF2 faces (`Plus Jakarta Sans Variable`, `Noto Serif Display Variable`, `Noto Serif Variable`, `JetBrains Mono`) with explicit Yoruba/Igbo underdot (`U+1EA0-1EF9`) coverage and on-demand Workbox caching for Arabic and Ethiopic scripts
- **Zero-Dependency i18n & Hybrid Audio Engine** supporting 15 UI locales (`ar` RTL, `am` Ge'ez) plus a 46-clip offline indigenous MP3 audio pack coordinated by a 3-tier voice engine (`afriataVoiceEngine.ts`)
- **Workbox PWA** (`vite-plugin-pwa` `^1.3.0`) with tier-1 precaching, runtime cache rules (`deferred-atlas-data-cache`, `locale-fonts-cache`, `local-media`, external API hosts), and user-triggered CacheStorage archive pinning + multi-pattern eviction (`offlineArchivePin.ts`)
- **Express 4 (`server.ts`)** providing dynamic SHA-256 CSP inline-script hashing (`style-src-attr 'none'`), SSRF-hardened connector probing, rate-limited Gemini TTS synthesis, and raw tracked-dataset streaming

## Structure

- **`src/views/` (21 Views)**: Overview, Map, Explore, Country, Compare, Analytics, Regional, SlaveTrade, Iconography, ArchivalCartography, MolecularLegacies, AfricanDevelopmentMasterReport, Heritage, Languages, EthnicTreeOfLife, ThematicPillars, ResearchReportsDirectory, ResearchReportArticle, ProvenanceQuality, PrivacySection, and UniversalStyleGuide—each dual-exported (named + default) and loaded via `lazyWithRetry` + `ViewErrorBoundary`, using static `.bg-region-*-calm` / tonal CSS classes with zero static inline `style` surface props.
- **`src/contexts/` & `src/stores/`**: `DensityContext` (`standard` / `analytical` / `editorial`), `SavedEntitiesContext`, `LanguageContext`, and `useAtlasModalStore`.
- **`src/components/common/` & Modular Subsystems**: Accessible shared primitives (`AtlasDialog`, `AtlasTabList`, `AtlasSelect`, `ChartAccessibleTable`, `ArchivalImageViewer`, `AfricaVectorContinent`, `MicroSparkline`, `ProgressiveImage`), modular navigation (`NavigationDrawer.tsx` + `navigationDrawerConfig.ts` + `SavedWorkspaceSection.tsx`), modular cartography curtain (`HistoricalMapCurtainViewer.tsx` + `CurtainSideBySideViewport.tsx` + `PreColonialKingdomBeaconsLayer.tsx`), and country dossier tabs (`CountryView.tsx` + `CountrySecondaryTabs.tsx`).
- **`src/data/` Lazy Registries & Cross-Links**: Externalized deferred `.json` registries loaded via `createLazyAssetStore` (`expandedIndicators.json`, `reportDoiConcordance.json`, `atlasRawSupplementary.json`, `ethnicToCountryMap.json`, etc.) and `atlasCrossLinks.ts` linking entities across ethnic lineages, languages, and pre-colonial kingdoms.
- **`src/hooks/` (11 Hooks), `src/utils/` (30 Utilities) & `src/services/` (5 Services)**: Modular hooks for canvas gestures, focus/dismissal, Constructable Stylesheets, fullscreen, PWA install, and section spy alongside cryptographic checksum checks, SVG XSS sanitization (`sanitizeSvg.ts`), URL hash/query routing (`urlRouting.ts`), PDF/BibTeX/ZIP exports, and lazy JSON dataset loaders.
- **`docs/.vitepress/config.mts`**: Excludes internal architecture/audit specification pages from the local VitePress search index via `_render` to keep compiled documentation bundles lean.

## Verification & Quality Gates

- **`npm run lint`**: `tsc --noEmit`, `verify-views-and-chunks.mjs`, `research:check` (`research/rules.json`), and `research:integrity` (8 SHA-256 datasets).
- **`npm run test:unit` / `bun run test`**: 8 Vitest (`jsdom`) unit suites covering density tokens, ARIA/dialog semantics, localization parity, parameterized URL routing, cross-links, offline cache eviction, export loaders, SVG sanitization, and SSRF validation.
- **`npm run perf:budget`, `npm run perf:features` & `node scripts/offline-audit.mjs --check`**: Enforces bundle ceilings (`perf/budget.json`), offline precache manifests (`perf/offline.json`), and feature coverage (`perf/features.json`).
