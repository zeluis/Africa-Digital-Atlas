/**
 * Asynchronous In-Memory Cached SVG Map Loader
 * Loads the raw public/africa-final.svg file once and extracts structured layer elements
 * completely decoupled from the JavaScript bundle.
 */

import { useState, useEffect } from 'react';
import { 
  AFRICA_FINAL_MAP, 
  AfricaFinalCountryPath, 
  AfricaFinalAdmin1Path,
  updateAfricaFinalMapWithAdmin1 
} from '../data/africaFinalGeometry';
import { resolveAppBasePath } from './assetPath';
import { fetchWithTimeout } from './apiClient';
import { resolveLazyAssetUrl } from './lazyDataLoader';

/**
 * Asynchronous In-Memory Cached SVG Map Loader
 * Loads pre-parsed Admin-1 vector geometry JSON (or falls back to public/africa-final.svg)
 * completely decoupled from the JavaScript bundle.
 */

const africaFinalAdmin1PathsUrl = resolveLazyAssetUrl(
  () => new URL('../data/africaFinalAdmin1Paths.json', import.meta.url).href
);

let cachedSvgText: string | null = null;
let cachedSvgPromise: Promise<string> | null = null;
let parsedCountryMapCache: Record<string, AfricaFinalCountryPath> | null = null;
let loadCountryMapPromise: Promise<Record<string, AfricaFinalCountryPath>> | null = null;

export async function fetchAfricaFinalSvg(): Promise<string> {
  if (cachedSvgText) {
    return cachedSvgText;
  }
  if (cachedSvgPromise) {
    return cachedSvgPromise;
  }

  cachedSvgPromise = (async () => {
    // Resolve asset path respecting mounted base path (crucial for GitHub Pages /sub-path/ deployment)
    const base = resolveAppBasePath();
    const assetCandidates = Array.from(
      new Set([
        `${base}africa-final.svg`,
        './africa-final.svg',
        '/africa-final.svg'
      ])
    );

    let lastError: Error | null = null;
    for (const url of assetCandidates) {
      try {
        const response = await fetchWithTimeout(url, { timeoutMs: 15000 });
        if (response.ok) {
          const text = await response.text();
          // Ensure we actually got an SVG and not an HTML 404 fallback page
          if (text.includes('<svg') || text.includes('xmlns="http://www.w3.org/2000/svg"')) {
            cachedSvgText = text;
            return text;
          }
        }
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
      }
    }

    cachedSvgPromise = null;
    throw lastError || new Error('Failed to load vector map asset from any known base path candidate.');
  })();

  return cachedSvgPromise;
}

export interface ParsedSvgFeature {
  id: string;
  d: string;
  originalFill: string;
  originalClass?: string;
}

export interface ParsedAfricaMapData {
  viewBox: string;
  nonAfricanLands: ParsedSvgFeature[];
  coastlineIslands: ParsedSvgFeature[];
  waterBodies: ParsedSvgFeature[];
  countries: ParsedSvgFeature[];
  admin1Paths: ParsedSvgFeature[];
}

let parsedMapDataCache: ParsedAfricaMapData | null = null;

export function parseAfricaFinalSvg(svgText: string): ParsedAfricaMapData {
  if (parsedMapDataCache) {
    return parsedMapDataCache;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(svgText, 'image/svg+xml');
  const svgEl = doc.querySelector('svg');
  const viewBox = svgEl?.getAttribute('viewBox') || '0 0 5796.6572 5867.728';

  const nonAfricanLands: ParsedSvgFeature[] = [];
  const coastlineIslands: ParsedSvgFeature[] = [];
  const waterBodies: ParsedSvgFeature[] = [];
  const countries: ParsedSvgFeature[] = [];
  const admin1Paths: ParsedSvgFeature[] = [];

  const paths = doc.querySelectorAll('path');
  paths.forEach((path) => {
    const id = path.getAttribute('id') || '';
    const d = path.getAttribute('d') || '';
    const fill = path.getAttribute('fill') || path.style.fill || '#10b981';
    const className = path.getAttribute('class') || '';

    if (!d) return;

    const feature: ParsedSvgFeature = {
      id,
      d,
      originalFill: fill,
      originalClass: className
    };

    if (id.startsWith('path') || id.startsWith('non-afr') || id.includes('Europe') || id.includes('Arabia')) {
      nonAfricanLands.push(feature);
    } else if (id.startsWith('water') || id.includes('lake') || fill === '#38bdf8' || fill === '#0284c7') {
      waterBodies.push(feature);
    } else if (id.startsWith('island') || id.startsWith('coast')) {
      coastlineIslands.push(feature);
    } else if (id.length === 3 || id.length === 2 || /^[A-Z]{2,3}$/.test(id)) {
      countries.push(feature);
    } else if (id.includes('_') || id.startsWith('sub_') || id.startsWith('adm1_')) {
      admin1Paths.push(feature);
    } else {
      countries.push(feature);
    }
  });

  parsedMapDataCache = {
    viewBox,
    nonAfricanLands,
    coastlineIslands,
    waterBodies,
    countries,
    admin1Paths
  };

  return parsedMapDataCache;
}

function extractTagAttr(tag: string, attrName: string): string {
  const match = tag.match(new RegExp(`\\b${attrName}="([^"]*)"`, 'i'));
  return match ? match[1] : '';
}

/**
 * Extracts all 1,017 Admin-1 vector geometries and groups them by sovereign country ISO3.
 * Merges with the lightweight country metadata into AFRICA_FINAL_MAP.
 */
export function parseAfricaFinalCountryMap(svgText: string): Record<string, AfricaFinalCountryPath> {
  if (parsedCountryMapCache) {
    return parsedCountryMapCache;
  }

  const admin1ByCountry: Record<string, AfricaFinalAdmin1Path[]> = {};
  for (const iso3 of Object.keys(AFRICA_FINAL_MAP)) {
    admin1ByCountry[iso3] = [];
  }

  // Fast DOM-based path extraction
  if (typeof DOMParser !== 'undefined') {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(svgText, 'image/svg+xml');
      const admin1Els = doc.querySelectorAll('path[data-level="admin1"]');

      if (admin1Els.length > 0) {
        admin1Els.forEach((path) => {
          const iso3 = (path.getAttribute('data-iso3') || '').toUpperCase().trim();
          const id = path.getAttribute('id') || '';
          const name = path.getAttribute('data-label') || '';
          const seq = path.getAttribute('data-admin1-seq') || '';
          const d = path.getAttribute('d') || '';

          if (iso3 && d) {
            if (!admin1ByCountry[iso3]) {
              admin1ByCountry[iso3] = [];
            }
            admin1ByCountry[iso3].push({ id, name, seq, d });
          }
        });
      }
    } catch {
      // Fall through to regex parser
    }
  }

  // Attribute-order-agnostic regex fallback if DOMParser is unavailable or yielded no paths
  const totalExtractedCount = Object.values(admin1ByCountry).reduce((acc, curr) => acc + curr.length, 0);
  if (totalExtractedCount === 0) {
    const pathTags = svgText.match(/<path\b[^>]*data-level="admin1"[^>]*>/gi) || [];
    for (const tag of pathTags) {
      const iso3 = extractTagAttr(tag, 'data-iso3').toUpperCase().trim();
      const id = extractTagAttr(tag, 'id');
      const label = extractTagAttr(tag, 'data-label');
      const seq = extractTagAttr(tag, 'data-admin1-seq');
      const d = extractTagAttr(tag, 'd');
      if (iso3 && d) {
        if (!admin1ByCountry[iso3]) {
          admin1ByCountry[iso3] = [];
        }
        admin1ByCountry[iso3].push({ id, name: label, seq, d });
      }
    }
  }

  // Update in-memory AFRICA_FINAL_MAP so synchronous references have the paths
  const updatedMap = updateAfricaFinalMapWithAdmin1(admin1ByCountry);
  parsedCountryMapCache = { ...updatedMap };
  return parsedCountryMapCache;
}

/**
 * Asynchronously loads pre-parsed Admin-1 geometry JSON (zero main-thread XML parsing),
 * falling back cleanly to streaming & parsing public/africa-final.svg if unavailable.
 */
export async function loadAfricaFinalCountryMap(): Promise<Record<string, AfricaFinalCountryPath>> {
  if (parsedCountryMapCache) {
    return parsedCountryMapCache;
  }
  if (loadCountryMapPromise) {
    return loadCountryMapPromise;
  }

  loadCountryMapPromise = (async () => {
    if (africaFinalAdmin1PathsUrl && typeof fetch !== 'undefined') {
      try {
        const res = await fetchWithTimeout(africaFinalAdmin1PathsUrl, { timeoutMs: 12000 });
        if (res.ok) {
          const admin1ByCountry = (await res.json()) as Record<string, AfricaFinalAdmin1Path[]>;
          if (admin1ByCountry && typeof admin1ByCountry === 'object' && Object.keys(admin1ByCountry).length >= 50) {
            const updatedMap = updateAfricaFinalMapWithAdmin1(admin1ByCountry);
            parsedCountryMapCache = { ...updatedMap };
            return parsedCountryMapCache;
          }
        }
      } catch {
        // Fall through to SVG asset parsing fallback
      }
    }

    const svgText = await fetchAfricaFinalSvg();
    return parseAfricaFinalCountryMap(svgText);
  })();

  try {
    return await loadCountryMapPromise;
  } finally {
    if (!parsedCountryMapCache) {
      loadCountryMapPromise = null;
    }
  }
}

function checkIsMapLoaded(): boolean {
  if (parsedCountryMapCache) return true;
  const loadedCount = Object.values(AFRICA_FINAL_MAP).filter(c => c.admin1 && c.admin1.length > 0).length;
  return loadedCount >= 50;
}

/**
 * React hook to consume streamed Africa vector map data with loading & error states.
 */
export function useAfricaFinalMap() {
  const [mapData, setMapData] = useState<Record<string, AfricaFinalCountryPath>>(() => parsedCountryMapCache || AFRICA_FINAL_MAP);
  const [isLoaded, setIsLoaded] = useState<boolean>(checkIsMapLoaded);
  const [isLoading, setIsLoading] = useState<boolean>(() => !checkIsMapLoaded());
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;

    if (checkIsMapLoaded()) {
      setMapData((prev) => (parsedCountryMapCache && prev !== parsedCountryMapCache ? parsedCountryMapCache : prev));
      setIsLoaded(true);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    loadAfricaFinalCountryMap()
      .then((data) => {
        if (isMounted) {
          setMapData(data);
          setIsLoaded(true);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err instanceof Error ? err : new Error(String(err)));
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return { mapData, isLoaded, isLoading, error };
}
