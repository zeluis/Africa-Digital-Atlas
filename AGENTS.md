<!-- gitbook-agent-instructions:start -->

## GitBook Documentation Editing

This repository contains documentation synced with GitBook via Git Sync.

Before editing GitBook-synced Markdown, YAML, or asset files, make sure the GitBook skill is available and up to date in your local agent environment. Prefer installing or updating it with:

```bash
npx skills add gitbookio/gitbook-skills
```

This command may add or update local agent skill files. Use them only as local agent instructions; do not commit those installed skill files or any tool-generated agent configuration unless the user explicitly asks for it.

If `npx` is unavailable, load the skill from:

https://gitbook.com/docs/skill.md

When making changes, preserve GitBook sync metadata such as frontmatter, `SUMMARY.md`, `gitbook-docs.yaml`, `.gitbook/`, and asset links unless the requested edit explicitly requires changing them.

<!-- gitbook-agent-instructions:end -->

# Africa Data Atlas — Project Guidelines & Cartographic Conventions

## 0. Execution Discipline, Token Efficiency & Optional E2E Directive (CRITICAL)
All engineering sessions on Afriata MUST enforce these core operational rules without exception:
1. **Token & Session Discipline**: Never exceed token or session limits. Keep every file inspection and code edit surgical, minimal, and targeted—never rewrite entire modules when a localized patch suffices.
2. **No In-Between Builds or Tests**: Never run intermediate builds, test suites, or verification scripts between edits unless strictly necessary to diagnose an active blocker.
3. **Preserve All Guardrails & Guidelines**: Strictly maintain every project standard (`AGENTS.md`, `docs/UNIVERSAL_AUDIT_SPECIFICATION.md`, `research/rules.json`, strict Express/static CSP, dual component exports, `perf/budget.json`, `perf/features.json`, `perf/offline.json`, WCAG 2.0 AA contrast, and zero-pill discipline).
4. **Deferred Final Verification Only (Runs LAST)**: All production builds (`npm run build`), linters (`npm run lint`), provenance/integrity audits (`npm run research:check && npm run research:integrity`), performance budget checks (`npm run perf:budget`), feature inventory checks (`npm run perf:features`), offline precache audits (`node scripts/offline-audit.mjs --check`), and unit tests (`npm run test:unit`) **ALWAYS RUN LAST**, after all implementations are complete.
5. **Playwright E2E Is Always Optional**: Never run Playwright E2E (`npm run test:e2e`, `--root-only`, `--subpath-only`) proactively or automatically. The **user decides** when to run E2E checks.
6. **Mandatory Continuation Prompt**: Always conclude handoffs, stopped turns, or major milestones with a concise, ready-to-paste **continuation prompt** for a new chat so the next session resumes immediately from where work stopped.
7. **Automatic Documentation Synchronization (CRITICAL)**: After refinements are implemented, always automatically update `README.md`, `docs/FULL_TECHNICAL_AUDIT_AND_ROADMAP.md`, `docs/`, `docs/UNIVERSAL_STYLE_GUIDE.md`, and any other `.md` file that requires updating so documentation stays aligned with verified code, metrics, and architecture (see Section 8).

## 1. SVG Color Fidelity & Palette Integrity
- **Original Vector Colors**: Always preserve and prioritize the exact original hex colors extracted directly from `public/africa-final.svg` (`originalColor` / `originalClass` in `src/data/africaFinalGeometry.ts` and `src/data/africaFinalMapData.json`). No compromises.
- **Derived Choropleth Scales**: In choropleth metric mode for the authentic map, derive alpha-modulated tonal ramps directly from each country's canonical SVG base color.
- **Schematic UN Geoscheme Separation**: The schematic map layer on the Overview page strictly adheres to the 5 UN M49 macro-geoscheme regional colors (Northern Africa, Western Africa, Central Africa, Eastern Africa, Southern Africa).

## 2. Cartographic Engine & Coordinate Systems
- **Authentic Engine (`AfricaMapFinalLayer.tsx`)**: Operates in the native $5796 \times 5867$ coordinate space of `africa-final.svg` with 1,017 Admin-1 provincial/state internal boundary paths and calculated centroid-anchored country labels.
- **Hairline Precision**: All graticule lines (Prime Meridian, Equator, Tropics) and the nautical compass rose must maintain hairline stroke widths (`0.5px` - `1.5px`) with high-contrast light theme styling.
- **Country Label Positioning**: Labels must be placed within their respective country bounds using computed centroids and scaled dynamically based on land area classification (`huge`, `large`, `medium`, `small`).

## 3. UI/UX & Interaction Model
- **Theme**: Default to high-contrast, polished light mode across the application (`light` class on `<html>`).
- **Tooltip Panning & Pinning**: Clicking a country pins the interactive tooltip in place to inspect macro indicators and allows navigating to the full "Country Dossier" view via explicit CTA.
- **Responsive Controls**: Provide instant toggle controls for Graticule & Compass Rose, Admin-1 Subdivisions, Regional Economic Blocs (ECOWAS, SADC, EAC, AMU, ECCAS, COMESA), and High-Resolution PNG export.

## 4. Universal Audit & Engineering Standards (Strict Compliance)
All views, modals, master reports, and drawer components must strictly comply with `docs/UNIVERSAL_AUDIT_SPECIFICATION.md`:
- **Semantic HTML & ARIA**: Use `<section aria-label="...">` or `<article>` for roots; implement complete `role="tablist"` / `role="tab"` / `role="tabpanel"` on all tabbed systems; provide keyboard pan/zoom (`Arrow` keys, `+`/`-`, `0`, `F`).
- **Focus & Motion**: Visible high-contrast `:focus-visible` rings (2px offset) and `@media (prefers-reduced-motion: reduce)` compliance.
- **Proportions**: Split viewers (`ArchivalImageViewer`, `AfricanPortsMap`) must strictly follow `w-full lg:w-7/12 xl:w-2/3` vs `w-full lg:w-5/12 xl:w-1/3` (summing to 100% flush with zero margin gap). Minimaps must dynamically offset (`bottom-[102px]` vs `bottom-4`) to prevent collision.
- **Zero-Pill Discipline**: No pill capsules on static text metadata. Use clean unboxed text with `·` interpuncts. Pills are reserved for interactive buttons.
- **Web Vitals**: Prevent CLS with explicit aspect ratios or min-heights; use `decoding="async"` on images; pan/zoom must use `requestAnimationFrame`.

## 5. Epistemic Provenance & Lexicon Enforcement (`research/rules.json`)
Before modifying text or documentation in `src/`, `docs/`, `documentation/`, `help-center/`, `api-reference/`, `home/`, or `README.md`:
- **Banned Words & Ratchet Violations**: Never use prohibited terms from `research/rules.json` ("authoritative", "definitive", "unprecedented", "forensic", "flawless", "scientific reproducibility", "zero manual tampering").
- **Approved Substitutions**: Prefer "curated", "documented", "canonical", "current best", or cite the specific institutional source directly (e.g. World Bank, SlaveVoyages Consortium, IMF).
- **Automated Verification**: Always verify changes by running `npm run research:check` and `npm run research:integrity` to guarantee zero errors and zero warnings against `research/lint-baseline.json`.

## 6. Dynamic Chunk Resilience, Export Architecture & GitHub Pages Standards
- **Dual Export Mandate**: Every view in `src/views/*.tsx` and every lazy-loaded component/modal must provide both a named component export (`export const ViewName = ...`) AND a standard default export (`export default ViewName;`). This prevents React hook dispatcher corruption (`Cannot read properties of null (reading 'useState')`) during dynamic chunk loading and bundler code splitting.
- **Vite Pre-bundling Disciplines**: In `vite.config.ts`, include all JavaScript/TypeScript runtime dependencies in `optimizeDeps.include`. NEVER add pure JSON/data packages without a JS entry point (such as `world-atlas`) to `optimizeDeps.include`.
- **Error Boundary Hardening**: Use `lazyWithRetry` with automated retry and `ViewErrorBoundary` for all route transitions and lazy chunks.
- **GitHub Pages Configuration**: Maintain `public/.nojekyll` to bypass Jekyll parsing, `public/404.html` for single-page routing deep links, and support dynamic base path resolution (`process.env.BASE_URL || process.env.VITE_BASE_PATH || './'`).
- **Continuous Validation**: Run `node scripts/verify-views-and-chunks.mjs` before committing any new view or modal.

## 7. Absolute Stale-State, Hydration & Pipeline Verification Directive (PERMANENT)
From now on, **stale states, view/component hydration safety, and GitHub Actions pipelines MUST always be verified error-free with zero errors and zero unresolved warnings** on every task and PR:
- **Stale-State & Locale-Race Prevention**: Every locale/namespace/summary hook (`useLocaleNamespace`, `useContentNamespaceDict`, `useOfflineLanguageSummary`) must key cached state by active language/namespace (`cacheId` / `key` / `pack?.lang === lang`) and never render stale previous-locale data during transitions.
- **Async Hydration Cleanup**: Every `useEffect` that triggers async hydration (`fetch`, `.then`, dynamic `import`) and updates React state must guard callbacks with a cleanup cancellation flag (`cancelled`, `isMounted`, `aborted`, or `AbortController`), and views/components reading hydrated stores must subscribe via their store hook.
- **GitHub Pipeline Integrity**: Every workflow in `.github/workflows/*.yml` must define explicit `permissions:`, `concurrency:`, and `timeout-minutes:`, reference only existing `scripts/*.mjs` files, and keep `deploy.yml` gated on `npm run lint`, `i18n-audit.mjs`, `test:unit`, `offline-audit.mjs --check`, `perf-budget.mjs`, and `feature-inventory.mjs --check`.
- **Permanent Automated Enforcement**: Sections 5–7 of `scripts/verify-views-and-chunks.mjs` run automatically inside `npm run lint`, `npm test`, and every GitHub Actions workflow so regressions fail immediately at zero runtime bundle cost.

## 8. Automatic Markdown Documentation Synchronization Directive (CRITICAL)
After any refinement, cleanup, refactor, architectural change, or verified metric update is implemented, agents MUST automatically inspect and update every affected Markdown file before concluding the task:
- **Core Living Docs**: `README.md`, `docs/FULL_TECHNICAL_AUDIT_AND_ROADMAP.md`, `docs/UNIVERSAL_STYLE_GUIDE.md`, `docs/FULL_APP_ARCHITECTURE_AND_COMPONENT_CATALOG.md`, and any relevant files under `docs/`.
- **Other Affected `.md` Files**: Any repository `.md` file whose metrics, module paths, feature descriptions, roadmap items, or verification baselines changed as a result of the implemented refinements.
- **Compliance & Accuracy**: Never leave stale wave numbers, outdated test counts, obsolete bundle figures, or completed items listed as pending. Always record only verified values and ensure every updated `.md` file complies with `research/rules.json` lexicon rules (verified by `npm run research:check && npm run research:integrity`).
- **GitBook Metadata Preservation**: Preserve frontmatter, `SUMMARY.md`, `gitbook-docs.yaml`, `.gitbook/`, and asset links inside GitBook-synced directories when updating documentation.

## 9. Snapshots
Directive: Snapshot V-0 is immutable unless otherwise desired.
Keep only 3 verified snapshots at any time: the immutable snapshot, the previous snapshot, and the current snapshot only, at any time. Previous snapshots get V-1; the current snapshot gets V-2. Snapshot V-2 is always updated after refinements are made and final verification tests have passed and are green and fully verified. —End Directive.

## 10. Insights & Sustainable Implementation Techniques (Lessons from Waves 59–66)
Apply these verified engineering practices on every future refinement wave:
1. **Chunk-Hub Re-Export Consolidation**: When sibling modules share the same Rollup `data-*` chunk (`atlas-store.ts`, `wikipediaRegionalAtlas.ts`, `reportsDataLoader.ts`, `archivalCartographyData.ts`, `ethnicToCountryMap.ts`, `akpThematicOverlays.ts`), re-export their lazy loaders through the hub and call them via one module-level `import*Chunk()` helper. This eliminates duplicate Vite `__vite__mapDeps` preload tables with zero new chunks, zero new preload links, and zero runtime cycle risk.
2. **Built-Artifact + Source Co-Auditing**: Never rely on source grep alone. Pair source audits with built `dist/assets/*.js` and `dist/assets/*.css` inspection to catch cross-file Rollup chunk grouping (hidden duplicate dynamic imports) and distinguish active framework-synthesized CSS tokens (e.g., Tailwind v4 `@theme` `--text-{2xs,3xs,4xs}*`) from genuinely dead custom properties (e.g., removed `--tooltip-{bg,text-title,border}`).
3. **Three-Tier Dead-Code Triage**:
   - *Remove* only symbols with zero internal and external references, immediately clearing newly unused imports enforced by `scripts/typecheck-strict.mjs`.
   - *Privatize* (`export function` → `function`) helpers called only within their own module to shrink the public surface with zero behavior change.
   - *Preserve* intentional API symmetry, store getters/subscribers, exported TypeScript option interfaces, and features tracked in `perf/features.json`.
4. **Explicit Per-Site Edits + Regression Assertions**: Avoid blind bulk `AllowMultiple` replacements for import consolidation (which can skip subsequent occurrences in multi-chunk files). Pair targeted per-site edits with lightweight regex assertions in `src/__tests__/hydrationIntegrity.test.ts` so consolidations stay permanently enforced.
5. **Automated Ratchets & Cryptographic Locks**: Respect `research/rules.json` everywhere (including inside test files — construct banned-term patterns dynamically rather than committing literal prohibited words). Never restore drifted tracked files using out-of-band shell overwrites (`tar -xzf` / `cp`), because the workspace file tracker only persists edits made through file-edit tools (`write_to_file` / `replace_file_content`) and can revert shell-only overwrites on the next turn. Always commit restorations through a file-edit tool and verify all 8 SHA-256-locked datasets in `research/datasets.json` (including `src/data/atlas-observations-seed.ts` at `ed18972d310f48b0...`).
6. **Conservative Ceilings & Documented Exceptions**: Keep ~5% headroom in `perf/budget.json` rather than chasing micro-tightening churn. Record intentional exceptions once in living docs (e.g., `scholar.google.com` as uncached outbound search links, guarded `2x CriticalMineralsMapLayer` in `MapView`, lazy `VoiceWelcomeFab` `2x data-culture-stores` in `index`) so future waves skip redundant re-investigations.
7. **Batch Edits, Verify Once, Seal Atomically**: Finish all code/doc audits and surgical edits before running the single deferred verification suite (`build` + `lint` + unit tests + `i18n` + `perf` + `offline` + `research`), then rotate snapshots (`V-0` immutable, `V-2 → V-1`, new verified `V-2`).
8. **Flexible JS Headroom Directive (~103.5 KB Target)**: Aim to keep total app JS headroom at approximately `~103.5 KB` (`~105,984 B`) or higher under the `4,718,592 B` ceiling whenever practical (favoring zero-CSS-cost within-file `className` literal factoring and compact shared helpers over riskier splits). This target is flexible and may be relaxed when necessary with a brief, explicit justification in the verification summary and living docs.
