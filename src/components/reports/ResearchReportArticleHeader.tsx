import React from 'react';
import {
  ExternalLink,
  Clock,
  Calendar,
  Quote,
  Check,
  Printer,
  Sparkles,
  FileText,
  HelpCircle,
  Sliders,
  ArrowLeft,
  Download,
  ShieldCheck,
  Globe2,
} from 'lucide-react';
import { ATLAS_DOI } from '../../data/platformMetadata';
import { ResearchReport } from '../../data/reportsData';
import { ReportVoiceReader } from '../ReportVoiceReader';
import { resolveDoi, SAFE_EXTERNAL_LINK_PROPS } from '../../data/externalLinksRegistry';
import { atlasModalStore } from '../../stores/useAtlasModalStore';
import { getCategoryOrbBgClass, getCategoryTextClass } from '../../utils/categoryTheme';
import { DoiConcordanceEntry, getVerifiedPublicationUrl } from '../../data/reportDoiConcordance';
import { DoiVerificationResult } from '../../services/crossrefService';
import { localizeReportRegion, type ReportLookupFn } from '../../utils/reportLocalization';

export interface ResearchReportArticleHeaderProps {
  report: ResearchReport;
  fontSize: 'normal' | 'large';
  onFontSizeChange: (size: 'normal' | 'large') => void;
  isGeneratingPdf: boolean;
  onDownloadPdf: () => void;
  onExportJson: () => void;
  onBackToDirectory?: () => void;
  localizedCategoryLabel: string;
  pubType: string;
  localizedPubDate: string;
  localizedAuthors: string[];
  localizedInstitutions: string[];
  geoCoverage: string[];
  primaryRegions: string[];
  verifiedPub: ReturnType<typeof getVerifiedPublicationUrl>;
  concordance?: DoiConcordanceEntry;
  crossrefStatus: DoiVerificationResult | null;
  tOr: (key: string, enExact: string) => string;
  r: ReportLookupFn;
}

export const ResearchReportArticleHeader: React.FC<ResearchReportArticleHeaderProps> = ({
  report,
  fontSize,
  onFontSizeChange,
  isGeneratingPdf,
  onDownloadPdf,
  onExportJson,
  onBackToDirectory,
  localizedCategoryLabel,
  pubType,
  localizedPubDate,
  localizedAuthors,
  localizedInstitutions,
  geoCoverage,
  primaryRegions,
  verifiedPub,
  concordance,
  crossrefStatus,
  tOr,
  r,
}) => {
  return (
    <>
      {/* Navigation Breadcrumb Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs no-print">
        <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 min-w-0">
          {onBackToDirectory && (
            <button
              type="button"
              onClick={onBackToDirectory}
              className="hover:text-zinc-900 dark:hover:text-zinc-100 flex items-center gap-1 font-medium transition-colors cursor-pointer min-h-[40px] px-1 -ms-1 rounded-lg shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{tOr('report_article.back_to_directory', 'Research Reports')}</span>
            </button>
          )}
          <span aria-hidden="true">/</span>
          <span className={`font-semibold truncate ${getCategoryTextClass(report.categoryColor)}`}>
            {localizedCategoryLabel}
          </span>
        </div>

        {/* Reader Controls */}
        <div className="flex items-center gap-2 overflow-x-auto scroll-shadow-x no-scrollbar pb-1 sm:pb-0 sm:flex-wrap no-print">
          <ReportVoiceReader
            title={report.title}
            abstractOrSummary={report.executiveSummary}
            sections={report.sections.map((s) => ({ id: s.id, title: s.title, content: s.content }))}
          />

          <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 rounded-xl p-0.5 border border-zinc-200 dark:border-zinc-700 text-2xs">
            <button
              type="button"
              onClick={() => onFontSizeChange('normal')}
              className={`px-2 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                fontSize === 'normal'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              {tOr('report_ui.font_default', 'Default')}
            </button>
            <button
              type="button"
              onClick={() => onFontSizeChange('large')}
              className={`px-2 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                fontSize === 'large'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              {tOr('report_ui.font_large_type', 'Large Type')}
            </button>
          </div>

          <button
            type="button"
            onClick={() => atlasModalStore.openDoiVerification(report.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-900 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80 font-bold transition-all cursor-pointer text-xs shadow-2xs"
            title={r('ra.doi_audit_title')}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{tOr('report_ui.doi_audit', 'DOI / Crossref Audit')}</span>
          </button>

          <button
            type="button"
            onClick={() => atlasModalStore.openCitePublication(report)}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80 font-bold transition-all cursor-pointer text-xs shadow-2xs"
            title={r('ra.cite_title')}
          >
            <Quote className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{tOr('report_article.cite_publication', 'Cite Publication')}</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPdf}
            disabled={isGeneratingPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold transition-all cursor-pointer text-xs shadow-2xs disabled:opacity-50"
            title={r('ra.pdf_title')}
          >
            <Download className="w-3.5 h-3.5" />
            <span>
              {isGeneratingPdf
                ? tOr('report_ui.generating_pdf', 'Generating PDF...')
                : tOr('report_article.download_pdf', 'Download PDF')}
            </span>
          </button>

          <button
            type="button"
            onClick={onExportJson}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 font-medium transition-all cursor-pointer text-xs"
            title={r('ra.json_title')}
          >
            <FileText className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            <span className="hidden sm:inline">{tOr('report_ui.export_json', 'Export JSON')}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 font-medium transition-all cursor-pointer text-xs"
            title={r('ra.print_title')}
          >
            <Printer className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            <span className="hidden sm:inline">{tOr('report_ui.print', 'Print')}</span>
          </button>
        </div>
      </div>

      {/* Scholarly Article Header Banner */}
      <header className="article-header p-6 md:p-10 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden space-y-6">
        <div
          className={`absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-20 ${getCategoryOrbBgClass(report.categoryColor)}`}
        />

        <div className="relative space-y-4 max-w-4xl">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs">
            <span className="text-2xs font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 inline-flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />
              <span>{pubType}</span>
            </span>

            <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>

            <span className="text-2xs font-mono font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
              {typeof report.classification === 'string'
                ? report.classification
                : report.classification?.disciplines?.[0] ||
                  report.classification?.pillar ||
                  r('ra.discipline_default')}
            </span>

            <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>

            <span className="text-xs text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
              <span>{localizedPubDate}</span>
            </span>

            <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>

            <span className="text-xs text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              <span>
                {report.readingTimeMinutes} {tOr('report_article.min_read', 'min read')}
              </span>
            </span>
          </div>

          <h1 className="type-headline-lg font-serif-display font-black text-zinc-900 dark:text-white tracking-tight leading-tight">
            {report.title}
          </h1>

          <p className="type-title-lg text-zinc-600 dark:text-zinc-300 font-serif-book italic leading-relaxed">
            {report.subtitle}
          </p>

          {geoCoverage.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-2xs">
              <span className="font-mono text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
                <Globe2 className="w-3 h-3" />
                <span>{tOr('report_article.scope_label', 'Scope:')}</span>
              </span>
              {geoCoverage.map((iso, idx) => (
                <span key={iso} translate="no" className="notranslate font-mono font-bold text-zinc-700 dark:text-zinc-300">
                  {iso}
                  {idx < geoCoverage.length - 1 || primaryRegions.length > 0 ? ' ·' : ''}
                </span>
              ))}
              {primaryRegions.map((reg, idx) => (
                <span key={reg} className="font-sans font-semibold text-emerald-700 dark:text-emerald-300">
                  {localizeReportRegion(reg, r)}
                  {idx < primaryRegions.length - 1 ? ' ·' : ''}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="relative pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div translate="no" className="notranslate">
            <div className="font-bold text-zinc-900 dark:text-zinc-100">
              {localizedAuthors.join(' • ')}
            </div>
            <div className="text-zinc-500 dark:text-zinc-400 mt-0.5">
              {localizedInstitutions.join(' | ')}
            </div>
          </div>

          <div translate="no" className="notranslate flex flex-wrap items-center gap-2">
            <span className="font-mono text-zinc-400">
              {tOr('report_article.synthesis_doi', 'Synthesis DOI:')}
            </span>
            <a
              href={resolveDoi(report.doi || ATLAS_DOI)}
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="font-mono text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 font-bold"
              title={r('ra.repo_doi_title', 'Afriata Repository DOI: {doi}', {
                doi: report.doi || ATLAS_DOI,
              })}
            >
              <span>{report.doi || ATLAS_DOI}</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              type="button"
              onClick={() => atlasModalStore.openDoiVerification(report.id)}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-3xs font-mono font-bold transition-all cursor-pointer ${
                verifiedPub.isVerified || crossrefStatus?.status === 'verified'
                  ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 hover:bg-emerald-200'
                  : crossrefStatus?.status === 'mismatch'
                    ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 hover:bg-amber-200'
                    : 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800 hover:bg-rose-200'
              }`}
              title={r('ra.badge_title')}
            >
              {verifiedPub.isVerified || crossrefStatus?.status === 'verified' ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  <span>{r('ra.badge_verified')}</span>
                </>
              ) : crossrefStatus?.status === 'mismatch' ? (
                <>
                  <Sliders className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>{r('ra.badge_mismatch')}</span>
                </>
              ) : (
                <>
                  <HelpCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                  <span>{r('ra.badge_verify')}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {concordance && !report.isWorkingPaper && (
          <div className="relative p-3.5 sm:p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200/80 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1 min-w-0">
              <div className="text-3xs font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                {r('ra.primary_source_heading')}
              </div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-100 leading-snug">
                {concordance.verifiedTitle || concordance.title}
              </div>
              <div className="text-2xs text-zinc-500 dark:text-zinc-400">
                {concordance.authors?.join(', ')}
                {concordance.year ? ` (${concordance.year})` : ''}
                {concordance.journal ? ` · ${concordance.journal}` : ''}
              </div>
            </div>
            <a
              href={concordance.canonicalUrl || resolveDoi(concordance.doi || '')}
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-2xs font-mono font-bold text-amber-700 dark:text-amber-400 hover:border-amber-500 transition-colors shrink-0 self-start sm:self-center"
            >
              <span>{concordance.doi ? `DOI: ${concordance.doi}` : r('ra.primary_pub')}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </header>
    </>
  );
};

export default ResearchReportArticleHeader;
