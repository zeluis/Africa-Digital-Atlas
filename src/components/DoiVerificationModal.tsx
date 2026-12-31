import React, { useState, useEffect } from 'react';
import { AtlasDialog } from './common/AtlasDialog';
import { AtlasTabList } from './common/AtlasTabList';
import { getCategoryTextClass } from '../utils/categoryTheme';
import { 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  RefreshCw, 
  Upload, 
  Download, 
  ExternalLink, 
  Search, 
  FileText, 
  ShieldCheck,
  Globe2,
  Trash2,
  Database
} from 'lucide-react';
import { 
  verifyDoiWithCrossref, 
  searchCrossrefByTitle, 
  DoiVerificationResult, 
  CrossrefWork,
  generateAcademicFallbacks 
} from '../services/crossrefService';
import { 
  getConcordanceEntry, 
  importUserConcordanceJson, 
  exportCurrentConcordanceJson, 
  clearUserConcordanceOverrides,
  getUserConcordanceOverrides,
  DoiConcordanceEntry,
  useDoiConcordanceLoaded
} from '../data/reportDoiConcordance';
import { getAllReports } from '../data/reportsDataLoader';
import { SAFE_EXTERNAL_LINK_PROPS } from '../data/externalLinksRegistry';
import { downloadFile } from '../utils/exportUtils';
import { readUploadedTextFile } from '../utils/fileUpload';
import { useLocaleNamespace } from '../i18n/LanguageContext';
import {
  localizeConcordanceStatus,
  localizeReportCategoryLabel,
  toCanonicalReportId,
} from '../utils/reportLocalization';

interface DoiVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialReportId?: string;
}

export const DoiVerificationModal: React.FC<DoiVerificationModalProps> = ({
  isOpen,
  onClose,
  initialReportId
}) => {
  const _er = useLocaleNamespace('editorial');
  const rep = useLocaleNamespace('reports');
  const dv = (k: string) => _er(`doi_mod.${k}`);
  const [activeTab, setActiveTab] = useState<'audit' | 'upload' | 'template'>('audit');
  const [verificationResults, setVerificationResults] = useState<Record<string, DoiVerificationResult>>({});
  const [isVerifying, setIsVerifying] = useState(false);
  const [uploadText, setUploadText] = useState('');
  const [uploadFeedback, setUploadFeedback] = useState<{ success: boolean; message: string } | null>(null);
  const [searchCandidates, setSearchCandidates] = useState<Record<string, CrossrefWork[]>>({});
  const [searchingId, setSearchingId] = useState<string | null>(null);
  const [userOverrides, setUserOverrides] = useState<Record<string, Partial<DoiConcordanceEntry>>>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const verifyDelayTimerRef = React.useRef<number | null>(null);
  const highlightedCardRef = React.useRef<HTMLDivElement | null>(null);
  const focusedTargetRef = React.useRef<string | null>(null);
  useDoiConcordanceLoaded();

  useEffect(() => {
    return () => {
      if (verifyDelayTimerRef.current !== null) {
        window.clearTimeout(verifyDelayTimerRef.current);
      }
    };
  }, []);

  const allReports = React.useMemo(() => Object.values(getAllReports()), []);
  const targetCanonicalId = initialReportId ? toCanonicalReportId(initialReportId) : null;
  const isTargetReport = (id: string) =>
    Boolean(initialReportId && (id === initialReportId || toCanonicalReportId(id) === targetCanonicalId));
  const highlightedReport = React.useMemo(
    () => (initialReportId ? allReports.find((r) => isTargetReport(r.id)) ?? null : null),
    [allReports, initialReportId, targetCanonicalId]
  );

  useEffect(() => {
    if (isOpen) {
      setUserOverrides(getUserConcordanceOverrides());
      if (initialReportId) {
        setActiveTab('audit');
      } else {
        focusedTargetRef.current = null;
      }
    } else {
      focusedTargetRef.current = null;
    }
  }, [isOpen, initialReportId, allReports]);

  useEffect(() => {
    if (!isOpen || !initialReportId || activeTab !== 'audit') return;
    if (focusedTargetRef.current === initialReportId) return;
    if (typeof window === 'undefined') return;
    const rafId = window.requestAnimationFrame(() => {
      const el = highlightedCardRef.current;
      if (!el) return;
      focusedTargetRef.current = initialReportId;
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView?.({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      el.focus?.({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, initialReportId, activeTab, highlightedReport]);

  if (!isOpen) return null;

  /**
   * Run real-time Crossref API verification for a single report
   */
  const handleVerifySingle = async (reportId: string) => {
    const report = allReports.find(r => r.id === reportId);
    if (!report) return;

    const concordance = getConcordanceEntry(report.id);
    const targetDoi = concordance?.doi || report.doi;

    const result = await verifyDoiWithCrossref(targetDoi, report.title, true);
    setVerificationResults(prev => ({ ...prev, [report.id]: result }));
  };

  /**
   * Run real-time Crossref API batch audit across all reports
   */
  const handleVerifyAll = async () => {
    setIsVerifying(true);
    const results: Record<string, DoiVerificationResult> = {};

    for (const report of allReports) {
      const concordance = getConcordanceEntry(report.id);
      const targetDoi = concordance?.doi || report.doi;
      try {
        const res = await verifyDoiWithCrossref(targetDoi, report.title, true);
        results[report.id] = res;
      } catch (e: unknown) {
        results[report.id] = {
          doi: targetDoi,
          status: 'error',
          resolvedUrl: `https://scholar.google.com/scholar?q=${encodeURIComponent(report.title)}`,
          fallbackUrls: generateAcademicFallbacks(report.title),
          verifiedAt: new Date().toISOString(),
          source: 'crossref_api',
          errorMessage: e instanceof Error ? e.message : String(e)
        };
      }
    }

    setVerificationResults(results);
    setIsVerifying(false);
  };

  /**
   * Search Crossref directly to find genuine candidates for a mismatched or broken DOI
   */
  const handleSearchCrossrefCandidates = async (reportId: string, title: string, author?: string) => {
    setSearchingId(reportId);
    const works = await searchCrossrefByTitle(title, author);
    setSearchCandidates(prev => ({ ...prev, [reportId]: works }));
    setSearchingId(null);
  };

  /**
   * Handle user uploading / pasting JSON file
   */
  const handleProcessUpload = () => {
    if (!uploadText.trim()) {
      setUploadFeedback({ success: false, message: dv('err_empty') });
      return;
    }

    const res = importUserConcordanceJson(uploadText);
    if (res.success) {
      setUploadFeedback({ 
        success: true, 
        message: dv('ok_registered').replace('{n}', String(res.count))
      });
      setUserOverrides(getUserConcordanceOverrides());
      // Re-audit the updated reports
      if (verifyDelayTimerRef.current !== null) {
        window.clearTimeout(verifyDelayTimerRef.current);
      }
      verifyDelayTimerRef.current = window.setTimeout(() => {
        verifyDelayTimerRef.current = null;
        handleVerifyAll();
      }, 300);
    } else {
      setUploadFeedback({ success: false, message: res.error || dv('err_parse') });
    }
  };

  /**
   * File drop / input handler
   */
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await readUploadedTextFile(file);
      setUploadText(text);
      setUploadFeedback(null);
    } catch (err) {
      setUploadFeedback({
        success: false,
        message: err instanceof Error ? err.message : dv('err_read')
      });
    }
  };

  /**
   * Export the current concordance JSON
   */
  const handleExportJson = () => {
    const jsonStr = exportCurrentConcordanceJson();
    downloadFile('afriata_doi_concordance.json', jsonStr, 'application/json');
  };

  /**
   * Generate downloadable pre-populated template JSON for all current reports
   */
  const handleDownloadTemplate = () => {
    const template: Record<string, any> = {};
    allReports.forEach(r => {
      const existing = getConcordanceEntry(r.id);
      template[r.id] = {
        title: r.title,
        doi: existing?.doi || (r.doi.startsWith('10.') ? r.doi : ''),
        url: existing?.canonicalUrl || (r.doi.startsWith('10.') ? `https://doi.org/${r.doi}` : ''),
        journal: existing?.journal || '',
        authors: existing?.authors || r.authors,
        year: existing?.year ?? null,
        notes: existing?.notes || rep('ra.doi_tpl_note', 'Fill in the verified paper DOI or publisher URL')
      };
    });

    downloadFile('afriata_reports_doi_template.json', JSON.stringify(template, null, 2), 'application/json');
  };

  /**
   * Reset local overrides back to baseline
   */
  const handleResetOverrides = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    clearUserConcordanceOverrides();
    setUserOverrides({});
    setConfirmReset(false);
    setUploadFeedback({ success: true, message: dv('ok_reset') });
    handleVerifyAll();
  };

  return (
    <AtlasDialog
      isOpen={isOpen}
      onClose={onClose}
      labelledBy="doi-verification-modal-title"
      initialFocusRef={highlightedReport ? highlightedCardRef : undefined}
      overlayClassName="atlas-modal-backdrop fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs overflow-hidden"
      className="atlas-modal-panel w-full max-w-4xl max-h-[92dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden"
    >
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {uploadFeedback?.message ||
            (highlightedReport
              ? rep(`rd.${toCanonicalReportId(highlightedReport.id)}.t`, highlightedReport.title)
              : '')}
        </div>
        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3 bg-zinc-50/50 dark:bg-zinc-900/50 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 sm:p-2.5 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="doi-verification-modal-title" className="text-sm sm:text-lg font-bold text-zinc-900 dark:text-white flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>{dv('title')}</span>
                <span className="text-3xs font-mono text-emerald-700 dark:text-emerald-300 font-bold">
                  · {dv('live_api')}
                </span>
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {dv('subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={dv('close_aria')}
            className="min-touch-target flex items-center justify-center p-2 rounded-xl text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <AtlasTabList
          ariaLabel={dv('tabs_aria')}
          value={activeTab}
          onChange={setActiveTab}
          className="flex flex-nowrap overflow-x-auto no-scrollbar scroll-shadow-x border-b border-zinc-200 dark:border-zinc-800 px-4 sm:px-6 bg-white dark:bg-zinc-900 text-xs font-medium shrink-0"
          items={[
            {
              id: 'audit' as const,
              icon: <Database className="w-3.5 h-3.5" />,
              label: dv('tab_audit').replace('{n}', String(allReports.length)),
            },
            {
              id: 'upload' as const,
              icon: <Upload className="w-3.5 h-3.5" />,
              label: `${dv('tab_upload')} ${Object.keys(userOverrides).length > 0 ? `(${Object.keys(userOverrides).length})` : ''}`.trim(),
            },
            {
              id: 'template' as const,
              icon: <FileText className="w-3.5 h-3.5" />,
              label: dv('tab_template'),
            },
          ]}
          getTabClassName={(_item, isSelected) =>
            `py-3 px-3 sm:px-4 border-b-2 font-semibold transition-all cursor-pointer flex items-center gap-2 shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              isSelected
                ? 'border-amber-500 text-amber-600 dark:text-amber-400'
                : 'border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
            }`
          }
        />

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain sleek-scrollbar flex-1 min-h-0 space-y-6">
          {/* TAB 1: LIVE AUDIT */}
          {activeTab === 'audit' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 text-xs">
                <div>
                  <span className="font-bold text-zinc-900 dark:text-white block">
                    {dv('audit_heading')}
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {dv('audit_desc')}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleVerifyAll}
                    disabled={isVerifying}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white font-bold transition-all cursor-pointer shadow-xs"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'motion-safe:animate-spin' : ''}`} />
                    <span>{isVerifying ? dv('audit_running') : dv('audit_run')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportJson}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 font-medium transition-all cursor-pointer"
                    title={dv('export_title')}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{dv('export_btn')}</span>
                  </button>
                </div>
              </div>

              {/* Publication Audit Cards List */}
              <div className="space-y-3">
                {allReports.map((report) => {
                  const concordance = getConcordanceEntry(report.id);
                  const result = verificationResults[report.id];
                  const candidates = searchCandidates[report.id];
                  const activeDoi = concordance?.doi || report.doi;
                  const isUserOverridden = Boolean(userOverrides[report.id]);
                  const isHighlighted = isTargetReport(report.id);

                  return (
                    <div
                      key={report.id}
                      ref={isHighlighted ? highlightedCardRef : undefined}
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
                            onClick={() => handleVerifySingle(report.id)}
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
                                  onClick={() => handleSearchCrossrefCandidates(report.id, report.title, report.authors?.[0])}
                                  disabled={searchingId === report.id}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-amber-950 dark:hover:bg-amber-900 text-amber-900 dark:text-amber-200 text-2xs font-semibold cursor-pointer"
                                >
                                  <Search className="w-3 h-3" />
                                  <span>{searchingId === report.id ? dv('searching') : dv('auto_find')}</span>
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
                                  onClick={() => handleSearchCrossrefCandidates(report.id, report.title, report.authors?.[0])}
                                  disabled={searchingId === report.id}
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
                                      onClick={() => {
                                        const update = {
                                          [report.id]: {
                                            id: report.id,
                                            title: report.title,
                                            doi: cand.doi,
                                            canonicalUrl: `https://doi.org/${cand.doi}`,
                                            verifiedTitle: cand.title,
                                            journal: cand.containerTitle,
                                            year: cand.publishedYear,
                                            status: 'verified_journal' as const
                                          }
                                        };
                                        importUserConcordanceJson(JSON.stringify(update));
                                        setUserOverrides(getUserConcordanceOverrides());
                                        handleVerifySingle(report.id);
                                      }}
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
                })}
              </div>
            </div>
          )}

          {/* TAB 2: UPLOAD CUSTOM JSON */}
          {activeTab === 'upload' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/80 text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
                <p className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>{dv('up_heading')}</span>
                </p>
                <p className="text-amber-800 dark:text-amber-300 leading-relaxed">
                  {dv('up_desc')}
                </p>
              </div>

              {/* Upload Input & File Drop Area */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="doi-upload-json-textarea" className="font-bold text-zinc-900 dark:text-white">
                    {dv('up_label')}
                  </label>
                  <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 font-medium transition-all cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{dv('up_choose')}</span>
                    <input 
                      type="file" 
                      accept=".json,application/json" 
                      onChange={handleFileUpload} 
                      className="hidden" 
                    />
                  </label>
                </div>

                <textarea
                  id="doi-upload-json-textarea"
                  aria-label={dv('up_label')}
                  value={uploadText}
                  onChange={(e) => setUploadText(e.target.value)}
                  placeholder={`[\n  {\n    "id": "report-genetic-linguistic-blueprints",\n    "title": "Genetic and Linguistic Blueprints...",\n    "doi": "10.1371/journal.pone.0051103",\n    "url": "https://doi.org/10.1371/journal.pone.0051103",\n    "journal": "PLOS ONE"\n  }\n]`}
                  className="w-full h-56 p-4 rounded-2xl font-mono text-xs bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-hidden focus:ring-2 focus:ring-amber-500"
                />

                {uploadFeedback && (
                  <div className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                    uploadFeedback.success 
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                  }`}>
                    {uploadFeedback.success ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                    <span>{uploadFeedback.message}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleProcessUpload}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs transition-all cursor-pointer shadow-xs"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{dv('apply_btn')}</span>
                  </button>

                  {Object.keys(userOverrides).length > 0 && (
                    <div className="flex items-center gap-2">
                      {confirmReset ? (
                        <>
                          <button
                            type="button"
                            onClick={handleResetOverrides}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{dv('confirm_reset').replace('{n}', String(Object.keys(userOverrides).length))}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReset(false)}
                            className="px-2.5 py-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium cursor-pointer"
                          >
                            {dv('cancel')}
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={handleResetOverrides}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-medium cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{dv('clear_overrides').replace('{n}', String(Object.keys(userOverrides).length))}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DOWNLOAD TEMPLATE & SCHEMA */}
          {activeTab === 'template' && (
            <div className="space-y-5 text-xs">
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 space-y-2">
                <span className="font-bold text-zinc-900 dark:text-white block">
                  {dv('tpl_heading')}
                </span>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {dv('tpl_desc')}
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleDownloadTemplate}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold text-xs transition-all cursor-pointer shadow-xs"
                  >
                    <Download className="w-4 h-4" />
                    <span>{dv('tpl_btn')}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-zinc-800 dark:text-zinc-200 block">
                  {dv('schema_heading')}:
                </span>
                <pre className="p-4 rounded-2xl bg-zinc-950 text-zinc-200 font-mono text-2xs overflow-x-auto border border-zinc-800">
{`[
  {
    "id": "report-ancestry-ideology-underdevelopment",
    "title": "Ancestry, Ideology, and Underdevelopment",
    "doi": "10.1257/aer.101.7.3221",
    "url": "https://doi.org/10.1257/aer.101.7.3221",
    "verifiedTitle": "The Slave Trade and the Origins of Mistrust in Africa",
    "journal": "American Economic Review",
    "authors": ["Nathan Nunn", "Leonard Wantchekon"],
    "year": 2011,
    "notes": "Verified against Crossref on Oct 2026"
  }
]`}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 safe-pb border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3 text-xs bg-zinc-50/50 dark:bg-zinc-900/50 shrink-0">
          <div className="flex items-center gap-2 text-zinc-500">
            <Globe2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{dv('footer_api')}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 font-bold transition-all cursor-pointer"
          >
            {dv('close')}
          </button>
        </div>
    </AtlasDialog>
  );
};

export default DoiVerificationModal;
