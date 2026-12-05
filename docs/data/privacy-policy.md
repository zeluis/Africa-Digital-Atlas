# Privacy Policy & Academic Legal Terms

## Institutional & Legal Framework

Afriata (Africa Data Atlas) operates under an uncompromising sovereign data governance model, strict EU GDPR compliance, absolute client-side data minimization, open-source FAIR data principles, and scholarly institutional independence.

---

## Pillar 1: GDPR & International Privacy Compliance

### Zero-Surveillance & Client-Side Architecture
The Atlas does not deploy advertising trackers, behavioral fingerprinting scripts, third-party pixel beacons, or cross-site tracking telemetry:
- **No Third-Party Cookies or External Translators**: No tracking cookies, commercial ad network scripts, or third-party translation widgets are loaded. All 15 UI locales and 6-language executive summaries execute 100% client-side from bundled dictionaries.
- **Client-Side Storage**: All active user state (`atlas_theme`, `atlas_density`, `atlas_language`, `atlas_saved_countries`, `atlas_saved_regions`, `atlas_saved_plates`, and `atlas_recent_searches`) is stored strictly client-side in `localStorage`, while optional offline archival packs (`afriata-pinned-archive`) are pinned explicitly in browser `CacheStorage`.
- **Stateless & Offline-First Audio**: Pronunciation playback prioritizes bundled static MP3 clips and local browser Web Speech synthesis; optional server-proxied Gemini speech streams (`server.ts`) are capped at 800 characters, validated against prompt injection, rate-limited per IP, held only in transient bounded memory caches, and never written to server disk.
- **Security Hardening**: Production responses enforce dynamically hashed SHA-256 Content Security Policy rules (`script-src`), strict SSRF checks on API connector probes (`serverValidation.ts`), and `DOMParser`-based SVG XSS sanitization (`sanitizeSvg.ts`).
- **Right to Erasure (GDPR Art. 17)**: Users can inspect and wipe their local browser keys and cached archives at any time via **Privacy & Sovereignty** (`PrivacySectionView.tsx`).

---

## Pillar 2: Academic Advisory & Institutional Independence

### Explicit Institutional Decoupling
Afriata (Africa Data Atlas) is an independent educational and scholarly digital platform. 
Referenced university scholars, economic historians, bioarchaeologists, and institutions (such as Prof. Nathan Nunn, Harvard University, American Economic Review, Quarterly Journal of Economics, the SlaveVoyages Consortium, and UNESCO) are cited strictly for empirical provenance under academic fair use. 

They are not institutional affiliates, sponsors, or commercial partners of the platform unless explicitly stated.

---

## Pillar 3: Data Provenance, 17-Connector API Registry & Licensing

### 17 Institutional Data Connectors
The Atlas aggregates indicators from 17 documented multilateral and institutional API connectors (`src/data/externalApisIngestion.json`), alongside supplementary historical and heritage registries (SlaveVoyages Consortium, UNESCO World Heritage Centre, and the internal `africa-final.svg` boundary geometry):

| # | Connector | Provider | Indicator Families |
|---|---|---|---|
| 1 | Freedom in the World (`FH_FIW`) | Freedom House | Political rights & civil liberties scores |
| 2 | Worldwide Governance Indicators (`WGI`) | World Bank / Brookings | Rule of law, control of corruption, government effectiveness |
| 3 | Africa Integrity Indicators (`AII`) | Global Integrity & Mo Ibrahim Foundation | Judicial independence, public budget transparency, anti-corruption |
| 4 | World Bank Gender Statistics (`Gender Stats`) | The World Bank Group | Female labor participation, WBL legal index, parliamentary seats |
| 5 | World Bank Group Corporate Scorecard (`WBG Scorecard`) | The World Bank Group | Climate-resilient services, private capital mobilized, jobs supported |
| 6 | Gender & Social Accountability Platform (`GSAP`) | World Bank & Multilateral Partners | Citizen engagement, community health oversight, grievance redress |
| 7 | Social Protection & Labor Database (`SPID`) | World Bank & ILO | Social safety net coverage, labor market programs, cash transfers |
| 8 | Global Health Observatory (`GHO`) | World Health Organization | UHC coverage index, physician/nursing density, NCD & malaria rates |
| 9 | UNESCO Institute for Statistics (`UNESCO`) | UNESCO | Learning poverty, out-of-school rates, STEM graduates, teacher ratios |
| 10 | Poverty and Inequality Platform (`PIP`) | The World Bank Group | $2.15 / $3.65 / $6.85 PPP poverty headcounts, poverty gap, Palma ratio |
| 11 | Atlas of Social Protection (`ASPIRE`) | The World Bank Group | Social assistance adequacy, Q1 targeting, social insurance coverage |
| 12 | International Debt Statistics (`IDS`) | The World Bank Group | External PPG debt stock, debt service-to-exports, concessional share |
| 13 | UN Comtrade Database (`UN Comtrade`) | UN Statistics Division | Intra-African AfCFTA trade, agricultural balance, high-tech exports |
| 14 | IMF World Economic Outlook (`IMF WEO`) | International Monetary Fund | Real GDP growth forecasts, gross government debt, CPI inflation |
| 15 | Country Policy & Institutional Assessment (`WB CPIA`) | World Bank Group (IDA) | Economic management, structural, social inclusion, public sector ratings |
| 16 | World Bank Climate Change Knowledge Portal (`WB Climate`) | World Bank Group / ND-GAIN | CMIP6 temperature anomaly, precipitation variability, ND-GAIN index |
| 17 | Africa Knowledge Platform (`EC JRC AKP`) | European Commission JRC & African Union | 241-dataset registry across demographics, energy, environment, agriculture, trade |


### Dual Licensing Model
- **Creative Assets & Visualizations (`LICENSE-ASSETS`)**: Licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). **ZéLuis F. Correia** is the author of all SVG maps and the Ethnic Tree Visualization and SVG. Unless stated otherwise, all graphics and visualizations have the same author.
- **Source Code & Software Architecture (`LICENSE-CODE`)**: Licensed under the [MIT License](https://opensource.org/licenses/MIT) (`Copyright (c) 2026 ZéLuis F. Correia`).

### Citation Protocol
When citing the Africa Data Atlas in scholarly work, please include the permanent repository citation:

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

## Pillar 4: Historical Sensitivities & Pedagogical Ethics

### Ethical Representation of Difficult Historical Themes
The platform examines difficult historical themes including transatlantic chattel slavery, colonial extraction, and bioarchaeological human remains. We adhere strictly to UNESCO Memory of the World guidelines and international bioethics treaties to ensure dignified, respectful, and pedagogically sound representation.

All data concerning forced migration and demographic extraction are presented to honor ancestral memory and foster structural, evidence-based policy dialogue across Africa and the global diaspora.
