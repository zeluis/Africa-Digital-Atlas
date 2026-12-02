---
icon: shield-check
---

# Universal Audit & Engineering Specification

A five-pillar specification governing all views, interactive maps, modals, master reports, and drawer components within the **Afriata (Africa Data Atlas)** platform (Edition `2026.2`, updated `2026-12-02`).

## Pillar I: Semantic HTML & Accessibility Architecture (WCAG 2.2 AAA/AA)

* **Structural Landmarks & Primitives**: Every top-level view declares `<section aria-label="...">` or `<article aria-label="...">`. Toolbars use `<header>` and `role="toolbar"`; inspection panels use `<aside aria-label="...">`; `<main id="main-content-workspace">` pairs with a keyboard skip-link. Interactive dialogs, selects, tabs, and chart alternatives use `AtlasDialog`, `AtlasSelect` (Top-Layer Popover + Floating UI), `AtlasTabList`, and `ChartAccessibleTable`.
* **ARIA Tab Semantics**: Every multi-tab system uses `AtlasTabList` (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, roving `tabIndex`, arrow-key navigation) paired with `role="tabpanel"`.
* **Universal Keyboard Cartographic Controls**:
  * `ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown`: Pan canvas by 12% increments.
  * `+` / `=`: Step zoom in (+20%).
  * `-` / `_`: Step zoom out (-25%).
  * `0`: Reset to calibrated overview coordinates.
  * `F` / `f`: Toggle fullscreen (`useFullscreenContainer`).
  * `Alt + ← / →`: Step through chronological/geographic sequence.
  * `Escape`: Dismiss open drawer or close active modal (`useDismissibleLayer` + `focusTrap.ts`).
* **High-Contrast Focus Rings & Touch Targets**: Visible 2px offset focus rings (`#d97706` light / `#fbbf24` dark), `.min-touch-target` ($\ge 44\text{px}$), and strict compliance with `@media (prefers-reduced-motion: reduce)` (`useAnimationActive`).

## Pillar II: Spatial Layout, Information Density & Proportions

* **Split-Viewport Proportional Invariant**: Dual-pane viewers (`ArchivalImageViewer`, `AfricanPortsMap`) strictly enforce:
  * Left Canvas: `w-full lg:w-7/12 xl:w-2/3`
  * Right Drawer: `w-full lg:w-5/12 xl:w-1/3`
  * Combined total equals exactly 100%, flush with zero gaps.
* **Three-Mode Information Density (`DensityContext.tsx`)**: All primary views, mosaic matrices, drawers, and monographs bind `data-density={density}` (`atlas_density` in `localStorage`) driving CSS custom properties (`--density-section-gap`, `--density-card-pad`, `--density-table-py`, `--density-prose-size`):
  * **Analytical**: `0.4rem × 0.7rem` cells (`0.76rem`), compact section gaps (`0.95rem`), `72ch` / `1.58` reading lane.
  * **Standard (Default)**: `0.75rem × 1rem` cells, `1.5rem` section gaps, `0.9375rem` / `1.7` prose.
  * **Editorial**: `0.9rem × 1.25rem` cells, `2.25rem` section gaps, `1.0625rem` / `1.88` prose rendered in `Noto Serif Variable`, `62ch` / `1.92` reading lane.
* **Nested Radii, Container Queries & Offsets**: $r_{\text{inner}} = r_{\text{outer}} - \text{padding}$, `container-name: dossier` for adaptive sub-panels, dynamic minimap offsetting (`bottom-[102px]` vs. `bottom-4`), and `.hide-app-footer` on full-bleed GIS workspaces.

## Pillar III: Web Vitals, Modern CSS Baseline & Bundle Budgets

* **Cumulative Layout Shift (CLS < 0.02)**: Blocking pre-paint theme bootstrapper in `index.html`, `scrollbar-gutter: stable`, explicit `aspect-ratio` / `min-height`, and self-hosted subsetted variable WOFF2 fonts (`src/fonts.css`) with `font-display: swap` and explicit Yoruba/Igbo underdot glyphs (`U+1EA0-1EF9`).
* **Largest Contentful Paint (LCP < 1.2s)**: `decoding="async"`, `loading="lazy"` off-screen thumbnails, `.cv-auto` (`content-visibility: auto`), code-split lazy data stores (`createLazyAssetStore`), and precomputed SVG vector coordinates.
* **Modern CSS Baseline & INP (< 100ms)**:
  * `@starting-style` modal/popover entry animations, `:popover-open` Top-Layer menus, `html:has([data-dialog-open="true"])` scroll lock, `@supports (interpolate-size: allow-keywords)` + `::details-content`, `::view-transition-*`, `@supports (animation-timeline: scroll())` article progress bars, and `color-mix(in oklch, ...)`.
  * `touch-none` + `{ passive: false }` wheel isolation and `requestAnimationFrame` ease-out cubic panning.
* **Automated CI Budgets**: Verified via `npm run perf:budget`, `npm run perf:features`, and `node scripts/offline-audit.mjs --check`.

## Pillar IV: Typographic Pairings & Research Lexicon

* **Three-Tier Self-Hosted Font Pairing**: `Noto Serif Display Variable` (display serif, `text-wrap: balance`), `Plus Jakarta Sans Variable` / `Noto Serif Variable` (interface & editorial prose, `text-wrap: pretty`), and `JetBrains Mono` (`tabular-nums`). Deferred regional WOFF2 faces load `Noto Sans Arabic` and `Noto Sans Ethiopic` on demand.
* **Zero-Pill Rule & Provenance Guardrails**: Static metadata uses clean unboxed typography with interpuncts (`·`), reserving pills for clickable buttons. All text must pass `npm run research:check` (`research/rules.json`) and `npm run research:integrity` (8 SHA-256 tracked datasets).

## Pillar V: Color Fidelity, Contrast & Security Invariants

* **Strict WCAG Thresholds & Hex Preservation**: Primary ink exceeds 16:1 AAA light (`#191816` on `#FBFBF9`) and 17:1 AAA dark (`#F8FAFC` on `#0F1218`). Curated UN M49 and `africa-final.svg` hex palettes cascade cleanly.
* **Security & Sanitization**: `sanitizeSvgMarkup()` strips active/script nodes via `DOMParser`; `server.ts` enforces dynamic SHA-256 inline script CSP hashes in production, SSRF DNS/IP/MIME/size caps (`serverValidation.ts`), Valibot validation, and per-IP rate limiting.
