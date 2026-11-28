# Data Sources Catalog

The Atlas integrates 90+ harmonized indicators across **17 registered multilateral and institutional API connectors** (`src/data/externalApisIngestion.json`), spanning governance, macroeconomics, debt, poverty, health, education, trade, and climate.

## Registered Multilateral API Connectors (17)

| # | Connector | Acronym | Provider | Indicator families |
|---|---|---|---|---|
| 1 | Freedom in the World (FIW) | `FH_FIW` | Freedom House | Political rights (0–40), civil liberties (0–60), freedom status |
| 2 | Worldwide Governance Indicators | `WGI` | World Bank / Brookings | Rule of law, control of corruption, government effectiveness, voice & stability |
| 3 | Africa Integrity Indicators | `AII` | Global Integrity & Mo Ibrahim Foundation | Judicial accountability, public budget transparency, anti-corruption enforcement |
| 4 | World Bank Gender Statistics | `Gender Stats` | The World Bank Group | Female labor participation, Women Business & the Law (WBL), parliamentary seats, secondary parity |
| 5 | World Bank Group Corporate Scorecard | `WBG Scorecard` | The World Bank Group | Climate-resilient services, private capital mobilized, crisis preparedness, jobs supported |
| 6 | Gender & Social Accountability Platform | `GSAP` | World Bank & Multilateral Partners | Citizen engagement, community health oversight, grievance redress resolution |
| 7 | Social Protection & Labor Database | `SPID` | World Bank & ILO | Social safety net coverage, active labor market programs, cash transfer coverage |
| 8 | Global Health Observatory | `GHO` | World Health Organization | Universal Health Coverage (UHC) index, physician/nursing density, NCD mortality, malaria incidence |
| 9 | UNESCO Institute for Statistics | `UNESCO` | UNESCO | Learning poverty, primary out-of-school rates, STEM graduates, pupil-to-trained-teacher ratios |
| 10 | Poverty and Inequality Platform | `PIP` | The World Bank Group | $2.15 / $3.65 / $6.85 PPP poverty headcounts, poverty gap, Palma ratio |
| 11 | Atlas of Social Protection | `ASPIRE` | The World Bank Group | Social assistance adequacy, Q1 targeting incidence, contributory insurance coverage |
| 12 | International Debt Statistics | `IDS` | The World Bank Group | PPG external debt stocks, debt service-to-exports, concessional share, PV of debt-to-GNI |
| 13 | UN Comtrade Database | `UN Comtrade` | United Nations Statistics Division | Intra-African AfCFTA trade volume, agricultural balance, high-tech exports, diversification index |
| 14 | IMF World Economic Outlook | `IMF WEO` | International Monetary Fund | Real GDP growth forecasts, general government gross debt, current account balance, CPI inflation |
| 15 | Country Policy & Institutional Assessment | `WB CPIA` | World Bank Group (IDA) | Economic management, structural policies, social inclusion, public sector management (1–6 scale) |
| 16 | World Bank Climate Change Knowledge Portal | `WB Climate` | World Bank Group / ND-GAIN | CMIP6 temperature anomaly, precipitation variability, ND-GAIN vulnerability, renewable share |
| 17 | Africa Knowledge Platform (AKP 241 Datasets) | `EC JRC AKP` | European Commission JRC & African Union | Demographics & health, energy & grid, environment & biodiversity, agriculture & water, trade |

## Supplementary Historical, Cultural & Cartographic Sources

Alongside the 17 socioeconomic API connectors, specialized research modules incorporate curated archival registries:
- **SlaveVoyages Consortium (2024.1 release)**: 36,108 documented historical voyages (1514–1866), demographic estimates (1501–1866), 47 embarkation enclaves, and 91,491 African Names Database records.
- **UNESCO World Heritage Centre**: Continental Cultural, Natural, and Mixed World Heritage Site inventories.
- **Wikipedia Contemporary Ethnic Groups List (Jan 2026 rev. `1335542254`)**: 310 documented ethnic group entries arranged with the clustering framework of Bird et al. (2023) and Tishkoff et al. (2009).
- **Cartographic Baseline (`africa-final.svg`)**: Pure SVG continental geometry with 1,017 Admin-1 sub-national subdivisions and SIDS geodesic callouts.

Indicators refresh on each connector's own publication cadence — most institutional sources listed here update annually; some (IMF WEO, trade, health surveillance) update semi-annually or quarterly. See [Provenance & Data Quality](../guide/provenance-quality.md) in the User Guide for how staleness and estimation are flagged in the UI.
