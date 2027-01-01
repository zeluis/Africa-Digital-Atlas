# AFRIATA (AFRICA DATA ATLAS) — MASTER ARCHITECTURE & COMPONENT CATALOG
**Technical Specification, View Registry, Common Primitives, Hooks, Utilities, Services, Security & Build Pipeline**

*Scientific Direction & Cartographic Curation: **ZéLuis F. Correia***  
*Observatory Edition: 2026.2 • Updated 2026-12-31*  
*DOI: [10.6084/m9.figshare.34065711](https://doi.org/10.6084/m9.figshare.34065711) • Dual-Licensed: MIT (Code) & CC BY 4.0 (Cartography & SVG Assets)*

---

## 🏛️ SECTION 1: SYSTEM OVERVIEW & CURRENT VERIFICATION MATRIX

Afriata (the Africa Data Atlas) is a full-stack, offline-ready cartographic observatory, econometric analytics suite, and historical research repository covering all 54 sovereign African states. The application unites multilateral socioeconomic indicators (2015–2024), 36,108 documented historical trans-Atlantic and intra-American slave voyages (1514–1866), paleogenomics, pre-colonial territorial history, a 46-clip African audio library, 15 UI locales, and $5,796 \times 5,867$ vector cartography.

### Current System Verification Matrix
| Verification Domain | Standard / Tool | Status | Metrics / Details |
| :--- | :--- | :---: | :--- |
| **TypeScript Compilation** | `scripts/typecheck-strict.mjs` (TypeScript 5.8.2) | **PASSED** | Zero compiler errors and zero non-allowlisted `noUnusedLocals`/`noUnusedParameters` across `src/` and `src/__tests__/` (allowlisted only for SHA-256-locked `slaveVoyagesData.ts` and barrel `slaveVoyagesApi.ts`). |
| **Dual-Export & Chunk Check** | `scripts/verify-views-and-chunks.mjs` | **PASSED** | Verifies named + default exports across all 21 views and 13 lazy-loaded navigation/modal components (`EntityBlocsBrowser.tsx` in `src/components/`, `CartographicColophonModal`, `MethodologyAuditModal`, etc.), `262` UI modules with `0` unguarded async hydration effects, `4` CI workflows, and `vite.config.ts` pre-bundling rules. |
| **Research Lexicon & Baseline** | `scripts/research-check.mjs` | **PASSED** | Zero errors and zero warnings across `src/`, `docs/`, `documentation/`, `help-center/`, `api-reference/`, `home/`, and `README.md` (`571` files scanned). |
| **Cryptographic Integrity** | `scripts/research-integrity.mjs` | **PASSED** | All 8 tracked foundational datasets verified against SHA-256 digests (`research/datasets.json`), including Wave 99 composite 5-part barrel locks on `afriataMasterTreeData.ts` and `slaveVoyagesData.ts`. |
| **Unit Test Suite** | Vitest 5.1 (`npm run test:unit`) | **PASSED** | **13 Vitest suites (`278` tests, `jsdom`)**: density tokens, i18n parity, ARIA/dialog semantics (incl. Wave 81–100 `DoiVerificationModal` `initialReportId` highlight + `initialFocusRef` + Back/Forward reset+re-focus, `CompareCountrySelectorModal` `initialFocusRef` search input focus, `PreferencesDropdown` redundant `restoreFocusRef` cleanup, and `wave21Synergies` `LucideIcon` fixture alignment), URL routing (incl. Wave 75–82 `?modal=...`, sub-panel query params, report-scoped `?modal=citePublication&report=<id>` and `?modal=doiVerification&report=<id>` composite `modal:reportId` history pushes, Explore screener, Iconography filter round-trips, bare-URL Back-button resets on archival/language/heritage IDs and `#compare` countries, and stale `report` payload clearing on Back/Forward), cross-links, pan/zoom engines, map analytics, navigation accordions, hydration integrity (incl. Wave 50–100 milestones, `es-toolkit` override clearing `npm audit --omit=dev` to `0` vulnerabilities, `package-lock.json` standardization, `offline-audit.mjs` `dist/docs/` exclusion, extended explicit `any` audit at `4` generic/param bounds + **`0` `Record<string, any>` sites** with `0` in locked datasets, Wave 86–88 re-locked dataset refinements incl. `CORR-2026-12` strict W3C SVG 1.1/2 path parser guard across `authenticEthnicTreeSvg.ts` and `public/afriata-ethnic-tree.svg`, Wave 99 `atlasStoreHelpers`/`offlineArchiveHelpers`/`AfricaMapOverlayPanels`/`africaMapTypes`/`useAfricaMapCursorAndTouchHud` decompositions + bit-identical composite-lock migration for `afriataMasterTreeData.ts` and `slaveVoyagesData.ts` across all 17 exported constants, and Wave 100 `src/App.tsx` decomposition via `useAtlasKeyboardShortcuts.ts` and dual-exported `AtlasRouteViewSwitch.tsx` achieving **`0` non-test modules `>=700` LOC codebase-wide**), offline cache eviction, export loaders, SVG sanitizer, server validation. |
| **Optional E2E & Accessibility** | Playwright + Axe-core (`npm run test:e2e`) | **SUPPORTED** | 15-step smoke + density persistence + WCAG 2.2 accessibility audit (run manually when desired). |
| **Production Bundler & Perf** | Vite 6.2.3 + VitePress 1.6.4 | **PASSED** | Enforced against conservative `perf/budget.json` (`totalJsRawMB` ceiling `4.6`, tightened `entryRawKB` `133.4` & `startupJsGzipKB` `154.4`), `perf/features.json` (`21` views, `61` lazy imports, `38` export functions, `15` languages), and `perf/offline.json` (Wave 100 verified baseline: `dist/assets/*.js = 4,589,543 B` across `217` files, **`129,049 B` / `126.02 KiB` headroom** under `4,718,592 B`; `+692 B` vs Wave 99; `index-C03O36kn.js = 130,887 B`, `3` startup chunks & `3` `dist/index.html` preload links unchanged — `1` font `preload` + `2` JS `modulepreload`; `dist/assets/*.css = 261,401 B` across `6` files, `0 B` delta; `3` emitted `.md` assets = `52,301 B`; `totalJsRawMB 4.4 / 4.6`, `startupJsGzipKB 147 / 154.4`, `entryRawKB 128 / 133.4`, `cssRawKB 234 / 244.7`, `largestImageKB 746 / 783.4`, `233/233` precached app files, **`276` raw = `276` unique** Workbox precache entries, `6.2 MB` storage, `2.3 MB` transfer, `160` deferred JSONs at `12.3 MB`, **`134` local app images at `8.8 MB`** + `1` excluded `dist/docs/` VitePress image, `scholar.google.com` intentionally uncached as outbound search links; Wave 100 production verdict **`9.6 / 10`**). |
| **Dual-Licensing Compliance** | `LICENSE-CODE` & `LICENSE-ASSETS` | **PASSED** | MIT License for application code; CC BY 4.0 for cartographic SVG assets and Ethnic Tree graphics. |

---

## 🖥️ SECTION 2: VIEW REGISTRY (`src/views/`)

The application features **21 modular views** dynamically loaded via `lazyWithRetry`, routed via hash fragments (`#overview`, `#slave-trade`, `#map`, etc.), wrapped in `ViewErrorBoundary`, and synchronized with `DensityContext` (`data-density={density}` + `.density-*` spacing primitives):

1. **`OverviewView.tsx`** — Top continental macroeconomic ribbon, 4-perspective switcher (*54 Nations Mosaic*, *Authentic Vector Map*, *UN Geoscheme Regions*, *Harmonization & Provenance*), quick-jump search, and density-aware layout.
2. **`ExploreView.tsx`** — 54-country grid with live filtering across name, capital, ISO3, RECs, and official languages.
3. **`CountryView.tsx`** — National dossier (`NGA` default) featuring flags, coats of arms, 8-pillar time series (2015–2024) rendered via modular `CountrySecondaryTabs.tsx` (with direct Critical Minerals map launchers via `map?country=...&minerals=1`), bilateral trade matrices, Admin-1 boundaries, static `.bg-region-*-calm` tab/card surfaces, cross-view entity launchers (`atlasCrossLinks.ts` including historical toponym concordance links inside `ConnectedObservatoryPanel.tsx`), and PDF/CSV/BibTeX exports.
4. **`RegionalView.tsx`** — UN M49 macro-region deep dives (Northern, Western, Central, Eastern, Southern Africa) using curated `.bg-region-*-calm` / `.region-*` CSS surface tokens, infrastructure corridors (`RegionalHistoricCorridorsSection`), power pools (`RegionalPowerPoolsSection`), ecological corridors (`RegionalEcologySection`), AfCFTA matrices (`RegionalAfcftaTradeSection`), and living SVG canvases (`RegionalLivingCanvas`).
5. **`ThematicPillarsView.tsx`** — Cross-country comparison organized across the **8 Pan-African Thematic Pillars** (modularized into `PhysicalHumanPillars.tsx`, `CulturalEconomicPillars.tsx`, `ThematicPillarNav.tsx`, and `ThematicPillarBottomSection.tsx`), with parameterized cross-links (`atlasCrossLinks.ts`) directly into `#ethnic-tree?group=...`, `#languages?lang=...`, and `#archival-cartography?tab=kingdoms&kingdom=...`.
6. **`AnalyticsView.tsx`** — Bivariate correlation scatter plots ($r$ / $R^2$) with direct spatial handoff (`map?mode=bivariate&corrX=...&corrY=...`), multi-country normalized radar matrices, quantile rankings, and accessible table alternatives (`ChartAccessibleTable`).
7. **`MapView.tsx`** — Native $5,796 \times 5,867$ SVG workspace backed by `useAfricaMapAnalytics.ts` and `useFocalCanvasPanZoom` (`usePanZoomViewport.ts`) with quantile/equal-interval choropleths, symmetric bivariate correlation mode (`?mode=bivariate&corrX=...&corrY=...`), 1,017 Admin-1 boundaries, hairline graticules, SIDS target reticles, keyboard pan/zoom, URL-persisted overlays (`?minerals=1`, `?akp=...`), cross-links from `CriticalMineralsInspector` / `AkpCatalogueModal` to Country Economy dossiers & Thematic Pillars, and 300 DPI PNG/SVG export.
8. **`LanguagesView.tsx`** — African linguistic phylogeny explorer, 46-clip offline indigenous audio pack with real RMS waveforms (`motherTonguesAudioData.ts`, 3-tier `afriataVoiceEngine.ts`), Phonemic Typology Lab (clicks, tones, noun classes with per-sample pronunciation & Waveform Lab jumps), `LinguisticTypologyComparator` waveform synchronization, deep-link preselection from `WikipediaEthnicDossier` (`languages?lang=...`), and 15-locale interface switcher (`ar` RTL, `am` Ge'ez, Yoruba/Igbo `U+1EA0-1EF9`).
9. **`HeritageView.tsx`** — 145+ UNESCO World Heritage properties mapped across 7 ecological biomes with slide-over drawer filters, danger status flags, and `UnescoSiteDetailModal`.
10. **`CompareView.tsx`** — Side-by-side bilateral country KPI deltas, overlaid radar polygons, 2015–2024 synchronized trajectories, and `"Visualize Metric on Map ↗"` deep-links (`map?metric=...&country=...`).
11. **`EthnicTreeOfLifeView.tsx`** — Radial cladogram (`EthnicTreeCanvas.tsx`), zoomable authentic SVG overlay viewer (`ActualSvgOverlayViewer.tsx`), and interactive lineage explorer (`AfriataExplorer.tsx`) sharing the `usePanZoomViewport` (`useTransformPanZoom` & `useFocalCanvasPanZoom`) camera controller, with resize-preserving zoom/selection and matched mother-tongue deep links from `WikipediaEthnicDossier.tsx` (`?lang=...`).
12. **`SlaveTradeView.tsx`** — 15-subtab transatlantic & intra-American voyages observatory (`01 — overview` through `15 — cartography`) indexing 36,108 voyages (1514–1866), 91,491 liberated African names, 18 individually curated voyage dossiers, `AtlanticFlowMap.tsx` with spring Seasonality Simulator (memoized filtering & Escape handler), and `AfricanPortsMap.tsx` (modularized with `africanPortsConfig.ts`, shared `resolveModernCountryIso3`, and `AfricanPortInspectorDrawer.tsx` archival toponym concordance links).
13. **`IconographyView.tsx`** — 1,252 historical plates (1,220 Middle Passage illustrations + 32 colonial *Pintura de Castas* works) powered by `ArchivalImageViewer.tsx` and `ArchivalPlateInspector.tsx` (`w-7/12 xl:w-2/3` vs `w-5/12 xl:w-1/3`), WAI-ARIA `AtlasTabList` drawers, non-passive wheel zoom, and 2-finger pinch.
14. **`ArchivalCartographyView.tsx`** — Interactive split curtain slider (`HistoricalMapCurtainViewer`, modularized with `CurtainSideBySideViewport.tsx` and `PreColonialKingdomBeaconsLayer.tsx` on `usePanZoomViewport` with isolated separator controls) comparing antique plates (1688–1851) against sovereign borders, 60 FPS ocean current vector particle simulation, quarterly monsoon toggles, `ToponymConcordanceModal` Country Dossier links, and URL-persisted `?tab=curtain|streamlines|kingdoms` & `?toponym=...` deep links.
15. **`MolecularLegaciesArticleView.tsx`** — Paleogenomics synthesis monograph (50,000+ genomes, IBD deconvolution, ancient DNA benchmarks, Maroon isolate retention) with Information Density typography and audio reader.
16. **`AfricanDevelopmentMasterReportView.tsx`** — 7-epoch Foundations of African Development master report modularized with `MasterReportTrajectoryCharts.tsx`, `MasterReportInstitutionalChapters.tsx`, and `MasterReportGeopoliticsBibliography.tsx`, covering Ashraf-Galor gradients, Nunn mistrust persistence, Henn-Robinson governance, Tadei monopsonies, and the March 2026 UNGA Resolution.
17. **`ResearchReportsDirectoryView.tsx`** — Institutional working papers catalog with thematic filters, CrossRef citation lookups, DOI verification, and lazy-loaded scholarly PDF/BibTeX exporters.
18. **`ResearchReportArticleView.tsx`** — Longform scholarly reader using `.editorial-reading-lane`, `@supports (animation-timeline: scroll())` progress indicator, side marginalia, and neural/browser TTS narration.
19. **`ProvenanceQualityView.tsx`** — Real-time dataset integrity audit across all 8 tracked datasets via browser Web Crypto SHA-256 checksum computation, observation status breakdowns (`observed`, `estimated`, `forecast`, `derived`), and the 17 external connectors ledger.
20. **`PrivacySectionView.tsx`** — GDPR / AU Malabo Convention transparency center, live `localStorage` & CacheStorage inspector, offline archive pinning controls, and single-click Art. 17 erasure.
21. **`UniversalStyleGuideView.tsx`** — Interactive Brand Book & Design Constitution showcasing canvas foundations, UN M49 tonal chips, self-hosted variable typography, live `DensityContext` calibration, cartography primitives, and pure SVG institutional seals.

---

## 🧩 SECTION 3: STATE CONTEXTS, COMMON PRIMITIVES & COMPONENTS (`src/`)

### 1. Contexts & Stores (`src/contexts/` & `src/stores/`)
- **`DensityContext.tsx`**: Persists `atlas_density` (`standard` | `analytical` | `editorial`) to `localStorage`, updates `html.density-{mode}` + `document.documentElement.dataset.density`, and provides `setDensity` / `cycleDensity`.
- **`SavedEntitiesContext.tsx`**: Manages persisted saved countries, saved regions, saved archival plates, and recent search queries (`localStorage`).
- **`useAtlasModalStore.ts`**: Central store coordinating active modal state (Factsheet, Voyage Dossier, Loupe, API Hub, AfCFTA Simulator, DOI Verification, Academic Export, Working Papers, AKP Catalogue, Methodology Audit, Colophon, Onboarding, Keyboard Shortcuts).
- **`LanguageContext.tsx` (`src/i18n/`)**: Code-split 15-locale i18n provider (`en` eager + 14 on-demand locale chunks) paired with 15-locale offline continental/regional executive summary packs (`offlineSummaries.json` + `offlineSummariesLoader.ts`), setting `document.documentElement.lang`, `dir="rtl"` + `.rtl-mode` for Arabic, and localized `Intl` formatting helpers.

### 2. Hardened Shared Primitives (`src/components/common/`)
- **`AtlasDialog.tsx`**: Accessible modal dialog primitive supporting `role="dialog"`, `aria-modal="true"`, Escape/backdrop dismissal via `useDismissibleLayer`, automatic focus trap/restore via `focusTrap.ts`, `@starting-style` entrance animations, and root `html:has([data-dialog-open="true"])` scroll locking.
- **`AtlasTabList.tsx`**: Reusable WAI-ARIA tablist implementing roving `tabIndex`, `aria-selected`, `aria-controls`, Left/Right/Home/End keyboard navigation, and sliding Framer Motion indicator support.
- **`AtlasSelect.tsx`**: Top-Layer native `popover="auto"` select menu with `:popover-open` stacking, `@starting-style` transitions, keyboard listbox navigation, and `@floating-ui/dom` placement fallback.
- **`ChartAccessibleTable.tsx`**: Generates accessible tabular equivalents (`<table>` + captions) for SVG/Recharts plots so screen-reader and keyboard users can inspect raw data points.
- **`ArchivalImageViewer.tsx` & `ArchivalPlateInspector.tsx`**: Deep-zoom plate scrutinizer enforcing the `7/12` / `5/12` (`2/3` / `1/3`) split invariant, `{ passive: false }` wheel isolation, two-finger pinch zoom, and a dual-exported WAI-ARIA `AtlasTabList` dossier inspector (`Metadata`, `Citation`, `Academia`).
- **`AfricaVectorContinent.tsx`**, **`MicroSparkline.tsx`**, **`ProgressiveImage.tsx`**: Standalone schematic continental map, inline sparkline renderer, and `decoding="async"` / placeholder-stabilized image loader.

### 3. Preferences, Chrome, Navigation & Cartographic Submodules (`src/components/` & `src/data/`)
- **`Navbar.tsx` & `PreferencesDropdown.tsx`**: Top utility bar grouping Theme toggle, Information Density switcher (`Standard` / `Analytical` / `Editorial`), 15-locale Language selector, Optional Google Translate Bridge toggle, and Quick Offline Archive Pinning.
- **`PWAInstallButton.tsx`**: Listens to `beforeinstallprompt` (`usePWAInstall`) and Service Worker `afriata-sw-update-available` events for one-click install and atomic SW updates.
- **`NavigationDrawer.tsx` & `navigation/`**: Desktop collapsible rail + mobile bottom-sheet drawer modularized with `src/components/navigation/navigationDrawerConfig.ts` (static navigation definitions, variants, region icon classes), `src/components/navigation/NavigationAccordionSection.tsx` (dual-exported unified accordion section using `.region-active-box[data-region]`), and `src/components/navigation/SavedWorkspaceSection.tsx` (dual-exported saved countries/bookmarks strip).
- **`UnifiedInspectorDrawer.tsx`**: Sticky/slide-out dossier drawer responding to container queries (`@container dossier`) and `data-density`.
- **Cartographic Engines & Modular Viewports**: `AfricaMap.tsx` + `AfricaMapFinalLayer.tsx` (backed by `useAfricaMapAnalytics.ts`), `AfricanPortsMap.tsx` (modularized with `africanPortsConfig.ts` and `AfricanPortInspectorDrawer.tsx`), `AtlanticFlowMap.tsx`, `ActualSvgOverlayViewer.tsx`, `AfriataExplorer.tsx`, `HistoricalMapCurtainViewer.tsx` (split with `PreColonialKingdomBeaconsLayer.tsx` and `CurtainSideBySideViewport.tsx`, driven by `useTransformPanZoom`), `OceanCurrentParticleCanvas.tsx`, and `FiftyFourNationMosaic.tsx`.
- **Report Section Modules (`src/components/reports/`)**: `MasterReportTrajectoryCharts.tsx`, `MasterReportInstitutionalChapters.tsx`, and `MasterReportGeopoliticsBibliography.tsx` (dual-exported chapter modules backing `AfricanDevelopmentMasterReportView.tsx`).
- **Deferred Registries & Cross-View Linkers (`src/data/`)**: Static lookups externalized into `.json` assets loaded via `createLazyAssetStore` (`expandedIndicators.json`, `reportDoiConcordance.json`, `atlasRawSupplementary.json`, `ethnicToCountryMap.json`, `afriataGeographyData.json`, `slaveTradeIllustrations*.json`, etc.) alongside `atlasCrossLinks.ts` linking sovereign entities with pre-colonial kingdoms, archival toponyms, critical minerals, languages/waveforms, and ethnic lineages.
- **Modals & Catalogs**: `CountryFactsheetModal.tsx`, `VoyageDossierModal.tsx`, `ArchivalLoupeModal.tsx`, `MultiSourceApiHubModal.tsx`, `AfcftaSimulatorModal.tsx`, `AfcftaTradeCorridorSimulator.tsx`, `DoiVerificationModal.tsx`, `AcademicExportModal.tsx`, `WorkingPapersModal.tsx`, `AkpCatalogueModal.tsx`, `MethodologyAuditModal.tsx`, `CartographicColophonModal.tsx`, `CitePublicationModal.tsx`, `KeyboardShortcutsModal.tsx`, `OnboardingModal.tsx`, `SearchModal.tsx` (indexing nations, indicators, kingdoms, historical toponyms, minerals, AKP datasets, ethnic groups, ports, languages, plates, and reports), `UnescoSiteDetailModal.tsx`.

---

## 🪝 SECTION 4: HOOKS (`src/hooks/`) & UTILITIES (`src/utils/`)

### Custom React Hooks (`src/hooks/` — 11 Modules)
1. **`usePanZoomViewport.ts`**: Consolidated pan/zoom engine (`useTransformPanZoom`, `useSvgViewBoxPanZoom`, and `useFocalCanvasPanZoom` with `ResizeObserver`-cached container geometry, non-passive `{ passive: false }` wheel/touch/pinch listeners, kinetic glide, `rAF` coalescing, and keyboard shortcuts) powering `AfricaMap.tsx`, `AfriataExplorer.tsx`, `EthnicTreeCanvas.tsx`, `ActualSvgOverlayViewer.tsx`, `HistoricalMapCurtainViewer.tsx`, `CurtainSideBySideViewport.tsx`, and `AfricanPortsMap.tsx`.
2. **`useCanvasViewport.ts`**: Thin backward-compatible alias re-exporting `useFocalCanvasPanZoom as useCanvasViewport` and keyboard helpers from `usePanZoomViewport.ts`.
3. **`useDismissibleLayer.ts`**: Coordinates Escape key and pointer outside-click dismissal stacks for layered drawers and popovers.
4. **`useFullscreenContainer.ts`**: Wraps the HTML5 Fullscreen API and `F` hotkey on workspace containers.
5. **`usePWAInstall.ts`**: Captures `beforeinstallprompt`, tracks standalone display state, and exposes `triggerInstall()`.
6. **`useNetworkStatus.ts`**: Monitors `navigator.onLine` offline/online state transitions.
7. **`useAnimationActive.ts`**: Synchronizes `useReducedMotion()` and low-power guards across animated components.
8. **`useAdoptedCssStyleSheet.ts`**: Attaches Constructable Stylesheets cleanly to shadow/scoped containers under strict `style-src-attr 'none'` CSP rules.
9. **`useAtlasExtendedLoaded.ts`**: Subscribes to deferred JSON store hydration readiness.
10. **`useCopyToClipboard.ts`**: Asynchronous clipboard writer returning live ARIA feedback announcements.
11. **`useSectionSpy.ts`**: IntersectionObserver scroll-spy tracking active headings in longform articles.

### Specialized Utilities (`src/utils/` — 30 Modules)
- **Audio, Language & Translation**:
  - `afriataVoiceEngine.ts`: Zero-key 3-tier hybrid narrator (Curated 46-clip MP3 Audio Pack → ranked OS `window.speechSynthesis` voices → Web Audio pentatonic kalimba resonator) with zero runtime TTS API calls.
  - `africanLanguageGreetings.ts`, `historicalVoiceNarrations.ts`: Curated phonetic greetings, proverbs, and archival script payloads.
  - `nativeTranslationBridge.ts`: Zero-dependency client-side synchronization for `lang`, RTL directionality (`dir="rtl"` / `.rtl-mode`), `afriata-language-changed` events, and `code, pre, [data-notranslate="true"]` provenance isolation (no external translation scripts).
  - `textNormalize.ts`: Diacritic-insensitive search normalization across Latin-Ext African orthographies.
- **Routing, Lazy Loading, Offline Pinning & Caching**:
  - `urlRouting.ts`: Bi-directional `parseAtlasHash` and `serializeAtlasRoute` supporting deep-links (`countries/:id?tab=...`, `map?country=...&metric=...&mode=bivariate&corrX=...&corrY=...&minerals=1&akp=...`, `pillars?country=...&pillar=...`, `archival-cartography?tab=curtain|streamlines|kingdoms&toponym=...`, `languages?lang=...`, `slave-trade?subtab=...&port=...`, `ethnic-tree?group=...`, `blocs?bloc=...`) and stale sub-view query reset logic (`resolveQueryTabStateResets`).
  - `lazyWithRetry.tsx`: Dynamic import wrapper with automatic retry and `ViewErrorBoundary` recovery.
  - `lazyDataLoader.ts`: `createLazyAssetStore` with `isPermittedJsonContentType` MIME validation managing deduplicated fetches for deferred research JSON stores cached by Workbox (`deferred-atlas-data-cache`).
  - `offlineArchivePin.ts`: CacheStorage (`afriata-pinned-archive`) manager pinning high-res SVGs, audio manifests, and hydrating deferred JSON stores with quota estimates (`navigator.storage.estimate()`) and multi-pattern `cachePatterns` eviction in `deferred-atlas-data-cache`.
  - `imagePrecache.ts`, `storageCache.ts`, `svgMapLoader.ts`, `assetPath.ts`.
- **Exports, Motion, Accessibility & Security**:
  - `academicExport.ts`, `academicPdfExport.ts`, `factsheetExportTemplates.ts`, `academicArchiveBundle.ts`, `exportUtils.ts`, `citationFormatter.ts`: Multi-page PDFs (jsPDF), standalone printable HTML/SVG dossier templates, SVG-to-PNG rasterization (`html-to-image`), CSV, CSL-JSON, RIS, BibTeX, and ZIP bundle synthesis (`fflate`).
  - `motion.tsx`: Spring curves (`SPRING_TACTILE`, `SPRING_SNAPPY`), `SlidingPill`, `AnimatedTabPanel`, `AnimatedSection`, `StaggerGrid`, `getRegionCardTonalStyle`.
  - `a11y.ts`, `focusTrap.ts`, `mobileHaptics.ts`, `navigationTitles.ts`, `sanitizeSvg.ts` (`DOMParser`/`XMLSerializer` SVG XSS stripper + Constructable Style extraction), `apiClient.ts`, `apiSchemas.ts` (Valibot validation), `fileUpload.ts`, and `emptyModuleStub.ts` (Build-time alias eliminating unused `html2canvas`/`canvg`/`dompurify` weight).

---

## ⚙️ SECTION 5: BUILD PIPELINE, PWA AUDIO PACK & PERFORMANCE BUDGETS (`vite.config.ts`)

### Rollup Chunking & Asset Optimizations
- **Tailwind CSS v4 Scoped Build & Optimizer**: `src/index.css` declares `@import "tailwindcss" source(none);` with explicit `@source` globs, `@theme` semantic design tokens, and `@source not` exclusions for heavy geometry/data/config modules (`navigationDrawerConfig.ts`, `atlanticMapGeometry.*`, `atlanticNaturalEarthPaths.*`, `afriataExplorerMaps.ts`, `afriataExplorerResolver.ts`, `africaMapPresets.ts`, `africaMapExport.ts`, `africanPortsConfig.ts`, `useAfricaMapAnalytics.ts`, `searchIndexBuilder.ts`). Static UI surfaces use `.bg-region-*-calm`, `.region-active-box[data-region]`, and `.afriata-explorer-canvas-bg` CSS tokens with zero static JSX inline style attributes. A custom Vite plugin (`optimize-tailwind-css-output`) strips redundant `@supports (color:color-mix(in lab,red,red))` blocks and deduplicates `@layer utilities` rules targeting `chrome115 / safari16.4 / firefox115`.
- **Dedicated Manual Rollup Chunks, VitePress Search Trimming & Alias Stubbing**: Splits `vendor-framework` (`react`, `react-dom`), `vendor-charts` (`recharts`, `d3`), `vendor-ui` (`lucide-react`, `motion`), `vendor-pdf` (`jspdf`), `vendor-canvas` (`html-to-image`), `vendor-zip` (`fflate`), `vendor-search` (`minisearch`, `@floating-ui/dom`, `valibot`), standalone `data-*` JSON/geometry modules, and 14 `i18n-<lang>` locale dictionaries. `modulePreload` excludes `data-*` and export bundles (`vendor-pdf`, `vendor-canvas`, `vendor-zip`) from blocking initial page load. Unused transitive packages inside jsPDF (`html2canvas`, `canvg`, `dompurify`) alias cleanly to `src/utils/emptyModuleStub.ts`, and `docs/.vitepress/config.mts` excludes internal audit/catalog documents from the VitePress local search index via `options._render` to keep `totalJsRawMB` comfortably below budget.
- **Self-Hosted Font Subsetting (`src/fonts.css`)**: Variable WOFF2 families load locally with Latin/Latin-Ext/`U+1EA0-1EF9` support, while `noto-sans-arabic` and `noto-sans-ethiopic` defer to runtime Workbox caching (`locale-fonts-cache`).

### Two-Tier PWA Precaching & 46-Clip Mother-Tongue Audio Pack
- **Workbox Precaching (`vite-plugin-pwa`, `registerType: 'prompt'`)**: Precaches `index.html`, `manifest.webmanifest`, core SVGs (`africa-final.svg`, `icon.svg`, `favicon.svg`), JS/CSS app chunks, primary Latin variable fonts, and **Tier-1 Core Audio (32 MP3 files, 563,808 bytes)** (`public/audio/tongues/*.mp3`), while `globIgnores` excludes 35+ deferred `.json` datasets (`expandedIndicators`, `reportDoiConcordance`, `atlasRawSupplementary`, `ethnicToCountryMap`, `records-with-descriptions`, etc.) and museum/cartographic image galleries.
- **On-Demand Extended Runtime Tier**: **Tier-2 Extended Audio (14 MP3 proverbs & click/phonology samples, 140,598 bytes)** in `public/audio/tongues/extended/` (totaling **46 clips / 704,406 bytes** indexed in `manifest.json` with 48-bin RMS `waveformProfile` envelopes) plus `afriata-ethnic-tree.svg`, museum gallery plates, and deferred research JSONs cache dynamically at runtime under `locale-fonts-cache`, `deferred-atlas-data-cache` (`maxEntries: 80`), `local-media`, and external institutional rules.
- **CI Performance & Offline Gates**: Enforced automatically on every build/CI run by `perf/budget.json` (`scripts/perf-budget.mjs`), `perf/offline.json` (`scripts/offline-audit.mjs --check`), and `perf/features.json` (`scripts/feature-inventory.mjs --check`).

---

## 🔒 SECTION 6: BACKEND SECURITY HARDENING & EXTERNAL APIs (`server.ts` + `serverValidation.ts`)

The Node.js 22 / Express 4 server (`server.ts`) enforces strict defense-in-depth alongside Vite middleware integration:

- **Dynamic Production CSP Hashing & Transport Headers**: Disables `x-powered-by`, enforces `16kb` JSON payload limits, sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`. In production, extracts exact inline `<script>` blocks from `dist/index.html` and `dist/docs/**/*.html` to generate strict **SHA-256 CSP hashes** (`script-src 'self' 'sha256-...'`) with no `'unsafe-inline'`, `object-src 'none'`, `base-uri 'self'`, and an explicit 39-domain institutional `connect-src` allowlist.
- **SSRF-Safe Multilateral Connector Proxy (`/api/ingest/test-connector`)**:
  - Validates `connectorId` against `externalApisIngestion.json` allowlist and sanitizes `iso3` tokens.
  - Rejects non-HTTPS schemes, embedded credentials, `.local`/`.internal`/`.localhost` hostnames, and literal IPs (`isBlockedConnectorUrl`).
  - Performs pre-request `dns.lookup(..., { all: true })` and blocks RFC1918, CGNAT, loopback, link-local, ULA, and IPv4-mapped `::ffff:` private ranges (`isPrivateOrReservedIp`).
  - Enforces `redirect: 'error'`, `AbortSignal.timeout(5000)`, JSON/CSV/XML/plain-text MIME checks, and `readUpstreamBytesCapped` (1 MB response limit).
- **Per-IP Rate Limiting & Proxy Trust Hardening**:
  - Bounded in-memory LRU rate limiters cap `/api/ingest/test-connector` at 60 req/min and `/api/research/dataset-raw` at 120 req/min per client IP (up to 5,000 tracked buckets), with `TRUST_PROXY` defaulting to private/loopback hops (`loopback, linklocal, uniquelocal`).
- **Tracked Dataset Streaming (`/api/research/dataset-raw`)**: Enforces `ALLOWED_TRACKED_DATASETS` Set matching and `path.resolve` root prefix containment with `ETag` / `304 Not Modified` caching.
- **17 Multilateral Connectors (`externalApisIngestion.json`)**: `FH_FIW`, `WGI`, `AII`, `Gender Stats`, `WBG Scorecard`, `GSAP`, `SPID`, `GHO`, `UNESCO`, `PIP`, `ASPIRE`, `IDS`, `UN Comtrade`, `IMF WEO`, `WB CPIA`, `WB Climate`, and `EC JRC AKP`.

---

*Catalog updated for the Afriata Observatory • Permanent Engineering Reference (`2026-12-23`)*
