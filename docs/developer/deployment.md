# Deployment

The live static build is published via **GitHub Pages** at [zeluis.github.io/Africa-Digital-Atlas](https://zeluis.github.io/Africa-Digital-Atlas/), while full-stack containerized deployments run via `dist/server.cjs`.

## GitHub Actions CI/CD Workflows (Node.js 24 Native Actions)

Four automated workflows in `.github/workflows/` govern quality, verification, and release:

1. **`deploy.yml` (Build & GitHub Pages Release)**:
   - Runs TypeScript verification (`tsc --noEmit`), dual-export/chunk guardrails (`scripts/verify-views-and-chunks.mjs`), `research:check`, and `research:integrity`.
   - Configures GitHub Pages (`actions/configure-pages@v5`), compiles the production app + VitePress docs (`npm run build`), confirms `dist/.nojekyll` and `dist/404.html`, and deploys via `actions/deploy-pages@v5`.
2. **`research-integrity.yml`**:
   - Verifies dataset SHA-256 digests (`research/datasets.json`), epistemic status flags, and lexical rules (`research/rules.json`) on every push and pull request.
3. **`perf-budget.yml`**:
   - Builds the production bundle and enforces `perf/budget.json` (`npm run perf:budget`), `perf/features.json` (`npm run perf:features`), and `perf/offline.json` (`node scripts/offline-audit.mjs --check`), plus Vitest unit tests.
4. **`ftp-bundle.yml`**:
   - Packages portable static deployment archives via `npm run build:ftp` (`scripts/build-ftp-bundle.mjs`) and publishes them with `actions/upload-artifact@v6`.

## Manual Local Build & Audits

```bash
# 1. Run TypeScript, chunk guardrails, and provenance checks
npm run lint

# 2. Run all Vitest unit suites
bun run test

# 3. Compile Vite app, VitePress docs, and dist/server.cjs
npm run build

# 4. Enforce bundle ceilings and offline precache rules
npm run perf:budget && node scripts/offline-audit.mjs --check
```

## GitHub Pages Configuration & Express Server Production Mode

- **SPA Deep-Linking (`public/404.html`) & `.nojekyll`**: `404.html` preserves paths and queries and redirects to hash routes (`/#country/NGA`) handled by `src/App.tsx`; `.nojekyll` preserves dot/underscore directories.
- **Dynamic Base Path**: `base: process.env.BASE_URL || process.env.VITE_BASE_PATH || './'` supports subpath, custom domain, and static bundle deployments seamlessly.
- **Full-Stack Express Server (`npm start` -> `node dist/server.cjs`)**: Serves `dist/` and `dist/docs/` with dynamic inline `<script>` SHA-256 CSP hashes, SSRF-protected `/api/ingest/test-connector`, rate-limited `/api/tts/*`, and path-contained `/api/research/dataset-raw`.
