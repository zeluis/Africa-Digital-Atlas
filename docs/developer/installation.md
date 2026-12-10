# Installation & Local Development

## Prerequisites

- Node.js (`v20+` LTS recommended; Node 22/24 used in CI)
- `npm` or `bun` (`package.json` supports both)

## Steps

```bash
git clone https://github.com/zeluis/Africa-Digital-Atlas.git
cd Africa-Digital-Atlas
npm install
npm run dev
```

The Express 4 + Vite development server starts on `http://localhost:3000` (via `tsx server.ts`), serving both Vite middleware in dev and `/api/*` endpoints (`/api/health`, `/api/ingest/*`, `/api/research/dataset-raw`, `/api/tts/*`).

## Common Scripts

Refer to `package.json` for the complete script list:

- `npm run dev` — start the local Express + Vite development server on port 3000
- `npm run build` — build the production Vite SPA, VitePress docs (`dist/docs`), and bundled Express server (`dist/server.cjs`)
- `npm run docs:build` — build only the standalone VitePress documentation bundle (`dist/docs`)
- `npm run lint` — run `tsc --noEmit`, dual-export/chunk guardrails (`scripts/verify-views-and-chunks.mjs`), `research:check`, and `research:integrity`
- `npm run test:unit` (or `npm run test` / `bun run test`) — execute all 8 Vitest (`jsdom`) unit suites
- `npm run perf:budget` — verify built bundles against `perf/budget.json`
- `npm run perf:features` — verify tracked views, lazy imports, exports, and languages against `perf/features.json`
- `node scripts/offline-audit.mjs --check` — validate Workbox precache and runtime rules against `perf/offline.json`
- `npm run snapshot:create -- <name>` — run lint + unit + feature checks, then create a SHA-256 verified `snapshots/<name>.tar.gz`, Git bundle, and annotated Git tag
- `npm run snapshot:verify -- <name>` — verify archive and Git bundle SHA-256 digests (`npm run snapshot:list` lists all saved snapshots)
- `npm run snapshot:restore -- <name> --confirm` — restore a verified snapshot cleanly and re-run guardrails (omit `--confirm` for dry-run preview)
- `npm run preview` — preview the production build locally

## Running These Docs Locally

This VitePress documentation site lives alongside the app:

```bash
npm run docs:dev
```
