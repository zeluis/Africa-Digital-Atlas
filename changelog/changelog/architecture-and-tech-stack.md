---
icon: sitemap
---

# Architecture & Tech Stack

## Stack

* **React 19** (`19.0.1`) with **TypeScript 5.8** (`strict`) for the UI layer
* **Vite 6** (`^6.2.3`) with 14 manual Rollup chunks, stubbed unused export dependencies (`emptyModuleStub.ts`), and custom CSS deduplication
* **Tailwind CSS v4** (`^4.1.14`) with Information Density tokens (`standard`, `analytical`, `editorial`), `@container` queries, `@starting-style`, Top-Layer `:popover-open` stacking, and `color-mix(in oklch, ...)`
* **Motion (`motion/react`)** for spring transitions coordinated with `@media (prefers-reduced-motion: reduce)`
* Pure **SVG** for all cartographic rendering (no external map-tile dependency)
* **Self-hosted subsetted variable fonts (`src/fonts.css`)** with `U+1EA0-1EF9` Yoruba/Igbo underdots and deferred Arabic/Ethiopic WOFF2 loading
* **Code-split 15-locale i18n engine** (`src/i18n/LanguageContext.tsx`) and **46-clip offline indigenous audio pack** (`afriataVoiceEngine.ts`)
* **Workbox PWA** (`vite-plugin-pwa`) + **Express 4 backend (`server.ts`)** hardened with SHA-256 CSP inline-script hashing, SSRF DNS/IP blocking, and per-IP rate limiting

## Structure

* **`src/views/`**: 21 dual-exported view components loaded via `lazyWithRetry`: Overview, Explore, Country, Compare, Analytics, Regional, SlaveTrade, Iconography, ArchivalCartography, MolecularLegacies, AfricanDevelopmentMasterReport, Heritage, Languages, EthnicTreeOfLife, ThematicPillars, ResearchReportsDirectory, ResearchReportArticle, ProvenanceQuality, PrivacySection, and UniversalStyleGuide.
* **`src/contexts/`, `src/components/common/`, `src/hooks/`, `src/utils/`**: Shared accessible primitives (`AtlasDialog`, `AtlasTabList`, `AtlasSelect`, `ChartAccessibleTable`), `DensityContext`, `SavedEntitiesContext`, `useAtlasModalStore`, 9 custom hooks, 27 utilities (including `sanitizeSvg.ts` and `offlineArchivePin.ts`), and 5 services.

## Data Flow & Verification

At build and runtime, the platform harmonizes curated snapshots with on-demand probes across 17 external institutional APIs (`observed`, `estimated`, `forecast`, `derived` flags). All code and copy are gated by `npm run lint`, Vitest (`bun run test`, 86 tests across 4 suites), `npm run perf:budget`, `node scripts/offline-audit.mjs --check`, and `npm run perf:features`. See the [Data Sources Catalog](https://fpizeluis.gitbook.io/fpizeluis-docs/api-reference/data-sources-catalog) for the full connector list.
