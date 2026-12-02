---
icon: cloud-arrow-up
---

# Deployment

The live static build is published via **GitHub Pages** at [zeluis.github.io/Africa-Digital-Atlas](https://zeluis.github.io/Africa-Digital-Atlas/).

## GitHub Actions Automated Workflows (Node.js 24 Actions)

* **`deploy.yml`**: Runs `tsc --noEmit`, `verify-views-and-chunks.mjs`, `research:check`, `research:integrity`, compiles static assets + VitePress docs (`npm run build`), validates `dist/.nojekyll` and `dist/404.html`, and deploys via `actions/configure-pages@v5` and `actions/deploy-pages@v5`.
* **`research-integrity.yml`**: Enforces dataset SHA-256 hashes and `research/rules.json` checks on pull requests and pushes.
* **`perf-budget.yml`**: Compiles the production build and runs `perf:budget`, `perf:features`, `offline-audit.mjs --check`, and unit tests.
* **`ftp-bundle.yml`**: Generates self-contained static ZIP bundles (`npm run build:ftp`) using `actions/upload-artifact@v6`.

## Single-Page Application Routing & Server Hosting

* **Hash Routing Fallback**: `public/404.html` translates direct paths (`/country/NGA`) into hash routes (`/#country/NGA`) for static hosting.
* **Express Container Hosting**: `npm start` executes `node dist/server.cjs` with production SHA-256 CSP inline script hashing, SSRF connector protection, and per-IP rate limiting.
