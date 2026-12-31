const CANONICAL_REPORT_ALIASES: Record<string, string> = {
  'report-bantu-expansion-genomics': 'rep-bantu-expansion-genomics',
  'report-trans-saharan-jurisprudence': 'rep-trans-saharan-jurisprudence',
  'rep-economics-europe-atlantic-2026': 'wkp-economics-europe-atlantic-2026',
};

export function toCanonicalReportId(id: string): string {
  return CANONICAL_REPORT_ALIASES[id] || id;
}
