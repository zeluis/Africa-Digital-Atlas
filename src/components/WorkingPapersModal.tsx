import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { AtlasDialog } from './common/AtlasDialog';
import { AtlasTabList } from './common/AtlasTabList';
import { 
  FileText, 
  Copy, 
  Check, 
  BookOpen, 
  X, 
  Award,
  Printer,
  Upload,
  ArrowRight,
  Download
} from 'lucide-react';
import { useMethodologyDetailsLoaded } from '../data/methodologyDossierData';
import { getUnifiedWorkingPaperEntries, getAllReports, ensureReportLoaded, ensureManifestExtrasLoaded, subscribeReportContent } from '../data/reportsDataLoader';
const NotebookIngestionModal = lazyWithRetry(
  () => import('./NotebookIngestionModal').then(m => ({ default: m.NotebookIngestionModal })),
  'NotebookIngestionModal'
);
import { AfricaUnLogo } from './AfricaUnLogo';
import { exportPublicationPDF } from '../utils/academicExport';
import { usePrefersReducedMotion } from '../utils/motion';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useTOr, useLocaleNamespace, useOptionalTranslation } from '../i18n/LanguageContext';
import {
  extractDoiFromCitationOrFallback,
  formatLocalizedReportDate,
  localizeReportAttribution,
  localizeSeriesNumber,
  localizeShortSeriesNumber,
} from '../utils/reportLocalization';

interface WorkingPapersModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCitationModal?: () => void;
  onSelectReport?: (reportId: string) => void;
}

export const WorkingPapersModal: React.FC<WorkingPapersModalProps> = ({
  isOpen,
  onClose,
  onSelectReport
}) => {
  const detailsLoaded = useMethodologyDetailsLoaded();
  const [refreshTick, setRefreshTick] = useState(0);
  const [isIngestionOpen, setIsIngestionOpen] = useState(false);
  const { copiedKey, copyToClipboard } = useCopyToClipboard();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const tOr = useTOr();
  const r = useLocaleNamespace('reports');
  const activeLanguage = useOptionalTranslation()?.language ?? 'en';

  useEffect(() => {
    const handleUpdate = () => setRefreshTick(t => t + 1);
    window.addEventListener('afriata-publications-updated', handleUpdate);
    const unsubReport = subscribeReportContent(handleUpdate);
    return () => {
      window.removeEventListener('afriata-publications-updated', handleUpdate);
      unsubReport();
    };
  }, []);

  const allPapers = useMemo(() => getUnifiedWorkingPaperEntries(), [refreshTick, detailsLoaded]);
  const [selectedPaperId, setSelectedPaperId] = useState<string>(() => allPapers[0]?.id || '');

  const baseSelectedPaper = useMemo(
    () => allPapers.find(p => p.id === selectedPaperId) || allPapers[0],
    [allPapers, selectedPaperId]
  );

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    void ensureManifestExtrasLoaded().then(() => {
      if (!cancelled) setRefreshTick(t => t + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && baseSelectedPaper?.reportId) {
      void ensureReportLoaded(baseSelectedPaper.reportId);
    }
  }, [isOpen, baseSelectedPaper?.reportId]);

  const selectedPaper = useMemo(() => {
    if (!baseSelectedPaper) return baseSelectedPaper;
    const rid = baseSelectedPaper.reportId;
    const pid = baseSelectedPaper.id;
    const typeKey =
      baseSelectedPaper.type === 'Policy Brief'
        ? 'wp.type.policy_brief'
        : baseSelectedPaper.type === 'Research Note'
          ? 'wp.type.research_note'
          : baseSelectedPaper.type === 'Working Paper'
            ? 'wp.type.working_paper'
            : null;
    const localizedType = typeKey ? r(typeKey, baseSelectedPaper.type) : baseSelectedPaper.type;
    const localizedFindings = baseSelectedPaper.keyFindings.map((fb, idx) => {
      if (rid === 'rep-bantu-expansion-genomics') {
        const keys = [
          'rd.rep-bantu-expansion-genomics.s.sec-1-1-demographic-radiations-alo.k',
          'rd.rep-bantu-expansion-genomics.s.sec-2-2-admixture-dynamics-with-in.k',
          'rd.rep-bantu-expansion-genomics.s.sec-3-3-methodological-convergence.c',
        ];
        return keys[idx] ? r(keys[idx], fb) : fb;
      }
      if (rid === 'rep-trans-saharan-jurisprudence') {
        const keys = [
          'rd.rep-trans-saharan-jurisprudence.s.sec-1-1-the-legal-architecture-of-.k',
          'rd.rep-trans-saharan-jurisprudence.s.sec-2-2-invalidation-of-unlawful-c.k',
          'rd.rep-trans-saharan-jurisprudence.s.sec-3-3-commercial-arbitration-and.c',
        ];
        return keys[idx] ? r(keys[idx], fb) : fb;
      }
      return r(`wp.${rid || pid}.k${idx}`, fb);
    });
    return {
      ...baseSelectedPaper,
      type: localizedType,
      seriesNumber: localizeSeriesNumber(baseSelectedPaper.seriesNumber, r),
      date: formatLocalizedReportDate(baseSelectedPaper.date, activeLanguage),
      author: localizeReportAttribution(baseSelectedPaper.author, r),
      affiliation: localizeReportAttribution(baseSelectedPaper.affiliation, r),
      title: rid ? r(`rd.${rid}.t`, baseSelectedPaper.title) : r(`wp.${pid}.t`, baseSelectedPaper.title),
      subtitle: baseSelectedPaper.subtitle
        ? rid
          ? r(`rd.${rid}.st`, baseSelectedPaper.subtitle)
          : r(`wp.${pid}.st`, baseSelectedPaper.subtitle)
        : baseSelectedPaper.subtitle,
      abstract: rid ? r(`rd.${rid}.es`, baseSelectedPaper.abstract) : r(`wp.${pid}.es`, baseSelectedPaper.abstract),
      keyFindings: localizedFindings,
    };
  }, [baseSelectedPaper, r, activeLanguage]);
  const selectedPaperDoi = useMemo(
    () => extractDoiFromCitationOrFallback(selectedPaper?.citationApa),
    [selectedPaper]
  );

  const handleCopy = (text: string, key: string) => {
    void copyToClipboard(text, key, r('wp.copied_apa_aria', 'Copied working paper citation to clipboard'));
  };

  const handleDownloadPdf = async () => {
    if (!selectedPaper) return;
    try {
      setIsGeneratingPdf(true);
      const allReports = getAllReports();
      const linkedReport = selectedPaper.reportId
        ? (await ensureReportLoaded(selectedPaper.reportId)) || allReports[selectedPaper.reportId]
        : undefined;

      if (linkedReport) {
        await exportPublicationPDF(linkedReport);
      } else {
        await exportPublicationPDF({
          id: selectedPaper.id,
          title: selectedPaper.title,
          subtitle: selectedPaper.subtitle,
          authors: [selectedPaper.author],
          institutions: [selectedPaper.affiliation],
          publicationDate: selectedPaper.date,
          seriesNumber: selectedPaper.seriesNumber,
          isWorkingPaper: true,
          jelCodes: selectedPaper.jelCodes,
          executiveSummary: selectedPaper.abstract,
          sections: [
            {
              id: 'sec-findings',
              title: r('wp.findings_title', 'Synthesis Scope & Methodological Architecture'),
              content: selectedPaper.keyFindings.join('\n\n')
            }
          ],
          citations: [selectedPaper.citationApa]
        });
      }
    } catch (err) {
      console.error('Failed to export publication PDF from modal:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen || !selectedPaper) return null;

  return (
    <>
      <AtlasDialog
        isOpen={isOpen && Boolean(selectedPaper)}
        onClose={onClose}
        labelledBy="working-paper-modal-title"
        overlayClassName="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-stone-950/80 backdrop-blur-md"
        motionProps={{
          initial: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 20 },
          animate: { opacity: 1, scale: 1, y: 0 },
          transition: { duration: prefersReducedMotion ? 0.01 : 0.25, ease: [0.16, 1, 0.3, 1] }
        }}
        className="relative w-full max-w-5xl max-h-[92dvh] bg-parchment dark:bg-stone-950 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-stone-200 dark:border-stone-800 overflow-hidden flex flex-col z-10"
      >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-6 py-3.5 sm:py-4 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 sm:p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-400 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 id="working-paper-modal-title" className="text-sm font-extrabold text-stone-900 dark:text-stone-100 font-serif tracking-tight truncate">
                  {tOr('working_papers.title', 'Afriata Working Paper & Policy Brief Series')}
                </h2>
                <p className="text-2xs text-stone-500 dark:text-stone-400 font-mono truncate">
                  {tOr('working_papers.subtitle', 'Working Papers & Exploratory Synthesis Notes')} ({allPapers.length} {tOr('working_papers.papers_unit', 'Papers')})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full">
              <button
                type="button"
                onClick={() => setIsIngestionOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0 whitespace-nowrap"
                title={tOr('working_papers.ingest_title', 'Upload or Ingest a Markdown (.md) Working Paper')}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{tOr('working_papers.ingest_btn', 'Ingest Working Paper (.md)')}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isGeneratingPdf}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50 shrink-0 whitespace-nowrap"
                title={tOr('working_papers.download_pdf_title', 'Download High-Resolution Publication PDF')}
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isGeneratingPdf ? tOr('report_ui.generating_pdf', 'Generating PDF...') : tOr('report_article.download_pdf', 'Download PDF')}</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                title={tOr('working_papers.print_title', 'Print directly from browser')}
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{tOr('report_ui.print', 'Print')}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label={tOr('working_papers.close_aria', 'Close working papers series modal')}
                className="min-touch-target p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 transition-colors cursor-pointer shrink-0"
                title={tOr('cite_modal.close', 'Close')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Paper Selector Strip */}
          <div className="bg-white/95 dark:bg-stone-900/95 border-b border-stone-200 dark:border-stone-800 px-4 sm:px-6 py-2.5 sm:py-3 shrink-0 shadow-xs">
            <AtlasTabList
              ariaLabel={tOr('working_papers.series_aria', 'Working papers series selector')}
              value={selectedPaper.id}
              onChange={setSelectedPaperId}
              className="p-1 rounded-2xl bg-stone-100 dark:bg-stone-950 border border-stone-200/80 dark:border-stone-800 flex flex-nowrap items-center gap-1 overflow-x-auto no-scrollbar scroll-shadow-x"
              items={allPapers.map((paper) => {
                const shortSeries = localizeShortSeriesNumber(paper.seriesNumber, r);
                const tabTitle = paper.reportId
                  ? r(`rd.${paper.reportId}.t`, paper.title)
                  : r(`wp.${paper.id}.t`, paper.title);
                return {
                  id: paper.id,
                  label: (
                    <>
                      <span className="font-mono">{shortSeries}</span>
                      <span className="opacity-90 truncate max-w-[160px] sm:max-w-[220px]">{tabTitle}</span>
                    </>
                  ),
                };
              })}
              getTabClassName={(_item, isSelected) =>
                `flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  isSelected
                    ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 hover:bg-stone-200 dark:hover:bg-stone-800'
                }`
              }
            />
          </div>

          {/* Academic Monograph Document Reader */}
          <div className="density-prose flex-1 min-h-0 overflow-y-auto overscroll-contain sleek-scrollbar p-5 sm:p-10 space-y-8 bg-white dark:bg-stone-950 font-serif text-stone-900 dark:text-stone-100 print:p-0">
            {/* Academic Cover & Imprint Header */}
            <div className="border-b-2 border-stone-900 dark:border-stone-100 pb-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <AfricaUnLogo size={36} variant="warm-tonal" interactive={false} />
                  <div className="min-w-0">
                    <span className="font-mono text-xs uppercase tracking-widest font-extrabold text-amber-800 dark:text-amber-400 block truncate">
                      {tOr('working_papers.repo_name', 'Afriata Open Science Repository')}
                    </span>
                    <span className="font-mono text-3xs text-stone-500 dark:text-stone-400 block truncate">
                      DOI: {selectedPaperDoi} · {r('wp.network_hubs', 'Lisbon / Praia / Pan-African Network')}
                    </span>
                  </div>
                </div>

                <div className="text-right font-mono text-xs text-stone-500 dark:text-stone-400 shrink-0">
                  <span className="font-bold text-stone-800 dark:text-stone-200 block">{selectedPaper.seriesNumber}</span>
                  <span>{selectedPaper.date}</span>
                </div>
              </div>

              <div className="pt-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="font-mono text-2xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    {selectedPaper.type}
                  </div>
                  {selectedPaper.isIngestedMarkdown && selectedPaper.reportId && onSelectReport && (
                    <button
                      type="button"
                      onClick={() => onSelectReport(selectedPaper.reportId!)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-sans font-bold text-xs shadow-sm transition-all cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{tOr('working_papers.read_interactive', 'Read Full Interactive Working Paper')}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-950 dark:text-stone-50 font-serif leading-tight">
                  {selectedPaper.title}
                </h1>
                <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 font-sans italic">
                  {selectedPaper.subtitle}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 text-xs font-sans border-t border-stone-200 dark:border-stone-800">
                <div>
                  <span className="font-bold text-stone-900 dark:text-stone-100">{selectedPaper.author}</span>
                  <span className="text-stone-500 dark:text-stone-400"> — {selectedPaper.affiliation}</span>
                </div>
                <div className="flex items-center gap-1 text-2xs font-mono text-stone-500">
                  <span>{tOr('working_papers.jel_codes', 'JEL Codes:')}</span>
                  <span className="font-bold text-stone-800 dark:text-stone-200">{selectedPaper.jelCodes.join(', ')}</span>
                </div>
              </div>
            </div>

            {/* Formal Abstract Box */}
            <div className="density-card p-6 rounded-2xl bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-3 font-sans">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 block">
                {tOr('working_papers.exec_abstract', 'Executive Abstract')}
              </span>
              <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed font-serif">
                {selectedPaper.abstract}
              </p>
            </div>

            {/* Key Empirical Findings */}
            <div className="space-y-4 font-sans">
              <h3 className="text-base font-bold font-serif text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{tOr('working_papers.synthesis_scope', 'Synthesis Scope & Methodological Architecture')}</span>
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed list-disc pl-5">
                {selectedPaper.keyFindings.map((finding, idx) => (
                  <li key={idx} className="pl-1">
                    {finding}
                  </li>
                ))}
              </ul>
            </div>

            {/* Scholarly Citation Callout */}
            <div className="density-card p-5 rounded-2xl bg-amber-500/[0.05] dark:bg-amber-500/[0.08] border border-amber-500/25 space-y-2 font-sans">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200">
                  {tOr('working_papers.standard_citation', 'Standardized Academic Citation')}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(selectedPaper.citationApa, selectedPaper.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 text-xs font-mono font-semibold transition-colors cursor-pointer"
                >
                  {copiedKey === selectedPaper.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === selectedPaper.id ? tOr('working_papers.copied_apa', 'Copied APA') : tOr('working_papers.copy_apa', 'Copy APA Citation')}</span>
                </button>
              </div>
              <p className="text-xs font-serif italic text-stone-800 dark:text-stone-200 leading-relaxed">
                {selectedPaper.citationApa}
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 safe-pb bg-white dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 shrink-0">
            <span className="text-xs text-stone-500 dark:text-stone-400 font-mono text-center sm:text-left">
              {r('wp.footer_published', 'Published by Afriata Cartographic & Econometric Observatory · Drop-in dir:')} <code className="text-amber-600 dark:text-amber-400">/src/content/working-papers/*.md</code>
            </span>
            <div className="flex items-center gap-2">
              {selectedPaper.isIngestedMarkdown && selectedPaper.reportId && onSelectReport && (
                <button
                  type="button"
                  onClick={() => onSelectReport(selectedPaper.reportId!)}
                  className="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {tOr('working_papers.open_monograph', 'Open Full Monograph View')}
                </button>
              )}
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isGeneratingPdf}
                className="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 inline mr-1" />
                {isGeneratingPdf ? tOr('report_ui.generating_pdf', 'Generating PDF...') : tOr('report_article.download_pdf', 'Download PDF')}
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="px-3.5 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 inline mr-1" />
                {tOr('report_ui.print', 'Print')}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 hover:bg-stone-800 text-white dark:text-stone-900 text-xs font-bold transition-colors cursor-pointer"
              >
                {tOr('working_papers.close_series', 'Close Series')}
              </button>
            </div>
          </div>
      </AtlasDialog>

      {/* Working Paper Markdown Ingestion Modal */}
      {isIngestionOpen && (
        <Suspense fallback={null}>
          <NotebookIngestionModal
            isOpen={isIngestionOpen}
            onClose={() => setIsIngestionOpen(false)}
            defaultTargetPipeline="working-papers"
            onIngestComplete={(newWp) => {
              setRefreshTick(t => t + 1);
              setSelectedPaperId(newWp.id);
            }}
          />
        </Suspense>
      )}
    </>
  );
};

export default WorkingPapersModal;
