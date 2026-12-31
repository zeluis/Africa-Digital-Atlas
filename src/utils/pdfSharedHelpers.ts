/**
 * Shared PDF text-rendering, image-loading, and canvas-composition helpers
 * for Afriata academic dossier exports (lazy-loaded on demand).
 */

import type { jsPDF } from 'jspdf';
import { resolveAssetPath, getAssetCandidateUrls } from './assetPath';
import { COUNTRY_SILHOUETTES, ensureCountrySilhouettesLoaded } from '../data/countrySilhouettes';
import { getCountryRegionTonalPalette } from '../data/unGeoschemeColors';
import { UN_M49_NUMERIC_CODES } from '../data/svgGeographySystem';
import { rasterizeSvgToCanvas } from './exportUtils';
import { fetchWithTimeout } from './apiClient';
import { atlas } from '../data/atlas-store';

export const loadJsPDF = () => import('jspdf');
export const loadAtlasFormatters = () => import('../data/atlas-formatters');

export interface LoadedImageData {
  dataUrl: string;
  width: number;
  height: number;
  aspectRatio: number;
  format: 'JPEG' | 'PNG';
}

const NON_WINANSI_REGEX = /[^\u0000-\u00FF\u20AC\u2013\u2014\u2018\u2019\u201C\u201D\u2022]/;

/**
 * Renders text lines cleanly to jsPDF. Pure WinAnsi uses vector doc.text; lines containing
 * Ethiopic/Ge'ez, Arabic, Yoruba dot-under, or IPA glyphs render via a crisp 3x canvas strip
 * so non-WinAnsi characters do not garble when generating academic PDFs in browser runtime.
 */
export function drawPdfTextLines(
  doc: jsPDF,
  lines: string[],
  x: number,
  y: number,
  lineHeightMm: number,
  options?: { fontSizePt?: number; colorRgb?: [number, number, number]; maxWidthMm?: number; italic?: boolean; bold?: boolean }
): number {
  let cursorY = y;
  const fontSizePt = options?.fontSizePt ?? 8.5;
  const maxWidthMm = options?.maxWidthMm ?? 174;
  const [r, g, b] = options?.colorRgb ?? [50, 45, 40];

  for (const line of lines) {
    if (!NON_WINANSI_REGEX.test(line)) {
      doc.text(line, x, cursorY);
      cursorY += lineHeightMm;
      continue;
    }

    let renderedAsImage = false;
    if (typeof document !== 'undefined') {
      try {
        const pxPerMm = 11.81; // ~300 DPI
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(64, Math.ceil(maxWidthMm * pxPerMm));
        canvas.height = Math.max(24, Math.ceil(lineHeightMm * pxPerMm * 1.25));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          const weight = options?.bold ? '700 ' : '';
          const style = options?.italic ? 'italic ' : '';
          const fontPx = Math.round(fontSizePt * 4.16);
          ctx.font = `${style}${weight}${fontPx}px "Noto Sans", "Noto Sans Ethiopic", "Noto Naskh Arabic", "DejaVu Sans", serif`;
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          ctx.textBaseline = 'middle';
          ctx.fillText(line, 0, canvas.height * 0.52);
          const stripDataUrl = canvas.toDataURL('image/png');
          doc.addImage(stripDataUrl, 'PNG', x, cursorY - lineHeightMm * 0.72, maxWidthMm, lineHeightMm * 1.15);
          renderedAsImage = true;
        }
      } catch {
        renderedAsImage = false;
      }
    }

    if (!renderedAsImage) {
      doc.text(line.normalize('NFKD').replace(/[^\x20-\xFF]/g, '?'), x, cursorY);
    }
    cursorY += lineHeightMm;
  }

  return cursorY;
}

/**
 * Loads an image from a URL or array of candidate URLs,
 * draws it to an offscreen canvas to avoid taint/format issues in jsPDF,
 * and returns an untainted Data URL with dimension metadata.
 */
export async function loadImageAsDataUrl(
  urlOrCandidates: string | string[],
  preferredFormat: 'JPEG' | 'PNG' = 'JPEG'
): Promise<LoadedImageData | null> {
  if (typeof window === 'undefined') return null;

  const rawList = Array.isArray(urlOrCandidates) ? urlOrCandidates : [urlOrCandidates];
  const candidates: string[] = [];

  for (const item of rawList) {
    if (!item || typeof item !== 'string') continue;
    // Get candidate fallbacks (maps external si.regeneratedidentities.org -> local /assets/archives/ etc.)
    const subCandidates = getAssetCandidateUrls(item);
    for (const c of subCandidates) {
      if (!candidates.includes(c)) candidates.push(c);
    }
    const resolved = resolveAssetPath(item);
    if (resolved && !candidates.includes(resolved)) {
      candidates.push(resolved);
    }
  }

  for (const url of candidates) {
    let objectUrl = '';
    try {
      try {
        const res = await fetchWithTimeout(url, { timeoutMs: 8000 });
        if (res.ok) {
          const blob = await res.blob();
          objectUrl = URL.createObjectURL(blob);
        }
      } catch {
        // Fetch failed (likely CORS on remote URL), fallback to direct img.src
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';

      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Image load timeout')), 8000);
        img.onload = () => {
          clearTimeout(timer);
          resolve();
        };
        img.onerror = (e) => {
          clearTimeout(timer);
          reject(e);
        };
        img.src = objectUrl || url;
      });

      const naturalW = img.naturalWidth || img.width || 600;
      const naturalH = img.naturalHeight || img.height || 450;

      const canvas = document.createElement('canvas');
      canvas.width = naturalW;
      canvas.height = naturalH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        continue;
      }

      if (preferredFormat === 'JPEG') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, naturalW, naturalH);
      }
      ctx.drawImage(img, 0, 0, naturalW, naturalH);

      const mime = preferredFormat === 'PNG' ? 'image/png' : 'image/jpeg';
      const dataUrl = canvas.toDataURL(mime, 0.95);

      return {
        dataUrl,
        width: naturalW,
        height: naturalH,
        aspectRatio: naturalW / naturalH,
        format: preferredFormat
      };
    } catch {
      // Try next candidate
      continue;
    } finally {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    }
  }

  return null;
}

/**
 * Renders the authentic SVG boundary contour for an African nation onto an offscreen canvas
 * and returns a crisp, high-DPI PNG data URL.
 */
export async function renderCountrySilhouetteToCanvas(
  countryId: string,
  width: number = 320,
  height: number = 320
): Promise<LoadedImageData | null> {
  if (typeof window === 'undefined') return null;
  await ensureCountrySilhouettesLoaded();

  const silhouette = COUNTRY_SILHOUETTES[countryId.toUpperCase()];
  if (!silhouette || !silhouette.path) return null;

  const palette = getCountryRegionTonalPalette(countryId);
  const m49 = UN_M49_NUMERIC_CODES[countryId.toUpperCase()] || '000';
  const gradId = `pdf-sil-grad-${countryId}`;

  const svgXml = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="${silhouette.viewBox}" width="${width}" height="${height}">
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${palette.warmAccent}" stop-opacity="0.55" />
          <stop offset="100%" stop-color="${palette.deepTone}" stop-opacity="0.2" />
        </linearGradient>
      </defs>

      <!-- Background Radar Grid -->
      <rect x="0" y="0" width="100%" height="100%" fill="none" stroke="#E7E5E4" stroke-width="0.8" stroke-dasharray="4,4" rx="16" />
      <circle cx="50%" cy="50%" r="35%" fill="none" stroke="#E7E5E4" stroke-width="0.6" stroke-dasharray="3,3" />

      <!-- Authentic Country Boundary Contour -->
      <path d="${silhouette.path}" fill="url(#${gradId})" stroke="${palette.warmAccent}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />

      <!-- Capital City Beacon Pin Point -->
      ${silhouette.capital ? `
        <g transform="translate(${silhouette.capital.x}, ${silhouette.capital.y})">
          <circle r="10" fill="${palette.warmAccent}" opacity="0.3" />
          <circle r="5" fill="${palette.warmAccent}" opacity="0.85" />
          <circle r="2" fill="#FFFFFF" />
        </g>
      ` : ''}

      <!-- Watermark Identifiers -->
      <text x="12" y="24" font-family="monospace" font-size="11" font-weight="bold" fill="#78716C">M49: ${m49}</text>
      <text x="${width - 45}" y="${height - 12}" font-family="monospace" font-size="16" font-weight="900" fill="#D6D3D1" opacity="0.6">${countryId}</text>
    </svg>
  `.trim();

  const canvas = await rasterizeSvgToCanvas(svgXml, { width, height, scale: 2 });
  if (!canvas) return null;

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: width * 2,
    height: height * 2,
    aspectRatio: width / height,
    format: 'PNG'
  };
}

/**
 * Synthesizes a publication-grade sovereign header plaque on a 2x Retina canvas
 * complete with regional gradient, flag, official metadata, 4 core indicator tiles,
 * and the authentic SVG country silhouette.
 */
export interface CountryHeaderCanvasInput {
  id: string;
  name: string;
  officialName?: string;
  capital: string;
  region: string;
  subregion?: string;
  landAreaKm2?: number;
  gdpNominalUsd?: number;
  population?: number;
  hdi?: number;
}

export async function composeCountryHeaderCanvas(
  country: CountryHeaderCanvasInput
): Promise<LoadedImageData | null> {
  if (typeof window === 'undefined') return null;

  const { formatGDP, formatPopulation, formatCurrency } = await loadAtlasFormatters();

  const width = 1400;
  const height = 440;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const palette = getCountryRegionTonalPalette(country.id);
  const nominalGdp = atlas.getIndicatorValue(country.id, 'NY.GDP.MKTP.CD') ?? country.gdpNominalUsd ?? null;
  const population = atlas.getIndicatorValue(country.id, 'SP.POP.TOTL') ?? country.population ?? null;
  const hdi = atlas.getIndicatorValue(country.id, 'UNDP.HDI.INDEX') ?? country.hdi ?? null;
  const gdpPerCapita = population && population > 0 && nominalGdp && nominalGdp > 0 ? Math.round((nominalGdp * 1e9) / (population * 1e6)) : null;
  const entity = atlas.getEntity(country.id);
  const iso2 = (entity?.iso2 || country.id.slice(0, 2)).toLowerCase();

  // 1. Directional Gradient Background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, palette.gradientStart || '#F5F5F4');
  grad.addColorStop(0.5, palette.gradientMid || '#E7E5E4');
  grad.addColorStop(1, palette.gradientEnd || '#D6D3D1');

  // Draw rounded card container
  ctx.fillStyle = grad;
  ctx.strokeStyle = palette.atlasBorder || '#D6D3D1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(10, 10, width - 20, height - 20, 24);
  ctx.fill();
  ctx.stroke();

  // 2. Load Flag
  try {
    const flagImg = new Image();
    flagImg.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      flagImg.onload = () => resolve();
      flagImg.onerror = reject;
      flagImg.src = `https://flagcdn.com/${iso2}.svg`;
    });
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(40, 42, 84, 56, 8);
    ctx.clip();
    ctx.drawImage(flagImg, 40, 42, 84, 56);
    ctx.restore();
    ctx.strokeStyle = '#D6D3D1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(40, 42, 84, 56);
  } catch {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(40, 42, 84, 56, 8);
    ctx.fill();
    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(country.id, 56, 78);
  }

  // 3. Country Titles & Identity
  const textLeft = 145;
  ctx.fillStyle = '#18181B';
  ctx.font = 'bold 44px "Plus Jakarta Sans Variable", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(country.name, textLeft, 74);

  // Region Badge
  ctx.font = 'bold 16px "Plus Jakarta Sans Variable", "Plus Jakarta Sans", monospace';
  ctx.fillStyle = '#047857';
  ctx.fillText(`• ${country.region}`, textLeft + ctx.measureText(country.name).width + 18, 70);

  ctx.fillStyle = '#52525B';
  ctx.font = 'normal 20px "Plus Jakarta Sans Variable", "Plus Jakarta Sans", system-ui, sans-serif';
  const official = country.officialName || country.name;
  ctx.fillText(official.slice(0, 55), textLeft, 108);

  // Metadata ribbon: Capital, Land Area, ISO
  ctx.font = '16px monospace';
  ctx.fillStyle = '#71717A';
  const metaLine = `Capital: ${country.capital}   |   Land Area: ${(country.landAreaKm2 || 0).toLocaleString()} km²   |   ISO-3: ${country.id} / ${iso2.toUpperCase()}`;
  ctx.fillText(metaLine, textLeft, 140);

  // 4. Draw 4 Elevated Core Metrics Cards
  const statBoxY = 175;
  const statBoxW = 205;
  const statBoxH = 95;
  const stats = [
    { label: 'POPULATION', val: formatPopulation(population), color: '#047857' },
    { label: 'NOMINAL GDP', val: formatGDP(nominalGdp), color: '#0284C7' },
    { label: 'GDP PER CAPITA', val: gdpPerCapita !== null && gdpPerCapita > 0 ? formatCurrency(gdpPerCapita) : '—', color: '#059669' },
    { label: 'HUMAN DEV. (HDI)', val: hdi !== null && hdi > 0 ? hdi.toFixed(3) : '—', color: '#B45309' },
  ];

  stats.forEach((stat, idx) => {
    const bx = 40 + (idx * (statBoxW + 16));
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#E4E4E7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, statBoxY, statBoxW, statBoxH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#71717A';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(stat.label, bx + 14, statBoxY + 30);

    ctx.fillStyle = stat.color;
    ctx.font = 'bold 24px monospace';
    ctx.fillText(stat.val, bx + 14, statBoxY + 68);
  });

  // Subtitle / Regional Blocs line
  ctx.font = '15px monospace';
  ctx.fillStyle = '#52525B';
  const blocsStr = entity?.blocs?.join('  •  ') || 'African Continental Free Trade Area (AfCFTA)';
  ctx.fillText(`Regional Economic Blocs: ${blocsStr}`, 40, 310);

  // 5. Render Authentic Country Silhouette on the right side
  try {
    const silData = await renderCountrySilhouetteToCanvas(country.id, 320, 320);
    if (silData) {
      const silImg = new Image();
      await new Promise<void>((resolve, reject) => {
        silImg.onload = () => resolve();
        silImg.onerror = reject;
        silImg.src = silData.dataUrl;
      });

      const silX = width - 400;
      const silY = 35;
      const silW = 360;
      const silH = 370;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.strokeStyle = '#E4E4E7';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(silX, silY, silW, silH, 20);
      ctx.fill();
      ctx.stroke();

      ctx.drawImage(silImg, silX + 20, silY + 25, 320, 320);
    }
  } catch (err) {
    console.warn('Failed to draw silhouette on header canvas:', err);
  }

  const dataUrl = canvas.toDataURL('image/png');
  return {
    dataUrl,
    width,
    height,
    aspectRatio: width / height,
    format: 'PNG'
  };
}

/**
 * Captures the live country header element from DOM if present,
 * or synthesizes an ultra-crisp high-DPI header image with flag, silhouette, and indicators.
 */
export async function captureCountryHeaderImage(
  headerElementId: string = 'country-dossier-header-card',
  country: CountryHeaderCanvasInput
): Promise<LoadedImageData | null> {
  if (typeof window === 'undefined') return null;

  // 1. Try DOM capture first via html-to-image
  if (typeof document !== 'undefined') {
    const element = document.getElementById(headerElementId);
    if (element) {
      try {
        const { toPng } = await import('html-to-image');
        const dataUrl = await toPng(element, {
          quality: 0.95,
          pixelRatio: 2,
          filter: (node: HTMLElement) => {
            if (node.tagName === 'BUTTON') return false;
            if (node.classList?.contains('print:hidden')) return false;
            return true;
          }
        });

        const img = new Image();
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = reject;
          img.src = dataUrl;
        });

        const w = img.naturalWidth || 1400;
        const h = img.naturalHeight || 440;
        return {
          dataUrl,
          width: w,
          height: h,
          aspectRatio: w / h,
          format: 'PNG'
        };
      } catch (err) {
        console.warn('Live DOM header capture fallback to synthetic composer:', err);
      }
    }
  }

  // 2. Fallback to synthetic high-DPI canvas composer
  return composeCountryHeaderCanvas(country);
}
