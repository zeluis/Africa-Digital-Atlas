# AFRIATA UNIVERSAL STYLE GUIDE & LIVING ARCHITECTURAL MONOGRAPH
**The Visual Design System, Cartographic Geodesy, Information Density & Technical Constitution of the Africa Data Atlas**

*Under the scientific direction and cartographic curation of **ZéLuis F. Correia***  
*Observatory Edition: 2026.2 • Updated 2026-12-23*

---

## 🏛️ SECTION I: INSTITUTIONAL MISSION & INTELLECTUAL PROPERTY CHARTER

### 1.1 Institutional Identity & Purpose
**Afriata** is an independent, non-partisan cartographic and econometric research observatory founded by **ZéLuis F. Correia**. The **Africa Data Atlas** serves as a digital public good and scientific synthesis platform bridging the gap between fragmented multilateral statistics, deep ancestral phylogenetic lineages, historical trade extractions, and contemporary geopolitical transformations across all 54 sovereign African nations.

### 1.2 Dual Licensing & Creative Assets Authorship
The Africa Data Atlas applies explicit dual licensing at its repository root (`LICENSE-CODE` and `LICENSE-ASSETS`):

> **AUTHORSHIP & DUAL-LICENSING DECLARATION**  
> **ZéLuis F. Correia is the author of all SVG maps and the Ethnic Tree Visualization and SVG. Unless stated otherwise, all graphics and visualizations have the same author.**  
> 
> *The $5796 \times 5867$ High-Precision Vector Continental Map (`africa-final.svg` / `AfricaMapFinalLayer.tsx`), the 1,017 Admin-1 provincial subdivision boundaries, the Geodesic SIDS Coordinate Callout Arrays, and the Ethnic Tree Visualization and SVG (`AfriataExplorer.tsx` / `authenticEthnicTreeSvg.ts`) are licensed under **Creative Commons Attribution 4.0 International (CC BY 4.0)** (`LICENSE-ASSETS`). Application source code is licensed under the **MIT License** (`LICENSE-CODE`).*

#### License Terms & Attribution:
- **Creative Assets (`LICENSE-ASSETS` — CC BY 4.0)**: You are free to share and adapt the SVG maps, Ethnic Tree Visualization and SVG, and graphics for any purpose, provided you give appropriate credit to **ZéLuis F. Correia**, link to the CC BY 4.0 license, and indicate if changes were made.
- **Required Attribution**:  
  `"Cartographic visualization by ZéLuis F. Correia (Afriata: Africa Data Atlas, CC BY 4.0, https://doi.org/10.6084/m9.figshare.34065711)."`
- **Source Code (`LICENSE-CODE` — MIT License)**: The software codebase is released under the standard MIT License (`Copyright (c) 2026 ZéLuis F. Correia`).

---

## 🎨 SECTION II: VISUAL CONSTITUTION & JAPANDI-SAHEL DESIGN SYSTEM

### 2.1 Aesthetic Philosophy & Color Blending
The visual architecture of Afriata departs from generic SaaS templates and floating glassmorphism. Instead, it adopts a **Japandi-Sahel Synthesis**—blending Japanese minimalism (*wabi-sabi*, optical breathing room, respect for negative space) with Scandinavian functionalism (*lagom*, ergonomic typography) and warm, dignified African earthen pigmentations. Calm regional tinting and hover surfaces use declarative CSS custom-property tokens and static utility classes (`.bg-region-*-calm`, `getRegionCalmClass`, `tonal.badge.dot`, `REGION_SOLID_BADGE_CLASSES`, `ACCENT_SWATCH_CLASSES`) rather than static inline JSX `style` props, ensuring strict `style-src-attr 'none'` CSP compatibility.

### 2.2 Color Constellation & Curated Palettes

#### Canvas Foundations:
- **Museum Light Canvas (Primary Default)**: `#FBFBF9` (`html.light` active `--bg-primary`) over `#F6F4EE` warm parchment (`:root`)
- **Obsidian Dark Canvas**: `#0F1218` (`html.dark` `--bg-primary`, avoids pure `#000000`)
- **Card & Surface Background (Light)**: `#FFFFFF` with strong border `--border-strong: #C8C2B3`
- **Card & Surface Background (Dark)**: `#181D26` with $+5.5\%$ lightness elevation and `--border-strong: #3D475C`

#### Curated African Tonal Accents:
- **Terracotta & Sahel Ochre**: `#D97706` / `#E67E48` (Primary brand accent, energetic lineages)
- **Nile Silt & Botanical Sage**: `#059669` / `#10B981` (Macroeconomic growth, ecological resilience)
- **Saharan Indigo & Maritime Azure**: `#0284C7` / `#2563EB` (Hydrography, ocean winds, trade flows)
- **Kigali Amethyst**: `#7C3AED` / `#9333EA` (Governance, rule of law, institutional integrity)
- **Bight Coral**: `#E11D48` / `#F43F5E` (Historical extraction, demographic stress, vulnerability)

#### United Nations M49 Geoscheme Cartographic Scale (`src/data/unGeoschemeColors.ts`):
The 5 African macro-regions anchor both schematic region layers (`unBaseColor`) and accessible UI hover surfaces (`warmAccent` paired with `.bg-region-*-calm` CSS classes over `--region-*-calm` tokens):
- **Northern Africa (`M49 015`)**: Royal Blue `#1802FF` (UI Warm Accent `#4B5EFC`)
- **Western Africa (`M49 011`)**: Emerald Green `#00FF00` (UI Warm Accent `#22C55E`)
- **Central Africa (`M49 017`)**: Magenta `#FF00FE` (UI Warm Accent `#FF55FE`)
- **Eastern Africa (`M49 014`)**: Rift Ochre `#FFA500` (UI Warm Accent `#FFA500`)
- **Southern Africa (`M49 018`)**: Crimson `#FF0A0A` (UI Warm Accent `#FF4D4D`)

### 2.3 Self-Hosted Variable Typography & Multilingual Script Support (`src/fonts.css` & `src/index.css`)
Rather than making external third-party font CDN requests at startup, the platform bundles self-hosted, Latin/Latin-Extended/Yoruba-Igbo (`U+1EA0-1EF9`) subsetted variable WOFF2 files paired with Workbox-cached script extensions:
- **Display Typography (Dossiers & Titles)**: *Noto Serif Display Variable* & *Plus Jakarta Sans Variable* (`font-extrabold tracking-tight`, `text-wrap: balance`)
- **Body Text & Analytical Prose**: *Plus Jakarta Sans Variable* & *Noto Serif Variable* (active in Editorial prose and `.editorial-reading-lane`, `text-wrap: pretty`)
- **Technical Metrics & Econometric Tables**: *JetBrains Mono* (`font-mono tabular-nums tracking-wider`)
- **Deferred Regional Script Extensions** (split into separate WOFF2 chunks cached by `locale-fonts-cache` on demand):
  - Arabic (Maghreb, Egypt, Sudan, RTL layout): *Noto Sans Arabic* (`U+0600-06FF`, `U+0750-077F`, `U+08A0-08FF`, `U+FB50-FDFF`, `U+FE70-FEFF`)
  - Ge'ez (Amharic, Tigrinya): *Noto Sans Ethiopic* (`U+1200-137F`)

### 2.4 Ergonomic Information Density System (`DensityContext.tsx` & `src/index.css`)
A persistent header control (`PreferencesDropdown` -> `localStorage` `atlas_density`) switches `html.density-{standard|analytical|editorial}` and drives CSS custom-property scales across `.density-section`, `.density-grid`, `.density-card`, `.density-card-sm`, `.density-kpi`, `.density-row`, `.density-matrix-cell`, and `.density-prose` containers on all primary views, inspector drawers, mosaic matrices, and monographs:

| Token / Property | Analytical (`html.density-analytical`) | Standard (`:root` Default) | Editorial (`html.density-editorial`) |
| :--- | :--- | :--- | :--- |
| `--density-section-gap` | `0.95rem` | `1.5rem` | `2.25rem` |
| `--density-grid-gap` | `0.625rem` | `1.25rem` | `1.75rem` |
| `--density-card-pad` / `-sm` | `0.875rem` / `0.7rem` | `1.25rem` / `0.95rem` | `1.75rem` / `1.35rem` |
| `--density-table-py` / `-px` | `0.4rem` / `0.7rem` | `0.75rem` / `1rem` | `0.9rem` / `1.25rem` |
| Table Cell / Matrix Font Size | `0.76rem` | Inherited (`0.875rem`) | `0.925rem` |
| `--density-prose-size` / leading | `0.845rem` / `1.52` | `0.9375rem` / `1.7` | `1.0625rem` / `1.88` (*Noto Serif Variable*) |
| `.editorial-reading-lane` | `max-width: 72ch` · `line-height: 1.58` | Balanced width · `1.72` | `max-width: 62ch` · `line-height: 1.92` |

---

## 🗺️ SECTION III: CARTOGRAPHIC ENGINES & GEODETIC SPECIFICATIONS

### 3.1 The $5796 \times 5867$ High-Precision Vector Engine
- **Source Baseline**: `africa-final.svg` streaming into `AfricaMapFinalLayer.tsx`.
- **Coordinate Space**: Exact Cartesian bounding box of `0 0 5796 5867`.
- **Sub-National Granularity**: 1,017 Admin-1 provincial, state, and regional internal boundary paths.
- **Hairline Precision Standards**:
  - Coastlines and national boundaries: `2.8px` to `4.5px` active stroke weight.
  - Admin-1 provincial subdivisions: `0.4px` (inactive) to `1.2px` (active) hairline stroke width.
  - Prime Meridian ($0^\circ$), Equator ($0^\circ$), Tropic of Cancer ($23.4^\circ\text{ N}$), and Tropic of Capricorn ($23.4^\circ\text{S}$): `0.8px` to `1.6px` dashed hairline stroke width.
- **SIDS Geodesic Anchors**: Small Island Developing States (Cabo Verde, São Tomé and Príncipe, Comoros, Mauritius, Seychelles) feature enlarged, high-contrast target reticles guaranteeing accessible clicks on all screen sizes.

### 3.2 Gesture & Scroll-Isolation Protocol (Deep Scrutiny Engine)
To prevent accidental outer window scrolling during cartographic or archival examination:
- **Non-Passive Wheel Interception**: Replaces passive defaults with strict native `{ passive: false }` listeners on `containerRef`, intercepting `e.preventDefault()` and `e.stopPropagation()`. When the mouse/pointer is over an image or map canvas, wheel motion **only** adjusts zoom ($1.00\times$ to $5.00\times$) and pan coordinates.
- **Touch-Action Isolation**: Viewport canvases enforce `touch-action: none` (`touch-none`). Continuous two-finger Euclidean distance calculates pinch-to-zoom ratios, eliminating mobile page bounces and pull-to-refresh conflicts.
- **Boundary Clamping on Drawers**: Academic citation drawers and notarial panels enforce `overscroll-behavior: contain` (`overscroll-contain`), preventing scroll chaining to the parent document when reaching boundary edges.

### 3.3 Historical Cartography, Ocean Currents & Monsoon Winds
- **Interactive Split-Screen Curtain Slider & Kingdom Beacons (`HistoricalMapCurtainViewer.tsx`, `CurtainSideBySideViewport.tsx`, `PreColonialKingdomBeaconsLayer.tsx`)**: Compares historical antique maps (Vincenzo Coronelli 1688, Guillaume Delisle 1707, Rigobert Bonne 1780, John Tallis 1851) against modern sovereign borders alongside interactive pre-colonial polity layers and URL-persisted `?tab=curtain|streamlines|kingdoms` navigation.
- **Real-Time Ocean Vector Fields**: 60 FPS HTML5 canvas particle simulation illustrating the 8 primary maritime currents (*Canary*, *Guinea*, *Benguela*, *Agulhas*, *Mozambique*, *Somali*, *South Equatorial*, *North Equatorial*).
- **Quarterly Monsoon Regimes**: Seasonal toggles (**Q1**, **Q2**, **Q3**, **Q4**) illustrating the historical Indian Ocean dhow trade between the Swahili Coast, the Arabian Peninsula, and Gujarat.

---

## 🏛️ SECTION IV: ASSET INVENTORY & INSTITUTIONAL EMBLEM CATALOG

### 4.1 Scalable Pure SVG Institutional Emblems
All multilateral emblems are embedded as mathematical inline vector components (`OrganizationLogo.tsx`). They require **zero external HTTP network requests**, feature **infinite crispness on Retina displays**, and support CSS dynamic color cascading (`currentColor`):

1. **World Bank Group (WBG)**: Dual meridian hemispheres ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:World_Bank_Group_logo.svg))
2. **United Nations (UN)**: Polar azimuthal projection with olive laurel wreath ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Emblem_of_the_United_Nations.svg))
3. **UNESCO**: Classical hexastyle temple portico ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:UNESCO_logo.svg))
4. **International Monetary Fund (IMF)**: Twin latitude hemispheres in blue crest ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:International_Monetary_Fund_logo.svg))
5. **African Union (AU)**: Gold continental silhouette with 54 green rays and palm wreath ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Emblem_of_the_African_Union.svg))
6. **African Development Bank (AfDB)**: Continental silhouette within triangular vault ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:African_Development_Bank_logo.svg))
7. **AfCFTA Secretariat**: Interlocking pan-African flow rings (Red, Gold, Green) ([Official Portal](https://au-afcfta.org/))
8. **World Health Organization (WHO)**: Rod of Asclepius with coiled serpent in UN laurel ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Flag_of_the_World_Health_Organization.svg))
9. **Food & Agriculture Organization (FAO)**: Wheat stalk over global meridian net ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:FAO_logo.svg))
10. **Freedom House (FH)**: Torch of Liberty & typographic plinth ([Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Freedom_House_logo.svg))
11. **ECOWAS, EAC, SADC, COMESA**: Curated seals of the 8 African Union Recognized RECs.

### 4.2 Archival Iconography & Castas Series (1,252 Visual Plates)
- **1,220 Middle Passage Illustrations**: Naval architectural plans of slave ships (e.g., *Brookes* 1788), plantation manifests, court documents, and insurrection portraits.
- **32 Colonial Castas Paintings**: Masterworks by Miguel Cabrera, Andrés de Islas, and José de Páez from the *Museo Nacional del Virreinato*, cataloging the 18th-century *Pintura de Castas* genre conventions depicting racial classifications in colonial New Spain and the Hispanic Atlantic.

---

## 📊 SECTION V: MULTILATERAL DATA ARCHITECTURE & API REPOSITORY

### 5.1 The 17 Multilateral & Specialized Connectors
The platform harmonizes curated snapshot datasets with on-demand API handshake checks across 17 international institutions and knowledge platforms (`src/data/externalApisIngestion.json`):
1. **Freedom House (`FH_FIW`)**: Political rights (0–40) and civil liberties (0–60).
2. **World Bank WGI (`WGI`)**: Six aggregate governance dimensions (Rule of Law, Control of Corruption, Government Effectiveness, Voice, Stability, Regulatory Quality).
3. **Africa Integrity Indicators (`AII`)**: Judicial autonomy, public procurement transparency, anti-corruption enforcement.
4. **World Bank Gender Statistics (`Gender Stats`)**: Women, Business & the Law (WBL), female labor participation, parliamentary seats.
5. **World Bank Group Corporate Scorecard (`WBG Scorecard`)**: Climate-resilient services, private capital mobilized, jobs supported.
6. **Gender & Social Accountability Platform (`GSAP`)**: Citizen engagement, community health oversight, grievance redress.
7. **Social Protection & Labor Database (`SPID`)**: Social safety net coverage, active labor market programs, cash transfers.
8. **WHO Global Health Observatory (`GHO`)**: Universal Health Coverage (UHC), physician/nursing density, NCD and malaria rates.
9. **UNESCO Institute for Statistics (`UNESCO`)**: Learning poverty, primary out-of-school rates, STEM graduation, pupil-teacher ratios.
10. **Poverty & Inequality Platform (`PIP`)**: International $2.15 / $3.65 / $6.85 PPP poverty headcounts, poverty gap, Palma ratio.
11. **Atlas of Social Protection (`ASPIRE`)**: Social assistance adequacy, poorest-quintile targeting, social insurance coverage.
12. **International Debt Statistics (`IDS`)**: PPG external debt stocks, debt service-to-exports, concessional creditor share.
13. **UN Comtrade Database (`UN Comtrade`)**: Intra-African AfCFTA trade flows, agricultural balance, high-tech exports, diversification.
14. **IMF World Economic Outlook (`IMF WEO`)**: Real GDP growth forecasts, general government gross debt, current account balance, CPI inflation.
15. **Country Policy & Institutional Assessment (`WB CPIA`)**: Economic management, structural policies, social inclusion, public sector ratings (1–6).
16. **World Bank Climate CCKP (`WB Climate`)**: CMIP6 temperature anomalies, precipitation variability, ND-GAIN vulnerability, renewables.
17. **Africa Knowledge Platform (`EC JRC AKP`)**: European Commission JRC & AU 241-dataset spatial and statistical registry.

### 5.2 Deterministic Cryptographic Immutability
- **SHA-256 Verification Engine**: Each of the 8 tracked datasets has a published SHA-256 checksum computed at build time (`research/datasets.json`) so users can confirm their copy matches the release via the Web Crypto API verifier in `ProvenanceQualityView`.
- **Imputation & Status Transparency**: Every observation explicitly flags its status (`observed`, `estimated`, `forecast`, or `derived`), with back-filled or derived rules recorded in `notes`.

---

## 🔒 SECTION VI: ZERO-SURVEILLANCE PRIVACY & FAIR SCHOLARLY CHARTER

### 6.1 Privacy, Browser Sovereignty & Security Hardening
- **Zero Third-Party Telemetry**: 100% free of advertising cookies, analytics trackers, or cross-site fingerprinting algorithms.
- **Full GDPR & AU Malabo Convention Compliance**: Users enjoy the **Right to Erasure (Art. 17)** via the client-side `localStorage` & CacheStorage inspector in `PrivacySectionView.tsx`.
- **Stateless Audio Pipeline**: Audio narration prioritizes curated local MP3 clips (`public/audio/tongues/`), local Web Speech synthesis, and transient in-memory synthesis without server disk retention.
- **Server & SVG Security (`server.ts` + `sanitizeSvg.ts`)**: Dynamic CSP SHA-256 script hashes in production, SSRF IP/DNS/redirect validation on connector probes, per-IP rate limiting, and `DOMParser`-based SVG XSS sanitization.

### 6.2 Standardized Academic Citations
When citing the Africa Data Atlas, its cartographic layers, or econometric working papers (also see [`CITATION.cff`](https://github.com/zeluis/Africa-Digital-Atlas/blob/main/CITATION.cff)):

#### APA 7th Edition:
> Correia, Z. F. (2026). *Africa Data Atlas & Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows*. Afriata. https://doi.org/10.6084/m9.figshare.34065711 (ORCID: https://orcid.org/0000-0001-9421-6555)

#### Chicago 17th Edition (Author-Date):
> Correia, ZéLuis F. 2026. *Africa Data Atlas & Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows*. Afriata. https://doi.org/10.6084/m9.figshare.34065711 (ORCID: https://orcid.org/0000-0001-9421-6555).

#### Academic BibTeX Entry:
```bibtex
@software{correia_africa_atlas_2026,
  author       = {Correia, Z{\'e}Luis F.},
  title        = {Africa Data Atlas \& Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows},
  year         = {2026},
  publisher    = {Afriata},
  doi          = {10.6084/m9.figshare.34065711},
  url          = {https://doi.org/10.6084/m9.figshare.34065711},
  note         = {Repository: https://github.com/zeluis/Africa-Digital-Atlas; ORCID: 0000-0001-9421-6555}
}
```

---

## 🏛️ SECTION VII: THE UNIVERSAL AUDIT & INTERACTION SPECIFICATION

The platform enforces a five-pillar engineering constitution codified in [`docs/UNIVERSAL_AUDIT_SPECIFICATION.md`](./UNIVERSAL_AUDIT_SPECIFICATION.md):

1. **Semantic HTML, Accessible Primitives & WCAG 2.2**: Mandatory semantic landmarks (`<section>`, `<header>`, `<aside>`, `<main>`), `AtlasDialog` (scroll-locked via `html:has([data-dialog-open="true"])`), `AtlasTabList` (`role="tablist"` / roving focus), `AtlasSelect` (`popover="auto"` Top-Layer + Floating UI), `ChartAccessibleTable`, universal keyboard cartographic controls (Arrow keys, `+`/`-`, `0`, `F`), high-contrast 2px `:focus-visible` rings, `.min-touch-target` ($\ge 44\text{px}$), and `@media (prefers-reduced-motion: reduce)`.
2. **Spatial Math & Information Density**: Strict split ratios (`w-full lg:w-7/12 xl:w-2/3` vs. `w-full lg:w-5/12 xl:w-1/3`), dynamic collision-free minimaps (`bottom-[102px]` vs. `bottom-4`), container queries (`@container dossier`), `.hide-app-footer` on full-bleed GIS workspaces, and 3 persistent Information Density presets (`standard`, `analytical`, `editorial`).
3. **Web Vitals & Modern CSS Baseline**: CLS < 0.02 via blocking theme hydration + self-hosted variable fonts (`src/fonts.css`) + `scrollbar-gutter: stable`; LCP < 1.2s via `.cv-auto` (`content-visibility: auto`), lazy data chunks, and `decoding="async"`; `@starting-style`, `interpolate-size: allow-keywords`, `::view-transition-*`, and `color-mix(in oklch, ...)`; INP < 100ms via `{ passive: false }` wheel isolation and `requestAnimationFrame`.
4. **Typographic Pairings & Anti-Slop Discipline**: Self-hosted `Noto Serif Display Variable`, `Plus Jakarta Sans Variable` / `Noto Serif Variable`, and `JetBrains Mono`. Zero-Pill rule for static metadata (`·` interpuncts); human editorial numbering (`01. Overview`).
5. **Color Fidelity & Build Guardrails**: WCAG AAA primary ink contrast, paired light/dark mode parity across climate and onboarding modules, UN M49 / `africa-final.svg` hex fidelity, zero static inline `style` surface attributes (`style-src-attr 'none'`), keyboard `focus-within:ring-2` / `focus-visible:ring-2` and `aria-label` parity across search docks, modal inputs, icon-only buttons, native `<button type="button">` dual-entry cards in `OnboardingEntryScreen`, clickable non-button controls, and `44` SVG `<g>` hotspot templates via shared `svgButtonProps` / `regionalHubGroupProps` (`24` regional hub nodes + `5` thematic pin layers + `PreColonialKingdomBeaconsLayer` + `ThematicOverlaysLayer` `5x` + `TradeCorridorParticleCanvas` `1x` + `UnescoHeritageMapLayer` `1x` + `EthnicTreeCanvas` `2x` + `EthnicTreeCountryBranches` `1x` + `MolecularMigrationOverlay` `1x` + `OceanCurrentParticleCanvas` `1x` + `ActualSvgOverlayViewer` `1x` + conditional `CartographicCartouche` `1x`), unambiguous global `:focus-visible` amber rings across interactive SVG hotspots (nested `PortsMapBeaconLayer` double tab stop removed and redundant `outline-none` dropped from `AfricaMapFinalLayer` sovereign `<g>` and `5` SVG hotspot layers), hash back/forward navigation across tabs, subtabs, sub-panels (`CompareView`, `ProvenanceQualityView`, `EthnicTreeOfLifeView`, `LanguagesView`, `HeritageView`, `ExploreView` screener filters, `RegionalView`, and `IconographyView` tab/col/lang/view, incl. Wave 78 bare-URL Back-button resets on archival/language/heritage entity IDs, Wave 79 bare `#compare` `countries` reset + composite `modal:reportId` history pushes, and Wave 80 archival curtain hash-sync guard/`modal`+`report` preservation + Back/Forward stale `report` payload clearing), and all `12` URL-addressable modals (`?modal=...` via `VALID_APP_MODALS`, incl. report-scoped `?modal=citePublication&report=<id>` and `?modal=doiVerification&report=<id>` via `isReportScopedModal`, plus Wave 81–85 `DoiVerificationModal` `initialReportId` highlight/scroll/focus + Back-to-unscoped `focusedTargetRef` reset, `AtlasDialog` `activeDialogStack.length === 0` `restoreFocus` guard, `CompareCountrySelectorModal` `initialFocusRef` search input routing replacing bare HTML `autoFocus`, and `PreferencesDropdown` redundant `restoreFocusRef` cleanup), SVG-safe `transform-box: fill-box; transform-origin: center;` across `migrationBeaconPulse`, `.migration-node-core`, and `7` additional SVG CSS `scale`/`rotate` sites with `prefers-reduced-motion` support, synchronous `useLayoutEffect` Constructable Stylesheet adoption + `isSvgReady` opacity crossfade on raw SVG views (`AfriataExplorer`, `ActualSvgOverlayViewer`), and automated verification (`npm run lint` with single-pass `scripts/typecheck-strict.mjs`, `8` allowlisted; `npm run test:unit` — `13` suites / `279` tests; `node scripts/i18n-audit.mjs` — `15` locales / `2,361` UI keys / `editorial: 3,089` / `15 × 54` `offlineCountryBriefs`; `npm run perf:budget` — Wave 101 verified `dist/assets/*.js = 4,589,543 B` / **`129,049 B` (`126.02 KiB`) headroom** across `217` files, `dist/assets/*.css = 261,401 B` across `6` files, `3` emitted `.md` assets = `52,301 B`, `totalJsRawMB 4.4 / 4.6` / `startupJsGzipKB 147 / 154.4` / `entryRawKB 128 / 133.4` / `cssRawKB 234 / 244.7`; `npm run perf:features` — `21` views / `61` lazy imports / `38` export functions / `15` languages; and `node scripts/offline-audit.mjs --check` — `233/233` precached app files, **`276` raw = `276` unique** Workbox precache entries, `6.2 MB` storage, `2.3 MB` first-visit transfer, `160` deferred JSONs at `12.3 MB`, **`134` local app images at `8.8 MB`** + `1` excluded `dist/docs/` VitePress image, `scholar.google.com` intentionally uncached as outbound search links).

---

*Curated by ZéLuis F. Correia • Afriata Cartographic & Econometric Observatory • Updated 2027-01-01*
