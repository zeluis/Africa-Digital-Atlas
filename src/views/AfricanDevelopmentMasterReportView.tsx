import React, { useState, useMemo } from 'react';
import {
  MASTER_REPORT_SECTIONS,
  TADEI_MONOPSONY_CASE_STUDIES,
  useAfricanDevelopmentMasterStatus
} from '../data/africanDevelopmentMasterData';
import {
  FileText,
  Dna,
  ShieldAlert,
  Scale,
  Layers,
  Globe2,
  BookOpen,
  ArrowRight,
  Award,
  Compass,
  Calendar,
  Clock,
  Copy,
  Check
} from 'lucide-react';
import { ReportVoiceReader } from '../components/ReportVoiceReader';
import {
  MasterEpochTrajectoryFigure,
  AshrafGalorTradeoffFigure
} from '../components/reports/MasterReportTrajectoryCharts';
import { MasterReportInstitutionalChapters } from '../components/reports/MasterReportInstitutionalChapters';
import { MasterReportGeopoliticsBibliography } from '../components/reports/MasterReportGeopoliticsBibliography';
import { usePrefersReducedMotion } from '../utils/motion';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useSectionSpy } from '../hooks/useSectionSpy';
import { useReadingProgress } from '../hooks/useReadingProgress';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';
import '../components/reports/editorialReport.css';

interface AfricanDevelopmentMasterReportViewProps {
  onNavigateToAtlas?: () => void;
  onNavigateToMolecular?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const AfricanDevelopmentMasterReportView: React.FC<AfricanDevelopmentMasterReportViewProps> = ({
  onNavigateToAtlas,
  onNavigateToMolecular,
  onNavigateTab
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const { loaded: masterLoaded, error: masterError, retry: retryMaster } = useAfricanDevelopmentMasterStatus();
  const [activeSectionId, setActiveSectionId] = useState<string>('executive_summary');
  const [fontSizeClass, setFontSizeClass] = useState<'normal' | 'large'>('normal');
  const readingProgress = useReadingProgress();
  const { copied: copiedCitation, liveAnnouncement, copyToClipboard } = useCopyToClipboard({ resetMs: 2500 });
  const tOr = useTOr();
  const r = useLocaleNamespace('reports');

  // Helper for rendering icons
  const getSectionIcon = (iconName: string, className: string = 'w-3.5 h-3.5') => {
    switch (iconName) {
      case 'FileText': return <FileText className={className} />;
      case 'Dna': return <Dna className={className} />;
      case 'ShieldAlert': return <ShieldAlert className={className} />;
      case 'Scale': return <Scale className={className} />;
      case 'Layers': return <Layers className={className} />;
      case 'Globe2': return <Globe2 className={className} />;
      case 'BookOpen': return <BookOpen className={className} />;
      default: return <FileText className={className} />;
    }
  };

  const sectionIds = useMemo(() => MASTER_REPORT_SECTIONS.map(s => `sec-${s.id}`), [masterLoaded]);
  useSectionSpy(sectionIds, (id) => {
    setActiveSectionId(id.replace(/^sec-/, ''));
  });

  const scrollToSection = (id: string) => {
    setActiveSectionId(id);
    const element = document.getElementById(`sec-${id}`);
    if (element) {
      const yOffset = -90;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  const handleCopyCitation = () => {
    const citationText = `Acemoglu, D., Nunn, N., & Robinson, J. A. (2026). The Structural & Evolutionary Foundations of African Development: An Interdisciplinary Synthesis. Global Economic History Dossier, 16(1), 1-84.`;
    void copyToClipboard(citationText, 'citation', 'Copied master report citation to clipboard');
  };

  if (!masterLoaded || MASTER_REPORT_SECTIONS.length === 0 || TADEI_MONOPSONY_CASE_STUDIES.length === 0) {
    const pulse = 'motion-safe:animate-pulse';
    return (
      <article
        aria-label={tOr('master_report.aria_label', 'The Structural and Evolutionary Foundations of African Development Master Treatise')}
        aria-busy={!masterError}
        className="report-frame w-full min-w-0 max-w-[1440px] mx-auto border-x px-4 sm:px-8 lg:px-12 py-10 sm:py-14 min-h-[820px] space-y-10"
        id="african-development-master-report-view"
      >
        <header className="report-frame border-b-2 pb-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className={`h-3.5 w-64 rounded bg-report-ink-dark dark:bg-report-border-dark ${pulse}`} />
            <div className="flex gap-2">
              <div className={`h-8 w-24 rounded-lg bg-report-ink-dark dark:bg-report-border-dark ${pulse}`} />
              <div className={`h-8 w-24 rounded-lg bg-report-ink-dark dark:bg-report-border-dark ${pulse}`} />
            </div>
          </div>
          <div className="space-y-3 max-w-4xl">
            <div className={`h-10 w-5/6 rounded-xl bg-report-ink-dark dark:bg-report-border-dark ${pulse}`} />
            <div className={`h-10 w-2/3 rounded-xl bg-report-ink-dark dark:bg-report-border-dark ${pulse}`} />
            <div className={`h-4 w-full max-w-2xl rounded bg-report-ink-dark/70 dark:bg-report-border-dark/70 ${pulse}`} />
          </div>
        </header>

        {masterError ? (
          <div className="py-16 text-center space-y-3">
            <p className="text-sm font-mono report-subtle">
              {r('mr.load_error_pre')} ({masterError.message}).
            </p>
            <button
              type="button"
              onClick={() => void retryMaster()}
              className="px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-mono font-bold cursor-pointer"
            >
              {r('mr.retry_btn')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-5">
              <div className={`h-6 w-48 rounded bg-report-ink-dark dark:bg-report-border-dark ${pulse}`} />
              <div className={`h-4 w-full rounded bg-report-ink-dark/70 dark:bg-report-border-dark/70 ${pulse}`} />
              <div className={`h-4 w-11/12 rounded bg-report-ink-dark/70 dark:bg-report-border-dark/70 ${pulse}`} />
              <div className={`h-4 w-4/5 rounded bg-report-ink-dark/70 dark:bg-report-border-dark/70 ${pulse}`} />
              <div className={`h-64 w-full rounded-2xl report-paper-card ${pulse}`} />
            </div>
            <div className="lg:col-span-4 space-y-4">
              <div className={`h-48 w-full rounded-2xl report-paper-card ${pulse}`} />
              <div className={`h-36 w-full rounded-2xl report-paper-card ${pulse}`} />
            </div>
          </div>
        )}
      </article>
    );
  }

  return (
    <article aria-label={tOr('master_report.aria_label', 'The Structural and Evolutionary Foundations of African Development Master Treatise')} className={`report-frame w-full min-w-0 max-w-[1440px] mx-auto border-x px-4 sm:px-8 lg:px-12 py-10 sm:py-14 transition-colors duration-300 relative overflow-x-clip ${fontSizeClass === 'large' ? 'text-[1.125rem]' : 'text-[1.063rem]'}`} id="african-development-master-report-view">
      <span className="sr-only" role="status" aria-live="polite">{liveAnnouncement}</span>
      {/* Top Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 text-amber-600 dark:text-amber-400 z-50 transition-all duration-150 no-print scroll-reading-progress pointer-events-none"
      >
        <svg viewBox="0 0 100 1" preserveAspectRatio="none" className="w-full h-full block">
          <rect x="0" y="0" width={readingProgress} height="1" className="fill-current" />
        </svg>
      </div>
      
      {/* 1. ASYMMETRIC EDITORIAL HEADER BLOCK */}
      <header className="border-b-2 border-report-ink dark:border-report-ink-dark pb-10 mb-14 relative">
        <div className="space-y-6">
          
          {/* Top Metadata Kicker */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono uppercase tracking-[0.15em] report-subtle font-semibold">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <button type="button" 
                onClick={onNavigateToAtlas}
                className="hover:underline report-body dark:text-report-ink-dark flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Compass className="w-3.5 h-3.5 report-tone-amber" />
                <span>{tOr('master_report.atlas_link', 'Atlantic Slave Trade Atlas')}</span>
              </button>
              <span>//</span>
              <span>{tOr('master_report.vol16_label', 'Research Report // Vol. 16')}</span>
              <span>//</span>
              <span>{tOr('master_report.comp_dev', 'Comparative Development')}</span>
            </div>

            {/* Quick Actions Strip */}
            <div className="flex items-center gap-2 overflow-x-auto scroll-shadow-x no-scrollbar pb-1 sm:pb-0 sm:flex-wrap max-w-full">
              <ReportVoiceReader
                title={tOr('master_report.title', 'The Structural & Evolutionary Foundations of African Development')}
                abstractOrSummary={r('mr.voice_abstract')}
              />
              <button
                type="button"
                onClick={() => setFontSizeClass(prev => prev === 'normal' ? 'large' : 'normal')}
                className="report-frame px-3.5 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-lg border bg-transparent hover:bg-report-ink hover:text-parchment dark:hover:bg-report-ink-dark dark:hover:text-report-ink text-report-ink dark:text-report-ink-dark text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
                title={tOr('report_ui.toggle_font_size', 'Toggle Reading Font Size')}
              >
                {tOr('report_ui.font_prefix', 'Font')}: {fontSizeClass === 'normal' ? tOr('report_ui.font_standard', 'Standard') : tOr('report_ui.font_enlarged', 'Enlarged')}
              </button>
              <button
                type="button"
                onClick={handleCopyCitation}
                className="report-frame px-3.5 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-lg border bg-transparent hover:bg-report-ink hover:text-parchment dark:hover:bg-report-ink-dark dark:hover:text-report-ink text-report-ink dark:text-report-ink-dark text-xs font-mono uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCitation ? <Check className="w-3.5 h-3.5 report-tone-sage" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCitation ? tOr('master_report.copied_cite', 'Copied Cite') : tOr('report.cite_report', 'Cite Report')}</span>
              </button>
            </div>
          </div>

          {/* Headline & Subtitle */}
          <div className="space-y-4 pt-1">
            <h1 className="font-serif-display type-display font-bold tracking-tight text-report-ink dark:text-report-ink-dark leading-[1.1] max-w-5xl">
              {tOr('master_report.title', 'The Structural & Evolutionary Foundations of African Development')}
            </h1>
            <p className="font-sans font-light text-lg sm:text-xl report-body leading-relaxed max-w-4xl">
              {tOr('master_report.subtitle', 'An Interdisciplinary Master Treatise Uniting Macro-Geonomic, Historical-Institutional, and Contemporary Geopolitical Frontiers')}
            </p>
          </div>

          {/* Editorial Meta Strip */}
          <div className="report-frame pt-5 flex flex-wrap items-center justify-between gap-4 text-xs font-mono report-subtle border-t">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" />
                <span>{tOr('master_report.published_aug26', 'Published August 2026')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                <span>{tOr('master_report.read_meta_28', '28 min read • 6,800 words')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-3.5 h-3.5 report-tone-amber" />
                <span>{r('mr.meta_synthesis')}</span>
              </div>
            </div>
            <div className="text-2xs">
              {tOr('nav.badge_series', 'Series')}: <span className="underline font-medium">{r('mr.series_name')}</span>
            </div>
          </div>

        </div>
      </header>

      {/* 2. EXECUTIVE ABSTRACT & QUANTITATIVE INDICATORS HERO BLOCK */}
      <section className="space-y-8 mb-16 sm:mb-20 min-w-0">
        {/* Executive Abstract Hero Card - Calm Editorial Japanese Paper Surface */}
        <div className="density-card report-paper-card p-7 sm:p-9 rounded-2xl shadow-2xs relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full report-bar-amber" aria-hidden="true" />
          <div className="max-w-4xl space-y-4 pl-2 sm:pl-3">
            <div className="inline-flex items-center gap-2 text-2xs font-mono uppercase tracking-[0.14em] report-tone-amber font-semibold">
              <span>{tOr('master_report.exec_summary_heading', 'Executive Epistemic Summary')}</span>
            </div>
            <p className="editorial-reading-lane !mx-0 font-serif text-lg sm:text-xl md:text-[1.35rem] report-heading leading-relaxed italic font-normal">
              {r('mr.exec_quote')}
            </p>
            <p className="editorial-reading-lane !mx-0 density-prose font-sans font-light text-sm sm:text-[0.938rem] report-prose leading-relaxed pt-1">
              {r('mr.exec_body')}
            </p>
          </div>
        </div>

        {/* Harmonious 1-Row Quantitative Benchmarks (Calm Mineral & Earth Tonal Palette) */}
        <div className="space-y-4 pt-1 min-w-0">
          <div className="density-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 items-stretch gap-3.5 w-full min-w-0 tabular-nums">
            {/* Pill 1: RAO Baseline */}
            <div className="density-kpi min-w-0 p-4 rounded-xl report-kpi-amber flex flex-col justify-between shadow-2xs transition-all">
              <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-report-border/70 dark:border-report-border-dark">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-amber">{tOr('master_report.kpi_rao', 'RAO Baseline')}</span>
                <span className="font-serif font-semibold text-xs sm:text-sm text-report-ink dark:text-report-ink-dark">~150 kya</span>
              </div>
              <p className="text-xs report-caption leading-relaxed mt-2.5 font-light tracking-tight">
                {r('mr.kpi1_desc')}
              </p>
            </div>

            {/* Pill 2: Victims */}
            <div className="density-kpi min-w-0 p-4 rounded-xl report-kpi-terra flex flex-col justify-between shadow-2xs transition-all">
              <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-report-border/70 dark:border-report-border-dark">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-terra">{tOr('master_report.kpi_victims', 'Victims')}</span>
                <span className="font-serif font-semibold text-xs sm:text-sm report-tone-terra">18M+</span>
              </div>
              <p className="text-xs report-caption leading-relaxed mt-2.5 font-light tracking-tight">
                {r('mr.kpi2_desc')}
              </p>
            </div>

            {/* Pill 3: Pre-Colonial Autonomy */}
            <div className="density-kpi min-w-0 p-4 rounded-xl report-kpi-plum flex flex-col justify-between shadow-2xs transition-all">
              <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-report-border/70 dark:border-report-border-dark">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-plum">{tOr('master_report.kpi_autonomy', 'Autonomy')}</span>
                <span className="font-serif font-semibold text-xs sm:text-sm text-report-ink dark:text-report-ink-dark">98.2%</span>
              </div>
              <p className="text-xs report-caption leading-relaxed mt-2.5 font-light tracking-tight">
                {r('mr.kpi3_desc')}
              </p>
            </div>

            {/* Pill 4: Monopsony */}
            <div className="density-kpi min-w-0 p-4 rounded-xl report-kpi-slate flex flex-col justify-between shadow-2xs transition-all">
              <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-report-border/70 dark:border-report-border-dark">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-slate">{tOr('master_report.kpi_monopsony', 'Monopsony')}</span>
                <span className="font-serif font-semibold text-xs sm:text-sm report-tone-slate">&gt;85% GFT</span>
              </div>
              <p className="text-xs report-caption leading-relaxed mt-2.5 font-light tracking-tight">
                {r('mr.kpi4_desc')}
              </p>
            </div>

            {/* Pill 5: UN GA */}
            <div className="density-kpi min-w-0 p-4 rounded-xl report-kpi-sage flex flex-col justify-between shadow-2xs transition-all">
              <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-report-border/70 dark:border-report-border-dark">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-sage">{tOr('master_report.kpi_unga', 'UN GA 2026')}</span>
                <span className="font-serif font-semibold text-xs sm:text-sm report-tone-sage">123–3</span>
              </div>
              <p className="text-xs report-caption leading-relaxed mt-2.5 font-light tracking-tight">
                {r('mr.kpi5_desc')}
              </p>
            </div>
          </div>

          {/* Prominent & Engaging Companion Volume Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 px-1">
            <div className="text-2xs report-subtle font-mono tracking-tight font-medium">
              {tOr('master_report.series_label', 'Interdisciplinary Research Series')}
            </div>
            <button
              type="button"
              onClick={onNavigateToMolecular}
              className="report-cta-terra inline-flex items-center gap-2.5 px-4.5 py-2.5 rounded-xl font-sans text-xs font-semibold shadow-2xs hover:shadow-xs hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer group"
            >
              <div className="w-5 h-5 rounded-lg bg-white/20 dark:bg-black/15 flex items-center justify-center shrink-0">
                <Dna className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
              </div>
              <div className="flex flex-col text-start">
                <span className="text-4xs font-mono uppercase tracking-wider opacity-90 font-bold leading-none">{tOr('master_report.companion_article', 'Companion Article')}</span>
                <span className="text-xs font-semibold tracking-tight leading-tight">{tOr('master_report.molecular_legacies', 'Molecular & Material Legacies')}</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform ms-0.5 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. SECTION NAVIGATION SELECTOR BAR (RELATIVE ON MOBILE, STICKY BELOW TOPBAR ON DESKTOP md+) */}
      <div className="report-sticky-bar mb-12 sm:mb-16 relative md:sticky md:top-16 z-30 -mx-4 sm:-mx-8 lg:-mx-12 px-4 sm:px-8 lg:px-12 py-3 backdrop-blur-md border-y shadow-xs transition-colors duration-200">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scroll-shadow-x no-scrollbar justify-start md:justify-center max-w-5xl mx-auto py-0.5">
          {MASTER_REPORT_SECTIONS.map((sec) => {
            const isActive = activeSectionId === sec.id;
            return (
              <button
                type="button"
                key={sec.id}
                onClick={() => scrollToSection(sec.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl text-xs whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'report-toc-btn-active font-semibold shadow-xs'
                    : 'report-toc-btn font-normal'
                }`}
              >
                {getSectionIcon(sec.iconName, 'w-3.5 h-3.5 shrink-0 opacity-80')}
                <span>{r(`mr.sec_short.${sec.id}`, sec.shortTitle)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. FULL CONTINUOUS EDITORIAL READING ENGINE (ALL SECTIONS DISPLAYED IN FULL) */}
      <div role="region" aria-label={r('mr.reading_engine_aria')} className="max-w-4xl mx-auto space-y-28 sm:space-y-36 lg:space-y-40 text-left">
          
          {/* ========================================================= */}
          {/* CHAPTER 1: EXECUTIVE SUMMARY & COMPOUNDING TRAJECTORY */}
          {/* ========================================================= */}
          <section id="sec-executive_summary" className="scroll-reveal-item space-y-8 pt-4 pb-8">
            <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
              <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-amber block">
                {r('mr.ch1.eyebrow')}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
                {r('mr.ch1.title')}
              </h2>
              <p className="editorial-reading-lane !mx-0 density-prose font-sans font-light text-sm sm:text-base report-prose leading-relaxed pt-1">
                {r('mr.ch1.lead')}
              </p>
            </div>

            {/* 3 Core Theses - Japandi Paper Surface */}
            <div className="space-y-4">
              <div className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-2.5 shadow-2xs relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full report-bar-amber" />
                <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">{r('mr.ch1.t1_title')}</span>
                <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
                  {r('mr.ch1.t1_body')}
                </p>
                <span className="text-2xs font-mono report-tone-amber block font-medium pl-1.5">Ref: Ashraf & Galor (AER 2013)</span>
              </div>

              <div className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-2.5 shadow-2xs relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full report-bar-terra" />
                <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">{r('mr.ch1.t2_title')}</span>
                <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
                  {r('mr.ch1.t2_body')}
                </p>
                <span className="text-2xs font-mono report-tone-terra block font-medium pl-1.5">Ref: Nunn (2008), Tadei (2020), Henn & Robinson (2024)</span>
              </div>

              <div className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-2.5 shadow-2xs relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full report-bar-sage" />
                <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">{r('mr.ch1.t3_title')}</span>
                <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
                  {r('mr.ch1.t3_body')}
                </p>
                <span className="text-2xs font-mono report-tone-sage block font-medium pl-1.5">Ref: UN GA Res. (Mar 2026), Mottley (2026)</span>
              </div>
            </div>

            {/* Synthesized Compounding Shocks Timeline Visualizer (FIG. 01) */}
            <MasterEpochTrajectoryFigure prefersReducedMotion={prefersReducedMotion} />
          </section>

          {/* ========================================================= */}
          {/* CHAPTER 2: MACRO-GEONOMICS (RAO & ASHRAF-GALOR) */}
          {/* ========================================================= */}
          <section id="sec-biogeographic_baseline" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
            <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
              <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-amber block">
                {r('mr.ch2.eyebrow')}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
                {r('mr.ch2.title')}
              </h2>
              <p className="editorial-reading-lane !mx-0 density-prose font-sans font-light text-sm sm:text-base report-prose leading-relaxed pt-1">
                {r('mr.ch2.lead')}
              </p>
            </div>

            <div className="space-y-4">
              {/* Insight Surface */}
              <div className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-3.5 shadow-2xs relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full report-bar-amber" />
                <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">{r('mr.ch2.c1_title')}</span>
                <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
                  {r('mr.ch2.c1_intro')}
                </p>

                {/* Important Statistics: Clean white cards with muted earth accent */}
                <div className="space-y-2.5 text-xs pl-1.5">
                  <div className="p-3.5 sm:p-4 rounded-xl report-inner-card flex items-start justify-between gap-4 shadow-2xs">
                    <div>
                      <strong className="text-report-ink dark:text-report-ink-dark font-medium">{r('mr.ch2.eve_label')}</strong>
                      <p className="text-report-muted dark:text-report-muted-dark mt-0.5">{r('mr.ch2.eve_desc')}</p>
                    </div>
                    <span className="font-mono report-tone-amber font-semibold shrink-0">~148 kya</span>
                  </div>

                  <div className="p-3.5 sm:p-4 rounded-xl report-inner-card flex items-start justify-between gap-4 shadow-2xs">
                    <div>
                      <strong className="text-report-ink dark:text-report-ink-dark font-medium">{r('mr.ch2.adam_label')}</strong>
                      <p className="text-report-muted dark:text-report-muted-dark mt-0.5">{r('mr.ch2.adam_desc')}</p>
                    </div>
                    <span className="font-mono report-tone-amber font-semibold shrink-0">~156 kya</span>
                  </div>
                </div>
              </div>

              {/* Methodology Neutral Surface */}
              <div className="density-card report-alt-surface p-6 sm:p-7 rounded-2xl space-y-3.5 shadow-2xs">
                <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block">{r('mr.ch2.c2_title')}</span>
                <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light">
                  {r('mr.ch2.c2_body')}
                </p>
                <div className="p-3.5 rounded-xl report-inner-card font-mono text-center text-xs font-semibold text-report-ink dark:text-report-ink-dark">
                  He(Sub-Saharan Africa) &gt; He(Eurasia) &gt; He(Americas)
                </div>
              </div>
            </div>

            {/* Interactive Chart: Ashraf-Galor Diversity-Development Hump */}
            <AshrafGalorTradeoffFigure prefersReducedMotion={prefersReducedMotion} />
          </section>

          <MasterReportInstitutionalChapters
            prefersReducedMotion={prefersReducedMotion}
            onNavigateTab={onNavigateTab}
          />

          <MasterReportGeopoliticsBibliography />

        </div>
    </article>
  );
};

export default AfricanDevelopmentMasterReportView;
