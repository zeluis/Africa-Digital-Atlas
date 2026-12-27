import React, { useState } from 'react';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import { AtlasChartTooltip } from '../common/AtlasChartTooltip';
import {
  MolecularPublicArchaeologySection,
  MolecularSynthesisSection,
  MolecularCitationModal,
} from './MolecularSynthesisSections';
import {
  Dna,
  Skull,
  BookOpen,
  Scale,
  FileText,
  ShieldAlert,
  TrendingDown,
  Award,
  AlertCircle,
  Compass,
  Users,
  Activity,
  Flame,
  HeartHandshake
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
import { 
  IBD_GENOMIC_CONCORDANCE, 
  SEX_BIASED_GENE_FLOW, 
  ANCIENT_DNA_STUDIES, 
  SCIENTIFIC_RACISM_CHRONOLOGY, 
  STRUCTURAL_UNDERDEVELOPMENT_DATA, 
  NY_AFRICAN_BURIAL_GROUND, 
  MOLECULAR_RESEARCH_CITATIONS,
  ResearchCitation,
  useMolecularLegaciesStatus
} from '../../data/molecularLegaciesData';
import { DeferredDataIndicator } from '../common/DeferredDataIndicator';
import { usePrefersReducedMotion } from '../../utils/motion';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export type MolecularSubSection = 
  | 'overview'
  | 'genomics'
  | 'sexual_violence'
  | 'scientific_racism'
  | 'underdevelopment'
  | 'bioarchaeology'
  | 'public_archaeology'
  | 'synthesis';

export const MolecularLegaciesView: React.FC = () => {
  const {
    loaded: molecularLoaded,
    error: molecularError,
    retry: retryMolecular
  } = useMolecularLegaciesStatus();
  const isMolecularReady = molecularLoaded && MOLECULAR_RESEARCH_CITATIONS.length > 0;
  const r = useLocaleNamespace('reports');
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeSection, setActiveSection] = useState<MolecularSubSection>('overview');
  const [selectedCitation, setSelectedCitation] = useState<ResearchCitation | null>(null);
  const [citationFilter, setCitationFilter] = useState<string>('all');

  const filteredCitations = citationFilter === 'all' 
    ? MOLECULAR_RESEARCH_CITATIONS 
    : MOLECULAR_RESEARCH_CITATIONS.filter(c => c.category === citationFilter);

  return (
    <div className="space-y-8 animate-in fade-in duration-200 text-left">
      {/* 1. Header Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-br from-zinc-950 via-slate-900 to-indigo-950/80 border border-zinc-800 text-white shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
            <Dna className="w-5 h-5 motion-safe:animate-pulse" />
          </span>
          <span className="text-xs font-mono font-semibold text-indigo-300">
            {r('mlv.eyebrow')}
          </span>
        </div>

        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-zinc-100">
          {r('mlv.title')}
        </h2>
        <p className="text-sm md:text-base text-zinc-300 leading-relaxed max-w-4xl">
          {r('ml.hero_lead_pre')} <strong>{r('ml.hero_lead_b1')}</strong> {r('ml.hero_lead_mid1')} <strong>{r('ml.hero_lead_b2')}</strong> {r('ml.hero_lead_mid2')} <strong>{r('ml.hero_lead_b3')}</strong>{r('ml.hero_lead_post')}
        </p>

        {/* Quick Highlights Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
          <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-0.5">
            <span className="text-3xs font-mono uppercase text-zinc-400">{r('mlv.kpi1_label')}</span>
            <p className="text-lg font-black text-indigo-400">{r('mlv.kpi1_val')}</p>
            <span className="text-3xs text-zinc-400">Micheletti et al. (2020)</span>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-0.5">
            <span className="text-3xs font-mono uppercase text-zinc-400">{r('mlv.kpi2_label')}</span>
            <p className="text-lg font-black text-emerald-400">{r('mlv.kpi2_val')}</p>
            <span className="text-3xs text-zinc-400">Noir Marron (Fortes-Lima 2017)</span>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-0.5">
            <span className="text-3xs font-mono uppercase text-zinc-400">{r('mlv.kpi3_label')}</span>
            <p className="text-lg font-black text-amber-400">{r('mlv.kpi3_val')}</p>
            <span className="text-3xs text-zinc-400">Zoutsteeg (Schroeder 2015)</span>
          </div>
          <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 space-y-0.5">
            <span className="text-3xs font-mono uppercase text-zinc-400">{r('mlv.kpi4_label')}</span>
            <p className="text-lg font-black text-rose-400">{r('mlv.kpi4_val')}</p>
            <span className="text-3xs text-zinc-400">{r('mlv.kpi4_src')}</span>
          </div>
        </div>
      </div>

      {/* 2. Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-zinc-200 dark:border-zinc-800 no-scrollbar">
        {[
          { id: 'overview', label: r('mlv.tab_overview'), icon: BookOpen },
          { id: 'genomics', label: r('mlv.tab_genomics'), icon: Dna },
          { id: 'sexual_violence', label: r('mlv.tab_sexual_violence'), icon: ShieldAlert },
          { id: 'scientific_racism', label: r('mlv.tab_scientific_racism'), icon: Scale },
          { id: 'underdevelopment', label: r('mlv.tab_underdevelopment'), icon: TrendingDown },
          { id: 'bioarchaeology', label: r('mlv.tab_bioarchaeology'), icon: Skull },
          { id: 'public_archaeology', label: r('mlv.tab_public_archaeology'), icon: Users },
          { id: 'synthesis', label: r('mlv.tab_synthesis'), icon: Award }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSection === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveSection(tab.id as MolecularSubSection)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-zinc-100 dark:bg-zinc-800/70 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. SECTION CONTENT */}
      {!isMolecularReady ? (
        <DeferredDataIndicator
          variant="section"
          label={r('ra.loading_sections')}
          error={molecularError}
          onRetry={() => void retryMolecular()}
          retryLabel={r('mr.retry_btn')}
        />
      ) : (
        <>

      {/* SECTION I: OVERVIEW & INTERSECTION OF BIOLOGY & HISTORY */}
      {activeSection === 'overview' && (
        <div className="space-y-6">
          <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <span className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                <BookOpen className="w-6 h-6" />
              </span>
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-bold">
                  {r('mlv.s1_eyebrow')}
                </span>
                <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                  {r('mlv.s1_title')}
                </h3>
              </div>
            </div>

            <div className="prose prose-zinc dark:prose-invert max-w-none text-sm leading-relaxed space-y-4 text-zinc-700 dark:text-zinc-300">
              <p>
                {r('ml.s1.p1_pre')} <strong>{r('ml.s1.p1_bold')}</strong> {r('ml.s1.p1_post')}
              </p>
              <p>
                {r('ml.s1.p2_pre')} <strong>{r('ml.s1.p2_b1')}</strong>{r('ml.s1.p2_mid')} <strong className="text-indigo-600 dark:text-indigo-400 font-bold">{r('ml.s1.p2_b2')}</strong>{r('ml.s1.p2_post')}
              </p>
            </div>

            {/* Tripartite Methodological Framework Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                  <Dna className="w-5 h-5" />
                  <h4 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">{r('mlv.s1_c1_title')}</h4>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {r('ml.s1.c1_body')}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                  <Skull className="w-5 h-5" />
                  <h4 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">{r('mlv.s1_c2_title')}</h4>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {r('ml.s1.c2_body')}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-2">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <FileText className="w-5 h-5" />
                  <h4 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">{r('mlv.s1_c3_title')}</h4>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {r('ml.s1.c3_body')}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION II: GENOMICS & IBD SHARING */}
      {activeSection === 'genomics' && (
        <div className="space-y-6">
          <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <span className="p-2.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                <Dna className="w-6 h-6" />
              </span>
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-indigo-600 dark:text-indigo-400 font-bold">
                  {r('mlv.s2_eyebrow')}
                </span>
                <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                  {r('mlv.s2_title')}
                </h3>
              </div>
            </div>

            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {r('ml.s2.p1_pre')} <strong>{r('ml.s2.p1_b1')}</strong> {r('ml.s2.p1_mid')} <strong>{r('ml.s2.p1_b2')}</strong>{r('ml.s2.p1_post')}
            </p>

            {/* IBD Concordance Chart */}
            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">
                    {r('mlv.s2_chart_title')}
                  </h4>
                  <p className="text-xs text-zinc-500">
                    {r('mlv.s2_chart_sub')}
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                  {r('mlv.s2_chart_tag')}
                </span>
              </div>

              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={IBD_GENOMIC_CONCORDANCE} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis 
                      dataKey="region" 
                      tick={{ fontSize: 10 }}
                      interval={0}
                      tickFormatter={(v) => v.split('(')[0]}
                    />
                    <YAxis unit="%" />
                    <Tooltip
                      content={
                        <AtlasChartTooltip
                          valueFormatter={(val) => [`${val}%`, undefined]}
                        />
                      }
                    />
                    <Legend />
                    <Bar dataKey="historicalManifestPct" name={r('mlv.s2_bar_manifest')} fill="#64748b" radius={[4, 4, 0, 0]} isAnimationActive={!prefersReducedMotion} />
                    <Bar dataKey="presentDayGenomicPct" name={r('mlv.s2_bar_genomic')} fill="#6366f1" radius={[4, 4, 0, 0]} isAnimationActive={!prefersReducedMotion} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <ChartAccessibleTable
                caption={r('mlv.s2_table_caption')}
                headers={[r('ml.sec2.col_region'), r('mlv.s2_col_manifest'), r('mlv.s2_col_retention')]}
                rows={IBD_GENOMIC_CONCORDANCE.map(d => [
                  d.region,
                  `${d.historicalManifestPct}%`,
                  `${d.presentDayGenomicPct}%`
                ])}
              />
            </div>

            {/* Regional Genomic Nuances & Overrepresentation */}
            <div className="space-y-4 pt-2">
              <h4 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-500" />
                {r('mlv.s2_findings_title')}
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {IBD_GENOMIC_CONCORDANCE.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h5 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                        {item.region}
                      </h5>
                      <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {r('mlv.s2_genomic_pct').replace('{pct}', String(item.presentDayGenomicPct))}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {item.ibdOverrepresentationNote}
                    </p>

                    <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/80">
                      <span className="text-3xs font-mono text-zinc-400 uppercase font-bold block mb-1">
                        {r('mlv.s2_affinities')}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {item.primaryAfricanRoots.map((root, rIdx) => (
                          <span key={rIdx} className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/80 text-2xs font-mono text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                            {root}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ancient DNA & Maroon Isolates Case Studies */}
            <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
              <h4 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-500" />
                {r('mlv.s2_studies_title')}
              </h4>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {ANCIENT_DNA_STUDIES.map(study => (
                  <div key={study.id} className="p-5 rounded-2xl bg-zinc-950 text-white border border-zinc-800 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-2xs font-mono">
                      <span className="font-bold text-emerald-400">
                        {study.dating}
                      </span>
                      <span className="text-zinc-400">{study.leadAuthor}</span>
                    </div>

                    <h5 className="font-extrabold text-base text-zinc-100">
                      {study.title}
                    </h5>

                    <p className="text-xs text-zinc-300 leading-relaxed">
                      <strong>{r('ml.sec2.findings')}</strong> {study.genomicFindings}
                    </p>

                    <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 text-xs text-emerald-300 space-y-1">
                      <span className="font-mono uppercase text-3xs text-zinc-400 font-bold block">{r('mlv.s2_counter_sig')}</span>
                      <p>{study.counterArchiveValue}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION II-B: THE BIOLOGICAL LEDGER OF SEXUAL VIOLENCE */}
      {activeSection === 'sexual_violence' && (
        <div className="space-y-6">
          <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <span className="p-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                <ShieldAlert className="w-6 h-6" />
              </span>
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-rose-600 dark:text-rose-400 font-bold">
                  {r('mlv.s2b_eyebrow')}
                </span>
                <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                  {r('mlv.s2b_title')}
                </h3>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60 text-sm text-rose-900 dark:text-rose-200 space-y-2">
              <p className="font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                {r('mlv.s2b_callout_title')}
              </p>
              <p className="text-xs leading-relaxed text-rose-800 dark:text-rose-300">
                {r('ml.s2b.callout')}
              </p>
            </div>

            {/* Sex-Biased Gene Flow Visualizer Chart */}
            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-4">
              <h4 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100">
                {r('mlv.s2b_chart_title')}
              </h4>

              <div className="h-80 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={SEX_BIASED_GENE_FLOW} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="population" tick={{ fontSize: 10 }} interval={0} />
                    <YAxis unit="%" />
                    <Tooltip
                      content={
                        <AtlasChartTooltip
                          valueFormatter={(val) => [`${val}%`, undefined]}
                        />
                      }
                    />
                    <Legend />
                    <Bar dataKey="europeanPaternalY" name={r('mlv.s2b_bar_ey')} fill="#ef4444" radius={[4, 4, 0, 0]} isAnimationActive={!prefersReducedMotion} />
                    <Bar dataKey="africanPaternalY" name={r('mlv.s2b_bar_ay')} fill="#10b981" radius={[4, 4, 0, 0]} isAnimationActive={!prefersReducedMotion} />
                    <Bar dataKey="africanMaternalMt" name={r('mlv.s2b_bar_am')} fill="#6366f1" radius={[4, 4, 0, 0]} isAnimationActive={!prefersReducedMotion} />
                    <Bar dataKey="europeanMaternalMt" name={r('mlv.s2b_bar_em')} fill="#f59e0b" radius={[4, 4, 0, 0]} isAnimationActive={!prefersReducedMotion} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <ChartAccessibleTable
                caption={r('mlv.s2b_table_caption')}
                headers={[r('mlv.s2b_col_pop'), r('mlv.s2b_col_ey'), r('mlv.s2b_col_ay'), r('mlv.s2b_col_am'), r('mlv.s2b_col_em')]}
                rows={SEX_BIASED_GENE_FLOW.map(d => [
                  d.population,
                  `${d.europeanPaternalY}%`,
                  `${d.africanPaternalY}%`,
                  `${d.africanMaternalMt}%`,
                  `${d.europeanMaternalMt}%`
                ])}
              />
            </div>

            {/* Detailed Population Breakdowns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SEX_BIASED_GENE_FLOW.map((pop, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <h5 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100 flex items-center justify-between">
                    <span>{pop.population}</span>
                  </h5>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40">
                      <span className="text-3xs font-mono uppercase text-rose-600 dark:text-rose-400 font-bold block">{r('mlv.s2b_pat_label')}</span>
                      <span className="font-bold text-rose-700 dark:text-rose-300">{r('mlv.s2b_eu_fmt').replace('{pct}', String(pop.europeanPaternalY))}</span>
                      <span className="block text-2xs text-zinc-500">{r('mlv.s2b_af_fmt').replace('{pct}', String(pop.africanPaternalY))}</span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900/40">
                      <span className="text-3xs font-mono uppercase text-indigo-600 dark:text-indigo-400 font-bold block">{r('mlv.s2b_mat_label')}</span>
                      <span className="font-bold text-indigo-700 dark:text-indigo-300">{r('mlv.s2b_af_fmt').replace('{pct}', String(pop.africanMaternalMt))}</span>
                      <span className="block text-2xs text-zinc-500">{r('mlv.s2b_eu_fmt').replace('{pct}', String(pop.europeanMaternalMt))}</span>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pt-1">
                    {pop.historicalContext}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION III: SCIENTIFIC RACISM & IDEOLOGICAL ARCHITECTURE */}
      {activeSection === 'scientific_racism' && (
        <div className="space-y-6">
          <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <span className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                <Scale className="w-6 h-6" />
              </span>
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold">
                  {r('mlv.s3_eyebrow')}
                </span>
                <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                  {r('mlv.s3_title')}
                </h3>
              </div>
            </div>

            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {r('ml.s3.p1_pre')} <strong>{r('ml.s3.p1_bold')}</strong> {r('ml.s3.p1_post')}
            </p>

            {/* Taxonomic Matrix Table */}
            <div className="space-y-4">
              <h4 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                {r('mlv.s3_matrix_title')}
              </h4>

              <div className="space-y-4">
                {SCIENTIFIC_RACISM_CHRONOLOGY.map((item, idx) => (
                  <div key={idx} className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200 dark:border-zinc-800 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold border border-amber-500/20">
                          {item.era}
                        </span>
                        <h5 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
                          {item.scholarOrEvent}
                        </h5>
                      </div>
                      <span className="text-xs font-mono text-zinc-400">{item.paradigm}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                      <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1">
                        <span className="font-mono uppercase text-3xs text-zinc-400 font-bold block">{r('mlv.s3_class_label')}</span>
                        <p className="whitespace-pre-line text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans">
                          {item.keyVarietiesAndRanking}
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 space-y-1">
                        <span className="font-mono uppercase text-3xs text-amber-600 dark:text-amber-400 font-bold block">{r('mlv.s3_econ_label')}</span>
                        <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          {item.economicAndLegalFunction}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dred Scott Decision Deep-Dive Callout */}
            <div className="p-5 rounded-2xl bg-zinc-950 text-white border border-zinc-800 space-y-2">
              <div className="flex items-center gap-2 text-rose-400">
                <Scale className="w-5 h-5" />
                <h5 className="font-extrabold text-sm">{r('ml.s3.dred_title')}</h5>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {r('ml.s3.dred_body')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION IV: STRUCTURAL UNDERDEVELOPMENT & CAPITAL EXTRACTION */}
      {activeSection === 'underdevelopment' && (
        <div className="space-y-6">
          <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <span className="p-2.5 rounded-2xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800">
                <TrendingDown className="w-6 h-6" />
              </span>
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-red-600 dark:text-red-400 font-bold">
                  {r('mlv.s4_eyebrow')}
                </span>
                <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                  {r('mlv.s4_title')}
                </h3>
              </div>
            </div>

            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {r('ml.s4.p1_pre')} <strong>{r('ml.s4.p1_bold')}</strong> {r('ml.s4.p1_post')}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {/* African Demographic Drain */}
              <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                  <TrendingDown className="w-5 h-5" />
                  <h4 className="font-extrabold text-sm">{r('mlv.s4_c1_title')}</h4>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  <strong>{r('mlv.s4_scale_lbl')}</strong> {STRUCTURAL_UNDERDEVELOPMENT_DATA.africanDemographicDrain.totalExtracted}
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  <strong>{r('mlv.s4_age_lbl')}</strong> {STRUCTURAL_UNDERDEVELOPMENT_DATA.africanDemographicDrain.ageDemographics}
                </p>
                <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-2xs text-zinc-500">
                  {STRUCTURAL_UNDERDEVELOPMENT_DATA.africanDemographicDrain.economicImpact}
                </div>
              </div>

              {/* Plantation Demographic Sink */}
              <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                  <Flame className="w-5 h-5" />
                  <h4 className="font-extrabold text-sm">{r('mlv.s4_c2_title')}</h4>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  <strong>{r('mlv.s4_crops_lbl')}</strong> {STRUCTURAL_UNDERDEVELOPMENT_DATA.plantationDemographicSink.commodityCrops.join(', ')}
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  <strong>{r('mlv.s4_sugar_lbl')}</strong> {STRUCTURAL_UNDERDEVELOPMENT_DATA.plantationDemographicSink.mortalityAttrition}
                </p>
                <div className="p-3 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-2xs text-zinc-500">
                  {STRUCTURAL_UNDERDEVELOPMENT_DATA.plantationDemographicSink.regimeComparison}
                </div>
              </div>

              {/* Global Capital Accumulation */}
              <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-3">
                <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                  <Award className="w-5 h-5" />
                  <h4 className="font-extrabold text-sm">{r('mlv.s4_c3_title')}</h4>
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  <strong>{r('mlv.s4_fin_lbl')}</strong> {STRUCTURAL_UNDERDEVELOPMENT_DATA.globalCapitalAccumulation.financialInstitutions}
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  <strong>{r('mlv.s4_ind_lbl')}</strong> {STRUCTURAL_UNDERDEVELOPMENT_DATA.globalCapitalAccumulation.industrialRevolution}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION V: MEMORY LANDSCAPES & NY AFRICAN BURIAL GROUND */}
      {activeSection === 'bioarchaeology' && (
        <div className="space-y-6">
          <div className="p-6 md:p-8 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-6">
            <div className="flex items-center gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
              <span className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                <Skull className="w-6 h-6" />
              </span>
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
                  {r('mlv.s5_eyebrow')}
                </span>
                <h3 className="text-xl md:text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                  {r('mlv.s5_title')}
                </h3>
              </div>
            </div>

            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {r('ml.s5.p1_pre')} <strong>{r('ml.s5.p1_bold')}</strong>{r('ml.s5.p1_post')}
            </p>

            {/* NY African Burial Ground Deep-Dive Case Study */}
            <div className="p-6 rounded-3xl bg-zinc-950 text-white border border-zinc-800 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-4">
                <div>
                  <h4 className="text-lg font-extrabold text-zinc-100">{NY_AFRICAN_BURIAL_GROUND.siteName}</h4>
                  <p className="text-xs text-zinc-400">{NY_AFRICAN_BURIAL_GROUND.location} • {r('mlv.s5_discovered_fmt').replace('{year}', String(NY_AFRICAN_BURIAL_GROUND.discoveryYear))}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-300">
                    {r('mlv.s5_individuals_fmt').replace('{count}', String(NY_AFRICAN_BURIAL_GROUND.individualsAnalyzed))}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Counter-Archive of the Body (Skeletal Trauma) */}
                <div className="space-y-3">
                  <h5 className="font-extrabold text-sm text-emerald-400 flex items-center gap-2">
                    <Skull className="w-4 h-4" />
                    {r('mlv.s5_skel_title')}
                  </h5>

                  <div className="p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-2 text-xs">
                    <p className="text-zinc-300 leading-relaxed">
                      <strong>{r('mlv.s5_trauma_lbl')}</strong> {NY_AFRICAN_BURIAL_GROUND.skeletalEvidence.traumaAndLabor}
                    </p>
                    <p className="text-zinc-300 leading-relaxed">
                      <strong>{r('mlv.s5_nutr_lbl')}</strong> {NY_AFRICAN_BURIAL_GROUND.skeletalEvidence.nutritionalStress}
                    </p>
                    <p className="text-rose-300 leading-relaxed">
                      <strong>{r('mlv.s5_child_lbl')}</strong> {NY_AFRICAN_BURIAL_GROUND.skeletalEvidence.childhoodMortality}
                    </p>
                  </div>
                </div>

                {/* Cultural Persistence & Intellectual Resistance */}
                <div className="space-y-3">
                  <h5 className="font-extrabold text-sm text-amber-400 flex items-center gap-2">
                    <HeartHandshake className="w-4 h-4" />
                    {r('mlv.s5_cult_title')}
                  </h5>

                  <div className="p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-900/40 space-y-1">
                      <span className="font-mono uppercase text-3xs text-amber-400 font-bold block">
                        {r('mlv.s5_dental_lbl')}
                      </span>
                      <p className="text-amber-200 leading-relaxed">
                        {NY_AFRICAN_BURIAL_GROUND.culturalPersistence.ritualDentalModifications}
                      </p>
                    </div>

                    <p className="text-zinc-300 leading-relaxed">
                      <strong>{r('mlv.s5_orient_lbl')}</strong> {NY_AFRICAN_BURIAL_GROUND.culturalPersistence.burialOrientation}
                    </p>
                    <p className="text-zinc-300 leading-relaxed">
                      <strong>{r('mlv.s5_cosmo_lbl')}</strong> {NY_AFRICAN_BURIAL_GROUND.culturalPersistence.graveGoodsAndBeads}
                    </p>
                  </div>
                </div>
              </div>

              {/* Political Legacy & Michael Blakey Leadership */}
              <div className="p-4 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-2 text-xs">
                <span className="text-3xs font-mono uppercase text-indigo-400 font-bold block">
                  {r('mlv.s5_legacy_lbl')}
                </span>
                <p className="text-zinc-300 leading-relaxed">
                  {NY_AFRICAN_BURIAL_GROUND.politicalLegacy}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION VI: PUBLIC ARCHAEOLOGY & GENOMIC MYTHS */}
      {activeSection === 'public_archaeology' && <MolecularPublicArchaeologySection />}

      {/* SECTION VII: SYNTHESIS & RESEARCH CITATIONS */}
      {activeSection === 'synthesis' && (
        <MolecularSynthesisSection
          citationFilter={citationFilter}
          onCitationFilterChange={setCitationFilter}
          filteredCitations={filteredCitations}
          onSelectCitation={setSelectedCitation}
        />
      )}
        </>
      )}

      {/* Selected Citation Dossier Modal */}
      <MolecularCitationModal
        citation={selectedCitation}
        onClose={() => setSelectedCitation(null)}
      />
    </div>
  );
};
