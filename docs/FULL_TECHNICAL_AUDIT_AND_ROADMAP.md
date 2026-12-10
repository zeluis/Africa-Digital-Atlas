# Afriata (`Africa Data Atlas`) — Comprehensive Full-Stack Technical Audit, Architecture Directory & Refinement Roadmap

*Last Updated: 2026-12-10 • Observatory Edition: 2026.2 • DOI: [10.6084/m9.figshare.34065711](https://doi.org/10.6084/m9.figshare.34065711)*

---

## Executive Summary & Health Scorecard

Afriata is a dual-target (Express SSR/API + Static/GitHub Pages PWA) Pan-African cartographic and macroeconomic research observatory built with **React 19.0.1**, **TypeScript ~5.8.2**, **Vite 6.2.3**, **Tailwind CSS v4.1**, **Valibot**, **D3 / Recharts**, **MiniSearch**, **jsPDF / fflate**, and **VitePress 1.6.4**.

| Audit Domain | Rating | Verified Baseline State | Key Structural Opportunity / Resolved Item |
| :--- | :---: | :--- | :--- |
| **Type Safety & Hygiene** | **A+** | `0` `as any`, `0` `@ts-ignore`/`@ts-expect-error` across `src/` production modules; typed `jsPDF` wrappers in `academicPdfExport.ts` | Static regional/pillar inline surface `style` props eliminated across views and regional components in favor of CSS/Tailwind tokens |
| **Security & Strict CSP** | **A+** | Production CSP enforces `style-src-attr 'none'`, SHA-256 `script-src` hashes, zero `'unsafe-inline'`, DNS/IPv4/IPv6 SSRF guard, DOMParser SVG sanitization + Constructable Stylesheets | `isPermittedJsonContentType` MIME validation enforced in both `lazyDataLoader.ts` and `apiClient.ts` |
| **PWA & Offline Readiness** | **A+** | Selective install-time precache + 35+ deferred research JSONs served on demand via `deferred-atlas-data-cache` | Multi-pattern `cachePatterns` eviction synchronized in `offlineArchivePin.ts` (`vectors`, `cartography`, `scholarly`) |
| **Bundle & CSS Headroom** | **A** | Static registries (`expandedIndicators.json`, `reportDoiConcordance.json`, `atlasRawSupplementary.json`, `ethnicToCountryMap.json`) externalized; internal audit docs excluded from VitePress search index via `_render`; `@source not` expanded | Ongoing enforcement via `perf/budget.json`, `npm run perf:budget`, and `npm run perf:features` |
| **Maintainability & Modularity** | **A-** | Dual exports verified (`verify-views-and-chunks.mjs`), `NavigationDrawer` (`navigationDrawerConfig.ts`, `SavedWorkspaceSection.tsx`), `CountryView` (`CountrySecondaryTabs.tsx`), and `HistoricalMapCurtainViewer` (`PreColonialKingdomBeaconsLayer.tsx`, `CurtainSideBySideViewport.tsx`) modularized | Remaining large components (`ArchivalImageViewer`, `AfricanPortsMap`, `AfricanDevelopmentMasterReportView`) remain candidates for Phase 4+ extraction |
| **Academic & Provenance** | **A+** | `0 errors, 0 warnings` on `research:check` & `research:integrity`; 8 SHA-256-locked datasets intact; explicit `observed`/`estimated`/`forecast`/`derived` tagging | All externalized JSON refactors keep the 8 SHA-256 locked files in `research/datasets.json` untouched |
| **UI/UX, CSS & Web Vitals** | **A+** | `@starting-style`, `:popover-open` + `@floating-ui/dom`, CSS `animation-timeline: scroll()`, `content-visibility: auto`, WCAG AAA/AA light/dark inks, `.bg-region-*-calm` classes, zero-pill metadata | Full `atlasCrossLinks.ts` deep-linking & `?tab=curtain\|streamlines\|kingdoms` URL state persistence across pillars, country dossiers, and archival cartography |
| **Audio & Multilingual i18n** | **A** | 15 lazy locale chunks, RTL Arabic (`dir="rtl"`), deferred Arabic/Ge'ez `.woff2` fonts, 2-tier static neural `.mp3` pack + OS SpeechSynthesis + Web Audio resonator | Expand `offlineSummaries.json` beyond 6 languages (`fr`, `ar`, `pt`, `am`, `ha`, `yo`) as budget permits |

---

## Part 1: Complete Application Architecture & Module Inventory

### 1.1 Entry Shell, Orchestration & Contexts

| Module | Description | Where Used / Displayed |
| :--- | :--- | :--- |
| `index.html` | Root HTML document with OpenGraph/Twitter meta, `%BASE_URL%` favicon/icon resolution, and a blocking head `<script>` reading `atlas_theme` (`light` default) to prevent Flash of Incorrect Theme (FOIT). | Served as root SPA shell; parsed by `vite.config.ts` and `server.ts` to compute exact SHA-256 script hashes for strict CSP. |
| `src/main.tsx` | React 19 root mount (`StrictMode`), imports `fonts.css` and `index.css`; unregisters SW + clears caches in `DEV`, and registers production SW (`sw.js`) with user-prompted `SKIP_WAITING` update events (`afriata-sw-update-available`). | Application bootstrap entry point (`index.html`). |
| `src/App.tsx` | Primary SPA controller (`59.2 KB`, `1,230 lines`): manages hash/query URL synchronization (`parseAtlasHash` / `serializeAtlasRoute`), view history stack (`navHistory` + `Alt+Left`), global hotkeys (`Cmd+K`, `Cmd+B`, `1–5`, `0`, `D`, `Shift+O/M/C/A/V`), 3-core styling (`core-economics`, `core-archival`, `core-academic`), `ViewErrorBoundary` + `Suspense` wrapping all 21 views, and footer hiding on full-bleed workspaces. | Root component mounted in `src/main.tsx`. |
| `src/stores/useAtlasModalStore.ts` | Lightweight `useSyncExternalStore` modal state bus managing `activeModal` (`search`, `apiHub`, `onboarding`, `shortcuts`, `monograph`, `colophon`, `workingPapers`, `academicExport`, `methodologyAudit`, `afcftaSimulator`, `citePublication`, `doiVerification`) and typed modal payloads. | Triggered across `App.tsx`, `Navbar.tsx`, `NavigationDrawer.tsx`, `Footer.tsx`, `ResearchReportArticleView.tsx`, and `UniversalStyleGuideView.tsx`. |
| `src/components/AtlasModalContainer.tsx` | Centralized lazy modal orchestrator subscribed to `useAtlasModalStore`; dynamically loads each of the 12 global modals via `lazyWithRetry` only when `activeModal !== null`. | Rendered once at the root of `AppContent` in `src/App.tsx`. |
| `src/contexts/DensityContext.tsx` | Persists 3 UI information-density modes (`standard`, `analytical`, `editorial`) in `localStorage` (`atlas_density`) and binds `data-density` to document CSS custom properties. | Consumed by `PreferencesDropdown.tsx`, `CountryView.tsx`, `RegionalView.tsx`, `FiftyFourNationMosaic.tsx`, `ExploreView.tsx`, and report views. |
| `src/contexts/SavedEntitiesContext.tsx` | Persists user-pinned/saved ISO3 countries in `localStorage` via `storageCache.ts` for quick access and comparison. | Consumed by `ExploreView.tsx`, `CountryView.tsx`, `CompareView.tsx`, and `MobileCountryPeekSheet.tsx`. |

---

### 1.2 All 21 Views (`src/views/*.tsx` — All Enforce Dual Named + Default Exports)

| View Component | Size / Lines | Purpose & Key Capabilities | Route / Trigger Location |
| :--- | :---: | :--- | :--- |
| `OverviewView.tsx` | `732 L` | Continental landing dashboard: schematic UN M49 clickable SVG map, Pan-African summary metrics, regional jump cards, 54-nation quick explorer strip, and multilingual offline executive summary banner. | Default route (`#overview`, key `0` or `Shift+O`). |
| `ExploreView.tsx` | `1,145 L` | Filterable 54-nation directory supporting search, UN M49 region & REC bloc filters, sovereign entity cards with landmark imagery, and pinned-country bookmarks. | `#explore` via Navbar, NavigationDrawer, and MobileBottomNav. |
| `CountryView.tsx` | `~64.3 KB` | Sovereign country dossier featuring header card, silhouette, live Open-Meteo capital weather, multi-tab macro/demographic/fiscal indicators (`CountrySecondaryTabs`), static `.bg-region-*-calm` tab/card surfaces, `atlasCrossLinks.ts` deep-links, UNESCO sites, AfCFTA corridors, and printable factsheet launch. | `#countries` / `#country/{ISO3}?tab=...` via map click, Search, Explore, or Regional grids. |
| `RegionalView.tsx` | `~67.6 KB` | 5 UN M49 macro-region intelligence hub (`Northern`, `Western`, `Central`, `Eastern`, `Southern Africa`) with `RegionalLivingCanvas`, AfCFTA trade flows (`RegionalAfcftaTradeSection`), power pools (`RegionalPowerPoolsSection`), ecological corridors (`RegionalEcologySection`), `RegionalHistoricCorridorsSection`, and `RegionalMatrixSection`. | `#regions`, `#region-northern`..`southern`, or keys `1–5`. |
| `EntityBlocsBrowser.tsx` | `~59.2 KB` | Browser for Regional Economic Communities & multilateral blocs (AU, ECOWAS, SADC, EAC, AMU, ECCAS, COMESA, IGAD, SACU, UEMOA, CEMAC) with Wikipedia bloc dossiers (`wikipediaBlocAtlas`) and member matrices. | `#blocs?bloc=...` (dynamically imported in `App.tsx`). |
| `MapView.tsx` | `149 L` | Full-bleed wrapper hosting the `AfricaMap` interactive cartographic workspace with cross-view launch callbacks to `CompareView`, `HeritageView`, and `AnalyticsView` correlation. | `#map` (key `Shift+M`). |
| `AnalyticsView.tsx` | `60.5 KB` / `1,143 L` | Statistical workbench with 3 modes (`rankings`, `timeseries`, `correlation`) using Recharts/D3 scatter plots, regressions, downloadable CSVs, and `ChartAccessibleTable` screen-reader tables. | `#analytics?tab=...&ind=...&x=...&y=...` (key `Shift+A`). |
| `CompareView.tsx` | `62.9 KB` / `1,301 L` | Multi-country (up to 4 sovereign states) side-by-side indicator comparison, normalized radar overlays (`MultiCountryRadarMatrix`), and `CompareCountrySelectorModal`. | `#compare?countries=...` (key `Shift+C`). |
| `ThematicPillarsView.tsx` | Modular | 8 thematic research pillars (`geography`, `history`, `people`, `languages`, `culture`, `climate`, `economy`, `future`) backed by `PhysicalHumanPillars`, `CulturalEconomicPillars`, `ThematicPillarNav`, and `ThematicPillarBottomSection` + `atlasCrossLinks.ts` launchers. | `#pillars?country=...&pillar=...`. |
| `LanguagesView.tsx` | `55.3 KB` / `1,036 L` | Linguistic atlas covering African mother tongues, family phyla, greeting cards with playable static `.mp3` neural audio (`MotherTonguesWaveformScrubber`), and `LinguisticTypologyComparator`. | `#languages?lang=...`. |
| `HeritageView.tsx` | `852 L` | Interactive UNESCO World Heritage properties archive with 104+ sites, WebP photo registry, `EcologicalBiomeSlidePanel`, and `SahelCorridorSimulator`. | `#heritage?id=...`. |
| `SlaveTradeView.tsx` | `53.2 KB` / `1,082 L` | Trans-Atlantic & Intra-American historical database observatory (`1514–1866`) organizing sub-tabs (`overview`, `flow-map`, `ports`, `query`, `analytics`, `essays`, `storytelling`, `methodology`) with Observed vs. Imputed epistemic modes. | `#slave-trade?subtab=...&port=...`. |
| `IconographyView.tsx` | `483 L` | Archival slave-trade engraving gallery and Castas colonial iconography archive (`SlaveTradeIconography`), deep-link search/plate inspection, and experimental ingestion mode. | `#iconography?plate=...&q=...` (key `Shift+V`). |
| `ArchivalCartographyView.tsx` | Modular | Curated historical map plates (1668–1885), pre-colonial African kingdoms GIS/curtain comparison (`HistoricalMapCurtainViewer`, `CurtainSideBySideViewport`, `PreColonialKingdomBeaconsLayer`), dynastic trees, 3D artifact viewer, toponym concordance, and `?tab=curtain\|streamlines\|kingdoms` routing. | `#archival-cartography?tab=...&plate=...&kingdom=...`. |
| `EthnicTreeOfLifeView.tsx` | `41 L` | Full-bleed shell mounting `AfriataExplorer`, an interactive pan/zoom/search workbench over the phylogenetic cladogram (`afriata-ethnic-tree.svg`), Web Worker search, and country/ethnic dossiers. | `#ethnic-tree?group=...`. |
| `MolecularLegaciesArticleView.tsx` | `59.7 KB` / `935 L` | Longform scholarly synthesis on African archaeogenomics, ancient DNA, and Bantu expansion lineages with interactive `MolecularLegaciesView` visualizations and reading progress bar. | `#molecular-legacies`. |
| `AfricanDevelopmentMasterReportView.tsx` | `87.7 KB` / `1,322 L` | Comprehensive master monograph on African structural development foundations, historical trajectories, and econometric tables with PDF/BibTeX citation triggers. | `#african-development-foundations`. |
| `ResearchReportsDirectoryView.tsx` | `349 L` | Curated scholarly catalog listing all ingested reports and working papers with category filters, reading times, and publication citations. | `#research-directory`. |
| `ResearchReportArticleView.tsx` | `728 L` | Markdown/JSON scholarly reader (`SemanticReportRenderer`), section spy TOC, `ReportVoiceReader` TTS narration, DOI badges, and `[REF:id]` bibliography popovers. | `#report-*` / `#working-paper-*`. |
| `ProvenanceQualityView.tsx` | `56.3 KB` / `1,035 L` | Data governance console inspecting observation coverage (`observed`, `estimated`, `forecast`, `derived`), 17 external API connectors, AKP 241 dataset registry, and live feed checks. | `#provenance`. |
| `UniversalStyleGuideView.tsx` | `559 L` | Live design-system & audit specification specimen (typography scale, UN M49 tokens, density tokens, button/accessibility contracts). | `#style-guide`. |
| `PrivacySectionView.tsx` | `811 L` | Data privacy, offline local-storage architecture, zero-tracking posture, and open-data institutional licensing disclosures. | `#privacy` via Footer / Drawer. |

---

### 1.3 Modals, Drawers & Floating Overlays (`src/components/`)

#### Global Modals (Managed via `AtlasModalContainer.tsx` & `useAtlasModalStore`)
1. **`SearchModal.tsx`** (`65.4 KB`): Command palette (`Cmd+K`) built on `MiniSearch` + `searchIndexBuilder.ts`, indexing countries, indicators, reports, UNESCO sites, ethnic groups, languages, archival plates, pre-colonial kingdoms, ports, blocs, critical minerals, and AKP datasets.
2. **`MultiSourceApiHubModal.tsx`**: Live external API inspector allowing users to test multilateral connectors (direct CORS in static mode or Express SSRF-safe `/api/ingest/test-connector` in server mode).
3. **`OnboardingModal.tsx`** (`66.2 KB`): Multi-stage interactive tour featuring `PersonaSelector`, `InteractiveFeatureSpotlight`, `OnboardingContinentVisualizer`, and localized copy (`onboardingTranslations.ts`).
4. **`KeyboardShortcutsModal.tsx`**: Reference modal (`?`) listing global, cartographic pan/zoom, and view-switch shortcuts.
5. **`UniversalMonographModal.tsx`**: Full monograph reader/table-of-contents preview triggered from `UniversalStyleGuideView`.
6. **`CartographicColophonModal.tsx`**: Archival attribution, coordinate system provenance, and offline archive tier pinning interface (`offlineArchivePin.ts` + `getStorageEstimate()`).
7. **`WorkingPapersModal.tsx`**: Curated working papers browser launching `#working-paper-*` articles and citation exports.
8. **`AcademicExportModal.tsx`**: Multi-format scholarly export hub (BibTeX, APA/Chicago/Harvard/MLA/RIS citations, high-DPI PDF via `academicPdfExport.ts`, SVG/PNG snapshots, ZIP archive bundles via `academicArchiveBundle.ts`).
9. **`MethodologyAuditModal.tsx`**: Live verification ledger importing `research/facts.json` to display observation rules, uncertainty policies, and methodology documentation.
10. **`AfcftaSimulatorModal.tsx`**: Wraps `AfcftaTradeCorridorSimulator` + `BilateralTradeComplementaritySection` for interactive intra-African tariff & corridor modeling.
11. **`CitePublicationModal.tsx`**: Per-report citation formatter & DOI launcher (opened from report views/directories).
12. **`DoiVerificationModal.tsx`**: Real-time Crossref DOI verifier & bibliographic title similarity matcher (`crossrefService.ts`).

#### Domain Modals, Drawers & Navigation Panels
- **App Chrome**: `Navbar.tsx`, `NavigationDrawer.tsx` (`~67.6 KB`, modularized with `navigation/navigationDrawerConfig.ts` & `navigation/SavedWorkspaceSection.tsx`), `MobileBottomNav.tsx`, `Footer.tsx`, `OfflineIndicator.tsx`, `PreferencesDropdown.tsx`, `PWAInstallButton.tsx`, `VoiceWelcomeFab.tsx`.
- **Inspectors & Country Modals**: `UnifiedInspectorDrawer.tsx`, `CountryFactsheetModal.tsx`, `MobileCountryPeekSheet.tsx`, `CompareCountrySelectorModal.tsx`, `AkpCatalogueModal.tsx`, `NotebookIngestionModal.tsx`.
- **Cartography & Heritage Modals**: `UnescoSiteDetailModal.tsx`, `KingdomArtifact3DViewerModal.tsx`, `KingdomDynasticTreeModal.tsx`, `ToponymConcordanceModal.tsx`, `HaplogroupMapperModal.tsx`, `EcologicalBiomeSlidePanel.tsx`.
- **SlaveVoyages Modals**: `VoyageDossierModal.tsx`, `ArchivalLoupeModal.tsx`.
- **Ethnic Tree Drawer**: `AfriataCountryDossierDrawer.tsx`.

---

### 1.4 Domain & Shared Component Subdirectories (`src/components/`)

- **Shared Accessible Primitives (`common/`)**: `AtlasDialog.tsx`, `AtlasTabList.tsx`, `AtlasSelect.tsx`, `ChartAccessibleTable.tsx`, `SplitViewerShell.tsx`, `ArchivalImageViewer.tsx` (`121.6 KB`), `ProgressiveImage.tsx`, `MicroSparkline.tsx`, `AfricaVectorContinent.tsx`.
- **Navigation Modules (`navigation/`)**: `navigationDrawerConfig.ts` (role definitions, M49 icon mappings, submenu item builders), `SavedWorkspaceSection.tsx` (dual-exported saved entities drawer strip).
- **Continental Map Suite (`africaMap/` + root map files)**: `AfricaMap.tsx` (`72.6 KB`), `AfricaMapFinalLayer.tsx`, `AfricaVectorMap.tsx`, `AfricaMapHeaderToolbar.tsx`, `AfricaMapFloatingCards.tsx`, `africaMapExport.ts`, `africaMapPresets.ts`, `BivariateMapTray.tsx`, `ChoroplethTimelineScrubber.tsx`, `InteractiveMapLegend.tsx`, `ThematicLayerDeck.tsx`, `ThematicOverlaysLayer.tsx`, `CartographicCartouche.tsx`, `CartographicIntelligenceDeckPanel.tsx` (`50.6 KB`), `JapandiTooltip.tsx`.
- **Archival Cartography & Kingdoms (`cartography/`)**: `HistoricalMapCurtainViewer.tsx` (`~104.4 KB`), `CurtainSideBySideViewport.tsx`, `PreColonialKingdomBeaconsLayer.tsx`, `AntiquePlateCanvas.tsx`, `CartographicScaleBar.tsx`, `HistoricalTimeSlider.tsx`, `CriticalMineralsMapLayer.tsx`, `UnescoHeritageMapLayer.tsx`, `TerrainWatershedOverlay.tsx`, `OceanCurrentParticleCanvas.tsx` (`51.8 KB`), `TradeCorridorParticleCanvas.tsx`, `TradeCorridorDetailPanel.tsx`, `KingdomRichBottomPanel.tsx`.
- **Slave Trade Research (`slaveVoyages/`)**: `AtlanticFlowMap.tsx` (`72.1 KB`) + `atlanticMapGeometry.ts` + `atlanticNaturalEarthPaths.ts`, `AfricanPortsMap.tsx` (`111.7 KB`), `QueryBuilderPanel.tsx`, `SlaveTradeAnalyticsPanel.tsx`, `SlaveTradeRegistriesSection.tsx`, `SlaveTradeMethodologyPanel.tsx`, `SlaveTradeIconography.tsx`, `SlaveVoyagesEssaysViewer.tsx`, `StorytellingGallery.tsx`, `MolecularLegaciesView.tsx` (`54.4 KB`), `EpistemicStatusBadge.tsx`.
- **Phylogenetic Ethnic Tree (`ethnicTree/`)**: `AfriataExplorer.tsx` (`64.9 KB`), `AfriataExplorerTopBar.tsx`, `AfriataExplorerLeftDock.tsx`, `ActualSvgOverlayViewer.tsx`, `EthnicTreeCanvas.tsx`, `MolecularMigrationOverlay.tsx`, `RichEditorialCountryDevelopmentPanel.tsx`, `WikipediaEthnicDossier.tsx`, `RadialTreeSkeleton.tsx`, `afriataExplorerMaps.ts`, `afriataExplorerResolver.ts`.
- **Regions, Country, Heritage, Languages, Pillars & Search**: `CountrySecondaryTabs.tsx`, `CountryFlag.tsx`, `CountryHeaderInfo.tsx`, `CountrySilhouette.tsx`, `FiftyFourNationMosaic.tsx`, `MultiCountryRadarMatrix.tsx`, `ClimateEcologySection.tsx`, `RegionalLivingCanvas.tsx` + 5 regional overlays, `RegionalMatrixSection.tsx`, `RegionalAfcftaTradeSection.tsx`, `RegionalPowerPoolsSection.tsx`, `RegionalEcologySection.tsx`, `RegionalHistoricCorridorsSection.tsx`, `RegionalSilhouette.tsx`, `PhysicalHumanPillars.tsx`, `CulturalEconomicPillars.tsx`, `ThematicPillarNav.tsx`, `ThematicPillarBottomSection.tsx`, `AfcftaTradeCorridorSimulator.tsx`, `BilateralTradeComplementaritySection.tsx`, `LinguisticTypologyComparator.tsx`, `MotherTonguesWaveformScrubber.tsx`, `ReportVoiceReader.tsx`, `SemanticReportRenderer.tsx`, `SahelCorridorSimulator.tsx`, `searchIndexBuilder.ts`, and `src/data/atlasCrossLinks.ts`.

---

### 1.5 Services, Utilities, Hooks, Server & Worker Modules

| Category | Modules & Responsibilities | Primary Consumers |
| :--- | :--- | :--- |
| **Services (`src/services/`)** | `crossrefService.ts` (live DOI verification & title match), `wikipediaService.ts` (8 pillar specs + cached REST v1 summaries + photo filtering), `weatherService.ts` (Open-Meteo forecast + WMO decoding + 15-min cache), `slaveVoyagesApi.ts` (voyage filtering, Observed/Imputed math), `oceanHydrodynamicsService.ts` (Atlantic current & trade wind vectors). | `DoiVerificationModal`, `ThematicPillarsView`, `CountryView`, `SlaveTradeView`, `AtlanticFlowMap`, `AfricanPortsMap`. |
| **Core Runtime Utils (`src/utils/`)** | `apiClient.ts` (`fetchWithTimeout`, `fetchWithTransientRetry`, `isPermittedJsonContentType`, `createCachedApiFetcher`, `isStaticOnlyDeployment`, `isBackendApiAvailable`), `apiSchemas.ts` (Valibot runtime validators), `lazyDataLoader.ts` (`createLazyAssetStore` + `resolveLazyAssetUrl`), `lazyWithRetry.tsx` (chunk auto-retry + `ViewErrorBoundary`), `storageCache.ts` (`BoundedStorageLru`), `urlRouting.ts` (`parseAtlasHash`, `serializeAtlasRoute`), `assetPath.ts` (subpath & cache scope resolver). | App shell, all lazy data loaders, all views & live services. |
| **Security & Accessibility Utils (`src/utils/`)** | `sanitizeSvg.ts` (`DOMParser` SVG sanitizer + `extractCspSafeSvg` pre-DOM style extraction), `focusTrap.ts`, `a11y.ts`, `motion.tsx` (`runViewTransition` + reduced-motion wrappers), `mobileHaptics.ts`, `textNormalize.ts`, `navigationTitles.ts`, `emptyModuleStub.ts` (Vite alias stub). | `AfriataExplorer`, `ActualSvgOverlayViewer`, `AtlasDialog`, `App.tsx`, `searchIndexBuilder`. |
| **Export, Audio & Offline Utils (`src/utils/`)** | `academicPdfExport.ts` (`69.0 KB`, jsPDF + 3x canvas glyph strip fallback), `academicExport.ts` (BibTeX/RIS/APA/JSON exports), `academicArchiveBundle.ts` (client ZIP via `fflate`), `exportUtils.ts` (SVG/PNG rasterization with CSS style serialization), `citationFormatter.ts`, `fileUpload.ts`, `statistics.ts`, `svgMapLoader.ts`, `afriataVoiceEngine.ts` (`44.2 KB`), `africanLanguageGreetings.ts`, `historicalVoiceNarrations.ts`, `offlineArchivePin.ts`, `imagePrecache.ts`, `nativeTranslationBridge.ts`. | `AcademicExportModal`, `CountryFactsheetModal`, `Navbar`, `LanguagesView`, `ReportVoiceReader`, `VoiceWelcomeFab`, `CartographicColophonModal`, `ArchivalImageViewer`. |
| **Hooks (`src/hooks/`)** | `useCanvasViewport.ts`, `usePanZoomViewport.ts` (rAF pan/zoom + keyboard `Arrow`/`+`/`-`/`0`/`F`), `useFullscreenContainer.ts`, `useDismissibleLayer.ts`, `useAdoptedCssStyleSheet.ts`, `useAnimationActive.ts`, `useAtlasExtendedLoaded.ts`, `useCopyToClipboard.ts`, `useNetworkStatus.ts`, `usePWAInstall.ts`, `useSectionSpy.ts`. | GIS canvases, modals, drawers, PWA install banner, report TOCs. |
| **i18n (`src/i18n/`)** | `LanguageContext.tsx` (15 languages, RTL `<html dir="rtl">`, `<html lang="...">`), `languages.ts`, `translations.ts` (dynamic chunk loader), 15 `locales/*.ts` dictionaries, `offlineSummariesLoader.ts` + `offlineSummaries.json` (Valibot-validated summaries for `fr, ar, pt, am, ha, yo`). | `App.tsx`, `PreferencesDropdown`, `OverviewView`, `CountryView`, `Navbar`, `NavigationDrawer`. |
| **Workers & Server (`src/workers/`, `src/server/`, `server.ts`)** | `ethnicAtlasWorker.ts` (off-main-thread search indexing), `src/server/serverValidation.ts` (SSRF IPv4/IPv6 + DNS checks, Valibot validation), `src/server/runtimeHygiene.ts` (sliding-window rate limiter + Express JSON error handler), `server.ts` (`609 L`, Express SPA server + production SHA-256 CSP + `/api/*` proxies + `/docs` static mount + Vite middleware). | `AfriataExplorer` (Web Worker), Express backend (`npm run dev` / `npm start`). |

---

## Part 2: Detailed 10-Pillar Technical Audit

### Pillar 1 — Engineering, Type Safety, Code Resilience & Maintainability
- **Strict TypeScript Discipline**: `tsc --noEmit` passes with zero errors; zero `as any` or `@ts-ignore`/`@ts-expect-error` suppressions exist in `src/` production modules; `academicPdfExport.ts` uses typed `jsPDF` wrappers.
- **Modularization Achieved (Phases 1–3)**: `CountryView.tsx` (~64.3 KB) extracted `CountrySecondaryTabs.tsx` + `atlasCrossLinks.ts`; `NavigationDrawer.tsx` (~67.6 KB) extracted `navigationDrawerConfig.ts` and `SavedWorkspaceSection.tsx`; `HistoricalMapCurtainViewer.tsx` (~104.4 KB) extracted `PreColonialKingdomBeaconsLayer.tsx` and `CurtainSideBySideViewport.tsx`.
- **Remaining Phase 4+ Consolidation Targets**: `ArchivalImageViewer.tsx` (`121.6 KB`), `AfricanPortsMap.tsx` (`111.7 KB`), and `AfricanDevelopmentMasterReportView.tsx` (`87.7 KB`) remain candidates for incremental sub-panel extraction alongside a unified canvas pan/zoom/export controller hook.

### Pillar 2 — Security & Content Security Policy (CSP)
- **Production Express & Static CSP (`server.ts`, `vite.config.ts`)**: Computes exact SHA-256 hashes of inline `<script>` blocks in `dist/index.html` and `dist/docs/**/*.html`, enforcing `object-src 'none'`, `style-src 'self'`, `style-src-elem 'self'`, and `style-src-attr 'none'`.
- **Zero Static Inline Surface Styles**: All static regional and pillar surface backgrounds, badges, and swatches now use CSS/Tailwind tokens (`.bg-region-*-calm`, `REGION_SOLID_BADGE_CLASSES`, `ACCENT_SWATCH_CLASSES`, `tonal.badge.dot`) instead of static JSX `style` surface props. Runtime `style` props are confined to dynamic chart widths, SVG viewport transforms, and quantitative choropleth hex fills.
- **SSRF & SVG Sanitization (`serverValidation.ts`, `sanitizeSvg.ts`)**: `/api/ingest/test-connector` enforces HTTPS allowlists, `dns.lookup` private/reserved IPv4/IPv6 rejection, `redirect: 'error'`, JSON Content-Type validation, `1 MB` caps, and sliding-window rate limiting; inline SVGs run through `extractCspSafeSvg()` + Constructable Stylesheets (`useAdoptedCssStyleSheet.ts`).

### Pillar 3 — PWA, Workbox Precache & Offline Archive Pinning
- **Registration & Cache Hygiene (`src/main.tsx`, `vite.config.ts`)**: Development mode unregisters stale service workers and clears Workbox caches; production registers `sw.js` with prompt-driven `SKIP_WAITING`.
- **Deferred Research Assets & Parity Eviction (`offlineArchivePin.ts`)**: `OFFLINE_ARCHIVE_TIERS` covers `vectors`, `cartography` (including `atlanticMapGeometryData`, `m49Entities`, `historicalToponymsData`), and `scholarly` (including `africanLinguisticTypology`, `expandedIndicators`, `reportDoiConcordance`, `ethnicToCountryMap`). Unpinning uses multi-pattern `cachePatterns` matching so multi-JSON stores evict together from `deferred-atlas-data-cache`.

### Pillar 4 — Live API Pipeline, Resiliency & Data Ingestion
- **Transport Core (`src/utils/apiClient.ts`)**: Unifies `fetchWithTimeout`, `fetchWithTransientRetry` (bounded backoff on `429`/`503`), `isPermittedJsonContentType`, and `createCachedApiFetcher` (memory LRU + `BoundedStorageLru` + Valibot validation).
- **Lazy Asset Header Enforcement (`src/utils/lazyDataLoader.ts`)**: `createLazyAssetStore` validates `isPermittedJsonContentType` whenever HTTP headers specify `content-type`.

### Pillar 5 — Academic Standing, Provenance & Reproducibility
- **Automated Lexicon & SHA-256 Enforcement**: `npm run research:check` and `npm run research:integrity` pass with `0 errors, 0 warnings` across all tracked datasets in `research/datasets.json`.
- **Epistemic Transparency**: Observation status flags explicitly separate `'observed'`, `'estimated'`, `'forecast'`, and `'derived'`; live Crossref verification operates via `crossrefService.ts` and `DoiVerificationModal.tsx`.

### Pillar 6 — UI/UX, HTML, Modern CSS Baseline & Web Vitals
- **Modern CSS (`src/index.css`)**: Tailwind v4 scoped `@source` globs with `@source not` exclusions covering pure `.ts`/`.json` registries/configs (`navigationDrawerConfig.ts`, `atlanticMapGeometry.*`, `afriataExplorerMaps.ts`, etc.), `@starting-style` modal/popover transitions, `:popover-open` Top-Layer `AtlasSelect`, `html:has([data-dialog-open="true"])`, `@container dossier`, `content-visibility: auto`, `@supports (animation-timeline: scroll())`, and `optimize-tailwind-css-output` CSS deduplication.
- **WCAG 2.2 & Proportions (`docs/UNIVERSAL_AUDIT_SPECIFICATION.md`)**: Semantic landmarks, roving-tabindex `AtlasTabList`, keyboard pan/zoom (`Arrow`/`+`/`-`/`0`/`F`), `7/12` vs `5/12` (`2/3` vs `1/3`) split viewers, and zero-pill static metadata.

### Pillar 7 — Performance & Bundle Budget Headroom
- **Completed Budget Reclamation (Phases 2–3)**: Externalized non-SHA256-locked static catalogs (`expandedIndicators.json`, `reportDoiConcordance.json`, `atlasRawSupplementary.json`, `ethnicToCountryMap.json`) into `createLazyAssetStore` JSONs excluded via `workbox.globIgnores`, excluded internal reference docs (`FULL_TECHNICAL_AUDIT_AND_ROADMAP.md`, `FULL_APP_ARCHITECTURE_AND_COMPONENT_CATALOG.md`, `UNIVERSAL_AUDIT_SPECIFICATION.md`) from VitePress local search indexing in `docs/.vitepress/config.mts`, and converted static surface styles to shared CSS utilities.
- **Automated Enforcement (`perf/budget.json` & `perf/features.json`)**: Every release validates against `npm run perf:budget`, `npm run perf:features`, and `node scripts/offline-audit.mjs --check`.

### Pillar 8 — Audio & Multilingual / i18n Architecture
- **Hybrid Voice Engine (`afriataVoiceEngine.ts`)**: Combines precached Tier 1 `.mp3` clips (`public/audio/tongues/*.mp3`), runtime-cached Tier 2 proverbs (`audio/tongues/extended/*.mp3`), OS Web Speech prioritized for African BCP-47 tags, and a Web Audio pentatonic resonator.
- **Multilingual UI (`src/i18n/`)**: 15 lazy-loaded locale chunks (`i18n-<locale>`), RTL Arabic layout support with LTR `.font-mono` numeric preservation, deferred Arabic/Ethiopic `.woff2` fonts, and Valibot-validated `offlineSummaries.json` (`fr, ar, pt, am, ha, yo`).

### Pillar 9 — Feature Synergies & Deep-Link Routing
- **`urlRouting.ts` & `atlasCrossLinks.ts`**: Parameterized routing spans `#country/{ISO3}?tab=...`, `#pillars?country=...&pillar=...`, `#archival-cartography?tab=curtain|streamlines|kingdoms&kingdom=...`, `#ethnic-tree?group=...`, `#languages?lang=...`, `#slave-trade?subtab=...&port=...`, and `#blocs?bloc=...`, backed by shared `atlasCrossLinks.ts` resolvers across Country Dossiers and Thematic Pillars.

### Pillar 10 — Production, Static & Development Targets
- **Development (`npm run dev` via `tsx server.ts`)**: Mounts Vite middleware on port `3000`, guards `DISABLE_HMR=true` WebSockets cleanly, and unregisters Service Workers in `src/main.tsx`.
- **Production Full-Stack (`npm run build && npm start`)**: Serves compiled `dist/`, VitePress `dist/docs/`, and `/api/*` via `dist/server.cjs` with strict SHA-256 CSP and SSRF protections.
- **Static / GitHub Pages (`VITE_STATIC_ONLY=true`)**: Embeds CSP `<meta>` tags, ships `dist/404.html` + `dist/.nojekyll`, and switches connectors to CORS direct feeds.

---

## Part 3: Roadmap Status & Phase 4+ Priorities

All engineering waves enforce `AGENTS.md` Section 0 (surgical edits, deferred single-run verification, strict preservation of the 8 SHA-256 locked datasets, and optional user-triggered Playwright E2E).

### Phases 1–3 — Completed Baseline Cleanups, Headroom Reclamation & Cross-Links
1. **Reactivity, MIME Validation & Type Hygiene (Completed)**: Wired `useAtlasExtendedLoaded` + `useAtlasObservationRevision` in `CountrySecondaryTabs.tsx`, added `isPermittedJsonContentType` to `lazyDataLoader.ts`, and eliminated `eslint-disable` casts in `academicPdfExport.ts`.
2. **Offline Archive Parity & Eviction (Completed)**: Synchronized `atlanticMapGeometryData`, `m49Entities`, `historicalToponymsData`, and `africanLinguisticTypology` in `OFFLINE_ARCHIVE_TIERS` and implemented multi-pattern `cachePatterns` eviction across `deferred-atlas-data-cache`.
3. **JS/CSS Budget Reclamation & CSP Surface Cleanup (Completed)**: Externalized `expandedIndicators.json`, `reportDoiConcordance.json`, `atlasRawSupplementary.json`, and `ethnicToCountryMap.json` to `createLazyAssetStore`; excluded internal docs from VitePress local search `_render`; expanded `@source not` in `src/index.css`; and replaced static JSX `style` surface props across views and regional components with `.bg-region-*-calm` / tonal CSS classes.
4. **Modularization, URL Routing & Cross-View Links (Completed)**: Extracted `navigationDrawerConfig.ts` + `SavedWorkspaceSection.tsx` (`NavigationDrawer.tsx`), `PreColonialKingdomBeaconsLayer.tsx` + `CurtainSideBySideViewport.tsx` (`HistoricalMapCurtainViewer.tsx`), and `atlasCrossLinks.ts`; added `?tab=curtain|streamlines|kingdoms` URL routing in `urlRouting.ts` and Vitest coverage in `src/__tests__/waveD.test.tsx`.

### Phase 4+ — Next Architectural Refinements
1. **Unified Viewport Controller Hook**: Consolidate keyboard/wheel/touch pan/zoom state across `ArchivalImageViewer.tsx`, `HistoricalMapCurtainViewer.tsx`, and `AfricanPortsMap.tsx`.
2. **Secondary Component Decomposition**: Extract sub-panels from `ArchivalImageViewer.tsx`, `AfricanPortsMap.tsx`, and `AfricanDevelopmentMasterReportView.tsx` preserving dual named + default exports.
3. **Expanded Offline Summaries Coverage**: Gradually extend `offlineSummaries.json` beyond the initial 6 translated locales as precache headroom allows.
4. **Final Single-Pass Verification Protocol**:
```bash
npm run build && npm run lint && npm run test:unit && npm run perf:budget && npm run perf:features && node scripts/offline-audit.mjs --check && npm run research:check && npm run research:integrity
```
