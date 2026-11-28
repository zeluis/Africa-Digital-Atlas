---
icon: sitemap
---

# Architecture & Tech Stack

## Stack

* **React 19** with **TypeScript** for the UI layer
* **Vite** as the build tool and dev server
* Pure **SVG** for all cartographic rendering (no map-tile dependency)
* A lightweight, dependency-free custom **i18n engine** (`src/i18n/LanguageContext.tsx`) for multilingual support across 15 UI languages
* **Service worker** based offline caching for full PWA support

## Structure

The app is organized around a `src/views/` directory containing 21 modular views: Overview, Map, Country, Compare, Analytics, Regional, SlaveTrade, Iconography, ArchivalCartography, MolecularLegacies, AfricanDevelopmentMasterReport, Heritage, Languages, EthnicTreeOfLife, ThematicPillars, ResearchReportsDirectory, ResearchReportArticle, ProvenanceQuality, PrivacySection, and UniversalStyleGuide. Shared UI primitives and data-fetching utilities live alongside these views in `src/components/`, `src/data/`, and `src/utils/`.

## Data flow

At build/runtime, the app pulls from 17 external institutional APIs (World Bank, IMF, WHO, UNESCO, UN Comtrade, Freedom House, EC JRC AKP, etc.), normalizes their responses into a common indicator schema, and caches them for offline use. See [Data Sources Catalog](https://fpizeluis.gitbook.io/fpizeluis-docs/api-reference/data-sources-catalog) for the full connector list.
