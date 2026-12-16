import React, { useState, useMemo } from 'react';
import '../styles/lazyViews.css';
import { 
  Dna, 
  Skull, 
  BookOpen, 
  Scale, 
  Globe2, 
  Search, 
  FileText, 
  ExternalLink, 
  Layers, 
  ShieldAlert, 
  TrendingDown, 
  Award, 
  AlertCircle, 
  CheckCircle2, 
  Compass, 
  Users, 
  Activity,
  ArrowRight,
  ArrowUpRight,
  Flame,
  HeartHandshake,
  Share2,
  Bookmark,
  Printer,
  ChevronRight,
  Quote,
  Clock,
  Calendar,
  Sparkles,
  Info,
  Sliders,
  Anchor,
  Copy,
  Check
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { ReportVoiceReader } from '../components/ReportVoiceReader';
import { ChartAccessibleTable } from '../components/common/ChartAccessibleTable';
import { AtlasChartTooltip } from '../components/common/AtlasChartTooltip';
import { usePrefersReducedMotion } from '../utils/motion';
import { useCopyToClipboard } from '../hooks/useCopyToClipboard';
import { useSectionSpy } from '../hooks/useSectionSpy';
import { useReadingProgress } from '../hooks/useReadingProgress';
import { navigateToAtlasRoute } from '../utils/urlRouting';
import '../components/reports/editorialReport.css';
import { 
  IBD_GENOMIC_CONCORDANCE, 
  SEX_BIASED_GENE_FLOW, 
  ANCIENT_DNA_STUDIES, 
  SCIENTIFIC_RACISM_CHRONOLOGY, 
  STRUCTURAL_UNDERDEVELOPMENT_DATA, 
  NY_AFRICAN_BURIAL_GROUND, 
  PUBLIC_ARCHAEOLOGY_AND_MYTHS, 
  MOLECULAR_RESEARCH_CITATIONS,
  ResearchCitation,
  useMolecularLegaciesLoaded
} from '../data/molecularLegaciesData';
import { resolveDoi, SAFE_EXTERNAL_LINK_PROPS } from '../data/externalLinksRegistry';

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
    <article aria-label="Molecular Legacies and Genomic Archaeology of the Middle Passage Monograph" className={`report-frame max-w-[1440px] mx-auto border-x px-4 sm:px-6 lg:px-10 py-8 transition-colors duration-300 relative ${fontSizeClass === 'large' ? 'text-[1.125rem]' : 'text-[1.063rem]'}`} id="molecular-legacies-article-view">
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
                <span>Atlantic Slave Trade Atlas</span>
              </button>
              <span>//</span>
              <span>Research Paper // Vol. 14</span>
              <span>//</span>
              <span>Interdisciplinary Synthesis</span>
            </div>

            {/* Quick Actions Strip */}
            <div className="flex items-center gap-2 overflow-x-auto scroll-shadow-x no-scrollbar pb-1 sm:pb-0 sm:flex-wrap max-w-full">
              <ReportVoiceReader
                title="The Molecular and Material Legacies of Slavery"
                abstractOrSummary="An Interdisciplinary Synthesis of Genomic, Historical, and Bioarchaeological Records examining how transatlantic enslavement shaped genomic concordance, sex-biased gene flow, and structural underdevelopment."
              />
              <button
                type="button"
                onClick={() => setFontSizeClass(prev => prev === 'normal' ? 'large' : 'normal')}
                className="px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl border border-report-border dark:border-report-border-dark bg-transparent hover:bg-report-ink hover:text-parchment dark:hover:bg-report-ink-dark dark:hover:text-report-ink text-report-ink dark:text-report-ink-dark text-xs font-mono uppercase tracking-wider transition-colors cursor-pointer"
                title="Toggle Reading Font Size"
              >
                Font: {fontSizeClass === 'normal' ? 'Standard' : 'Enlarged'}
              </button>
              <button
                type="button"
                onClick={handleCopyCitation}
                className="px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl border border-report-border dark:border-report-border-dark bg-transparent hover:bg-report-ink hover:text-parchment dark:hover:bg-report-ink-dark dark:hover:text-report-ink text-report-ink dark:text-report-ink-dark text-xs font-mono uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {copiedCitation ? <Check className="w-3.5 h-3.5 report-tone-sage" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCitation ? 'Copied DOI' : 'Cite Article'}</span>
              </button>
            </div>
          </div>

          {/* Headline & Subtitle */}
          <div className="space-y-3 pt-2">
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-normal tracking-tight text-report-ink dark:text-report-ink-dark leading-[1.12] max-w-5xl">
              The Molecular and Material Legacies of Slavery
            </h1>
            <p className="font-sans font-light text-lg sm:text-xl report-prose leading-relaxed max-w-4xl">
              An Interdisciplinary Synthesis of Genomic, Historical, and Bioarchaeological Records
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
              <span>Executive Epistemic Summary</span>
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
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-plum">Genomes</span>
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
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-terra">Sex-Bias</span>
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
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-sage">Maroon</span>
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
                <span className="text-3xs font-mono font-bold uppercase tracking-wider report-tone-amber">Burials</span>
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
              Interdisciplinary Research Series
            </div>
            <button
              onClick={onNavigateToFoundations}
              className="report-cta-amber inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-sans text-xs font-semibold shadow-2xs hover:shadow-xs hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer group"
            >
              <div className="w-5 h-5 rounded-lg bg-white/20 dark:bg-black/15 flex items-center justify-center shrink-0">
                <Scale className="w-3.5 h-3.5 group-hover:rotate-6 transition-transform" />
              </div>
              <div className="flex flex-col text-start">
                <span className="text-4xs font-mono uppercase tracking-wider opacity-90 font-bold leading-none">Companion Master Report</span>
                <span className="text-xs font-semibold tracking-tight leading-tight">Foundations of African Development</span>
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
                <span>{sec.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. FULL CONTINUOUS EDITORIAL READING ENGINE (ALL 8 SECTIONS DISPLAYED IN FULL) */}
      <div role="region" aria-label="Molecular Legacies Continuous Essay" className="max-w-4xl mx-auto space-y-28 sm:space-y-36 text-left">
          
          {/* SECTION 1: EPISTEMOLOGY */}
          <section id="sec-epistemology" className="scroll-reveal-item space-y-8 pt-8 pb-8">
            <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
              <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-sage block">
                01 // Epistemology & Historical Method
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
                The Tripartite Epistemological Model & Archival Silences
              </h2>
            </div>

            <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
              <p className="text-base sm:text-[1.063rem]">
                In <em>Silencing the Past: Power and the Production of History</em> (1995), Michel-Rolph Trouillot established that historical narratives are systematically conditioned by four distinct moments of erasure: <strong>the moment of fact creation</strong> (the making of sources), <strong>the moment of fact assembly</strong> (the making of archives), <strong>the moment of fact retrieval</strong> (the making of narratives), and <strong>the moment of retrospective significance</strong> (the making of history in the final instance).
              </p>
              <p>
                The primary written archives of the Transatlantic Slave Trade—such as the 36,000+ voyage records preserved in the <em>Trans-Atlantic Slave Trade Database</em> (Voyages)—were authored almost exclusively by ship captains, colonial customs officers, and trading conglomerates like the <em>Royal African Company</em> and the <em>Dutch West India Company</em>. In these ledgers, human beings were quantified strictly as commercial liabilities, physical cargo (<em>pièces d'Inde</em>), and mortality losses to be claimed against marine insurance underwriters.
              </p>
            </div>

            {/* Tripartite Framework Model Callout (Japandi Quiet Paper Surface) */}
            <div className="density-card report-paper-card p-6 sm:p-8 rounded-2xl space-y-4 shadow-2xs relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full report-bar-sage" />
              <h3 className="text-xs font-mono font-semibold report-tone-sage uppercase tracking-wider flex items-center gap-2 pl-1.5">
                <Compass className="w-4 h-4" />
                <span>The Tripartite Epistemological Model</span>
              </h3>
              <div className="density-grid grid grid-cols-1 md:grid-cols-3 gap-3.5 pl-1.5">
                <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-2 shadow-2xs">
                  <span className="font-serif font-semibold text-sm sm:text-base report-heading block">1. Archival & Historical</span>
                  <p className="text-xs text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
                    Voyage databases, plantation accounts, and shipping logs. Captures macro-economic shipping volumes but systematically silences subjective human agency and experiences.
                  </p>
                </div>
                <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-2 shadow-2xs">
                  <span className="font-serif font-semibold text-sm sm:text-base report-heading block">2. Molecular & Genomic</span>
                  <p className="text-xs text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
                    Haplotype deconvolution, IBD sharing, and ancient DNA. Reconstructs unbroken biological descent and reveals unrecorded demographic events and extreme sexual exploitation.
                  </p>
                </div>
                <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-2 shadow-2xs">
                  <span className="font-serif font-semibold text-sm sm:text-base report-heading block">3. Skeletal Bioarchaeology</span>
                  <p className="text-xs text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
                    Osteological pathology, strontium isotopes, and mortuary cosmograms. Documents the direct biomechanical trauma of labor and cultural resistance encoded in burials.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 2: GENOMICS & IBD */}
          <section id="sec-genomics" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
            <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
              <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-plum block">
                02 // The Molecular Witness
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
                Haplotype Deconvolution, Identity-by-Descent & Ancient DNA
              </h2>
            </div>

            {/* In-line Highlight Stats Bar */}
            <div className="density-card density-grid report-paper-card grid grid-cols-2 sm:grid-cols-4 gap-3.5 p-5 sm:p-6 rounded-2xl shadow-2xs tabular-nums">
              <div className="space-y-1">
                <span className="text-3xs font-mono uppercase report-subtle">Cohort Size</span>
                <div className="font-serif text-xl sm:text-2xl font-semibold text-report-ink dark:text-report-ink-dark">50,281</div>
                <span className="text-3xs report-subtle block">Sequenced Genomes</span>
              </div>
              <div className="space-y-1">
                <span className="text-3xs font-mono uppercase report-subtle">Voyage Database</span>
                <div className="font-serif text-xl sm:text-2xl font-semibold report-tone-sage">36,000+</div>
                <span className="text-3xs report-subtle block">Transatlantic Routes</span>
              </div>
              <div className="space-y-1">
                <span className="text-3xs font-mono uppercase report-subtle">US Nigerian Bias</span>
                <div className="font-serif text-xl sm:text-2xl font-semibold report-tone-amber">41% vs 24%</div>
                <span className="text-3xs report-subtle block">Genomic Over-Rep.</span>
              </div>
              <div className="space-y-1">
                <span className="text-3xs font-mono uppercase report-subtle">Maroon Retention</span>
                <div className="font-serif text-xl sm:text-2xl font-semibold report-tone-sage">98%</div>
                <span className="text-3xs report-subtle block">Pure African DNA</span>
              </div>
            </div>

            <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
              <p>
                In 2020, Steven J. Micheletti and a large consortium of population geneticists published a landmark study in <em>The American Journal of Human Genetics</em> analyzing <strong>50,281 research participants of African descent</strong> across the United States, the Caribbean, and Central/South America. By utilizing Identity-by-Descent (IBD) segment sharing and local ancestry deconvolution, they compared the genetic contributions of six distinct African coastal regions against the documented disembarkation records from the Trans-Atlantic Slave Trade Database.
              </p>
              <p>
                The molecular record revealed profound concordances—and equally startling divergences—from historical manifests:
              </p>
            </div>

            {/* Interactive Chart: IBD Concordance vs Historical Manifests */}
            <figure className="my-12 sm:my-14 pb-6 border-b border-report-border dark:border-report-border-dark space-y-5">
              <figcaption className="mb-2">
                <span className="text-xs font-mono uppercase tracking-[0.1em] report-tone-plum font-semibold block mb-1.5">
                  Fig. 01 // Empirical Genomic Alignment
                </span>
                <h3 className="font-serif text-xl sm:text-2xl font-normal text-report-ink dark:text-report-ink-dark mb-1.5">
                  Historical Voyage Manifests vs Modern Genomic Haplotype Contributions
                </h3>
                <p className="text-xs text-report-muted dark:text-report-muted-dark leading-relaxed">
                  Data adapted from Micheletti et al. (<em>AJHG</em> 2020) across 50,281 individuals in 5 major Americas regions.
                </p>
              </figcaption>

              <div className="p-6 sm:p-8 rounded-2xl report-inner-card shadow-2xs">
                <div className="h-80 sm:h-96 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={IBD_GENOMIC_CONCORDANCE}
                      margin={{ top: 20, right: 30, left: 10, bottom: 25 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-zinc-200 dark:text-zinc-800/80" opacity={0.5} />
                      <XAxis 
                        dataKey="region" 
                        stroke="currentColor" 
                        className="report-subtle"
                        fontSize={11}
                        interval={0}
                        angle={-15}
                        textAnchor="end"
                        height={55}
                      />
                      <YAxis 
                        stroke="currentColor" 
                        className="report-subtle"
                        fontSize={11}
                        unit="%"
                      />
                      <Tooltip content={<AtlasChartTooltip variant="editorial" />} />
                      <Legend
                        wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                        formatter={(value) => <span className="report-body font-medium">{value}</span>}
                      />
                      <Bar 
                        dataKey="historicalManifestPct" 
                        name="Historical Voyage Manifests (%)" 
                        fill="#3B5B75" 
                        radius={[3, 3, 0, 0]}
                        isAnimationActive={!prefersReducedMotion}
                      />
                      <Bar 
                        dataKey="presentDayGenomicPct" 
                        name="Modern Genomic Contribution (%)" 
                        fill="#526E58" 
                        radius={[3, 3, 0, 0]}
                        isAnimationActive={!prefersReducedMotion}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <ChartAccessibleTable
                  caption="Historical voyage manifests vs. modern genomic haplotype contributions (Micheletti et al. 2020)"
                  headers={['Region', 'Historical Voyage Manifests (%)', 'Modern Genomic Contribution (%)']}
                  rows={IBD_GENOMIC_CONCORDANCE.map(r => [
                    r.region,
                    `${r.historicalManifestPct}%`,
                    `${r.presentDayGenomicPct}%`
                  ])}
                  summaryLabel="Inspect empirical genomic alignment table"
                />
              </div>
            </figure>

            {/* Ancient DNA Case Studies */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono font-semibold report-tone-plum uppercase tracking-wider">
                Ancient DNA (aDNA) Case Studies
              </h3>
              <div className="space-y-3.5">
                {ANCIENT_DNA_STUDIES.map((study) => (
                  <div key={study.id} className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-2.5 shadow-2xs relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1.5 h-full report-bar-plum" />
                    <div className="flex items-center justify-between pl-1.5">
                      <span className="font-serif font-semibold text-base text-report-ink dark:text-report-ink-dark">{study.title}</span>
                      <span className="font-mono text-xs report-tone-plum font-semibold">{study.dating}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark pl-1.5">
                      <strong>Location & Lead Author:</strong> {study.location} — {study.leadAuthor}
                    </p>
                    <p className="text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
                      <strong>Findings:</strong> {study.genomicFindings}
                    </p>
                    <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark italic pl-1.5">
                      <strong>Significance:</strong> {study.historicalSignificance}
                    </p>
                  </div>
                ))}
              </div>

              {/* Cross-Links to Ethnic Tree & Pre-Colonial Kingdoms */}
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => navigateToAtlasRoute('ethnic-tree', onNavigateTab)}
                  className="report-inner-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold report-tone-plum hover:underline cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Explore Ethno-Linguistic Tree of Life</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateToAtlasRoute('archival-cartography?tab=kingdoms', onNavigateTab)}
                  className="report-inner-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold report-tone-amber hover:underline cursor-pointer"
                >
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>Pre-Colonial Polities & Toponym Concordance</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </section>

          {/* SECTION 3: SEXUAL VIOLENCE & MAROON GENOMICS */}
          <section id="sec-sexual-violence" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
            <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
              <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-terra block">
                03 // The Ledger of Sexual Violence
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
                Sex-Biased Gene Flow & Maroon Genetic Sovereignty
              </h2>
            </div>

            <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
              <p>
                One of the most harrowing and consistent revelations of population genomics is the stark asymmetry between maternal (mitochondrial DNA / X-chromosome) and paternal (Y-chromosome / autosomal) contributions across the Americas.
              </p>
              <p>
                Despite historical manifests proving that <strong>over 65% of enslaved individuals embarked on slave vessels were adult men</strong>, modern African-descendant populations in Latin America and the Caribbean show a genetic pool overwhelmingly sustained by African women, while paternal lineages were heavily displaced by European men through systemic sexual coercion and rape.
              </p>
            </div>

            {/* Sex Bias Comparison Cards */}
            <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-4 tabular-nums">
              {SEX_BIASED_GENE_FLOW.map((item, idx) => (
                <div 
                  key={idx} 
                  className="density-card report-paper-card p-6 sm:p-7 rounded-2xl shadow-2xs space-y-3.5 transition-colors relative overflow-hidden"
                >
                  <div className="absolute top-0 start-0 w-1.5 h-full report-bar-terra" />
                  <div className="flex items-center justify-between ps-1.5">
                    <span className="font-serif font-semibold text-base tracking-tight leading-snug report-heading">
                      {item.population}
                    </span>
                  </div>

                  {/* Internal tonal accent container for metrics */}
                  <div className="report-metric-card rounded-xl p-3.5 space-y-2 text-xs text-report-muted dark:text-report-muted-dark ms-1.5">
                    <div className="flex justify-between items-center tracking-tight">
                      <span>Maternal African mtDNA:</span>
                      <strong className="font-mono text-xs sm:text-sm font-semibold report-heading">{item.africanMaternalMt}%</strong>
                    </div>
                    <div className="flex justify-between items-center tracking-tight">
                      <span>Paternal African Y-DNA:</span>
                      <strong className="font-mono text-xs sm:text-sm font-semibold report-tone-terra">{item.africanPaternalY}%</strong>
                    </div>
                    <div className="flex justify-between items-center tracking-tight">
                      <span>Paternal European Y-DNA:</span>
                      <strong className="font-mono text-xs sm:text-sm font-semibold report-tone-slate">{item.europeanPaternalY}%</strong>
                    </div>
                  </div>

                  {/* Context block */}
                  <div className="p-3.5 rounded-xl bg-parchment-sepia dark:bg-stone-950 ml-1.5">
                    <p className="text-xs font-serif font-light report-prose leading-relaxed tracking-tight">
                      {item.historicalContext}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Maroon Genomic Sovereignty Callout (Pale Sage Tone) */}
            <div className="density-card report-kpi-sage p-6 sm:p-8 rounded-2xl space-y-3 shadow-2xs relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full report-bar-sage" />
              <span className="text-xs font-mono font-semibold report-tone-sage uppercase tracking-wider block pl-1.5">
                Maroon Genetic Sovereignty: The Noir Marron of the Guianas
              </span>
              <p className="density-prose text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
                In striking contrast to plantation societies subjected to state-sponsored <em>branqueamento</em> (whitening policies), Fortes-Lima et al. (<em>Nature Communications</em> 2017) demonstrated that the Maroon populations of Suriname and French Guiana (Aluku, Ndjuka, Saramaka, Paramaka) retained <strong>&gt;98% unadmixed African ancestry</strong> with predominantly Western and Central African haplotypes, providing living proof of autonomous self-liberation and military sovereignty.
              </p>
              <div className="pl-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigateToAtlasRoute('slave-trade?subtab=flow-map', onNavigateTab)}
                  className="report-inner-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold report-tone-sage hover:underline cursor-pointer"
                >
                  <Anchor className="w-3.5 h-3.5" />
                  <span>Trace Atlantic Disembarkation Flow Map</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </section>

          {/* SECTION 4: SCIENTIFIC RACISM & LEGAL SUBJUGATION */}
          <section id="sec-scientific-racism" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
            <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
              <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-slate block">
                04 // Ideological Architecture
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
                The Curse of Ham, Polygenism & Legal Subjugation
              </h2>
            </div>

            <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
              <p>
                The Transatlantic Slave Trade required a continuous, evolving intellectual and legal superstructure to reconcile human bondage with Christian theology, Enlightenment rationalism, and liberal constitutionalism.
              </p>
            </div>

            {/* Timeline of Racial Ideology */}
            <div className="space-y-4">
              {SCIENTIFIC_RACISM_CHRONOLOGY.map((step, idx) => (
                <div key={idx} className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-2.5 shadow-2xs relative overflow-hidden">
                  <div className="absolute top-0 start-0 w-1.5 h-full report-bar-slate" />
                  <div className="flex flex-wrap items-center justify-between gap-2 ps-1.5">
                    <span className="font-mono text-xs font-semibold report-tone-slate tabular-nums">{step.era}</span>
                    <span className="font-serif font-semibold text-base text-report-ink dark:text-report-ink-dark">{step.scholarOrEvent}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark ps-1.5">
                    <strong>Paradigm:</strong> {step.paradigm}
                  </p>
                  <p className="text-xs sm:text-sm report-prose leading-relaxed font-light ps-1.5">
                    {step.keyVarietiesAndRanking}
                  </p>
                  <p className="text-xs sm:text-sm report-tone-slate pt-1 font-medium ps-1.5">
                    <strong>Economic & Legal Function:</strong> {step.economicAndLegalFunction}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 5: STRUCTURAL UNDERDEVELOPMENT & CAPITAL */}
          <section id="sec-underdevelopment" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
            <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
              <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-amber block">
                05 // Structural Underdevelopment & Capital Accumulation
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
                The Williams Thesis & the Econometrics of Underdevelopment
              </h2>
            </div>

            <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
              <p>
                In 1944, Eric Williams published <em>Capitalism and Slavery</em>, proposing what is now recognized as the seminal macroeconomic thesis of Atlantic history: triangular slave trade profits provided the primary capital accumulation necessary to finance Britain’s Industrial Revolution.
              </p>
              <p>
                Modern econometric studies by Nathan Nunn (2008) and Acemoglu, Johnson & Robinson (2001) provide rigorous quantitative backing for Williams’ thesis, proving that the African regions with the highest slave extraction rates exhibit the lowest GDP per capita, lowest school enrollment, and highest institutional fragility in the 21st century.
              </p>
            </div>

            {/* Economic Data Cards */}
            <div className="density-grid grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="density-card report-paper-card p-6 rounded-2xl space-y-2.5 shadow-2xs relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full report-bar-terra" />
                <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">Demographic Drain</span>
                <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light pl-1.5">
                  {STRUCTURAL_UNDERDEVELOPMENT_DATA.africanDemographicDrain.totalExtracted}
                </p>
                <div className="text-2xs font-mono report-tone-terra font-semibold pl-1.5">
                  {STRUCTURAL_UNDERDEVELOPMENT_DATA.africanDemographicDrain.ageDemographics}
                </div>
              </div>

              <div className="density-card report-paper-card p-6 rounded-2xl space-y-2.5 shadow-2xs relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full report-bar-amber" />
                <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">Plantation Demographics</span>
                <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light pl-1.5">
                  {STRUCTURAL_UNDERDEVELOPMENT_DATA.plantationDemographicSink.mortalityAttrition}
                </p>
                <div className="text-2xs font-mono report-tone-amber font-semibold pl-1.5">
                  {STRUCTURAL_UNDERDEVELOPMENT_DATA.plantationDemographicSink.regimeComparison}
                </div>
              </div>

              <div className="density-card report-paper-card p-6 rounded-2xl space-y-2.5 shadow-2xs relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full report-bar-slate" />
                <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">Capital Accumulation</span>
                <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light pl-1.5">
                  {STRUCTURAL_UNDERDEVELOPMENT_DATA.globalCapitalAccumulation.financialInstitutions}
                </p>
                <div className="text-2xs font-mono report-tone-slate font-semibold pl-1.5">
                  {STRUCTURAL_UNDERDEVELOPMENT_DATA.globalCapitalAccumulation.industrialRevolution}
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 6: BIOARCHAEOLOGY & AFRICAN BURIAL GROUND */}
          <section id="sec-bioarchaeology" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
            <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
              <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-amber block">
                06 // The Skeletal Counter-Archive
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
                Skeletal Bioarchaeology of the New York African Burial Ground
              </h2>
            </div>

            <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
              <p>
                Excavated in lower Manhattan between 1991 and 1992 under the scientific direction of Dr. Michael L. Blakey (Howard University), the <strong>{NY_AFRICAN_BURIAL_GROUND.siteName}</strong> represents the most significant bioarchaeological discovery of the African diaspora in North America.
              </p>
              <p>
                Containing over {NY_AFRICAN_BURIAL_GROUND.individualsAnalyzed} analyzed burials, the skeletal remains provided osteological proof of brutal biomechanical strain, extreme juvenile mortality, and deeply preserved West African cosmological rituals.
              </p>
            </div>

            {/* Pathology Table */}
            <div className="density-card report-paper-card p-6 sm:p-8 rounded-2xl space-y-4 shadow-2xs relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full report-bar-amber" />
              <span className="text-xs font-mono font-semibold report-tone-amber uppercase tracking-wider block pl-1.5">
                Skeletal Evidence & Cultural Persistence (NYABG)
              </span>
              <div className="density-grid grid grid-cols-1 sm:grid-cols-2 gap-3.5 pl-1.5">
                <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-1.5 shadow-2xs">
                  <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark block">Trauma & Physical Labor</span>
                  <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
                    {NY_AFRICAN_BURIAL_GROUND.skeletalEvidence.traumaAndLabor}
                  </p>
                </div>

                <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-1.5 shadow-2xs">
                  <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark block">Childhood & Nutritional Stress</span>
                  <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
                    {NY_AFRICAN_BURIAL_GROUND.skeletalEvidence.nutritionalStress} — {NY_AFRICAN_BURIAL_GROUND.skeletalEvidence.childhoodMortality}
                  </p>
                </div>

                <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-1.5 shadow-2xs">
                  <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark block">Ritual Dental Modifications</span>
                  <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
                    {NY_AFRICAN_BURIAL_GROUND.culturalPersistence.ritualDentalModifications}
                  </p>
                </div>

                <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-1.5 shadow-2xs">
                  <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark block">Grave Goods & Sankofa Cosmograms</span>
                  <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
                    {NY_AFRICAN_BURIAL_GROUND.culturalPersistence.graveGoodsAndBeads}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 7: DECOLONIZING HERITAGE & MYTHS */}
          <section id="sec-decolonizing" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
            <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
              <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-sage block">
                07 // Decolonizing Heritage & Public Archaeology
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
                Direct-to-Consumer Genomics, Community Sovereignty & Dismantling Myths
              </h2>
            </div>

            <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
              <p>
                As consumer genetic ancestry testing ({PUBLIC_ARCHAEOLOGY_AND_MYTHS.consumerGenomicsLandscape.platforms.join(', ')}) proliferates across millions of descendants of enslaved Africans, population geneticists and bioethicists emphasize the necessity of scientific nuance: genetic percentages do not equate to ethnic or cultural identity.
              </p>
            </div>

            {/* Public Myths Deconstruction */}
            <div className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-3 shadow-2xs relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1.5 h-full report-bar-amber" />
              <div className="flex items-start gap-2.5 pl-1.5">
                <AlertCircle className="w-4 h-4 report-tone-amber shrink-0 mt-0.5" />
                <div>
                  <strong className="text-xs font-mono uppercase report-subtle">Popular Misconception Analysis:</strong>
                  <h3 className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark mt-0.5">{PUBLIC_ARCHAEOLOGY_AND_MYTHS.theNativeAmericanMythAnalysis.phenomenon}</h3>
                </div>
              </div>
              <div className="pl-7 space-y-2 text-xs sm:text-sm report-prose font-light leading-relaxed">
                <p>{PUBLIC_ARCHAEOLOGY_AND_MYTHS.theNativeAmericanMythAnalysis.historicalPsychologicalFunction}</p>
              </div>
            </div>
          </section>

          {/* SECTION 8: BIBLIOGRAPHY */}
          <section id="sec-bibliography" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-20">
            <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
              <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] text-report-muted dark:text-report-muted-dark block">
                08 // Peer-Reviewed Bibliography
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
                Academic Citations, DOIs & Primary Data Archives
              </h2>
            </div>

            {/* Citation Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto scroll-shadow-x pb-2 no-scrollbar">
              {['all', 'Genomics', 'Bioarchaeology', 'Historiography', 'Public Archaeology'].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setCitationFilter(filter)}
                  className={`px-3.5 py-1.5 min-h-[38px] rounded-xl text-xs font-medium uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    citationFilter.toLowerCase() === filter.toLowerCase()
                      ? 'report-toc-btn-active shadow-2xs font-semibold'
                      : 'report-inner-card text-report-muted dark:text-report-muted-dark hover:text-report-ink dark:hover:text-report-ink-dark'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* Citations List */}
            <div className="space-y-3.5">
              {filteredCitations.map((cite) => (
                <div key={cite.id} className="density-card-sm cv-auto report-paper-card p-5 sm:p-6 rounded-2xl space-y-2 shadow-2xs">
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark">{cite.title}</span>
                    <span className="text-xs font-mono report-tone-sage shrink-0 font-semibold tabular-nums">
                      {cite.year}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark font-light">
                    {cite.authors} — <em>{cite.journal}</em>
                  </p>
                  {cite.doiOrUrl && (
                    <a
                      href={resolveDoi(cite.doiOrUrl)}
                      {...SAFE_EXTERNAL_LINK_PROPS}
                      className="text-2xs font-mono text-report-ink dark:text-report-ink-dark hover:underline inline-flex items-center gap-1.5 mt-1 font-medium"
                    >
                      <span>DOI / Reference URL</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>

        </div>
    </article>
  );
};

export default MolecularLegaciesArticleView;
