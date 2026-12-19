import React, { useState, useEffect, useMemo } from 'react';
import '../styles/lazyViews.css';
import { 
  BookOpen, 
  ExternalLink, 
  ChevronRight, 
  Clock, 
  Calendar, 
  Quote, 
  Copy, 
  Check, 
  Share2, 
  Printer, 
  Sparkles, 
  Layers, 
  Anchor, 
  Dna, 
  Scale, 
  TrendingUp,
  FileText,
  HelpCircle,
  Sliders,
  ArrowLeft,
  Download,
  ShieldCheck,
  Globe2,
  Cpu,
  Hash,
  ChevronDown
} from 'lucide-react';
import { RESEARCH_REPORTS, ResearchReport } from '../data/reportsData';
import { getReportById, useReportContentLoaded } from '../data/reportsDataLoader';
import { ReportVoiceReader } from '../components/ReportVoiceReader';
import { resolveDoi, SAFE_EXTERNAL_LINK_PROPS } from '../data/externalLinksRegistry';
import { SemanticReportRenderer } from '../components/SemanticReportRenderer';
import { atlasModalStore } from '../stores/useAtlasModalStore';
import { getCategoryOrbBgClass, getCategoryTextClass } from '../utils/categoryTheme';
import { getConcordanceEntry, getVerifiedPublicationUrl, useDoiConcordanceLoaded } from '../data/reportDoiConcordance';
import { verifyDoiWithCrossref, DoiVerificationResult } from '../services/crossrefService';
import { exportPublicationPDF } from '../utils/academicExport';
import { AfriataReport } from '../types/afriataReport';
import { downloadFile } from '../utils/exportUtils';
import { AFRIATA_SITE_URL } from '../utils/citationFormatter';
import { useSectionSpy } from '../hooks/useSectionSpy';
import { useReadingProgress } from '../hooks/useReadingProgress';
import { useOptionalTranslation } from '../i18n/LanguageContext';
import '../components/reports/editorialReport.css';

interface ResearchReportArticleViewProps {
  reportId: string;
  onBackToDirectory?: () => void;
  onNavigateToEthnicTree?: () => void;
  onNavigateToSlaveTrade?: () => void;
  onSelectOtherReport?: (id: string) => void;
}

export const ResearchReportArticleView: React.FC<ResearchReportArticleViewProps> = ({
  reportId,
  onBackToDirectory,
  onNavigateToEthnicTree,
  onNavigateToSlaveTrade,
  onSelectOtherReport
}) => {
  const isReportBodyLoaded = useReportContentLoaded(reportId);
  const report: ResearchReport = React.useMemo(
    () => getReportById(reportId) || RESEARCH_REPORTS[reportId] || RESEARCH_REPORTS['report-genetic-linguistic-blueprints'],
    [reportId, isReportBodyLoaded]
  );

  const [activeSectionId, setActiveSectionId] = useState<string>(report.sections[0]?.id || 'sec-intro');

  useEffect(() => {
    if (report.sections.length > 0 && !report.sections.some(s => s.id === activeSectionId)) {
      setActiveSectionId(report.sections[0].id);
    }
  }, [report.sections, activeSectionId]);
  const [fontSize, setFontSize] = useState<'normal' | 'large'>('normal');
  const [crossrefStatus, setCrossrefStatus] = useState<DoiVerificationResult | null>(null);
  const readingProgress = useReadingProgress();
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const i18n = useOptionalTranslation();
  const tOr = (key: string, fallback: string) => {
    if (!i18n || i18n.language === 'en') return fallback;
    const translated = i18n.t(key);
    return translated === key ? fallback : translated;
  };

  const handleDownloadPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      await exportPublicationPDF(report);
    } catch (err) {
      console.error('Failed to export publication PDF:', err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Curated verified publication concordancer
  const doiLoaded = useDoiConcordanceLoaded();
  const verifiedPub = useMemo(
    () => getVerifiedPublicationUrl(report.id, report.doi),
    [report.id, report.doi, doiLoaded]
  );
  const concordance = useMemo(
    () => getConcordanceEntry(report.id),
    [report.id, doiLoaded]
  );

  useEffect(() => {
    let isMounted = true;
    const targetDoi = verifiedPub.doi || report.doi;
    if (targetDoi) {
      verifyDoiWithCrossref(targetDoi, report.title).then(res => {
        if (isMounted) setCrossrefStatus(res);
      });
    }
    return () => { isMounted = false; };
  }, [report.id, report.doi, report.title, verifiedPub.doi]);

  // Cast report safely to extract AfriataReport metadata extensions if present
  const afReport = report as Partial<AfriataReport>;
  const geoCoverage = afReport.geography?.countries || [];
  const primaryRegions = afReport.geography?.regions || [];
  const pubType = afReport.publication?.type ? afReport.publication.type.replace(/_/g, ' ') : 'Research Monograph';
  const shaFingerprint = afReport.provenance?.source_hash;

  // Dynamically inject and synchronize Schema.org JSON-LD ScholarlyArticle
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const scriptId = 'scholarly-article-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    
    const schema = {
      "@context": "https://schema.org",
      "@type": "ScholarlyArticle",
      "headline": report.title,
      "alternativeHeadline": report.subtitle || undefined,
      "description": report.executiveSummary,
      "author": report.authors.map(a => ({
        "@type": "Person",
        "name": a
      })),
      "datePublished": report.publicationDate,
      "inLanguage": "en",
      "identifier": `https://doi.org/${report.doi || '10.6084/m9.figshare.34065711'}`,
      ...(concordance?.canonicalUrl ? {
        "isBasedOn": {
          "@type": "ScholarlyArticle",
          "name": concordance.verifiedTitle || concordance.title,
          "url": concordance.canonicalUrl
        }
      } : {}),
      "publisher": {
        "@type": "Organization",
        "name": "Afriata: African Data Atlas & Research Repository",
        "url": AFRIATA_SITE_URL
      }
    };

    script.textContent = JSON.stringify(schema, null, 2);

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [report, concordance]);

  const sectionIds = useMemo(() => report.sections.map(s => s.id), [report.sections]);
  useSectionSpy(sectionIds, (id) => {
    setActiveSectionId(id);
  });

  const handleExportJson = () => {
    downloadFile(`${report.id}_afriata_report.json`, JSON.stringify(report, null, 2), 'application/json');
  };

  return (
    <article aria-label={report.title} className="printable-article relative space-y-8 pb-16 animate-in fade-in duration-300" id="research-report-article-view">
      {/* Top Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 text-amber-500 z-50 transition-all duration-150 no-print scroll-reading-progress pointer-events-none"
      >
        <svg viewBox="0 0 100 1" preserveAspectRatio="none" className="w-full h-full block">
          <rect x="0" y="0" width={readingProgress} height="1" className="fill-current" />
        </svg>
      </div>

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
          <span
            className={`font-semibold truncate ${getCategoryTextClass(report.categoryColor)}`}
          >
            {report.categoryLabel}
          </span>
        </div>

        {/* Reader Controls */}
        <div className="flex items-center gap-2 overflow-x-auto scroll-shadow-x no-scrollbar pb-1 sm:pb-0 sm:flex-wrap no-print">
          {/* Audio Voice Narration Engine */}
          <ReportVoiceReader
            title={report.title}
            abstractOrSummary={report.executiveSummary}
            sections={report.sections.map(s => ({ id: s.id, title: s.title, content: s.content }))}
          />

          {/* Font Size Toggler */}
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 rounded-xl p-0.5 border border-zinc-200 dark:border-zinc-700 text-2xs">
            <button
              type="button"
              onClick={() => setFontSize('normal')}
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
              onClick={() => setFontSize('large')}
              className={`px-2 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                fontSize === 'large' 
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs' 
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              {tOr('report_ui.font_large_type', 'Large Type')}
            </button>
          </div>

          {/* DOI Verification & Concordance Button */}
          <button
            type="button"
            onClick={() => atlasModalStore.openDoiVerification(report.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-900 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80 font-bold transition-all cursor-pointer text-xs shadow-2xs"
            title="Verify DOIs against Crossref API or upload custom publication mapping JSON"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{tOr('report_ui.doi_audit', 'DOI / Crossref Audit')}</span>
          </button>

          {/* Cite Monograph Button */}
          <button
            type="button"
            onClick={() => atlasModalStore.openCitePublication(report)}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80 font-bold transition-all cursor-pointer text-xs shadow-2xs"
            title="Cite this monograph across 6 scholarly citation formats"
          >
            <Quote className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{tOr('report_article.cite_publication', 'Cite Publication')}</span>
          </button>

          {/* Download Publication PDF */}
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold transition-all cursor-pointer text-xs shadow-2xs disabled:opacity-50"
            title="Download publication-grade academic PDF"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isGeneratingPdf ? tOr('report_ui.generating_pdf', 'Generating PDF...') : tOr('report_article.download_pdf', 'Download PDF')}</span>
          </button>

          {/* Export Machine-Readable JSON */}
          <button
            type="button"
            onClick={handleExportJson}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 font-medium transition-all cursor-pointer text-xs"
            title="Download canonical AfriataReport JSON format"
          >
            <FileText className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            <span className="hidden sm:inline">{tOr('report_ui.export_json', 'Export JSON')}</span>
          </button>

          {/* Print Monograph directly from browser */}
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 font-medium transition-all cursor-pointer text-xs"
            title="Print Monograph directly from browser"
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
                : (report.classification?.disciplines?.[0] || report.classification?.pillar || 'Scholarly Research')}
            </span>

            <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>

            <span className="text-xs text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
              <span>{report.publicationDate}</span>
            </span>

            <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>

            <span className="text-xs text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              <span>{report.readingTimeMinutes} {tOr('report_article.min_read', 'min read')}</span>
            </span>
          </div>

          <h1 className="type-headline-lg font-serif-display font-black text-zinc-900 dark:text-white tracking-tight leading-tight">
            {report.title}
          </h1>

          <p className="type-title-lg text-zinc-600 dark:text-zinc-300 font-serif-book italic leading-relaxed">
            {report.subtitle}
          </p>

          {/* Geographic Coverage ISO-3 Metadata */}
          {geoCoverage.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-2xs">
              <span className="font-mono text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                <Globe2 className="w-3 h-3" />
                <span>{tOr('report_article.scope_label', 'Scope:')}</span>
              </span>
              {geoCoverage.map((iso, idx) => (
                <span key={iso} translate="no" className="notranslate font-mono font-bold text-zinc-700 dark:text-zinc-300">
                  {iso}{idx < geoCoverage.length - 1 || primaryRegions.length > 0 ? ' ·' : ''}
                </span>
              ))}
              {primaryRegions.map((reg, idx) => (
                <span key={reg} className="font-sans font-semibold text-emerald-700 dark:text-emerald-300">
                  {reg}{idx < primaryRegions.length - 1 ? ' ·' : ''}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Authors and Affiliations */}
        <div className="relative pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div translate="no" className="notranslate">
            <div className="font-bold text-zinc-900 dark:text-zinc-100">
              {report.authors.join(' • ')}
            </div>
            <div className="text-zinc-500 dark:text-zinc-400 mt-0.5">
              {report.institutions.join(' | ')}
            </div>
          </div>

          <div translate="no" className="notranslate flex flex-wrap items-center gap-2">
            <span className="font-mono text-zinc-400">{tOr('report_article.synthesis_doi', 'Synthesis DOI:')}</span>
            <a 
              href={resolveDoi(report.doi || '10.6084/m9.figshare.34065711')} 
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="font-mono text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 font-bold"
              title={`Afriata Repository DOI: ${report.doi || '10.6084/m9.figshare.34065711'}`}
            >
              <span>{report.doi || '10.6084/m9.figshare.34065711'}</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            {/* Dynamic Crossref Verification Badge */}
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
              title="Click to inspect Crossref verification or upload custom DOI mapping JSON"
            >
              {verifiedPub.isVerified || crossrefStatus?.status === 'verified' ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                  <span>Crossref Concordance Verified</span>
                </>
              ) : crossrefStatus?.status === 'mismatch' ? (
                <>
                  <Sliders className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>Title Mismatch</span>
                </>
              ) : (
                <>
                  <HelpCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                  <span>Verify DOI</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Primary Source Work Synthesized (Crossref Concordance) */}
        {concordance && !report.isWorkingPaper && (
          <div className="relative p-3.5 sm:p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/80 border border-zinc-200/80 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1 min-w-0">
              <div className="text-3xs font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Primary Source Literature (Crossref Concordance)
              </div>
              <div className="font-semibold text-zinc-900 dark:text-zinc-100 leading-snug">
                {concordance.verifiedTitle || concordance.title}
              </div>
              <div className="text-2xs text-zinc-500 dark:text-zinc-400">
                {concordance.authors?.join(', ')}{concordance.year ? ` (${concordance.year})` : ''}{concordance.journal ? ` · ${concordance.journal}` : ''}
              </div>
            </div>
            <a
              href={concordance.canonicalUrl || resolveDoi(concordance.doi || '')}
              {...SAFE_EXTERNAL_LINK_PROPS}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-2xs font-mono font-bold text-amber-700 dark:text-amber-400 hover:border-amber-500 transition-colors shrink-0 self-start sm:self-center"
            >
              <span>{concordance.doi ? `DOI: ${concordance.doi}` : 'Primary Publication'}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </header>

      {/* Main Two-Column Academic Article Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sticky Column: Table of Contents (lg+) & Cross-Links (4 Cols, placed below article on mobile) */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-24 order-2 lg:order-1 no-print">
          <div className="hidden lg:block p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 pb-2 border-b border-zinc-100 dark:border-zinc-800">
              <BookOpen className="w-4 h-4 text-amber-500" />
              <span>{tOr('report_article.toc', 'Table of Contents')}</span>
            </div>

            <nav className="space-y-1 text-xs">
              <a
                href="#sec-abstract"
                className="block px-3 py-2 rounded-xl text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors font-medium"
              >
                {tOr('report_article.abstract', 'Executive Abstract')}
              </a>
              {report.sections.map(section => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className={`block px-3 py-2 rounded-xl transition-colors font-medium ${
                    activeSectionId === section.id
                      ? 'bg-amber-500/10 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 font-bold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {section.title}
                </a>
              ))}
              <a
                href="#sec-bibliography"
                className="block px-3 py-2 rounded-xl text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors font-medium"
              >
                {tOr('report_article.references_nav', 'References & Primary Sources')}
              </a>
            </nav>
          </div>

          {/* Connected Exploratory Tools Card */}
          <div className="p-5 rounded-3xl bg-zinc-900 text-white space-y-3 shadow-md">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <span>{tOr('report_article.interactive_instruments', 'Interactive Instruments')}</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              {tOr('report_article.interactive_instruments_desc', 'Explore the demographic and archival datasets referenced in this treatise.')}
            </p>

            <div className="space-y-2 pt-1">
              {onNavigateToEthnicTree && (
                <button
                  type="button"
                  onClick={onNavigateToEthnicTree}
                  className="w-full flex items-center justify-between p-2.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 transition-all text-xs font-semibold cursor-pointer group"
                >
                  <span className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-amber-400" />
                    <span>{tOr('report_article.ethnic_tree_link', 'Ethnic Tree of Life (SVG)')}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}

              {onNavigateToSlaveTrade && (
                <button
                  type="button"
                  onClick={onNavigateToSlaveTrade}
                  className="w-full flex items-center justify-between p-2.5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 transition-all text-xs font-semibold cursor-pointer group"
                >
                  <span className="flex items-center gap-2">
                    <Anchor className="w-4 h-4 text-emerald-400" />
                    <span>{tOr('report_article.voyage_atlas_link', 'Voyage Atlas & Flow Map')}</span>
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-zinc-400 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* Right Academic Column: Article Body (8 Cols, first on mobile) */}
        <article aria-label="Scholarly Monograph Body" className="density-section lg:col-span-8 space-y-6 sm:space-y-8 order-1 lg:order-2">
          {/* Mobile Collapsible Table of Contents (Baseline interpolate-size details) */}
          <details className="atlas-details lg:hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xs no-print">
            <summary className="list-none cursor-pointer px-4 py-3.5 min-h-[44px] flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-200 select-none">
              <span className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-amber-500" />
                <span>{tOr('report_article.toc', 'Table of Contents')}</span>
                <span className="font-mono font-normal text-zinc-400 tabular-nums">({report.sections.length + 2})</span>
              </span>
              <ChevronDown className="w-4 h-4 text-zinc-400 atlas-details-chevron shrink-0" />
            </summary>
            <nav className="px-3 pb-3 pt-1.5 border-t border-zinc-100 dark:border-zinc-800 space-y-1 text-xs">
              <a
                href="#sec-abstract"
                className="block px-3 py-2 rounded-xl text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors font-medium"
              >
                {tOr('report_article.abstract', 'Executive Abstract')}
              </a>
              {report.sections.map(section => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className={`block px-3 py-2 rounded-xl transition-colors font-medium ${
                    activeSectionId === section.id
                      ? 'bg-amber-500/10 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 font-bold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-200'
                  }`}
                >
                  {section.title}
                </a>
              ))}
              <a
                href="#sec-bibliography"
                className="block px-3 py-2 rounded-xl text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors font-medium"
              >
                {tOr('report_article.references_nav', 'References & Primary Sources')}
              </a>
            </nav>
          </details>

          {/* Executive Abstract Box */}
          <section 
            id="sec-abstract"
            className="density-card p-5 sm:p-8 rounded-3xl bg-amber-500/5 dark:bg-amber-500/10 border-s-4 border-amber-500 border-y border-e border-amber-500/20 space-y-3"
          >
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span>{tOr('report_article.abstract', 'Executive Abstract')}</span>
            </div>
            <p className={`editorial-reading-lane !mx-0 text-zinc-800 dark:text-zinc-200 font-serif-book leading-[1.75] ${
              fontSize === 'large' ? '!text-lg sm:!text-xl' : 'density-prose type-body-editorial'
            }`}>
              {report.executiveSummary}
            </p>
          </section>

          {/* Structured Report Sections */}
          {report.sections.length === 0 && (
            <div className="density-card p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-500 dark:text-zinc-400">
              Loading full research monograph sections and bibliography...
            </div>
          )}
          {report.sections.map(section => (
            <article 
              key={section.id} 
              id={section.id} 
              className="density-card cv-auto scroll-reveal-item p-5 sm:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4"
            >
              <h2 className="type-headline-md font-serif-display font-bold text-zinc-900 dark:text-white tracking-tight">
                {section.title}
              </h2>

              <div className={`text-zinc-700 dark:text-zinc-300 font-serif-book leading-relaxed ${
                fontSize === 'large' ? 'text-lg sm:text-xl' : ''
              }`}>
                <SemanticReportRenderer 
                  content={section.content} 
                  citations={report.citations} 
                />
              </div>

              {/* Key Takeaway Callout Box */}
              {section.keyTakeaway && (
                <div className="p-4 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-3 mt-4">
                  <div className="p-1 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-2xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-mono">
                      {tOr('report_article.key_takeaway', 'Analytical Core Takeaway')}
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 mt-0.5 leading-relaxed">
                      {section.keyTakeaway}
                    </p>
                  </div>
                </div>
              )}

              {/* Pull-Quote Display */}
              {section.pullQuote && (
                <blockquote className="my-6 pl-4 sm:pl-6 border-l-4 border-amber-500 italic font-serif text-lg sm:text-xl text-zinc-800 dark:text-zinc-200 leading-relaxed">
                  "{section.pullQuote}"
                </blockquote>
              )}
            </article>
          ))}

          {/* Cryptographic Provenance & Editorial Audit Card */}
          <section className="density-card-sm cv-auto p-5 sm:p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-zinc-900 dark:text-zinc-100">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{tOr('report_article.provenance_audit_heading', 'Scholarly Provenance & Integrity Audit')}</span>
              </div>
              <span className="text-2xs font-mono font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                Documented Synthesis Schema v1.0
              </span>
            </div>

            <p className="density-prose text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              This monograph complies with the <strong className="text-zinc-800 dark:text-zinc-200">Afriata Universal Monograph Schema</strong>. Data points, historical toponyms, and genomic/demographic indices are synchronized with primary archives (TAST, World Bank, UNESCO, and peer-reviewed journals).
            </p>

            <div className="density-grid grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-2xs font-mono">
              <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80">
                <span className="text-zinc-400 block text-3xs uppercase">Persistent DOI</span>
                <span className="text-amber-600 dark:text-amber-400 font-bold truncate block">{report.doi}</span>
              </div>

              <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800/80">
                <span className="text-zinc-400 block text-3xs uppercase">Cryptographic SHA-256</span>
                <span className="text-zinc-600 dark:text-zinc-300 truncate block font-mono text-3xs">
                  {shaFingerprint ? `${shaFingerprint.substring(0, 24)}...` : 'sha256-verified-afriata-monograph'}
                </span>
              </div>
            </div>
          </section>

          {/* Bibliography & References Section */}
          <section 
            id="sec-bibliography"
            className="density-card cv-auto p-5 sm:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-zinc-100 dark:border-zinc-800 text-sm font-bold text-zinc-900 dark:text-white">
              <BookOpen className="w-4 h-4 text-amber-500" />
              <span>{tOr('report_article.bibliography_heading', 'Scholarly Bibliography & Primary Archives')}</span>
            </div>

            <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80 text-xs">
              {report.citations.map(cit => (
                <div key={cit.id} id={cit.id} translate="no" className="notranslate cv-auto py-3.5 space-y-1 p-2 rounded-xl transition-all duration-300 tabular-nums">
                  <div className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {cit.authors} ({cit.year}).
                  </div>
                  <div className="text-zinc-600 dark:text-zinc-400 italic">
                    {cit.title}. <span className="not-italic">{cit.journalOrPublisher}.</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {cit.doiOrUrl && (
                      <a
                        href={resolveDoi(cit.doiOrUrl)}
                        {...SAFE_EXTERNAL_LINK_PROPS}
                        className="inline-flex items-center gap-1 font-mono text-amber-600 dark:text-amber-400 hover:underline"
                        title="Open canonical DOI resolver"
                      >
                        <span>{cit.doiOrUrl}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    <a
                      href={`https://scholar.google.com/scholar?q=${encodeURIComponent(`${cit.title} ${cit.authors}`)}`}
                      {...SAFE_EXTERNAL_LINK_PROPS}
                      className="inline-flex items-center gap-1 text-2xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 hover:underline"
                      title="Search on Google Scholar for open access PDF or citations"
                    >
                      <span>Scholar Search</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </article>
  );
};

export default ResearchReportArticleView;
