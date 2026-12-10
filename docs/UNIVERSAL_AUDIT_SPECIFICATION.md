# AFRIATA UNIVERSAL AUDIT & ENGINEERING SPECIFICATION
**A Rigorous Standard for Semantic HTML, Responsive CSS Baseline, Web Vitals, Information Density & WCAG 2.2 Accessibility**

*Author & Scientific Curator: **ZéLuis F. Correia***  
*Standard Version: 2026.2 • Updated 2026-12-10*

---

## 🏛️ OVERVIEW & SCOPE

This specification governs all views, interactive maps, modals, master reports, and drawer components within the **Afriata (Africa Data Atlas)** platform. Every engineering implementation must satisfy the invariants defined across these six domains prior to deployment.

```
┌────────────────────────────────────────────────────────────────────────────┐
│                  AFRIATA UNIVERSAL AUDIT SPECIFICATION                     │
├───────────────┬───────────────┬───────────────┬──────────────┬─────────────┤
│   PILLAR I    │   PILLAR II   │  PILLAR III   │  PILLAR IV   │  PILLAR V   │
│ Semantic HTML │ Spatial Math, │ Web Vitals &  │ Typography & │ Color, CSS  │
│ & WCAG 2.2    │ Density & Grid│ Asset Budgets │ Editorial    │ & Security  │
└───────────────┴───────────────┴───────────────┴──────────────┴─────────────┘
```

---

## 🧭 PILLAR I: SEMANTIC HTML & ARIA ARCHITECTURE (WCAG 2.2 AAA/AA)

### 1.1 Structural Landmarks & Shared Accessible Primitives
Every top-level view and composite container must declare semantic HTML5 landmarks and use the hardened shared primitives in `src/components/common/`:
- **Root Container**: Render as `<section aria-label="...">` or `<article aria-label="...">`. Never use generic, unlabelled `<div>` tags for primary content domains.
- **Top Bar / Header**: Encapsulate within `<header>` elements (`Navbar.tsx`). Control strips must declare `role="toolbar" aria-label="..."`.
- **Slide-out Panels & Drawers**: Render collapsible inspection panels, citation drawers, and historical dossiers as `<aside aria-label="...">` (e.g., `UnifiedInspectorDrawer`).
- **Primary Content Workspace**: Render within `<main id="main-content-workspace">` (`tabIndex={-1}`) paired with an accessible skip-link (`<a href="#main-content-workspace" className="skip-link">Skip to main content</a>`).
- **Accessible Modal Dialogs (`AtlasDialog.tsx`)**: All dialogs and slide-overs wrap content in `AtlasDialog`, managing `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, Escape dismissal via `useDismissibleLayer`, automatic focus restoration via `focusTrap.ts`, and synchronous root scroll locking via `document.documentElement.dataset.dialogOpen = 'true'`.
- **Accessible Selectors (`AtlasSelect.tsx`)**: Custom select controls leverage the native Popover API (`popover="auto"`) for automatic Top-Layer stacking and light-dismiss semantics, paired with `@floating-ui/dom` viewport collision flipping and full `aria-haspopup="listbox"` / arrow-key support.
- **Accessible Chart Alternatives (`ChartAccessibleTable.tsx`)**: Statistical visualizations render an expandable or screen-reader-accessible data table alternative (`aria-label`) alongside Recharts/SVG diagrams.

### 1.2 Multi-Tab Navigation Architecture (`AtlasTabList.tsx`)
Any segmented sub-view, tabbed drawer, or report carousel must use `AtlasTabList` (or implement its exact WAI-ARIA roving-tabindex pattern):
```tsx
<AtlasTabList
  ariaLabel="Research Modules"
  value={activeTab}
  onChange={setActiveTab}
  items={tabs.map((tab) => ({
    id: tab.id,
    tabId: `tab-${tab.id}`,
    controlsId: `panel-${tab.id}`,
    label: tab.label,
  }))}
/>

<div
  role="tabpanel"
  id={`panel-${activeTab}`}
  aria-labelledby={`tab-${activeTab}`}
  className="w-full flex-1"
>
  {/* Content */}
</div>
```

### 1.3 Universal Keyboard Cartographic Navigation
All high-precision cartography tools, GIS canvases, and archival image viewers (`useCanvasViewport`, `ArchivalImageViewer`, `AfricanPortsMap`, `MapView`) must support keyboard operation without requiring a pointing device:
| Key | Operation | Formula / Behavior |
| :--- | :--- | :--- |
| **`ArrowLeft`** | Pan West / Left | Decrement viewport X by $12\%$ of current viewBox width |
| **`ArrowRight`** | Pan East / Right | Increment viewport X by $12\%$ of current viewBox width |
| **`ArrowUp`** | Pan North / Up | Decrement viewport Y by $12\%$ of current viewBox height |
| **`ArrowDown`** | Pan South / Down | Increment viewport Y by $12\%$ of current viewBox height |
| **`+` or `=`** | Step Zoom In | Scale viewBox width and height by $0.80\times$ (centered on viewBox origin) |
| **`-` or `_`** | Step Zoom Out | Scale viewBox width and height by $1.25\times$ |
| **`0`** | Reset Frame | Animate viewBox back to the calibrated overview coordinates |
| **`F` / `f`** | Toggle Fullscreen | Trigger HTML5 Fullscreen API via `useFullscreenContainer` |
| **`Alt + ← / →`** | Step Sequence | Move to previous or next chronological/geographic item |
| **`Escape`** | Dismiss / Reset | Close open drawers or exit active modal inspect mode |

### 1.4 High-Contrast Focus Rings, Touch Targets & Motion Protocol
- **Focus Visibility**: All focusable controls (`<button>`, `<a>`, `<input>`, `<select>`, `[tabindex="0"]`) enforce a high-contrast 2px ring (`#d97706` in light mode, `#fbbf24` in dark mode) with `outline-offset: 2px`.
- **Touch Target Ergonomics**: Interactive buttons inside drawers, popovers, and mobile bars apply `.min-touch-target` ($\ge 44\text{px} \times 44\text{px}$ clickable box).
- **Motion Sensitivity (`useAnimationActive` + CSS)**: Adheres strictly to `@media (prefers-reduced-motion: reduce)`, collapsing animations/transitions to `0.01ms` in CSS and disabling spring physics in `src/utils/motion.tsx`.

---

## 🎨 PILLAR II: SPATIAL MATHEMATICS, DENSITY TOKENS & PROPORTIONS

### 2.1 The Split-Viewport Proportional Invariant
In composite inspection viewers featuring a primary canvas and a collapsible right dossier drawer (`ArchivalImageViewer.tsx`, `AfricanPortsMap.tsx`), widths must strictly sum to $100\%$ on large displays without gap anomalies:
- **Left Canvas**: `w-full lg:w-7/12 xl:w-2/3`
- **Right Dossier Drawer**: `w-full lg:w-5/12 xl:w-1/3`
- **Collapsed Canvas**: `w-full` (expands to $100\%$ when the drawer is closed)
- **Zero-Inline Conflict**: Do not animate `width: 'auto'` via inline styles on percentage drawers, as inline styles override responsive grid breakpoints.

### 2.2 Ergonomic Information Density System (`DensityContext.tsx` & `src/index.css`)
All main views, mosaic matrices (`FiftyFourNationMosaic`), inspector drawers, and long-form monographs bind `data-density={density}` and consume CSS custom properties calibrated across three persistent user-selectable density modes (`localStorage` key `atlas_density`, controlled via `PreferencesDropdown`):
- **`standard` (Default)**: `--density-section-gap: 1.5rem`, `--density-grid-gap: 1.25rem`, `--density-card-pad: 1.25rem`, `--density-table-py: 0.75rem`, `--density-table-px: 1rem`, `--density-prose-size: 0.9375rem` / `1.7`.
- **`analytical` (Compact Workstation)**: `--density-section-gap: 0.95rem`, `--density-grid-gap: 0.625rem`, `--density-card-pad: 0.875rem`, `--density-table-py: 0.4rem`, `--density-table-px: 0.7rem`, `font-size: 0.76rem` matrix cells, and `.editorial-reading-lane` constrained to `max-width: 72ch` / `line-height: 1.58`.
- **`editorial` (Spacious Longform)**: `--density-section-gap: 2.25rem`, `--density-grid-gap: 1.75rem`, `--density-card-pad: 1.75rem`, `--density-table-py: 0.9rem`, `--density-table-px: 1.25rem`, `--density-prose-size: 1.0625rem` / `1.88` rendered in `Noto Serif Variable`, and `.editorial-reading-lane` framed at `max-width: 62ch` / `line-height: 1.92`.

### 2.3 Container Queries, Nested Radii & Collision-Free Offsets
- **Nested Radius Mathematics**: $r_{\text{inner}} = r_{\text{outer}} - \text{padding}$.
- **Container Queries**: Primary dossier columns declare `container-type: inline-size; container-name: dossier;` (`@container dossier (min-width: 760px)`).
- **Collision-Free Offsetting**: Secondary status widgets (Radar Minimap, floating handles) offset dynamically (`bottom-[102px]` vs. `bottom-4`) when filmstrips or trays open.
- **Full-Bleed GIS Chrome**: Workspaces requiring full viewport height mount `.hide-app-footer` on `document.body` during active inspection.

---

## ⚡ PILLAR III: WEB VITALS, MODERN CSS BASELINE & RUNTIME BUDGETS

### 3.1 Cumulative Layout Shift (CLS < 0.02)
- **Zero-FOIT Synchronous Theme Hydration**: `index.html` runs an inline blocking head script prior to first paint that resolves `atlas_theme` (defaulting to light) and sets `html.light`/`html.dark`, `data-theme`, and `color-scheme` immediately.
- **Explicit Aspect Ratios & Gutter Stability**: Charts (`ResponsiveContainer`), image plates (`ProgressiveImage`), and map containers specify explicit `aspect-*` or `min-h-*` reservations; `html` enforces `scrollbar-gutter: stable` and `overflow-x: clip`.
- **Self-Hosted Subsetted Fonts (`src/fonts.css`)**: Variable WOFF2 families (`Plus Jakarta Sans Variable`, `Noto Serif Display Variable`, `Noto Serif Variable`, `JetBrains Mono`) load locally with explicit Latin, Latin-Ext, and Yoruba/Igbo underdot (`U+1EA0-1EF9`) subsets using `font-display: swap`. Arabic (`Noto Sans Arabic`) and Ge'ez (`Noto Sans Ethiopic`) WOFF2 faces are split into deferred chunks cached on demand via Workbox `locale-fonts-cache`, avoiding render-blocking external font CDN links.

### 3.2 Largest Contentful Paint (LCP < 1.2s) & Bundle Ceilings
- **Deferred Rendering & Virtualization**: Long panels and dossier grids apply `.cv-auto { content-visibility: auto; contain-intrinsic-size: auto 480px; }` to skip off-screen layout/paint costs.
- **Image Discipline**: Archival images declare `decoding="async"`, off-screen filmstrips apply `loading="lazy"`, and critical assets are pre-sized in WebP format (`vite-plugin-pwa` skips precaching heavy gallery trees in favor of same-origin runtime caching and user-triggered `offlineArchivePin.ts`).
- **Precomputed Geometry & Lazy Data Stores**: Continental geometry (`africaFinalGeometry.ts`, `authenticEthnicTreeSvg.ts`) and large research JSON stores (`createLazyAssetStore` in `lazyDataLoader.ts`) split into standalone chunks excluded from initial `<link rel="modulepreload">`.
- **Automated Performance Ceilings (`perf/budget.json`)**: Every production build is verified against startup JS gzipped ceiling (`startupJsGzipKB`), chunk count (`startupChunkCount`), CSS size (`cssRawKB`), and precache weight (`precacheTransferMB`) via `npm run perf:budget` and `node scripts/offline-audit.mjs --check`.

### 3.3 Modern CSS Baseline & INP (< 100ms)
- **Pure Native CSS Mechanics**:
  - `@starting-style` GPU entry transitions for `.atlas-modal-backdrop`, `.atlas-modal-panel`, and `.atlas-select-popover`.
  - `:popover-open` Top-Layer select menus paired with `html:has([data-dialog-open="true"])` zero-JS scroll lock.
  - `@supports (interpolate-size: allow-keywords)` + `::details-content` smooth `<details>` disclosures with progressive fallback.
  - `::view-transition-old(root)` / `::view-transition-new(root)` 180ms cross-fade on view switches (suppressed under `prefers-reduced-motion`).
  - `@supports (animation-timeline: scroll())` CSS-only reading progress bar (`.reading-progress-bar`) on scholarly article views.
  - `color-mix(in oklch, ...)` dynamic surface elevation and calm UN M49 regional hover tinting.
- **Gesture Isolation & 60 FPS Motion**: Cartographic canvases enforce `touch-action: none` (`touch-none`), register `{ passive: false }` wheel listeners canceling outer page scroll chaining, and interpolate viewport transforms inside `requestAnimationFrame`.

---

## ✒️ PILLAR IV: TYPOGRAPHIC HARMONY & EDITORIAL DISCIPLINE

### 4.1 Three-Tier Self-Hosted Variable Typography
| Family | Font Stack | Weight Range | Usage |
| :--- | :--- | :--- | :--- |
| **Display Serif** | `Noto Serif Display Variable`, Georgia, serif | 400–800 | Section titles, historic port enclaves, archival headers (`text-wrap: balance`) |
| **Interface & Editorial** | `Plus Jakarta Sans Variable` / `Noto Serif Variable` | 400–700 | Primary UI, controls, tables, and editorial prose (`text-wrap: pretty`) |
| **Tabular Mono** | `JetBrains Mono`, Menlo, monospace | 500–800 | Numerical statistics, coordinates, captive counts (`tabular-nums`) |

### 4.2 Zero-Pill & Provenance Lexicon Discipline
- **Static Metadata (No Pills)**: Dates, authors, observation flags, and counts render as clean, unboxed typography separated by interpuncts (`·`) or slashes (`/`). Pills are reserved for clickable controls.
- **Epistemic Lexicon Enforcement (`research/rules.json`)**: UI copy and documentation must pass `npm run research:check` and `npm run research:integrity` with 0 errors and 0 warnings, rejecting hype adjectives and preserving SHA-256 dataset parity across all 8 tracked datasets.

---

## 🌈 PILLAR V: COLOR FIDELITY, CONTRAST & SECURITY INVARIANTS

### 5.1 WCAG Contrast Thresholds & UN M49 Hex Preservation
- **Primary Ink (Light)**: `--text-primary: #191816` / `#111827` on `#FBFBF9` (`#F6F4EE` warm parchment root) exceeds **16:1** (WCAG AAA).
- **Secondary Ink (Light)**: `--text-secondary: #4E5E51` on `#FFFFFF` exceeds **6.8:1** (WCAG AA).
- **Primary Ink (Dark)**: `--text-primary: #F8FAFC` on `#0F1218` exceeds **17.4:1** (WCAG AAA), with `#181D26` surface cards (+5.5% elevation step).
- **UN Geoscheme & Corridor Preservation**: Regional highlights derive from curated UN M49 hex tokens (`#1802FF`, `#00FF00`, `#FF00FE`, `#FFA500`, `#FF0A0A`) and 8 embarkation corridor hexes via controlled alpha modulation.

### 5.2 Sanitization, Zero Static Inline Surfaces & Runtime Security Invariants
- **Zero Static Inline `style` Surface Props (`style-src-attr 'none'`)**: Static regional colors, card backgrounds, inactive tab tints, badges, and swatches MUST use declarative CSS classes (`.bg-region-*-calm`, `REGION_SOLID_BADGE_CLASSES`, `ACCENT_SWATCH_CLASSES`, `tonal.badge.dot`, `tonal.card.accentText`) rather than static JSX `style` background properties or custom `--*-calm-bg` inline variables. Reserve runtime CSSOM `style` props exclusively for genuinely continuous calculated coordinates, bar widths, or dynamic choropleth hex fills.
- **SVG DOM Sanitization (`sanitizeSvg.ts`)**: Dynamic or externally loaded SVG markup passes through `DOMParser('image/svg+xml')` + `XMLSerializer` TreeWalker filtering (`<script>`, `<foreignObject>`, `<iframe/object/embed>`, dangerous SMIL tags, `on*` handlers, unsafe `style` URLs, and `javascript:` URIs) alongside Constructable Stylesheets (`useAdoptedCssStyleSheet.ts`).
- **CSP & Server Validation (`server.ts` + `serverValidation.ts`)**: Production Express middleware computes exact SHA-256 inline `<script>` hashes for Content-Security-Policy (eliminating `'unsafe-inline'` in `script-src`), validates all external connector probes against SSRF (DNS/private-IP/HTTPS/redirect/MIME/1MB caps), rate-limits APIs, and validates TTS/export payloads with Valibot schemas.

---

## 📋 PRE-DEPLOYMENT AUDIT CHECKLIST

Before any view, modal, or report PR is finalized, verify every invariant:
- [ ] **Semantic HTML & Primitives**: Top-level `<section>`/`<article>`, `AtlasDialog` for modals, `AtlasTabList` for tabs, `AtlasSelect` for custom dropdowns.
- [ ] **Density Binding**: Root view and dense sub-panels bind `data-density={density}` and apply `.density-*` classes.
- [ ] **Keyboard & Focus**: Full cartographic arrow/`+`/`-`/`0`/`F` controls and 2px `:focus-visible` amber rings.
- [ ] **Proportions & Modern CSS**: Split viewers strictly enforce `7/12` vs `5/12` (`2/3` vs `1/3`), `touch-none`, zero static inline surface `style` props, and `overscroll-contain` on drawers.
- [ ] **Zero-Pill & Research Lexicon**: Static metadata unboxed; `npm run research:check` and `npm run research:integrity` return 0 errors/warnings.
- [ ] **Automated CI Gates**: `npm run lint`, `npm run test:unit`, `npm run build`, `npm run perf:budget`, `npm run perf:features`, and `node scripts/offline-audit.mjs --check` all pass cleanly.

---

*Curated by ZéLuis F. Correia • Afriata Observatory • Updated 2026-12-10*
