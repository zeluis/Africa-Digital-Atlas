import React from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  ExternalLink,
  Search,
} from 'lucide-react';
import type { DoiVerificationResult, CrossrefWork } from '../../services/crossrefService';
import type { DoiConcordanceEntry } from '../../data/reportDoiConcordance';
import type { ResearchReport } from '../../data/reportsData';
import { SAFE_EXTERNAL_LINK_PROPS } from '../../data/externalLinksRegistry';
import { getCategoryTextClass } from '../../utils/categoryTheme';
import {
  localizeConcordanceStatus,
  localizeReportCategoryLabel,
  toCanonicalReportId,
  type ReportLookupFn,
} from '../../utils/reportLocalization';

export interface DoiAuditReportCardProps {
  report: ResearchReport;
  concordance?: DoiConcordanceEntry;
  result?: DoiVerificationResult;
  candidates?: CrossrefWork[];
  isUserOverridden: boolean;
  isHighlighted: boolean;
  cardRef?: React.RefObject<HTMLDivElement | null>;
  isSearching: boolean;
  dv: (k: string) => string;
  rep: ReportLookupFn;
  onVerifySingle: (reportId: string) => void;
  onSearchCandidates: (reportId: string, title: string, author?: string) => void;
  onApplyCandidate: (report: ResearchReport, cand: CrossrefWork) => void;
}

export const DoiAuditReportCard: React.FC<DoiAuditReportCardProps> = ({
  report,
  concordance,
  result,
  candidates,
  isUserOverridden,
  isHighlighted,
  cardRef,
  isSearching,
  dv,
  rep,
  onVerifySingle,
  onSearchCandidates,
  onApplyCandidate,
}) => {
  const activeDoi = concordance?.doi || report.doi;

  return (
    <div
      ref={isHighlighted ? cardRef : undefined}
      tabIndex={isHighlighted ? -1 : undefined}
      aria-current={isHighlighted ? 'true' : undefined}
      data-report-id={report.id}
      data-highlighted-report={isHighlighted ? 'true' : undefined}
      className={`p-4 rounded-2xl border shadow-2xs space-y-3 transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-amber-500 ${
        isHighlighted
          ? 'border-amber-500 dark:border-amber-400 bg-amber-50/60 dark:bg-amber-950/25 ring-2 ring-amber-500/30 dark:ring-amber-400/25'
          : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-3xs font-mono font-bold">
            <span className={getCategoryTextClass(report.categoryColor)}>
              {localizeReportCategoryLabel(report.category, report.categoryLabel, rep)}
            </span>

            {isUserOverridden && (
              <span className="text-purple-700 dark:text-purple-300">
                · {dv('override_badge')}
              </span>
            )}

            {concordance && !isUserOverridden && (
              <span className="text-emerald-700 dark:text-emerald-300">
                · {localizeConcordanceStatus(concordance.status, rep)}
              </span>
            )}
          </div>

          <h3 className="text-sm font-bold text-zinc-900 dark:text-white leading-snug">
            {rep(`rd.${toCanonicalReportId(report.id)}.t`, report.title)}
          </h3>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-zinc-500">
            <span>DOI:</span>
            <span className="text-amber-600 dark:text-amber-400 font-bold">{activeDoi}</span>
            {concordance?.journal && (
              <>
                <span>•</span>
                <span className="text-zinc-600 dark:text-zinc-400 font-sans italic">{concordance.journal}</span>
              </>
            )}
          </div>
        </div>

        {/* Status Badge & Actions */}
        <div className="flex items-center gap-2">
          {result ? (
            result.status === 'verified' ? (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Crossref 200 OK</span>
              </span>
            ) : result.status === 'mismatch' ? (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-bold border border-amber-200 dark:border-amber-800">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                <span>{dv('status_mismatch')}</span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-bold border border-rose-200 dark:border-rose-800">
                <XCircle className="w-3.5 h-3.5 text-rose-500" />
                <span>Crossref 404</span>
              </span>
            )
          ) : (
            <span className="text-xs text-zinc-400 italic">{dv('not_audited')}</span>
          )}

          <button
            type="button"
            onClick={() => onVerifySingle(report.id)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title={dv('verify_single_title')}
            aria-label={dv('verify_single_title')}
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Result Details / Warnings */}
      {result && (
        <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 text-xs space-y-2">
          {result.status === 'verified' && (
            <div className="flex items-start gap-2 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{dv('res_verified')}:</p>
                <p className="text-zinc-700 dark:text-zinc-300 italic">"{result.actualTitle}"</p>
                <p className="text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {result.journal} • {result.authors?.slice(0, 3).join(', ')} ({result.publishedYear})
                </p>
              </div>
            </div>
          )}

          {result.status === 'mismatch' && (
            <div className="space-y-2">
              <div className="flex items-start gap-2 text-amber-800 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                <div>
                  <p className="font-bold">{dv('res_mismatch')}</p>
                  <p className="text-zinc-700 dark:text-zinc-300 italic">{dv('res_reg_title')}: "{result.actualTitle}"</p>
                  <p className="text-zinc-500 dark:text-zinc-400">{dv('res_sim')}: {Math.round((result.similarityScore || 0) * 100)}%</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-zinc-200/60 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => onSearchCandidates(report.id, report.title, report.authors?.[0])}
                  disabled={isSearching}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-amber-950 dark:hover:bg-amber-900 text-amber-900 dark:text-amber-200 text-2xs font-semibold cursor-pointer"
                >
                  <Search className="w-3 h-3" />
                  <span>{isSearching ? dv('searching') : dv('auto_find')}</span>
                </button>

                <a
                  href={result.fallbackUrls.googleScholar}
                  {...SAFE_EXTERNAL_LINK_PROPS}
                  className="flex items-center gap-1 text-2xs text-zinc-600 dark:text-zinc-400 hover:underline"
                >
                  <span>{dv('scholar')}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {result.status === 'not_found' && (
            <div className="space-y-2">
              <div className="flex items-start gap-2 text-rose-700 dark:text-rose-300">
                <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                <div>
                  <p className="font-bold">{dv('res_404_title')}</p>
                  <p className="text-zinc-600 dark:text-zinc-400">
                    {dv('res_404_desc').replace('{doi}', result.doi)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-zinc-200/60 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => onSearchCandidates(report.id, report.title, report.authors?.[0])}
                  disabled={isSearching}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-2xs font-semibold cursor-pointer"
                >
                  <Search className="w-3 h-3" />
                  <span>{dv('search_real')}</span>
                </button>

                <a
                  href={result.fallbackUrls.googleScholar}
                  {...SAFE_EXTERNAL_LINK_PROPS}
                  className="flex items-center gap-1 text-2xs text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>{dv('scholar_fallback')}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {/* Render search candidates if found */}
          {candidates && candidates.length > 0 && (
            <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800 space-y-2">
              <span className="font-bold text-zinc-900 dark:text-white block">
                {dv('cand_heading')}
              </span>
              <div className="space-y-1.5">
                {candidates.slice(0, 3).map((cand, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 text-2xs"
                  >
                    <div className="truncate">
                      <span className="font-bold text-zinc-800 dark:text-zinc-200 block truncate">{cand.title}</span>
                      <span className="text-zinc-500 font-mono text-3xs">
                        DOI: {cand.doi} • {cand.containerTitle} ({cand.publishedYear || rep('ra.not_available', 'N/A')})
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onApplyCandidate(report, cand)}
                      className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-3xs whitespace-nowrap cursor-pointer shadow-2xs"
                    >
                      {dv('use_doi')}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DoiAuditReportCard;
