import { atlas } from '../data/atlas-store';
import { AtlasEntity, IndicatorDefinition } from '../data/types';

/**
 * Triggers a client-side Blob download with proper URL lifecycle cleanup
 */
export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 100);
}

export function escapeXml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Triggers a client-side file download with the specified filename and MIME type
 */
export function downloadFile(filename: string, content: string, mimeType: string = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  downloadBlob(filename, blob);
}

/**
 * Encodes an HTMLCanvasElement as a PNG Blob.
 */
export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to encode canvas as PNG'));
    }, 'image/png');
  });
}

export interface RasterizeSvgOptions {
  width: number;
  height: number;
  scale?: number;
  background?: 'white' | 'dark' | 'transparent' | string;
  drawOverlay?: (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => void;
}

/**
 * Rasterizes an SVG markup string onto an offscreen 2D canvas with guaranteed Blob URL cleanup.
 */
export async function rasterizeSvgToCanvas(
  svgXml: string,
  { width, height, scale = 2, background = 'transparent', drawOverlay }: RasterizeSvgOptions
): Promise<HTMLCanvasElement | null> {
  const normalizedSvg = /^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/i.test(svgXml)
    ? svgXml
    : svgXml.replace(/^<svg(?=[\s>])/i, '<svg xmlns="http://www.w3.org/2000/svg"');

  const svgBlob = new Blob([normalizedSvg], { type: 'image/svg+xml;charset=utf-8' });
  const blobUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to decode SVG markup for PNG export'));
      image.src = blobUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (background === 'dark') {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (background === 'white') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (background && background !== 'transparent') {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    drawOverlay?.(ctx, canvas);
    return canvas;
  } finally {
    URL.revokeObjectURL(blobUrl);
  }
}

export interface SerializeSvgExportOptions {
  isDark?: boolean;
  mutateClone?: (clone: SVGSVGElement) => void;
  commentHeader?: string;
}

const SVG_CSS_VAR_RE = /var\(\s*(--[A-Za-z0-9_-]+)\s*(?:,\s*([^)]+))?\)/g;

/**
 * Clones a live SVG element and embeds standalone CSS rules + resolved CSS variables
 * inside the exported SVG markup so downloaded .svg files and Blob PNG rasterization
 * preserve typography, cartographic halos, fills, and Recharts styles offline without relaxing page CSP.
 */
export function serializeSvgWithExportStyles(
  svgEl: SVGSVGElement,
  options: SerializeSvgExportOptions = {}
): string {
  const doc = svgEl.ownerDocument || document;
  const isDark =
    options.isDark ??
    (typeof document !== 'undefined' && document.documentElement.classList.contains('dark'));

  const clonedSvg = svgEl.cloneNode(true) as SVGSVGElement;
  clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clonedSvg.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
  clonedSvg.setAttribute('version', '1.1');

  if (!clonedSvg.getAttribute('viewBox')) {
    const rect = typeof svgEl.getBoundingClientRect === 'function' ? svgEl.getBoundingClientRect() : null;
    const width = Number(clonedSvg.getAttribute('width')) || (rect && rect.width > 0 ? Math.round(rect.width) : 800);
    const height = Number(clonedSvg.getAttribute('height')) || (rect && rect.height > 0 ? Math.round(rect.height) : 450);
    clonedSvg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  }

  // Resolve CSS custom properties on presentation attributes inside the cloned SVG
  if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
    try {
      const rootStyles = window.getComputedStyle(doc.documentElement);
      const resolveVars = (val: string): string =>
        val.replace(SVG_CSS_VAR_RE, (_m, varName: string, fallback?: string) => {
          const resolved = rootStyles.getPropertyValue(varName)?.trim();
          return resolved || (fallback ? fallback.trim() : '');
        });

      const elements = [clonedSvg, ...Array.from(clonedSvg.querySelectorAll('*'))];
      for (const el of elements) {
        for (const attr of ['fill', 'stroke', 'stop-color', 'color']) {
          const raw = el.getAttribute(attr);
          if (raw && raw.includes('var(')) {
            const resolved = resolveVars(raw);
            if (resolved) el.setAttribute(attr, resolved);
          }
        }
      }
    } catch {
      // Non-browser or partial DOM test environment: skip runtime computed lookup
    }
  }

  options.mutateClone?.(clonedSvg);

  const textColor = isDark ? '#e4e4e7' : '#18181b';
  const mutedTextColor = isDark ? '#a1a1aa' : '#52525b';
  const gridStrokeColor = isDark ? '#3f3f46' : '#d4d4d8';
  const standaloneCss = [
    `svg { font-family: "Plus Jakarta Sans Variable", "Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: ${textColor}; }`,
    `* { animation: none !important; transition: none !important; }`,
    `.cartographic-label { font-family: "Plus Jakarta Sans Variable", "Plus Jakarta Sans", system-ui, -apple-system, sans-serif; paint-order: stroke fill; stroke-linejoin: round; stroke-linecap: round; text-rendering: geometricPrecision; }`,
    `.font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; }`,
    `.font-bold { font-weight: 700; }`,
    `.font-semibold { font-weight: 600; }`,
    `.font-medium { font-weight: 500; }`,
    `.select-none { user-select: none; }`,
    `.pointer-events-none { pointer-events: none; }`,
    `.text-\\[9px\\] { font-size: 9px; }`,
    `.text-\\[10px\\] { font-size: 10px; }`,
    `.text-\\[11px\\] { font-size: 11px; }`,
    `.text-\\[12px\\] { font-size: 12px; }`,
    isDark
      ? `.fill-zinc-900, .dark\\:fill-zinc-100 { fill: #f4f4f5; }`
      : `.fill-zinc-900 { fill: #18181b; } .fill-zinc-100 { fill: #f4f4f5; }`,
    `.recharts-text, .recharts-cartesian-axis-tick-value, .recharts-label { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; fill: ${mutedTextColor}; }`,
    `.recharts-legend-item-text { font-family: system-ui, -apple-system, sans-serif; font-size: 12px; fill: ${textColor}; }`,
    `.recharts-cartesian-grid line { stroke: ${gridStrokeColor}; stroke-opacity: 0.45; }`,
  ].join('\n');

  const styleEl = doc.createElementNS('http://www.w3.org/2000/svg', 'style');
  styleEl.setAttribute('type', 'text/css');
  styleEl.textContent = standaloneCss;
  clonedSvg.insertBefore(styleEl, clonedSvg.firstChild);

  const serializer = new XMLSerializer();
  const serialized = serializer.serializeToString(clonedSvg);
  if (options.commentHeader) {
    const trimmedHeader = options.commentHeader.trim();
    const formattedHeader = trimmedHeader.startsWith('<!--')
      ? options.commentHeader
      : `<!-- ${trimmedHeader} -->\n`;
    return serialized.startsWith('<!--') ? serialized : `${formattedHeader}${serialized}`;
  }
  return serialized;
}

/**
 * Converts SVG markup directly to a rasterized PNG Blob with guaranteed resource cleanup.
 */
export async function svgMarkupToPngBlob(
  svgXml: string,
  options: RasterizeSvgOptions
): Promise<Blob> {
  const canvas = await rasterizeSvgToCanvas(svgXml, options);
  if (!canvas) {
    throw new Error('Canvas 2D context unavailable for PNG export');
  }
  return canvasToPngBlob(canvas);
}

const CSV_FORMULA_PREFIX_RE = /^[=+\-@\t\r]|^\s+[=+\-@]/;

/**
 * Escapes a single CSV cell value against formula injection (=, +, -, @, tab, CR)
 * and RFC-4180 quote/comma/newline delimiters.
 */
export function escapeCsvCell(
  value: string | number | boolean | null | undefined,
  options?: { quoteAllStrings?: boolean }
): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : '';
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }

  let str = String(value);
  const isFormulaRisk = CSV_FORMULA_PREFIX_RE.test(str);
  if (isFormulaRisk) {
    str = `'${str}`;
  }

  const escaped = str.replace(/"/g, '""');
  if (options?.quoteAllStrings || isFormulaRisk || /[",\r\n]/.test(str)) {
    return `"${escaped}"`;
  }
  return escaped;
}

/**
 * Exports all 54 African countries with selected or all indicators to CSV
 */
export function exportCountriesToCsv(selectedIndicatorIds?: string[]): void {
  const entities = atlas.getAllEntities();
  const allIndicators = atlas.getAllIndicators();
  const indicatorsToExport = selectedIndicatorIds && selectedIndicatorIds.length > 0
    ? allIndicators.filter(i => selectedIndicatorIds.includes(i.id))
    : allIndicators;

  const indicatorHeaders = indicatorsToExport.flatMap(i => [
    escapeCsvCell(`${i.name} [${i.id}] (${i.unit})`, { quoteAllStrings: true }),
    escapeCsvCell(`${i.id}_Status`, { quoteAllStrings: true })
  ]);

  const headers = [
    'ISO3_Code',
    'ISO2_Code',
    'Country_Name',
    'Official_Name',
    'Capital_City',
    'UN_Geoscheme_Region',
    'Subregion',
    'Population',
    'Land_Area_Km2',
    'Languages',
    'Currency_Code',
    ...indicatorHeaders
  ];

  const rows = entities.map(entity => {
    const pop = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL');
    const indicatorValues = indicatorsToExport.flatMap(ind => {
      const obs = atlas.getLatestObservation(entity.id, ind.id);
      if (!obs || obs.value === null) return ['', ''];
      return [
        escapeCsvCell(obs.value),
        escapeCsvCell(obs.status || 'observed')
      ];
    });

    const langStr = entity.languages?.official?.join('; ') || '';

    return [
      escapeCsvCell(entity.id),
      escapeCsvCell(entity.iso2),
      escapeCsvCell(entity.name, { quoteAllStrings: true }),
      escapeCsvCell(entity.officialName || entity.name, { quoteAllStrings: true }),
      escapeCsvCell(entity.capital || '', { quoteAllStrings: true }),
      escapeCsvCell(entity.region, { quoteAllStrings: true }),
      escapeCsvCell(entity.subregion || '', { quoteAllStrings: true }),
      escapeCsvCell(pop ?? ''),
      escapeCsvCell(entity.landAreaKm2 ?? ''),
      escapeCsvCell(langStr, { quoteAllStrings: true }),
      escapeCsvCell(entity.currency?.code || ''),
      ...indicatorValues
    ].join(',');
  });

  const exportedAt = new Date().toISOString();
  const metaLines = [
    '# Afriata: Africa Data Atlas - Master Matrix Export',
    '# DOI: 10.6084/m9.figshare.34065711',
    '# License: CC BY 4.0 (Data/Assets) / MIT (Code)',
    `# Exported At: ${exportedAt}`,
    '# Epistemic Flags: Numeric values remain pure floats; companion *_Status columns record observed, derived, estimated, or forecast classification',
    '# Errata / Data Corrections: https://github.com/zeluis/Africa-Digital-Atlas/blob/main/CORRECTIONS.md',
    '#'
  ];

  const csvContent = '\uFEFF' + [...metaLines, headers.join(','), ...rows].join('\r\n');
  downloadFile(`africa_atlas_master_dataset_${exportedAt.slice(0, 10)}.csv`, csvContent, 'text/csv;charset=utf-8');
}

/**
 * Exports complete country and indicator catalog as structured JSON
 */
export function exportCountriesToJson(selectedIndicatorIds?: string[]): void {
  const manifest = atlas.getManifest();
  const entities = atlas.getAllEntities();
  const allIndicators = atlas.getAllIndicators();
  const indicatorsToExport = selectedIndicatorIds && selectedIndicatorIds.length > 0
    ? allIndicators.filter(i => selectedIndicatorIds.includes(i.id))
    : allIndicators;

  const dataset = entities.map(entity => {
    const metrics: Record<string, { value: number | null; unit: string; period?: number; sourceId?: string; status?: string; notes?: string }> = {};
    indicatorsToExport.forEach(ind => {
      const obs = atlas.getLatestObservation(entity.id, ind.id);
      metrics[ind.id] = {
        value: obs && obs.value !== null ? obs.value : null,
        unit: ind.unit,
        period: obs?.period,
        sourceId: obs?.sourceId || ind.preferredSource,
        status: obs?.status || 'observed',
        ...(obs?.notes ? { notes: obs.notes } : {})
      };
    });

    const pop = atlas.getIndicatorValue(entity.id, 'SP.POP.TOTL');

    return {
      id: entity.id,
      iso2: entity.iso2,
      name: entity.name,
      officialName: entity.officialName,
      capital: entity.capital,
      region: entity.region,
      subregion: entity.subregion,
      population: pop,
      landAreaKm2: entity.landAreaKm2,
      languages: entity.languages,
      currency: entity.currency,
      coordinates: entity.coordinates,
      metrics
    };
  });

  const payload = {
    metadata: {
      title: 'Africa Data Atlas & Socio-Economic Database',
      version: manifest.atlasVersion,
      doi: '10.6084/m9.figshare.34065711',
      correctionsUrl: 'https://github.com/zeluis/Africa-Digital-Atlas/blob/main/CORRECTIONS.md',
      observationStatusSchema: ['observed', 'derived', 'estimated', 'forecast'],
      exportedAt: new Date().toISOString(),
      license: 'CC-BY-4.0 Open Access',
      countryCount: entities.length,
      indicatorCount: indicatorsToExport.length,
      sources: ['World Bank WDI 2024', 'IMF WEO 2024', 'UNDP HDI 2024', 'UNESCO World Heritage', 'SlaveVoyages 2024']
    },
    indicators: indicatorsToExport.map(i => ({
      id: i.id,
      name: i.name,
      domain: i.domain,
      unit: i.unit,
      source: i.preferredSource,
      definition: i.definition
    })),
    data: dataset
  };

  downloadFile(`africa_atlas_export_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
}

/**
 * Exports bivariate correlation dataset to CSV
 */
export function exportBivariateCorrelationToCsv(
  indicatorX: IndicatorDefinition,
  indicatorY: IndicatorDefinition,
  data: Array<{ entityId: string; entityName: string; region: string; x: number; y: number; size?: number }>,
  stats: { r: number; r2: number; slope: number; intercept: number }
): void {
  const metaLines = [
    `# Africa Data Atlas - Bivariate Correlation Export`,
    `# DOI: 10.6084/m9.figshare.34065711`,
    `# License: CC BY 4.0 (Data/Assets) / MIT (Code)`,
    `# Errata / Data Corrections: https://github.com/zeluis/Africa-Digital-Atlas/blob/main/CORRECTIONS.md`,
    `# Generated At: ${new Date().toISOString()}`,
    `# Indicator X: ${indicatorX.name} [${indicatorX.id}] (${indicatorX.unit})`,
    `# Indicator Y: ${indicatorY.name} [${indicatorY.id}] (${indicatorY.unit})`,
    `# Sample Size (N): ${data.length}`,
    `# Pearson Correlation (r): ${stats.r.toFixed(4)}`,
    `# Coefficient of Determination (R^2): ${stats.r2.toFixed(4)}`,
    `# Linear Regression Fit: Y = ${stats.slope.toFixed(4)} * X + ${stats.intercept.toFixed(4)}`,
    `#`
  ];

  const headers = [
    'Country_ID',
    'Country_Name',
    'UN_Region',
    escapeCsvCell(`X_${indicatorX.id}`),
    escapeCsvCell(`Y_${indicatorY.id}`),
    'Fitted_Y',
    'Residual'
  ];
  const rows = data.map(d => {
    const fittedY = stats.slope * d.x + stats.intercept;
    const residual = d.y - fittedY;
    return [
      escapeCsvCell(d.entityId),
      escapeCsvCell(d.entityName, { quoteAllStrings: true }),
      escapeCsvCell(d.region, { quoteAllStrings: true }),
      escapeCsvCell(d.x),
      escapeCsvCell(d.y),
      escapeCsvCell(fittedY.toFixed(4)),
      escapeCsvCell(residual.toFixed(4))
    ].join(',');
  });

  const content = '\uFEFF' + [...metaLines, headers.join(','), ...rows].join('\r\n');
  downloadFile(`correlation_${indicatorX.id}_vs_${indicatorY.id}.csv`, content, 'text/csv;charset=utf-8');
}

/**
 * Exports Trans-Atlantic Slave Trade Route Flows to CSV
 */
export async function exportSlaveVoyagesToCsv(): Promise<void> {
  const { REGIONAL_ROUTE_FLOWS } = await import('../data/slaveVoyagesData');
  const headers = [
    'Route_ID',
    'Source_African_Region',
    'Target_American_Region',
    'Documented_Voyages_Count',
    'Embarked_Captives_Count',
    'Disembarked_Captives_Count',
    'Captive_Mortality_Count',
    'Mortality_Rate_Pct',
    'Peak_Century',
    'Primary_National_Carriers'
  ];

  const rows = REGIONAL_ROUTE_FLOWS.map(route => [
    escapeCsvCell(route.id),
    escapeCsvCell(route.sourceRegion, { quoteAllStrings: true }),
    escapeCsvCell(route.targetRegion, { quoteAllStrings: true }),
    escapeCsvCell(route.voyagesCount),
    escapeCsvCell(route.embarkedCount),
    escapeCsvCell(route.disembarkedCount),
    escapeCsvCell(route.embarkedCount - route.disembarkedCount),
    escapeCsvCell(route.avgMortalityRate),
    escapeCsvCell(route.peakCentury, { quoteAllStrings: true }),
    escapeCsvCell(route.primaryCarriers.map(c => `${c.carrier} (${c.percentage}%)`).join('; '), { quoteAllStrings: true })
  ].join(','));

  const exportedAt = new Date().toISOString();
  const metaLines = [
    '# Afriata: Africa Data Atlas - SlaveVoyages Regional Flows Export',
    '# Primary Source: SlaveVoyages Consortium (Trans-Atlantic & Intra-American Databases, 1514-1866)',
    '# DOI: 10.6084/m9.figshare.34065711',
    '# License: CC BY 4.0 (Data/Assets) / MIT (Code)',
    `# Exported At: ${exportedAt}`,
    '# Errata / Data Corrections: https://github.com/zeluis/Africa-Digital-Atlas/blob/main/CORRECTIONS.md',
    '#'
  ];

  const content = '\uFEFF' + [...metaLines, headers.join(','), ...rows].join('\r\n');
  downloadFile(`transatlantic_slave_voyages_regional_flows.csv`, content, 'text/csv;charset=utf-8');
}

/**
 * Generates Academic BibTeX references for master reports and atlas data
 */
export function exportAcademicBibtex(reportKey?: 'atlas' | 'molecular' | 'nunn'): void {
  const bibtexEntries: Record<string, string> = {
    atlas: `@software{correia_africa_atlas_2026,
  title = {Africa Data Atlas \\& Cartographic Observatory: An interactive atlas of geography, indicators and historical trade flows},
  author = {Correia, Z{\\'e}Luis F.},
  year = {2026},
  publisher = {Afriata},
  doi = {10.6084/m9.figshare.34065711},
  url = {https://doi.org/10.6084/m9.figshare.34065711},
  note = {Repository: https://github.com/zeluis/Africa-Digital-Atlas; ORCID: 0000-0001-9421-6555; 2015-2024 curated indicator snapshot for 54 African states, SlaveVoyages summary (1514-1866), and ethnic-group cartography}
}

@article{bird2023dense,
  title = {Dense sampling of ethnic groups within African countries reveals fine-scale genetic structure and extensive historical admixture},
  author = {Bird, Nancy and others},
  journal = {Science Advances},
  volume = {9},
  number = {13},
  pages = {eabq2616},
  year = {2023},
  doi = {10.1126/sciadv.abq2616},
  note = {Co-authored; clustering framework only}
}

@article{tishkoff2009genetic,
  title = {The genetic structure and history of Africans and African Americans},
  author = {Tishkoff, Sarah A. and others},
  journal = {Science},
  volume = {324},
  number = {5930},
  pages = {1035--1044},
  year = {2009},
  doi = {10.1126/science.1172257},
  note = {Co-authored; clustering framework only}
}`,
    molecular: `@article{micheletti2020genetic,
  title = {Genetic Consequences of the Transatlantic Slave Trade in the Americas},
  author = {Micheletti, Steven J. and Bryc, Katarzyna and Ancona, Joanna L. and others},
  journal = {The American Journal of Human Genetics},
  volume = {107},
  number = {2},
  pages = {265--277},
  year = {2020},
  publisher = {Elsevier},
  doi = {10.1016/j.ajhg.2020.06.012}
}

@article{forteslima2017genomic,
  title = {Genomic insights into the origin and demographic history of Runaways (Maroons) in French Guiana and Suriname},
  author = {Fortes-Lima, Cesar and Laurent, Romain and Thouzeau, Valentin and others},
  journal = {Nature Communications},
  volume = {8},
  pages = {1496},
  year = {2017},
  doi = {10.1038/s41467-017-01496-6}
}`,
    nunn: `@article{nunn2008long,
  title = {The Long-Term Effects of Africa's Slave Trades},
  author = {Nunn, Nathan},
  journal = {The Quarterly Journal of Economics},
  volume = {123},
  number = {1},
  pages = {139--176},
  year = {2008},
  publisher = {MIT Press},
  doi = {10.1162/qjec.2008.123.1.139}
}

@article{nunnwantchekon2011slave,
  title = {The Slave Trade and the Origins of Mistrust in Africa},
  author = {Nunn, Nathan and Wantchekon, Leonard},
  journal = {American Economic Review},
  volume = {101},
  number = {7},
  pages = {3221--3252},
  year = {2011},
  doi = {10.1257/aer.101.7.3221}
}

@article{whatley2014gun,
  title = {The Gun-Slave Hypothesis and the 18th Century British Slave Trade},
  author = {Whatley, Warren C.},
  journal = {The Journal of Economic History},
  volume = {74},
  number = {2},
  pages = {516--546},
  year = {2014},
  publisher = {Cambridge University Press}
}`
  };

  const headerLines = [
    '% Afriata: Africa Data Atlas - BibTeX Citations',
    '% DOI: 10.6084/m9.figshare.34065711',
    '% License: CC BY 4.0 (Data/Assets) / MIT (Code)',
    '% Errata / Data Corrections: https://github.com/zeluis/Africa-Digital-Atlas/blob/main/CORRECTIONS.md',
    '',
  ].join('\n');
  const selectedBib = reportKey ? bibtexEntries[reportKey] : Object.values(bibtexEntries).join('\n\n');
  downloadFile(`citations_${reportKey || 'all'}.bib`, `${headerLines}${selectedBib}`, 'text/plain;charset=utf-8');
}
