# AFRIATA UNIVERSAL STYLE GUIDE & LIVING ARCHITECTURAL MONOGRAPH
**The Sovereign Design System, Cartographic Geodesy, and Technical Architecture of the Africa Data Atlas**

*Under the scientific direction and cartographic curation of **ZéLuis F. Correia***  
*Observatory Edition: 2026.1 • Updated 2026-11-18*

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

### 2.1 Aesthetic Philosophy
The visual architecture of Afriata departs from generic tech-startup conventions ("AI slop", neon purple gradients, floating glassmorphism). Instead, it adopts a **Japandi-Sahel Synthesis**—blending Japanese minimalism (*wabi-sabi*, optical breathing room, respect for negative space) with Scandinavian functionalism (*lagom*, ergonomic typography) and warm, dignified African earthen pigmentations.

### 2.2 Color Constellation & Curated Palettes

#### Canvas Foundations:
- **Museum Light Canvas (Primary Default)**: `#FBFBF9` (`html.light` active `--bg-primary`) over `#F6F4EE` warm parchment (`:root`)
- **Obsidian Dark Canvas**: `#0F1218` (`html.dark` `--bg-primary`, strictly avoids harsh `#000000`)
- **Card & Surface Background (Light)**: `#FFFFFF` with strong border `--border-strong: #C8C2B3`
- **Card & Surface Background (Dark)**: `#181D26` with $+5.5\%$ lightness elevation and `--border-strong: #3D475C`

#### Curated African Tonal Accents:
- **Terracotta & Sahel Ochre**: `#D97706` / `#E67E48` (Primary brand accent, energetic lineages)
- **Nile Silt & Botanical Sage**: `#059669` / `#10B981` (Macroeconomic growth, ecological resilience)
- **Saharan Indigo & Maritime Azure**: `#0284C7` / `#2563EB` (Hydrography, ocean winds, trade flows)
- **Kigali Amethyst**: `#7C3AED` / `#9333EA` (Governance, rule of law, institutional integrity)
- **Bight Coral**: `#E11D48` / `#F43F5E` (Historical extraction, demographic stress, vulnerability)

#### United Nations M49 Geoscheme Cartographic Scale (`src/data/unGeoschemeColors.ts`):
The 5 African macro-regions anchor both schematic region layers (`unBaseColor`) and accessible UI hover surfaces (`warmAccent`):
- **Northern Africa (`M49 015`)**: Royal Blue `#1802FF` (UI Warm Accent `#4B5EFC`)
- **Western Africa (`M49 011`)**: Emerald Green `#00FF00` (UI Warm Accent `#22C55E`)
- **Central Africa (`M49 017`)**: Magenta `#FF00FE` (UI Warm Accent `#FF55FE`)
- **Eastern Africa (`M49 014`)**: Rift Ochre `#FFA500` (UI Warm Accent `#FFA500`)
- **Southern Africa (`M49 018`)**: Crimson `#FF0A0A` (UI Warm Accent `#FF4D4D`)

### 2.3 Typographic Hierarchy (`src/fonts.css` & `src/index.css`)
The platform employs a self-hosted multi-script variable font pairing designed for legibility across Latin, Latin-Extended (Yoruba/Igbo underdots), Ge'ez, and Arabic alphabets:
- **Display Typography (Dossiers & Titles)**: *Noto Serif Display Variable* & *Plus Jakarta Sans Variable* (`font-extrabold tracking-tight`)
- **Body Text & Analytical Prose**: *Plus Jakarta Sans Variable* & *Noto Serif Variable* (`editorial-reading-lane`)
- **Technical Metrics & Econometric Tables**: *JetBrains Mono* (`font-mono tabular-nums tracking-wider`)
- **Non-Latin Script Extensions**:
  - Arabic (Maghreb, Egypt, Sudan): *Noto Sans Arabic*
  - Ge'ez (Amharic, Tigrinya): *Noto Sans Ethiopic*

### 2.4 Ergonomic Density Switching (3 Viewport Modes)
A persistent UI toggle (`html.density-analytical`, default, `html.density-editorial`) adapts spatial density to hardware context:
- **Analytical (`density-analytical`)**: Compact table row padding (`padding-block: 0.4rem`), `0.78rem` tabular cells, and `1.62` line-height in `.editorial-reading-lane` (`max-width: 72ch`) for multi-monitor econometric audits.
- **Standard (Default)**: Balanced optical padding (`16px` gutters) for desktop and laptop reading.
- **Editorial (`density-editorial`)**: Generous table padding (`padding-block: 0.85rem`), `1.92` line-height in `.editorial-reading-lane` (`max-width: 62ch`), and enlarged touch targets for longform reading, tablets, and presentations.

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
- **SIDS Geodesic Anchors**: Small Island Developing States (Cabo Verde, São Tomé and Príncipe, Comoros, Mauritius, Seychelles) feature enlarged, high-contrast target reticles guaranteeing accessibility on all screen sizes.

### 3.2 Gesture & Scroll-Isolation Protocol (Deep Scrutiny Engine)
To prevent accidental outer window scrolling during cartographic or archival examination:
- **Non-Passive Wheel Interception**: Replaces passive defaults with strict native `{ passive: false }` listeners on `containerRef`, intercepting `e.preventDefault()` and `e.stopPropagation()`. When the mouse/pointer is over an image or map canvas, wheel motion **only** adjusts zoom ($1.00\times$ to $5.00\times$) and pan coordinates.
- **Touch-Action Isolation**: Viewport canvases enforce `touch-action: none` (`touch-none`). Continuous two-finger Euclidean distance calculates pinch-to-zoom ratios, eliminating mobile page bounces and pull-to-refresh conflicts.
- **Boundary Clamping on Drawers**: Academic citation drawers and notarial panels enforce `overscroll-behavior: contain` (`overscroll-contain`), preventing scroll chaining to the parent document when reaching boundary edges.

### 3.3 Historical Cartography, Ocean Currents & Monsoon Winds
- **Interactive Split-Screen Curtain Slider**: Compares historical antique maps (Vincenzo Coronelli 1688, Guillaume Delisle 1707, Rigobert Bonne 1780, John Tallis 1851) against modern sovereign borders.
- **Real-Time Ocean Vector Fields**: 60 FPS HTML5 canvas particle simulation illustrating the 8 primary maritime currents (*Canary*, *Guinea*, *Benguela*, *Agulhas*, *Mozambique*, *Somali*, *South Equatorial*, *North Equatorial*).
- **Quarterly Monsoon Regimes**: Seasonal toggles (**Q1**, **Q2**, **Q3**, **Q4**) illustrating the historical Indian Ocean dhow trade between the Swahili Coast, the Arabian Peninsula, and Gujarat.

---

## 🏛️ SECTION IV: ASSET INVENTORY & INSTITUTIONAL EMBLEM CATALOG

### 4.1 Scalable Pure SVG Institutional Emblems
All multilateral emblems are embedded as mathematical inline vector components. They require **zero external HTTP network requests**, feature **infinite sharpness on Retina displays**, and support CSS dynamic color cascading (`currentColor`):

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
- **SHA-256 Verification Engine**: Each foundational dataset has a published SHA-256 checksum computed at build time so you can confirm your copy matches the release via the Web Crypto API verifier in the Methodology & Provenance Dossier.
- **Imputation & Status Transparency**: Every observation explicitly flags its status (`observed`, `estimated`, `forecast`, or `derived`), with back-filled or derived rules recorded in `notes`.

---

## 🔒 SECTION VI: ZERO-SURVEILLANCE PRIVACY & FAIR SCHOLARLY CHARTER

### 6.1 Privacy & Sovereign Data Governance
- **Zero Third-Party Telemetry**: 100% free of advertising cookies, Google Analytics, Facebook tracking pixels, or cross-site fingerprinting algorithms.
- **Full GDPR & AU Malabo Convention Compliance**: Users enjoy the absolute **Right to Erasure (Art. 17)** via an interactive client-side `localStorage` inspector that audits and wipes all locally stored preferences in a single click.
- **Stateless Neural Audio Pipeline**: Text-to-speech audio executes through the client's native Web Speech API or transient in-memory buffers; zero voice recordings or acoustic fingerprints are stored on remote disks.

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

## 🏛️ SECTION VII: THE UNIVERSAL AUDIT & QUALITY SPECIFICATION

The platform enforces a binding, five-pillar engineering and design constitution codified in [`docs/UNIVERSAL_AUDIT_SPECIFICATION.md`](./UNIVERSAL_AUDIT_SPECIFICATION.md):

1. **Semantic HTML & WCAG 2.2 AAA/AA**: Mandatory semantic landmarks (`<section>`, `<header>`, `<aside>`, `<main>`), full ARIA tablist/tab/tabpanel attributes on all tabbed systems, universal keyboard cartographic controls (Arrow keys for panning, `+`/`-` zoom, `0` reset, `F` fullscreen), high-contrast `:focus-visible` rings (2px offset), and `@media (prefers-reduced-motion: reduce)`.
2. **Spatial Math & Proportional Invariants**: Strict proportional split ratios on museum viewers (`ArchivalImageViewer`, `AfricanPortsMap`): Left Canvas `w-full lg:w-7/12 xl:w-2/3` vs. Right Dossier Drawer `w-full lg:w-5/12 xl:w-1/3` (summing exactly to 100% without margin gaps). Dynamic collision-free offsets on minimaps (`bottom-[102px]` vs. `bottom-4`).
3. **Web Vitals & Performance**: CLS < 0.02, LCP < 1.2s, non-passive wheel isolation preventing outer scroll chaining, and 60fps pan/zoom animations via `requestAnimationFrame` with ease-out cubic interpolation.
4. **Typographic Pairings & Anti-Slop Discipline**: Strict three-family pairing (`Noto Serif Display` serif, `Plus Jakarta Sans` sans, `JetBrains Mono` monospace). Strict Zero-Pill rule: no rounded pill enclosures around passive metadata; plain text with typographic separators (`·`). Human editorial numbering (`01. Overview`) instead of mechanical code comments.
5. **Color Fidelity & Contrast Ratios**: WCAG AAA text contrast (>14:1 on canvas), curated vector hex preservation from `africa-final.svg` and UN Geoscheme standards, and automatic footer suppression (`hide-app-footer`) during full-viewport cartographic scrutiny.

---

*Authored by ZéLuis F. Correia • Afriata Cartographic & Econometric Observatory • Updated 2026-11-18*
