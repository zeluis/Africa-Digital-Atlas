import React, { useState, useMemo } from 'react';
import '../styles/lazyViews.css';
import {
  Dna,
  Skull,
  BookOpen,
  Scale,
  TrendingDown,
  Award,
  Compass,
  Users,
  ArrowRight,
  HeartHandshake,
  Clock,
  Calendar,
  Anchor,
  Copy,
  Check
} from 'lucide-react';
import { ReportVoiceReader } from '../components/ReportVoiceReader';
import { MolecularLegaciesEarlyChapters } from '../components/reports/MolecularLegaciesEarlyChapters';
import { MolecularLegaciesLateChapters } from '../components/reports/MolecularLegaciesLateChapters';
import { usePrefersReducedMotion } from '../utils/motion';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useSectionSpy } from '../hooks/useSectionSpy';
import { useReadingProgress } from '../hooks/useReadingProgress';
import { useOptionalTranslation } from '../i18n/LanguageContext';
import '../components/reports/editorialReport.css';
import {
  MOLECULAR_RESEARCH_CITATIONS,
  useMolecularLegaciesLoaded
} from '../data/molecularLegaciesData';

export type ArticleSectionId = 
  | 'sec-epistemology'
  | 'sec-genomics'
  | 'sec-sexual-violence'
  | 'sec-scientific-racism'
  | 'sec-underdevelopment'
  | 'sec-bioarchaeology'
  | 'sec-decolonizing'
  | 'sec-bibliography';

interface SectionNavItem {
  id: ArticleSectionId;
  number: string;
  shortTitle: string;
  fullTitle: string;
  icon: React.ElementType;
}

const ARTICLE_SECTIONS: SectionNavItem[] = [
  {
    id: 'sec-epistemology',
    number: '01',
    shortTitle: 'Epistemology',
    fullTitle: 'The Tripartite Epistemological Model & Archival Silences',
    icon: Compass
  },
  {
    id: 'sec-genomics',
    number: '02',
    shortTitle: 'Genomics',
    fullTitle: 'Haplotype Deconvolution, IBD Sharing & Ancient DNA',
    icon: Dna
  },
  {
    id: 'sec-sexual-violence',
    number: '03',
    shortTitle: 'Sexual Violence',
    fullTitle: 'Sex-Biased Gene Flow & Maroon Genetic Sovereignty',
    icon: Users
  },
  {
    id: 'sec-scientific-racism',
    number: '04',
    shortTitle: 'Ideology',
    fullTitle: 'The Curse of Ham, Scientific Racism & Legal Subjugation',
    icon: Scale
  },
  {
    id: 'sec-underdevelopment',
    number: '05',
    shortTitle: 'Extraction',
    fullTitle: 'Demographic Evacuation & Capital Accumulation in the Metropole',
    icon: TrendingDown
  },
  {
    id: 'sec-bioarchaeology',
    number: '06',
    shortTitle: 'Bioarchaeology',
    fullTitle: 'The African Burial Ground, Enthesopathies & Sankofa Cosmograms',
    icon: Skull
  },
  {
    id: 'sec-decolonizing',
    number: '07',
    shortTitle: 'Decolonizing',
    fullTitle: 'Consumer Genomics, Community Sovereignty & Deconstructing Myths',
    icon: HeartHandshake
  },
  {
    id: 'sec-bibliography',
    number: '08',
    shortTitle: 'Bibliography',
    fullTitle: 'Academic Citations, DOIs & Primary Data Archives',
    icon: BookOpen
  }
];

interface MolecularLegaciesArticleViewProps {
  onNavigateToAtlas?: () => void;
  onNavigateToFoundations?: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const MolecularLegaciesArticleView: React.FC<MolecularLegaciesArticleViewProps> = ({
  onNavigateToAtlas,
  onNavigateToFoundations,
  onNavigateTab
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeSection, setActiveSection] = useState<ArticleSectionId>('sec-epistemology');
  const [citationFilter, setCitationFilter] = useState<string>('all');
  const { copied: copiedCitation, liveAnnouncement, copyToClipboard } = useCopyToClipboard({ resetMs: 2500 });
  const [fontSizeClass, setFontSizeClass] = useState<'normal' | 'large'>('normal');
  const readingProgress = useReadingProgress();
  const i18n = useOptionalTranslation();
  const tOr = (key: string, fallback: string) => {
    if (!i18n || i18n.language === 'en') return fallback;
    const translated = i18n.t(key);
    return translated === key ? fallback : translated;
  };

  const sectionIds = useMemo(() => ARTICLE_SECTIONS.map(s => s.id), []);
  useSectionSpy(sectionIds, (id) => {
    setActiveSection(id as ArticleSectionId);
  });

  const scrollToSection = (id: ArticleSectionId) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -130;
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  useMolecularLegaciesLoaded();

  const handleCopyCitation = () => {
    const citationText = `Micheletti, S. J., et al. (2020). Genetic Consequences of the Transatlantic Slave Trade in the Americas. The American Journal of Human Genetics, 107(2), 265-277. https://doi.org/10.1016/j.ajhg.2020.06.012`;
    void copyToClipboard(citationText, 'citation', 'Copied monograph citation to clipboard');
  };

  const filteredCitations = citationFilter === 'all' 
    ? MOLECULAR_RESEARCH_CITATIONS 
    : MOLECULAR_RESEARCH_CITATIONS.filter(c => c.category.toLowerCase() === citationFilter.toLowerCase());

  return (
    <article aria-label={tOr('molecular.aria_label', 'Molecular Legacies and Genomic Archaeology of the Middle Passage Monograph')} className={`report-frame max-w-[1440px] mx-auto border-x px-4 sm:px-6 lg:px-10 py-8 transition-colors duration-300 relative ${fontSizeClass === 'large' ? 'text-[1.125rem]' : 'text-[1.063rem]'}`} id="molecular-legacies-article-view">
      <span className="sr-only" role="status" aria-live="polite">{liveAnnouncement}</span>
      {/* Top Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 text-emerald-600 dark:text-emerald-400 z-50 transition-all duration-150 no-print scroll-reading-progress pointer-events-none"
      >
        <svg viewBox="0 0 100 1" preserveAspectRatio="none" className="w-full h-full block">
          <rect x="0" y="0" width={readingProgress} height="1" className="fill-current" />
        </svg>
      </div>
      
      {/* 1. ASYMMETRIC EDITORIAL HEADER BLOCK */}
      <header className="border-b border-report-border dark:border-report-border-dark pb-10 mb-12 relative">
        <div className="space-y-4">
          
          {/* Top Metadata Kicker */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono uppercase tracking-[0.15em] report-subtle font-semibold">
            <div className="flex items-center gap-2">
              <button 
                onClick={onNavigateToAtlas}
                className="hover:underline report-body dark:text-report-ink-dark flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Anchor className="w-3.5 h-3.5 report-tone-sage" />
                <span>{tOr('master_report.atlas_link', 'Atlantic Slave Trade Atlas')}</span>
              </button>
              <span>//</span>
              <span>{tOr('molecular.paper_vol14', 'Research Paper // Vol. 14')}</span>
              <span>//</span>
              <span>{tOr('molecular.interdisciplinary', 'Interdisciplinary Synthesis')}</span>
            </div>

            {/* Quick Actions Strip */}
            <div className="flex items-center gap-2 overflow-x-auto scroll-shadow-x no-scrollbar pb-1 sm:pb-0 sm:flex-wrap max-w-full">
              <ReportVoiceReader
                title={tOr('report.title.molecular-legacies', 'The Molecular and Material Legacies of Slavery')}
                abstractOrSummary="An Interdisciplinary Synthesis of Genomic, Historical, and Bioarchaeological Records examining how transatlantic enslavement shaped genomic concordance, sex-biased gene flow, and structural underdevelopment."
              />
              <button
                type="button"
                onClick={() => setFontSizeClass(prev => prev === 'normal' ? 'large' : 'normal')}
                className="px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl border border-report-border dark:border-report-border-dark bg-transparent hover:bg-report-ink hover:text-parchment dark:hover:bg-report-ink-dark dark:hover:text-report-ink text-report-ink dark:text-report-ink-dark text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
                title={tOr('report_ui.toggle_font_size', 'Toggle Reading Font Size')}
              >
                {tOr('report_ui.font_prefix', 'Font')}: {fontSizeClass === 'normal' ? tOr('report_ui.font_standard', 'Standard') : tOr('report_ui.font_enlarged', 'Enlarged')}
              </button>
              <button
                type="button"
                onClick={handleCopyCitation}
                className="px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl border border-report-border dark:border-report-border-dark bg-transparent hover:bg-report-ink hover:text-parchment dark:hover:bg-report-ink-dark dark:hover:text-report-ink text-report-ink dark:text-report-ink-dark text-xs font-mono uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCitation ? <Check className="w-3.5 h-3.5 report-tone-sage" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCitation ? tOr('molecular.copied_doi', 'Copied DOI') : tOr('molecular.cite_article', 'Cite Article')}</span>
              </button>
            </div>
          </div>

          {/* Headline & Subtitle */}
          <div className="space-y-3 pt-2">
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight text-report-ink dark:text-report-ink-dark leading-[1.12] max-w-5xl">
              {tOr('report.title.molecular-legacies', 'The Molecular and Material Legacies of Slavery')}
            </h1>
            <p className="font-sans font-light text-lg sm:text-xl report-prose leading-relaxed max-w-4xl">
              {tOr('molecular.subtitle', 'An Interdisciplinary Synthesis of Genomic, Historical, and Bioarchaeological Records')}
            </p>
          </div>

          {/* Editorial Meta Strip */}
          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 text-xs font-mono report-subtle border-t border-report-border dark:border-report-border-dark">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" />
                <span>Published July 2020 • Updated 2026</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                <span>35 min read • 8,400 words</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-3.5 h-3.5 report-tone-sage" />
                <span>Curated Literature Synthesis (AJHG, Nature, Antiquity)</span>
              </div>
            </div>
            <div className="text-2xs">
              DOI: <span className="underline font-medium">10.1016/j.ajhg.2020.06.012</span>
            </div>
          </div>

        </div>
      </header>

      {/* 2. EXECUTIVE ABSTRACT & EMPIRICAL HIGHLIGHTS HERO BLOCK */}
      <section className="space-y-8 mb-14">
        {/* Executive Abstract Hero Card - Calm Editorial Japanese Paper Surface */}
        <div className="density-card report-paper-card p-7 sm:p-9 rounded-2xl shadow-2xs relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full report-bar-sage" />
          <div className="max-w-4xl space-y-4 pl-2 sm:pl-3">
            <div className="inline-flex items-center gap-2 text-2xs font-mono uppercase tracking-[0.14em] report-tone-sage font-semibold">
              <span>{tOr('master_report.exec_summary_heading', 'Executive Epistemic Summary')}</span>
            </div>
            <p className="editorial-reading-lane !mx-0 font-serif text-lg sm:text-xl md:text-[1.35rem] report-heading leading-relaxed italic font-normal">
              “For centuries, the human cost of the Transatlantic Slave Trade was mediated almost exclusively through the sanitized bookkeeping of enslavers—shipping manifests, bill of sale ledgers, and probate inventories. Modern genome-wide sequencing, high-resolution ancient DNA (aDNA), and skeletal bioarchaeology have opened a biological counter-archive that cannot be expunged.”
            </p>
            <p className="editorial-reading-lane !mx-0 density-prose font-sans font-light text-sm sm:text-[0.938rem] report-prose leading-relaxed pt-1">
              By analyzing <strong>haplotype deconvolution</strong> across 50,000+ modern genomes alongside osteological bioarchaeology from the <strong>New York African Burial Ground</strong> and <strong>St. Helena Liberated African graveyards</strong>, this synthesis reveals how demographic dismemberment, extreme sexual violence, and structural capital accumulation transformed human bodies into the biological ledger of empire.
            </p>
          </div>
        </div>

        {/* Harmonious 1-Row Empirical Corpus (Calm Mineral & Earth Tonal Palette) */}
        <div className="space-y-4 pt-1">
          <div className="density-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 tabular-nums">
            {/* Metric 1: Genomes */}
            <div className="density-kpi report-paper-card p-5 rounded-2xl flex flex-col justify-between shadow-2xs transition-all relative overflow-hidden">
              <div className="absolute top-0 start-0 w-1 h-full report-bar-plum" />
              <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-report-border/60 dark:border-report-border-dark ps-1">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-plum">{tOr('molecular.kpi_genomes', 'Genomes')}</span>
                <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark">50,281</span>
              </div>
              <p className="text-xs report-caption leading-relaxed mt-2.5 font-light ps-1">
                Haplotype deconvolution across 50,281 individuals mapping regional African ancestry.
              </p>
            </div>

            {/* Metric 2: Sex-Bias */}
            <div className="density-kpi report-paper-card p-5 rounded-2xl flex flex-col justify-between shadow-2xs transition-all relative overflow-hidden">
              <div className="absolute top-0 start-0 w-1 h-full report-bar-terra" />
              <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-report-border/60 dark:border-report-border-dark ps-1">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-terra">{tOr('molecular.kpi_sexbias', 'Sex-Bias')}</span>
                <span className="font-serif font-semibold text-sm sm:text-base report-tone-terra">15:1–20:1</span>
              </div>
              <p className="text-xs report-caption leading-relaxed mt-2.5 font-light ps-1">
                Asymmetric genetic contribution of African women vs men, recording systematic sexual violence.
              </p>
            </div>

            {/* Metric 3: Maroon Sovereignty */}
            <div className="density-kpi report-paper-card p-5 rounded-2xl flex flex-col justify-between shadow-2xs transition-all relative overflow-hidden">
              <div className="absolute top-0 start-0 w-1 h-full report-bar-sage" />
              <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-report-border/60 dark:border-report-border-dark ps-1">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-sage">{tOr('molecular.kpi_maroon', 'Maroon')}</span>
                <span className="font-serif font-semibold text-sm sm:text-base report-tone-sage">98%</span>
              </div>
              <p className="text-xs report-caption leading-relaxed mt-2.5 font-light ps-1">
                Palenque & Saramaka autonomous maroon communities preserving 98% African ancestral genomic legacy.
              </p>
            </div>

            {/* Metric 4: Skeletal Bioarchaeological Archive */}
            <div className="density-kpi report-paper-card p-5 rounded-2xl flex flex-col justify-between shadow-2xs transition-all relative overflow-hidden">
              <div className="absolute top-0 start-0 w-1 h-full report-bar-amber" />
              <div className="flex items-center justify-between gap-1.5 pb-2 border-b border-report-border/60 dark:border-report-border-dark ps-1">
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-amber">{tOr('molecular.kpi_burials', 'Burials')}</span>
                <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark">419</span>
              </div>
              <p className="text-xs report-caption leading-relaxed mt-2.5 font-light ps-1">
                419 excavated individuals from New York African Burial Ground revealing severe musculoskeletal stress.
              </p>
            </div>
          </div>

          {/* Prominent & Engaging Companion Volume Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 px-0.5">
            <div className="text-2xs report-subtle font-mono tracking-tight font-medium">
              {tOr('master_report.series_label', 'Interdisciplinary Research Series')}
            </div>
            <button
              onClick={onNavigateToFoundations}
              className="report-cta-amber inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-sans text-xs font-semibold shadow-2xs hover:shadow-xs hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer group"
            >
              <div className="w-5 h-5 rounded-lg bg-white/20 dark:bg-black/15 flex items-center justify-center shrink-0">
                <Scale className="w-3.5 h-3.5 group-hover:rotate-6 transition-transform" />
              </div>
              <div className="flex flex-col text-start">
                <span className="text-4xs font-mono uppercase tracking-wider opacity-90 font-bold leading-none">{tOr('molecular.companion_master', 'Companion Master Report')}</span>
                <span className="text-xs font-semibold tracking-tight leading-tight">{tOr('nav.african_development_foundations', 'Foundations of African Development')}</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform ms-0.5 shrink-0" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. SECTION NAVIGATION SELECTOR BAR (RELATIVE ON MOBILE, STICKY BELOW TOPBAR ON DESKTOP md+) */}
      <div className="report-sticky-bar mb-12 sm:mb-16 relative md:sticky md:top-16 z-30 -mx-4 sm:-mx-6 lg:-mx-10 px-4 sm:px-6 lg:px-10 py-3 backdrop-blur-md border-y shadow-xs transition-colors duration-200">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto scroll-shadow-x no-scrollbar justify-start md:justify-center max-w-5xl mx-auto py-0.5">
          {ARTICLE_SECTIONS.map((sec) => {
            const isActive = activeSection === sec.id;
            const Icon = sec.icon;
            return (
              <button
                key={sec.id}
                onClick={() => scrollToSection(sec.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl text-xs whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'report-toc-btn-active font-semibold shadow-xs'
                    : 'report-toc-btn font-normal'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" />
                <span>{tOr(`molecular.nav.${sec.id}`, sec.shortTitle)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. FULL CONTINUOUS EDITORIAL READING ENGINE (ALL 8 SECTIONS DISPLAYED IN FULL) */}
      <div role="region" aria-label={tOr('molecular.essay_aria', 'Molecular Legacies Continuous Essay')} className="max-w-4xl mx-auto space-y-28 sm:space-y-36 text-left">
        <MolecularLegaciesEarlyChapters
          prefersReducedMotion={prefersReducedMotion}
          onNavigateTab={onNavigateTab}
          tOr={tOr}
        />
        <MolecularLegaciesLateChapters
          citationFilter={citationFilter}
          setCitationFilter={setCitationFilter}
          filteredCitations={filteredCitations}
          tOr={tOr}
        />
      </div>
    </article>
  );
};

export default MolecularLegaciesArticleView;
