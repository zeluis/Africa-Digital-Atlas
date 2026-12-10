import { escapeXml } from './exportUtils';
import {
  formatPopulation,
  formatGDP,
  formatCurrency,
  formatPercentage,
  formatHDI,
} from '../data/atlas-formatters';

export interface FactsheetExportPayload {
  entityId: string;
  countryName: string;
  officialName?: string;
  capital?: string;
  region: string;
  m49: string;
  pop: number;
  gdpNominal: number;
  gdpPpp: number;
  pppFactor: number;
  gdpPerCapitaNominal: number;
  gdpPerCapitaPpp: number;
  growth: number | null;
  hdi: number | null;
  lifeExp: number | null;
  elec: number | null;
  renew: number | null;
  literacy: number | null;
  forest: number | null;
  internet: number | null;
  heritageCount: number;
  heritageNames: string[];
  memberBlocs: string[];
}

export function buildFactsheetSvg(payload: FactsheetExportPayload): string {
  const safeTitle = escapeXml(`${payload.countryName.toUpperCase()} (${payload.entityId})`);
  const safeOfficial = escapeXml(payload.officialName || payload.countryName);
  const safeCapital = escapeXml(payload.capital || 'N/A');
  const safeRegion = escapeXml(payload.region);
  const safeM49 = escapeXml(payload.m49);
  const safeHeritageNames = escapeXml(
    payload.heritageNames.slice(0, 5).join(' • ') || 'None formally registered'
  );
  const safeBlocs = escapeXml(payload.memberBlocs.join(' • '));
  const safeId = escapeXml(payload.entityId);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1600" width="1200" height="1600" style="background:#ffffff;font-family:'Plus Jakarta Sans Variable','Plus Jakarta Sans',sans-serif;">
  <style>
    .title { font-size: 48px; font-weight: 900; fill: #111827; }
    .subtitle { font-size: 20px; fill: #4b5563; font-weight: 600; }
    .header-box { fill: #f3f4f6; rx: 24; }
    .card { fill: #f9fafb; stroke: #e5e7eb; stroke-width: 2; rx: 16; }
    .label { font-size: 14px; fill: #6b7280; font-weight: 600; text-transform: uppercase; }
    .val { font-size: 26px; fill: #111827; font-weight: 800; font-family: monospace; }
    .section-title { font-size: 22px; font-weight: 800; fill: #047857; text-transform: uppercase; letter-spacing: 1px; }
  </style>

  <!-- Header Banner -->
  <rect x="40" y="40" width="1120" height="180" class="header-box" />
  <text x="80" y="110" class="title">${safeTitle}</text>
  <text x="80" y="155" class="subtitle">${safeOfficial} • Capital: ${safeCapital} • UN Region: ${safeRegion} • M49: ${safeM49}</text>
  <text x="80" y="190" style="font-size: 14px; fill: #059669; font-weight: bold;">AFRIATA PAN-AFRICAN DATA PLATFORM • EXECUTIVE 1-PAGE DOSSIER BRIEF</text>

  <!-- Macro Grid -->
  <text x="40" y="270" class="section-title">I. Core Macroeconomics &amp; Demographics (2024)</text>
  
  <rect x="40" y="290" width="350" height="110" class="card" />
  <text x="65" y="325" class="label">Total Population</text>
  <text x="65" y="370" class="val">${escapeXml(formatPopulation(payload.pop))}</text>

  <rect x="425" y="290" width="350" height="110" class="card" />
  <text x="450" y="325" class="label">Nominal GDP</text>
  <text x="450" y="370" class="val">${escapeXml(formatGDP(payload.gdpNominal))}</text>

  <rect x="810" y="290" width="350" height="110" class="card" />
  <text x="835" y="325" class="label">PPP-Adjusted GDP</text>
  <text x="835" y="370" class="val">${escapeXml(formatGDP(payload.gdpPpp))}</text>

  <rect x="40" y="420" width="350" height="110" class="card" />
  <text x="65" y="455" class="label">GDP Per Capita (Nominal)</text>
  <text x="65" y="500" class="val">${escapeXml(formatCurrency(payload.gdpPerCapitaNominal))}</text>

  <rect x="425" y="420" width="350" height="110" class="card" />
  <text x="450" y="455" class="label">GDP Per Capita (PPP)</text>
  <text x="450" y="500" class="val">${escapeXml(formatCurrency(payload.gdpPerCapitaPpp))}</text>

  <rect x="810" y="420" width="350" height="110" class="card" />
  <text x="835" y="455" class="label">Human Development Index</text>
  <text x="835" y="500" class="val">${escapeXml(formatHDI(payload.hdi))}</text>

  <!-- Development Pillars -->
  <text x="40" y="590" class="section-title">II. Infrastructure &amp; Quality of Life</text>

  <rect x="40" y="610" width="350" height="100" class="card" />
  <text x="65" y="645" class="label">Electricity Grid Access</text>
  <text x="65" y="685" class="val">${escapeXml(formatPercentage(payload.elec))}</text>

  <rect x="425" y="610" width="350" height="100" class="card" />
  <text x="450" y="645" class="label">Renewable Energy Share</text>
  <text x="450" y="685" class="val">${escapeXml(formatPercentage(payload.renew))}</text>

  <rect x="810" y="610" width="350" height="100" class="card" />
  <text x="835" y="645" class="label">Adult Literacy Rate</text>
  <text x="835" y="685" class="val">${escapeXml(formatPercentage(payload.literacy))}</text>

  <rect x="40" y="730" width="350" height="100" class="card" />
  <text x="65" y="765" class="label">Life Expectancy</text>
  <text x="65" y="805" class="val">${escapeXml(payload.lifeExp ? `${payload.lifeExp.toFixed(1)} yrs` : 'N/A')}</text>

  <rect x="425" y="730" width="350" height="100" class="card" />
  <text x="450" y="765" class="label">Internet Penetration</text>
  <text x="450" y="805" class="val">${escapeXml(formatPercentage(payload.internet))}</text>

  <rect x="810" y="730" width="350" height="100" class="card" />
  <text x="835" y="765" class="label">Forest Cover</text>
  <text x="835" y="805" class="val">${escapeXml(formatPercentage(payload.forest))}</text>

  <!-- Heritage & Governance -->
  <text x="40" y="890" class="section-title">III. Sovereignty &amp; Cultural Heritage</text>
  <rect x="40" y="910" width="1120" height="160" class="card" />
  <text x="65" y="950" class="label">UNESCO World Heritage Sites (${payload.heritageCount} Documented)</text>
  <text x="65" y="985" style="font-size: 16px; fill: #374151;">${safeHeritageNames}</text>
  <text x="65" y="1030" class="label">Regional Economic Blocs</text>
  <text x="65" y="1055" style="font-size: 16px; fill: #059669; font-weight: bold;">${safeBlocs}</text>

  <!-- Footer Provenance Stamp -->
  <rect x="40" y="1480" width="1120" height="80" fill="#f3f4f6" rx="12" />
  <text x="65" y="1525" style="font-size: 13px; fill: #6b7280;">Curated Data Sources: World Bank WDI (2024), IMF World Economic Outlook, UN DESA WPP, UNESCO World Heritage Centre.</text>
  <text x="65" y="1545" style="font-size: 12px; fill: #9ca3af; font-family: monospace;">Afriata Platform Document ID: AFRIATA-FACTSHEET-${safeId}-2024 • ISO 3166-1 alpha-3: ${safeId}</text>
</svg>`;
}

export function buildFactsheetHtml(payload: FactsheetExportPayload): string {
  const safeName = escapeXml(payload.countryName);
  const safeId = escapeXml(payload.entityId);
  const safeOfficial = escapeXml(payload.officialName || payload.countryName);
  const safeCapital = escapeXml(payload.capital || 'N/A');
  const safeRegion = escapeXml(payload.region);
  const safeM49 = escapeXml(payload.m49);
  const safeHeritageNames = escapeXml(
    payload.heritageNames.slice(0, 6).join(' • ') || 'None formally registered'
  );
  const safeBlocs = escapeXml(payload.memberBlocs.join(' • '));

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${safeName} (${safeId}) — Executive 1-Page Country Brief</title>
  <style>
    @page { size: A4 portrait; margin: 12mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #111827; background: #fff; margin: 0; padding: 20px; line-height: 1.5; }
    .header { border-bottom: 2px solid #059669; padding-bottom: 12px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-start; }
    .title { font-size: 28px; font-weight: 900; margin: 0; color: #064e3b; }
    .subtitle { font-size: 13px; color: #4b5563; margin-top: 4px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 18px; }
    .card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 10px 14px; }
    .label { font-size: 11px; text-transform: uppercase; font-weight: 700; color: #6b7280; letter-spacing: 0.5px; }
    .val { font-size: 20px; font-weight: 800; font-family: monospace; color: #111827; margin-top: 2px; }
    .sec-title { font-size: 14px; font-weight: 800; text-transform: uppercase; color: #047857; margin: 14px 0 8px 0; border-left: 3px solid #059669; padding-left: 8px; }
    .footer { font-size: 10px; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 8px; margin-top: 20px; font-family: monospace; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="title">${safeName} (${safeId})</h1>
      <div class="subtitle">${safeOfficial} • Capital: ${safeCapital} • UN Region: ${safeRegion} • M49: ${safeM49}</div>
    </div>
    <div style="text-align: right; font-size: 11px; font-weight: bold; color: #059669;">
      AFRIATA PAN-AFRICAN DATA PLATFORM<br>
      <span style="font-size: 10px; color: #6b7280;">Harmonized Baseline Edition 2024</span>
    </div>
  </div>

  <div class="sec-title">I. Core Macroeconomics &amp; Demographics</div>
  <div class="grid">
    <div class="card"><div class="label">Total Population</div><div class="val">${escapeXml(formatPopulation(payload.pop))}</div></div>
    <div class="card"><div class="label">Nominal GDP</div><div class="val">${escapeXml(formatGDP(payload.gdpNominal))}</div></div>
    <div class="card"><div class="label">PPP-Adjusted GDP (${escapeXml(payload.pppFactor)}×)</div><div class="val">${escapeXml(formatGDP(payload.gdpPpp))}</div></div>
    <div class="card"><div class="label">GDP Per Capita (Nominal)</div><div class="val">${escapeXml(formatCurrency(payload.gdpPerCapitaNominal))}</div></div>
    <div class="card"><div class="label">GDP Per Capita (PPP)</div><div class="val">${escapeXml(formatCurrency(payload.gdpPerCapitaPpp))}</div></div>
    <div class="card"><div class="label">Human Development Index</div><div class="val">${escapeXml(formatHDI(payload.hdi))}</div></div>
  </div>

  <div class="sec-title">II. Infrastructure, Quality of Life &amp; Energy</div>
  <div class="grid">
    <div class="card"><div class="label">Electricity Grid Access</div><div class="val">${escapeXml(formatPercentage(payload.elec))}</div></div>
    <div class="card"><div class="label">Renewable Energy Share</div><div class="val">${escapeXml(formatPercentage(payload.renew))}</div></div>
    <div class="card"><div class="label">Adult Literacy Rate</div><div class="val">${escapeXml(formatPercentage(payload.literacy))}</div></div>
    <div class="card"><div class="label">Life Expectancy at Birth</div><div class="val">${escapeXml(payload.lifeExp ? `${payload.lifeExp.toFixed(1)} yrs` : 'N/A')}</div></div>
    <div class="card"><div class="label">Internet Penetration</div><div class="val">${escapeXml(formatPercentage(payload.internet))}</div></div>
    <div class="card"><div class="label">Real GDP Growth</div><div class="val">${escapeXml(formatPercentage(payload.growth))}</div></div>
  </div>

  <div class="sec-title">III. Sovereignty, Regional Integration &amp; Heritage</div>
  <div class="card" style="margin-bottom: 12px;">
    <div class="label">UNESCO World Heritage Sites (${payload.heritageCount})</div>
    <div style="font-size: 12px; margin-top: 4px;">${safeHeritageNames}</div>
    <div class="label" style="margin-top: 8px;">Regional Blocs</div>
    <div style="font-size: 12px; font-weight: bold; color: #059669;">${safeBlocs}</div>
  </div>

  <div class="footer">
    Afriata Platform Document ID: AFRIATA-FACTSHEET-${safeId}-2024 • Sources: World Bank WDI, IMF WEO, UN DESA, UNESCO.
  </div>
</body>
</html>`;
}
