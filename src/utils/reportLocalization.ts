export type ReportLookupFn = (
  key: string,
  fallbackOrParams?: string | Record<string, string | number>,
  params?: Record<string, string | number>
) => string;
import { ATLAS_DOI } from '../data/platformMetadata';

const CANONICAL_REPORT_ALIASES: Record<string, string> = {
  'report-bantu-expansion-genomics': 'rep-bantu-expansion-genomics',
  'report-trans-saharan-jurisprudence': 'rep-trans-saharan-jurisprudence',
  'rep-economics-europe-atlantic-2026': 'wkp-economics-europe-atlantic-2026',
};

export function toCanonicalReportId(id: string): string {
  return CANONICAL_REPORT_ALIASES[id] || id;
}

const PUB_TYPE_KEY_MAP: Record<string, string> = {
  working_paper: 'ra.pub_type.working_paper',
  'working paper': 'ra.pub_type.working_paper',
  research_article: 'ra.pub_type.research_article',
  'research article': 'ra.pub_type.research_article',
  research_monograph: 'ra.pub_type_default',
  'research monograph': 'ra.pub_type_default',
  policy_brief: 'wp.type.policy_brief',
  'policy brief': 'wp.type.policy_brief',
  research_note: 'wp.type.research_note',
  'research note': 'wp.type.research_note',
};

export function localizePublicationType(rawType: string | undefined, r: ReportLookupFn): string {
  if (!rawType) return r('ra.pub_type_default', 'Research Monograph');
  const norm = rawType.trim().toLowerCase();
  const key = PUB_TYPE_KEY_MAP[norm] || PUB_TYPE_KEY_MAP[norm.replace(/\s+/g, '_')];
  if (key) {
    return r(key, rawType.replace(/_/g, ' '));
  }
  return rawType.replace(/_/g, ' ');
}

const CATEGORY_KEY_MAP: Record<string, string> = {
  'genetics & admixture': 'ra.cat.genetics',
  genetics: 'ra.cat.genetics',
  'international law & reparations': 'ra.cat.international_law',
  'international law & sovereignty': 'ra.cat.international_law_sovereignty',
  'international-law': 'ra.cat.international_law',
  'development & sociology': 'ra.cat.development_sociology',
  'development & historical economics': 'ra.cat.development_historical_economics',
  'development-sociology': 'ra.cat.development_sociology',
  'working-papers': 'ra.cat.working_papers',
  'working papers': 'ra.cat.working_papers',
};

export function localizeReportCategoryLabel(
  category: string | undefined,
  rawLabel: string | undefined,
  r: ReportLookupFn
): string {
  const byLabel = rawLabel ? CATEGORY_KEY_MAP[rawLabel.trim().toLowerCase()] : undefined;
  const byCat = category ? CATEGORY_KEY_MAP[category.trim().toLowerCase()] : undefined;
  const key = byLabel || byCat;
  if (key) {
    return r(key, rawLabel || category || '');
  }
  return rawLabel || category || '';
}

const REGION_KEY_MAP: Record<string, string> = {
  'northern africa': 'ra.reg.northern_africa',
  'western africa': 'ra.reg.western_africa',
  'central africa': 'ra.reg.central_africa',
  'eastern africa': 'ra.reg.eastern_africa',
  'southern africa': 'ra.reg.southern_africa',
  africa: 'ra.reg.africa',
  americas: 'ra.reg.americas',
  caribbean: 'ra.reg.caribbean',
  europe: 'ra.reg.europe',
  global: 'ra.reg.global',
};

export function localizeReportRegion(region: string, r: ReportLookupFn): string {
  const key = REGION_KEY_MAP[region.trim().toLowerCase()];
  return key ? r(key, region) : region;
}

const INSTITUTION_KEY_MAP: Record<string, string> = {
  'Afriata Research Synthesis (ZéLuis F. Correia)': 'ra.author_synthesis',
  'Afriata Cartographic & Econometric Observatory': 'ra.institution_observatory',
  'ZéLuis F. Correia (Exploratory Working Note)': 'ra.author_note_brief',
  'ZéLuis F. Correia (Literature Synthesis Note)': 'ra.author_note_research',
  'ZéLuis F. Correia (Technical Working Note)': 'ra.author_note_working',
};

export function localizeReportAttribution(value: string, r: ReportLookupFn): string {
  const key = INSTITUTION_KEY_MAP[value.trim()];
  return key ? r(key, value) : value;
}

const SERIES_PATTERNS: Array<{ re: RegExp; key: string }> = [
  { re: /^Afriata Policy Brief No\.\s*(.+)$/i, key: 'wp.series.policy_brief' },
  { re: /^Afriata Research Note No\.\s*(.+)$/i, key: 'wp.series.research_note' },
  { re: /^Afriata Working Paper No\.\s*(.+)$/i, key: 'wp.series.working_paper' },
  { re: /^Working Paper No\.\s*(.+)$/i, key: 'wp.series.wp_badge' },
  { re: /^Synthesis No\.\s*(.+)$/i, key: 'wp.series.synthesis' },
];

export function localizeSeriesNumber(seriesNumber: string | undefined, r: ReportLookupFn): string {
  if (!seriesNumber) return r('wp.type.working_paper', 'Working Paper');
  const trimmed = seriesNumber.trim();
  for (const { re, key } of SERIES_PATTERNS) {
    const match = trimmed.match(re);
    if (match?.[1]) {
      return r(key, trimmed, { n: match[1].trim() });
    }
  }
  return trimmed;
}

export function localizeShortSeriesNumber(seriesNumber: string | undefined, r: ReportLookupFn): string {
  if (!seriesNumber) return '';
  const parts = seriesNumber.split('No.');
  if (parts[1]) {
    return r('wp.series.short', `No.${parts[1]}`, { n: parts[1].trim() });
  }
  return localizeSeriesNumber(seriesNumber, r);
}

const CONCORDANCE_STATUS_KEY_MAP: Record<string, string> = {
  verified_journal: 'ra.conc_status.verified_journal',
  verified_university_press: 'ra.conc_status.verified_university_press',
  open_access_repository: 'ra.conc_status.open_access_repository',
  archival_corpus: 'ra.conc_status.archival_corpus',
  working_paper_series: 'ra.conc_status.working_paper_series',
};

export function localizeConcordanceStatus(status: string, r: ReportLookupFn): string {
  const key = CONCORDANCE_STATUS_KEY_MAP[status];
  if (key) {
    return r(key, status.replace(/_/g, ' ').toUpperCase());
  }
  return status.replace(/_/g, ' ').toUpperCase();
}

const NAV_BADGE_KEY_MAP: Record<string, string> = {
  directory: 'nav_badge.directory',
  'creole dna': 'nav_badge.creole_dna',
  genealogies: 'nav_badge.genealogies',
  crucibles: 'nav_badge.crucibles',
  'ancient dna': 'nav_badge.ancient_dna',
  'caricom / icj': 'nav_badge.caricom_icj',
  'balance sheets': 'nav_badge.balance_sheets',
  'climate debt': 'nav_badge.climate_debt',
  econometric: 'nav_badge.econometric',
  'capital policy': 'nav_badge.capital_policy',
  historical: 'nav_badge.historical',
  archaeogenomics: 'nav_badge.archaeogenomics',
  'timbuktu charters': 'nav_badge.timbuktu_charters',
  'working paper': 'wp.type.working_paper',
  genomics: 'nav_badge.genomics',
  jurisprudence: 'nav_badge.jurisprudence',
  development: 'nav_badge.development',
};

export function localizeReportNavBadge(badge: string, r: ReportLookupFn): string {
  const trimmed = badge.trim();
  const wpMatch = trimmed.match(/^(?:Afriata\s+)?Working Paper No\.\s*(.+)$/i);
  if (wpMatch?.[1]) {
    return r('wp.series.wp_badge', trimmed, { n: wpMatch[1].trim() });
  }
  const key = NAV_BADGE_KEY_MAP[trimmed.toLowerCase()];
  return key ? r(key, trimmed) : trimmed;
}

const ENGLISH_MONTH_INDEX: Record<string, number> = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
};

export function formatLocalizedReportDate(rawDate: string | undefined, language = 'en'): string {
  if (!rawDate) return '';
  const trimmed = rawDate.trim();
  if (!trimmed) return '';

  // ISO date: YYYY-MM-DD
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const d = new Date(Date.UTC(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3])));
    try {
      return new Intl.DateTimeFormat(language, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      }).format(d);
    } catch {
      return trimmed;
    }
  }

  // English "Month YYYY"
  const monthYearMatch = trimmed.match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (monthYearMatch) {
    const mIdx = ENGLISH_MONTH_INDEX[monthYearMatch[1].toLowerCase()];
    if (mIdx !== undefined) {
      const d = new Date(Date.UTC(Number(monthYearMatch[2]), mIdx, 1));
      try {
        return new Intl.DateTimeFormat(language, {
          year: 'numeric',
          month: 'long',
          timeZone: 'UTC',
        }).format(d);
      } catch {
        return trimmed;
      }
    }
  }

  return trimmed;
}

export function extractDoiFromCitationOrFallback(
  citationApa: string | undefined,
  explicitDoi?: string,
  fallbackDoi = ATLAS_DOI
): string {
  if (explicitDoi && explicitDoi.trim()) return explicitDoi.trim();
  if (citationApa) {
    const match = citationApa.match(/(?:https?:\/\/doi\.org\/|DOI:\s*)(10\.\d{4,9}\/[^\s)]+)/i);
    if (match?.[1]) {
      return match[1].replace(/[.,;]+$/, '');
    }
  }
  return fallbackDoi;
}
