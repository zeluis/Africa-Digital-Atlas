/**
 * Verified DOI & Academic Publication Concordance Registry
 *
 * Serves as the curated mapping between Afriata research monographs,
 * working papers, and drop-in reports to genuine Crossref DOIs, peer-reviewed
 * journal articles, and open-access repositories.
 *
 * Supports user overrides from imported JSON files (saved to localStorage).
 */

import { sanitizeDoi } from '../services/crossrefService';
import { readStorageJson, writeStorageJson, removeStorageKey } from '../utils/storageCache';
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface DoiConcordanceEntry {
  id: string; // Report ID, working paper ID, or normalized title slug
  title: string;
  doi?: string;
  canonicalUrl: string;
  verifiedTitle?: string;
  journal?: string;
  authors?: string[];
  year?: number;
  status: 'verified_journal' | 'verified_university_press' | 'open_access_repository' | 'archival_corpus' | 'working_paper_series';
  notes?: string;
}

const LOCAL_STORAGE_KEY = 'afriata_user_doi_concordance_v1';

/**
 * Baseline Curated Concordance Map for Afriata Research Publications
 * Populated lazily from reportDoiConcordance.json via ensureDoiConcordanceLoaded().
 */
export const BASELINE_DOI_CONCORDANCE: Record<string, DoiConcordanceEntry> = {};

const reportDoiConcordanceUrl = resolveLazyAssetUrl(
  () => new URL('./reportDoiConcordance.json', import.meta.url).href
);

const doiConcordanceStore = createLazyAssetStore<Record<string, DoiConcordanceEntry>>(
  [reportDoiConcordanceUrl],
  (payloads) => {
    const raw = (payloads[0] || {}) as Record<string, DoiConcordanceEntry>;
    Object.assign(BASELINE_DOI_CONCORDANCE, raw);
    return BASELINE_DOI_CONCORDANCE;
  },
  () => BASELINE_DOI_CONCORDANCE
);

export const ensureDoiConcordanceLoaded = doiConcordanceStore.ensureLoaded;
export const isDoiConcordanceLoaded = doiConcordanceStore.isLoaded;
export const subscribeDoiConcordance = doiConcordanceStore.subscribe;
export const useDoiConcordanceLoaded = doiConcordanceStore.useLoaded;

/**
 * Normalizes title for loose fuzzy lookups in concordance
 */
export function normalizeTitleKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/^research:\s*/i, '')
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Retrieves the active user concordance overrides from localStorage
 */
export function getUserConcordanceOverrides(): Record<string, Partial<DoiConcordanceEntry>> {
  const parsed = readStorageJson<Record<string, Partial<DoiConcordanceEntry>>>(LOCAL_STORAGE_KEY, {});
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
  let modified = false;

  // Purge outdated or erroneous overrides for Working Paper No. 08
  for (const [key, val] of Object.entries(parsed)) {
    const entry = val as Partial<DoiConcordanceEntry>;
    if (
      entry?.doi === '10.1515/9780773576810-003' ||
      key === 'wkp-economics-europe-atlantic-2026' ||
      key === 'rep-economics-europe-atlantic-2026' ||
      key === 'Atlantic Slavery, European Development, and Colonial Extraction'
    ) {
      delete parsed[key];
      modified = true;
    }
  }

  if (modified) {
    writeStorageJson(LOCAL_STORAGE_KEY, parsed);
  }
  return parsed;
}

/**
 * Gets the merged concordance entry (User Override > Baseline)
 */
export function getConcordanceEntry(reportIdOrTitle: string): DoiConcordanceEntry | undefined {
  const userOverrides = getUserConcordanceOverrides();

  // 1. Exact match by ID
  if (userOverrides[reportIdOrTitle]) {
    const base = BASELINE_DOI_CONCORDANCE[reportIdOrTitle] || {
      id: reportIdOrTitle,
      title: reportIdOrTitle,
      canonicalUrl: '',
      status: 'verified_journal'
    };
    return { ...base, ...userOverrides[reportIdOrTitle] };
  }
  if (BASELINE_DOI_CONCORDANCE[reportIdOrTitle]) {
    return BASELINE_DOI_CONCORDANCE[reportIdOrTitle];
  }

  // 2. Fuzzy match by normalized title
  const normTarget = normalizeTitleKey(reportIdOrTitle);
  for (const [key, entry] of Object.entries(userOverrides)) {
    if (normalizeTitleKey(entry.title || key) === normTarget) {
      const base = BASELINE_DOI_CONCORDANCE[key] || {
        id: key,
        title: entry.title || key,
        canonicalUrl: '',
        status: 'verified_journal'
      };
      return { ...base, ...entry };
    }
  }
  for (const entry of Object.values(BASELINE_DOI_CONCORDANCE)) {
    if (normalizeTitleKey(entry.title) === normTarget || normalizeTitleKey(entry.id) === normTarget) {
      return entry;
    }
  }

  return undefined;
}

/**
 * Resolves the safest, verified academic URL for any report, avoiding dead 404s.
 */
export function getVerifiedPublicationUrl(reportIdOrTitle: string, rawDoi?: string): {
  url: string;
  doi?: string;
  isVerified: boolean;
  badge: string;
  source: string;
  verifiedTitle?: string;
  journal?: string;
} {
  const concordance = getConcordanceEntry(reportIdOrTitle);

  if (concordance) {
    return {
      url: concordance.canonicalUrl,
      doi: concordance.doi,
      isVerified: true,
      badge: concordance.status.replace(/_/g, ' ').toUpperCase(),
      source: 'Curated Concordance',
      verifiedTitle: concordance.verifiedTitle,
      journal: concordance.journal
    };
  }

  const cleanDoi = rawDoi ? sanitizeDoi(rawDoi) : '';
  if (cleanDoi && /^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/i.test(cleanDoi)) {
    return {
      url: `https://doi.org/${cleanDoi}`,
      doi: cleanDoi,
      isVerified: false,
      badge: 'UNVERIFIED DOI',
      source: 'Raw DOI'
    };
  }

  // Fallback to Google Scholar query
  const query = encodeURIComponent(reportIdOrTitle);
  return {
    url: `https://scholar.google.com/scholar?q=${query}`,
    isVerified: false,
    badge: 'GOOGLE SCHOLAR',
    source: 'Academic Search'
  };
}

/**
 * Imports a user-uploaded JSON file of report titles and DOIs into localStorage.
 */
export function importUserConcordanceJson(jsonContent: string): {
  success: boolean;
  count: number;
  error?: string;
} {
  try {
    const parsed = JSON.parse(jsonContent);
    const normalizedMap: Record<string, Partial<DoiConcordanceEntry>> = {};
    let count = 0;

    if (Array.isArray(parsed)) {
      parsed.forEach((item, idx) => {
        const idOrTitle = item.id || item.title || item.reportId || `entry-${idx + 1}`;
        const cleanDoi = item.doi ? sanitizeDoi(item.doi) : undefined;
        const canonicalUrl = item.url || (cleanDoi ? `https://doi.org/${cleanDoi}` : '');

        normalizedMap[idOrTitle] = {
          id: idOrTitle,
          title: item.title || idOrTitle,
          doi: cleanDoi,
          canonicalUrl,
          verifiedTitle: item.verifiedTitle || item.title,
          journal: item.journal || item.publisher,
          authors: Array.isArray(item.authors) ? item.authors : (typeof item.authors === 'string' ? [item.authors] : undefined),
          year: typeof item.year === 'number' ? item.year : undefined,
          status: 'verified_journal',
          notes: item.notes || 'User uploaded via JSON concordance'
        };
        count++;
      });
    } else if (typeof parsed === 'object' && parsed !== null) {
      interface UploadedConcordanceEntry {
        doi?: string;
        url?: string;
        canonicalUrl?: string;
        title?: string;
        verifiedTitle?: string;
        journal?: string;
        publisher?: string;
        authors?: unknown;
        year?: unknown;
        notes?: string;
      }
      for (const [key, val] of Object.entries(parsed)) {
        const isStr = typeof val === 'string';
        const item: UploadedConcordanceEntry =
          !isStr && typeof val === 'object' && val !== null ? (val as UploadedConcordanceEntry) : {};
        const cleanDoi = item.doi ? sanitizeDoi(item.doi) : (isStr ? sanitizeDoi(val) : undefined);
        const canonicalUrl = item.url || item.canonicalUrl || (cleanDoi ? `https://doi.org/${cleanDoi}` : '');

        normalizedMap[key] = {
          id: key,
          title: item.title || key,
          doi: cleanDoi,
          canonicalUrl,
          verifiedTitle: item.verifiedTitle || item.title,
          journal: item.journal || item.publisher,
          authors: Array.isArray(item.authors) ? item.authors : undefined,
          year: typeof item.year === 'number' ? item.year : undefined,
          status: 'verified_journal',
          notes: item.notes || 'User uploaded via JSON concordance'
        };
        count++;
      }
    } else {
      return { success: false, count: 0, error: 'JSON must be an array of publications or an object dictionary.' };
    }

    if (count === 0) {
      return { success: false, count: 0, error: 'No valid publication entries found in JSON.' };
    }

    // Save to localStorage
    const existing = getUserConcordanceOverrides();
    const merged = { ...existing, ...normalizedMap };
    writeStorageJson(LOCAL_STORAGE_KEY, merged);

    return { success: true, count };
  } catch (err: unknown) {
    return { success: false, count: 0, error: `Invalid JSON syntax: ${err instanceof Error ? err.message : String(err)}` };
  }
}

/**
 * Exports the combined baseline + user concordance as a formatted JSON string
 * that the user can download, edit, or commit.
 */
export function exportCurrentConcordanceJson(): string {
  const userOverrides = getUserConcordanceOverrides();
  const combined: Record<string, DoiConcordanceEntry> = { ...BASELINE_DOI_CONCORDANCE };

  for (const [key, val] of Object.entries(userOverrides)) {
    combined[key] = {
      ...(combined[key] || {
        id: key,
        title: val.title || key,
        canonicalUrl: val.canonicalUrl || '',
        status: 'verified_journal'
      }),
      ...val
    };
  }

  return JSON.stringify(combined, null, 2);
}

/**
 * Clears user concordance overrides from localStorage
 */
export function clearUserConcordanceOverrides(): void {
  removeStorageKey(LOCAL_STORAGE_KEY);
}
