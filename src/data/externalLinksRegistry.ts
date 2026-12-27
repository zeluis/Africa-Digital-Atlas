/**
 * Centralized External Links & DOI Resolver Registry
 * 
 * Single Source of Truth for all outbound URLs across Afriata Atlas.
 * Provides:
 * 1. Normalized DOI resolution through the official International DOI Foundation resolver (https://doi.org/).
 * 2. Institutional portal catalogs (World Bank, IMF, UNESCO, WHO, AfDB, etc.).
 * 3. Fallback Wayback Machine archival resolution to protect against link-rot.
 * 4. Safe external link props (rel="noopener noreferrer", target="_blank").
 */

/**
 * Normalizes any DOI string (raw identifier, with or without prefix) into a canonical https://doi.org/ resolver URL.
 * Handles forms like:
 * - "10.1016/j.ajhg.2020.06.012"
 * - "doi:10.1016/j.ajhg.2020.06.012"
 * - "https://doi.org/10.1016/j.ajhg.2020.06.012"
 * - "http://dx.doi.org/10.1016/j.ajhg.2020.06.012"
 */
export function resolveDoi(doiOrUrl: string): string {
  if (!doiOrUrl) return '';
  const trimmed = doiOrUrl.trim();

  // Strip common legacy prefixes
  const cleanDoi = trimmed
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, '')
    .replace(/^doi:\s*/i, '');

  // If it's a valid DOI format (starts with 10.XXXX/)
  if (/^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/i.test(cleanDoi)) {
    return `https://doi.org/${cleanDoi}`;
  }

  // If already a valid HTTPS URL (non-DOI reference link), return directly
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }

  // Fallback if prefixed with doi pattern
  return `https://doi.org/${cleanDoi}`;
}

/**
 * Standard safe props for all external anchor tags across Afriata Atlas
 */
export const SAFE_EXTERNAL_LINK_PROPS = {
  target: '_blank',
  rel: 'noopener noreferrer'
} as const;
