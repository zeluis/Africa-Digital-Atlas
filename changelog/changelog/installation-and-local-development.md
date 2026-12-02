---
icon: terminal
---

# Installation & Local Development

## Prerequisites

* Node.js (`v20+` LTS recommended; Node 22/24 supported in CI)
* `npm` or `bun`

## Steps

```bash
git clone https://github.com/zeluis/Africa-Digital-Atlas.git
cd Africa-Digital-Atlas
npm install
npm run dev
```

The Express 4 + Vite server runs on `http://localhost:3000` (`tsx server.ts`), exposing `/api/*` proxy routes alongside Vite dev middleware.

## Common Scripts

Check `package.json` for the canonical script list:

* `npm run dev` — start the local dev server on port 3000
* `npm run build` — compile Vite production bundle, VitePress docs (`dist/docs`), and `dist/server.cjs`
* `npm run lint` — run `tsc --noEmit`, `verify-views-and-chunks.mjs`, `research:check`, and `research:integrity`
* `bun run test` — run the Vitest unit suite (4 files / 86 tests)
* `npm run perf:budget` & `node scripts/offline-audit.mjs --check` — audit production bundle weights and Workbox offline readiness
* `npm run preview` — preview the production build locally
