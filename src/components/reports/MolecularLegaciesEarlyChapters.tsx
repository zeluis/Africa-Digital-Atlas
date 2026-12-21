import React from 'react';
import {
  Compass,
  Layers,
  Globe2,
  ArrowUpRight,
  Anchor,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import { AtlasChartTooltip } from '../common/AtlasChartTooltip';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import {
  IBD_GENOMIC_CONCORDANCE,
  SEX_BIASED_GENE_FLOW,
  ANCIENT_DNA_STUDIES,
  SCIENTIFIC_RACISM_CHRONOLOGY,
} from '../../data/molecularLegaciesData';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface MolecularLegaciesEarlyChaptersProps {
  prefersReducedMotion: boolean;
  onNavigateTab?: (tab: string) => void;
  tOr: (key: string, fallback: string) => string;
}

export const MolecularLegaciesEarlyChapters: React.FC<MolecularLegaciesEarlyChaptersProps> = ({
  prefersReducedMotion,
  onNavigateTab,
  tOr,
}) => {
  const r = useLocaleNamespace('reports');
  return (
  <>
    {/* SECTION 1: EPISTEMOLOGY */}
    <section id="sec-epistemology" className="scroll-reveal-item space-y-8 pt-8 pb-8">
      <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
        <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-sage block">
          {tOr('molecular.sec1.eyebrow', '01 // Epistemology & Historical Method')}
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
          {tOr('molecular.sec1.title', 'The Tripartite Epistemological Model & Archival Silences')}
        </h2>
      </div>

      <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
        <p className="text-base sm:text-[1.063rem]">
          {r('molecular.sec1.p1_pre')} <em>{r('molecular.sec1.p1_book')}</em> {r('molecular.sec1.p1_post1')} <strong>{r('molecular.sec1.p1_m1')}</strong> {r('molecular.sec1.p1_m1_desc')} <strong>{r('molecular.sec1.p1_m2')}</strong> {r('molecular.sec1.p1_m2_desc')} <strong>{r('molecular.sec1.p1_m3')}</strong> {r('molecular.sec1.p1_m3_desc')} <strong>{r('molecular.sec1.p1_m4')}</strong> {r('molecular.sec1.p1_m4_desc')}
        </p>
        <p>
          {r('molecular.sec1.p2_pre')} <em>Trans-Atlantic Slave Trade Database</em> {r('molecular.sec1.p2_mid1')} <em>Royal African Company</em> {r('molecular.sec1.p2_mid2')} <em>Dutch West India Company</em>. {r('molecular.sec1.p2_mid3')}<em>pièces d'Inde</em>{r('molecular.sec1.p2_post')}
        </p>
      </div>

      {/* Tripartite Framework Model Callout (Japandi Quiet Paper Surface) */}
      <div className="density-card report-paper-card p-6 sm:p-8 rounded-2xl space-y-4 shadow-2xs relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1.5 h-full report-bar-sage" />
        <h3 className="text-xs font-mono font-semibold report-tone-sage uppercase tracking-wider flex items-center gap-2 pl-1.5">
          <Compass className="w-4 h-4" />
          <span>{r('molecular.sec1.model_title')}</span>
        </h3>
        <div className="density-grid grid grid-cols-1 md:grid-cols-3 gap-3.5 pl-1.5">
          <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-2 shadow-2xs">
            <span className="font-serif font-semibold text-sm sm:text-base report-heading block">{r('molecular.sec1.card1_title')}</span>
            <p className="text-xs text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
              {r('molecular.sec1.card1_body')}
            </p>
          </div>
          <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-2 shadow-2xs">
            <span className="font-serif font-semibold text-sm sm:text-base report-heading block">{r('molecular.sec1.card2_title')}</span>
            <p className="text-xs text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
              {r('molecular.sec1.card2_body')}
            </p>
          </div>
          <div className="density-card-sm report-metric-card p-5 rounded-xl space-y-2 shadow-2xs">
            <span className="font-serif font-semibold text-sm sm:text-base report-heading block">{r('molecular.sec1.card3_title')}</span>
            <p className="text-xs text-report-muted dark:text-report-muted-dark leading-relaxed font-light">
              {r('molecular.sec1.card3_body')}
            </p>
          </div>
        </div>
      </div>
    </section>

    {/* SECTION 2: GENOMICS & IBD */}
    <section id="sec-genomics" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
      <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
        <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-plum block">
          {tOr('molecular.sec2.eyebrow', '02 // The Molecular Witness')}
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
          {tOr('molecular.sec2.title', 'Haplotype Deconvolution, Identity-by-Descent & Ancient DNA')}
        </h2>
      </div>

      {/* In-line Highlight Stats Bar */}
      <div className="density-card density-grid report-paper-card grid grid-cols-2 sm:grid-cols-4 gap-3.5 p-5 sm:p-6 rounded-2xl shadow-2xs tabular-nums">
        <div className="space-y-1">
          <span className="text-3xs font-mono uppercase report-subtle">{r('ml.stats.cohort')}</span>
          <div className="font-serif text-xl sm:text-2xl font-semibold text-report-ink dark:text-report-ink-dark">50,281</div>
          <span className="text-3xs report-subtle block">{r('ml.stats.sequenced')}</span>
        </div>
        <div className="space-y-1">
          <span className="text-3xs font-mono uppercase report-subtle">{r('ml.stats.voyage_db')}</span>
          <div className="font-serif text-xl sm:text-2xl font-semibold report-tone-sage">36,000+</div>
          <span className="text-3xs report-subtle block">{r('ml.stats.routes')}</span>
        </div>
        <div className="space-y-1">
          <span className="text-3xs font-mono uppercase report-subtle">{r('ml.stats.nigerian_bias')}</span>
          <div className="font-serif text-xl sm:text-2xl font-semibold report-tone-amber">41% vs 24%</div>
          <span className="text-3xs report-subtle block">{r('ml.stats.over_rep')}</span>
        </div>
        <div className="space-y-1">
          <span className="text-3xs font-mono uppercase report-subtle">{r('ml.stats.maroon_ret')}</span>
          <div className="font-serif text-xl sm:text-2xl font-semibold report-tone-sage">98%</div>
          <span className="text-3xs report-subtle block">{r('ml.stats.pure_dna')}</span>
        </div>
      </div>

      <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
        <p>
          {r('molecular.sec2.p1_pre')} <em>The American Journal of Human Genetics</em> {r('molecular.sec2.p1_mid')} <strong>{r('molecular.sec2.p1_bold')}</strong> {r('molecular.sec2.p1_post')}
        </p>
        <p>
          {r('molecular.sec2.p2')}
        </p>
      </div>

      {/* Interactive Chart: IBD Concordance vs Historical Manifests */}
      <figure className="my-12 sm:my-14 pb-6 border-b border-report-border dark:border-report-border-dark space-y-5">
        <figcaption className="mb-2">
          <span className="text-xs font-mono uppercase tracking-[0.1em] report-tone-plum font-semibold block mb-1.5">
            {r('ml.sec2.fig_eyebrow')}
          </span>
          <h3 className="font-serif text-xl sm:text-2xl font-normal text-report-ink dark:text-report-ink-dark mb-1.5">
            {r('molecular.sec2.fig_title')}
          </h3>
          <p className="text-xs text-report-muted dark:text-report-muted-dark leading-relaxed">
            Micheletti et al. (<em>AJHG</em> {r('molecular.sec2.fig_caption_post')}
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
                  name={r('ml.sec2.chart_manifest')}
                  fill="#3B5B75"
                  radius={[3, 3, 0, 0]}
                  isAnimationActive={!prefersReducedMotion}
                />
                <Bar
                  dataKey="presentDayGenomicPct"
                  name={r('ml.sec2.chart_genomic')}
                  fill="#526E58"
                  radius={[3, 3, 0, 0]}
                  isAnimationActive={!prefersReducedMotion}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <ChartAccessibleTable
            caption={r('ml.sec2.table_caption')}
            headers={[r('ml.sec2.col_region'), r('ml.sec2.chart_manifest'), r('ml.sec2.chart_genomic')]}
            rows={IBD_GENOMIC_CONCORDANCE.map(row => [
              row.region,
              `${row.historicalManifestPct}%`,
              `${row.presentDayGenomicPct}%`,
            ])}
            summaryLabel={r('ml.sec2.table_summary')}
          />
        </div>
      </figure>

      {/* Ancient DNA Case Studies */}
      <div className="space-y-4">
        <h3 className="text-xs font-mono font-semibold report-tone-plum uppercase tracking-wider">
          {r('ml.sec2.adna_heading')}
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
                <strong>{r('ml.sec2.loc_author')}</strong> {study.location} — {study.leadAuthor}
              </p>
              <p className="text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
                <strong>{r('ml.sec2.findings')}</strong> {study.genomicFindings}
              </p>
              <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark italic pl-1.5">
                <strong>{r('ml.sec2.significance')}</strong> {study.historicalSignificance}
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
            <span>{r('ml.sec2.tree_cta')}</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => navigateToAtlasRoute('archival-cartography?tab=kingdoms', onNavigateTab)}
            className="report-inner-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold report-tone-amber hover:underline cursor-pointer"
          >
            <Globe2 className="w-3.5 h-3.5" />
            <span>{r('ml.sec2.polities_cta')}</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </section>

    {/* SECTION 3: SEXUAL VIOLENCE & MAROON GENOMICS */}
    <section id="sec-sexual-violence" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
      <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
        <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-terra block">
          {tOr('molecular.sec3.eyebrow', '03 // The Ledger of Sexual Violence')}
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
          {tOr('molecular.sec3.title', 'Sex-Biased Gene Flow & Maroon Genetic Sovereignty')}
        </h2>
      </div>

      <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
        <p>{r('molecular.sec3.p1')}</p>
        <p>
          {r('molecular.sec3.p2_pre')} <strong>{r('molecular.sec3.p2_bold')}</strong>{r('molecular.sec3.p2_post')}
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
                <span>{r('ml.sec3.mt_label')}</span>
                <strong className="font-mono text-xs sm:text-sm font-semibold report-heading">{item.africanMaternalMt}%</strong>
              </div>
              <div className="flex justify-between items-center tracking-tight">
                <span>{r('ml.sec3.pat_af_label')}</span>
                <strong className="font-mono text-xs sm:text-sm font-semibold report-tone-terra">{item.africanPaternalY}%</strong>
              </div>
              <div className="flex justify-between items-center tracking-tight">
                <span>{r('ml.sec3.pat_eu_label')}</span>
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
          {r('molecular.sec3.maroon_title')}
        </span>
        <p className="density-prose text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
          {r('molecular.sec3.maroon_p_pre')} <em>branqueamento</em> {r('molecular.sec3.maroon_p_mid1')}<em>Nature Communications</em> {r('molecular.sec3.maroon_p_mid2')} <strong>{r('molecular.sec3.maroon_p_bold')}</strong> {r('molecular.sec3.maroon_p_post')}
        </p>
        <div className="pl-1.5 pt-1">
          <button
            type="button"
            onClick={() => navigateToAtlasRoute('slave-trade?subtab=flow-map', onNavigateTab)}
            className="report-inner-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold report-tone-sage hover:underline cursor-pointer"
          >
            <Anchor className="w-3.5 h-3.5" />
            <span>{r('ml.sec3.flow_cta')}</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </section>

    {/* SECTION 4: SCIENTIFIC RACISM & LEGAL SUBJUGATION */}
    <section id="sec-scientific-racism" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
      <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
        <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-slate block">
          {tOr('molecular.sec4.eyebrow', '04 // Ideological Architecture')}
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
          {tOr('molecular.sec4.title', 'The Curse of Ham, Polygenism & Legal Subjugation')}
        </h2>
      </div>

      <div className="editorial-reading-lane !mx-0 density-prose space-y-5 report-prose leading-[1.85] font-sans font-light">
        <p>{r('molecular.sec4.p1')}</p>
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
              <strong>{r('ml.sec4.paradigm_label')}</strong> {step.paradigm}
            </p>
            <p className="text-xs sm:text-sm report-prose leading-relaxed font-light ps-1.5">
              {step.keyVarietiesAndRanking}
            </p>
            <p className="text-xs sm:text-sm report-tone-slate pt-1 font-medium ps-1.5">
              <strong>{r('ml.sec4.function_label')}</strong> {step.economicAndLegalFunction}
            </p>
          </div>
        ))}
      </div>
    </section>
  </>
  );
};
