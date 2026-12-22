import React, { useState } from 'react';
import { Anchor, ArrowUpRight, BarChart3, Globe2, Layers, MapPin } from 'lucide-react';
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
import {
  NUNN_SLAVE_TRADE_EXTRACTION,
  TADEI_MONOPSONY_CASE_STUDIES,
} from '../../data/africanDevelopmentMasterData';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import { AtlasChartTooltip } from '../common/AtlasChartTooltip';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';

export interface MasterReportInstitutionalChaptersProps {
  prefersReducedMotion: boolean | null;
  onNavigateTab?: (tab: string) => void;
}

export const MasterReportInstitutionalChapters: React.FC<MasterReportInstitutionalChaptersProps> = ({
  prefersReducedMotion,
  onNavigateTab,
}) => {
  const r = useLocaleNamespace('reports');
  const fmtNum = useFormatNumber();
  const [activeCommodityIndex, setActiveCommodityIndex] = useState<number>(0);
  const activeCommodity =
    TADEI_MONOPSONY_CASE_STUDIES[activeCommodityIndex] || TADEI_MONOPSONY_CASE_STUDIES[0];

  if (!activeCommodity) return null;

  return (
    <>
      {/* ========================================================= */}
      {/* CHAPTER 3: HISTORICAL TRAUMAS & THE MISTRUST SCAR */}
      {/* ========================================================= */}
      <section id="sec-slave_trades_mistrust" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
        <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
          <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-terra block">
            {r('master.ch3.eyebrow')}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
            {r('master.ch3.title')}
          </h2>
          <p className="editorial-reading-lane !mx-0 density-prose font-sans font-light text-sm sm:text-base report-prose leading-relaxed pt-1">
            {r('master.ch3.lead')}
          </p>
        </div>

        <div className="space-y-4">
          {/* Insight Surface */}
          <div className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-3.5 shadow-2xs relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full report-bar-terra" />
            <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">
              {r('master.ch3.c1_title')}
            </span>
            <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
              {r('master.ch3.c1_pre')} <strong>{r('master.ch3.c1_bold')}</strong>{r('master.ch3.c1_post')}
            </p>
            <span className="text-2xs font-mono report-tone-terra block font-medium pl-1.5">
              Quarterly Journal of Economics (QJE 2008)
            </span>
          </div>

          <div className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-3.5 shadow-2xs relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full report-bar-terra" />
            <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">
              {r('master.ch3.c2_title')}
            </span>
            <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
              {r('master.ch3.c2_pre')} <em>AER</em> {r('master.ch3.c2_post')}
            </p>

            {/* Important Statistics Cards */}
            <div className="space-y-2.5 text-xs pl-1.5">
              <div className="p-3 rounded-lg report-inner-card flex justify-between shadow-2xs">
                <span className="report-body">{r('master.ch3.stat1_label')}</span>
                <span className="font-mono font-semibold report-tone-terra">{r('master.ch3.stat1_val')}</span>
              </div>
              <div className="p-3 rounded-lg report-inner-card flex justify-between shadow-2xs">
                <span className="report-body">{r('master.ch3.stat2_label')}</span>
                <span className="font-mono font-semibold report-tone-terra">{r('master.ch3.stat2_val')}</span>
              </div>
              <div className="p-3 rounded-lg report-inner-card flex justify-between shadow-2xs">
                <span className="report-body">{r('master.ch3.stat3_label')}</span>
                <span className="font-mono font-semibold report-tone-terra">{r('master.ch3.stat3_val')}</span>
              </div>
            </div>
          </div>

          {/* Atlas Cross-Links for Chapter 3 */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigateToAtlasRoute('slave-trade?subtab=ports', onNavigateTab)}
              className="report-inner-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold report-tone-terra hover:underline cursor-pointer"
            >
              <Anchor className="w-3.5 h-3.5" />
              <span>{r('master.ch3.ports_cta')}</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => navigateToAtlasRoute('slave-trade?subtab=analytics', onNavigateTab)}
              className="report-inner-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold report-tone-slate hover:underline cursor-pointer"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>{r('master.ch3.analytics_cta')}</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Chart: Nunn Regional Slave Export Extraction */}
        <figure className="my-12 sm:my-14 pb-6 border-b border-report-border dark:border-report-border-dark space-y-5">
          <figcaption className="mb-2">
            <span className="text-xs font-mono uppercase tracking-[0.1em] report-tone-terra font-semibold block mb-1.5">
              {r('master.ch3.fig_eyebrow')}
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-normal text-report-ink dark:text-report-ink-dark mb-1.5">
              {r('master.ch3.fig_title')}
            </h3>
            <p className="text-xs text-report-muted dark:text-report-muted-dark leading-relaxed">
              {r('master.ch3.fig_caption')}
            </p>
          </figcaption>

          <div className="p-6 sm:p-7 rounded-2xl report-inner-card shadow-2xs">
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={NUNN_SLAVE_TRADE_EXTRACTION}
                  margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECE8DC" strokeOpacity={0.8} vertical={false} />
                  <XAxis
                    dataKey="regionOrModernCountry"
                    stroke="#8A8A80"
                    fontSize={10}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis yAxisId="left" stroke="#A64E3E" fontSize={11} />
                  <YAxis yAxisId="right" orientation="right" stroke="#3B5B75" fontSize={11} />
                  <Tooltip content={<AtlasChartTooltip variant="editorial" />} />
                  <Legend
                    wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                    formatter={(value) => <span className="report-body font-medium">{value}</span>}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="totalExportsMillions"
                    name={r('master.ch3.chart_exports')}
                    fill="#A64E3E"
                    radius={[3, 3, 0, 0]}
                    isAnimationActive={!prefersReducedMotion}
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="currentGdpPerCapitaUsd"
                    name={r('master.ch3.chart_gdppc')}
                    fill="#3B5B75"
                    radius={[3, 3, 0, 0]}
                    isAnimationActive={!prefersReducedMotion}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <ChartAccessibleTable
              caption={r('master.ch3.fig_title')}
              headers={[r('master.ch3.col_region', 'Region / Modern Country'), r('master.ch3.chart_exports'), r('master.ch3.chart_gdppc')]}
              rows={NUNN_SLAVE_TRADE_EXTRACTION.map((row) => [
                row.regionOrModernCountry,
                row.totalExportsMillions,
                `$${fmtNum(row.currentGdpPerCapitaUsd)}`,
              ])}
              summaryLabel={r('master.ch3.table_summary')}
            />
          </div>
        </figure>
      </section>

      {/* ========================================================= */}
      {/* CHAPTER 4: COLONIAL EXTRACTIVE INSTITUTIONS & MONOPSONY */}
      {/* ========================================================= */}
      <section id="sec-colonial_institutions" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
        <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
          <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-slate block">
            {r('master.ch4.eyebrow')}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
            {r('master.ch4.title')}
          </h2>
          <p className="editorial-reading-lane !mx-0 density-prose font-sans font-light text-sm sm:text-base report-prose leading-relaxed pt-1">
            {r('master.ch4.lead')}
          </p>
        </div>

        <div className="space-y-4">
          {/* Insight Surface */}
          <div className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-3.5 shadow-2xs relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full report-bar-slate" />
            <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">
              {r('master.ch4.c1_title')}
            </span>
            <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
              {r('master.ch4.c1_pre')}<em>AER</em> {r('master.ch4.c1_post')}
            </p>
          </div>

          {/* Insight Surface */}
          <div className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-3.5 shadow-2xs relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full report-bar-plum" />
            <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">
              {r('master.ch4.c2_title')}
            </span>
            <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
              {r('master.ch4.c2_pre')} <strong>98.2%</strong> {r('master.ch4.c2_post')}
            </p>
          </div>
        </div>

        {/* Federico Tadei Price Gap Case Studies */}
        <figure className="my-12 sm:my-14 pb-6 border-b border-report-border dark:border-report-border-dark space-y-5">
          <figcaption className="mb-2">
            <span className="text-xs font-mono uppercase tracking-[0.1em] report-tone-slate font-semibold block mb-1.5">
              {r('master.ch4.fig_eyebrow')}
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-normal text-report-ink dark:text-report-ink-dark mb-1.5">
              {r('master.ch4.fig_title')}
            </h3>
            <p className="text-xs text-report-muted dark:text-report-muted-dark leading-relaxed">
              {r('master.ch4.fig_caption_pre')}<em>EREH</em> 2020).
            </p>
          </figcaption>

          {/* Commodity Selector Buttons */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 overflow-x-auto scroll-shadow-x pb-1.5 no-scrollbar">
              {TADEI_MONOPSONY_CASE_STUDIES.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveCommodityIndex(idx)}
                  className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    activeCommodityIndex === idx
                      ? 'report-toc-btn-active font-semibold shadow-2xs'
                      : 'report-inner-card text-report-muted dark:text-report-muted-dark hover:text-report-ink dark:hover:text-report-ink-dark'
                  }`}
                >
                  {item.commodity} ({item.territory})
                </button>
              ))}
            </div>

            {/* Selected Commodity Dossier - Japandi Neutral Paper Surface */}
            <div className="p-6 sm:p-8 rounded-2xl report-paper-card space-y-4 shadow-2xs relative overflow-hidden">
              <div className="absolute top-0 start-0 w-1.5 h-full report-bar-slate" />
              <div className="flex items-center justify-between ps-1.5">
                <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark">
                  {activeCommodity.commodity}
                </span>
                <span className="font-mono text-xs report-tone-slate font-semibold">
                  {activeCommodity.territory}
                </span>
              </div>

              <p className="text-xs sm:text-sm report-prose leading-relaxed font-light ps-1.5">
                <strong>{r('master.ch4.cartel_label')}</strong> {activeCommodity.buyerCartel} — {activeCommodity.coercionMechanism}
              </p>

              {/* Important Statistic White Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs ps-1.5 tabular-nums">
                <div className="p-3.5 sm:p-4 rounded-xl report-metric-card shadow-2xs">
                  <span className="report-subtle text-3xs">{r('master.ch4.world_price')}</span>
                  <div className="font-mono font-semibold text-report-ink dark:text-report-ink-dark text-sm sm:text-base">
                    ${activeCommodity.worldPortPriceDollars}
                  </div>
                </div>
                <div className="p-3.5 sm:p-4 rounded-xl report-metric-card shadow-2xs">
                  <span className="report-subtle text-3xs">{r('master.ch4.competitive')}</span>
                  <div className="font-mono font-semibold report-tone-sage text-sm sm:text-base">
                    ${activeCommodity.competitiveCounterfactualPrice}
                  </div>
                </div>
                <div className="p-3.5 sm:p-4 rounded-xl report-metric-card shadow-2xs">
                  <span className="report-subtle text-3xs">{r('master.ch4.actual_paid')}</span>
                  <div className="font-mono font-semibold report-tone-terra text-sm sm:text-base">
                    ${activeCommodity.actualProducerPricePaid}
                  </div>
                </div>
                <div className="p-3.5 sm:p-4 rounded-xl report-metric-card shadow-2xs">
                  <span className="report-subtle text-3xs">{r('master.ch4.gft_loss')}</span>
                  <div className="font-mono font-semibold report-tone-terra text-sm sm:text-base">
                    -{activeCommodity.reductionInGainsFromTradePct}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Atlas Deep-Links to Pre-Colonial Kingdoms & Case-Study Country Dossiers */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => navigateToAtlasRoute('archival-cartography?tab=kingdoms', onNavigateTab)}
              className="report-inner-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold report-tone-plum hover:underline cursor-pointer"
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>{r('master.ch4.polities_cta')}</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => navigateToAtlasRoute('country/GHA', onNavigateTab)}
              className="report-inner-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold report-tone-amber hover:underline cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{r('master.ch4.ghana_cta')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigateToAtlasRoute('country/CIV', onNavigateTab)}
              className="report-inner-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold report-tone-slate hover:underline cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{r('master.ch4.civ_cta')}</span>
            </button>
            <button
              type="button"
              onClick={() => navigateToAtlasRoute('country/SEN', onNavigateTab)}
              className="report-inner-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold report-tone-sage hover:underline cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{r('master.ch4.sen_cta')}</span>
            </button>
          </div>
        </figure>
      </section>

      {/* ========================================================= */}
      {/* CHAPTER 5: PATH DEPENDENCY & POST-COLONIAL BORDERS */}
      {/* ========================================================= */}
      <section id="sec-path_dependency" className="cv-auto scroll-reveal-item space-y-8 pt-8 pb-8">
        <div className="space-y-3 border-b border-report-border dark:border-report-border-dark pb-6 mb-8">
          <span className="text-xs font-mono font-medium uppercase tracking-[0.12em] report-tone-plum block">
            {r('master.ch5.eyebrow')}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-normal report-heading tracking-tight leading-snug">
            {r('master.ch5.title')}
          </h2>
          <p className="editorial-reading-lane !mx-0 density-prose font-sans font-light text-sm sm:text-base report-prose leading-relaxed pt-1">
            {r('master.ch5.lead')}
          </p>
        </div>

        <div className="space-y-4">
          {/* Insight Surface */}
          <div className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-3.5 shadow-2xs relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full report-bar-plum" />
            <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">
              {r('master.ch5.c1_title')}
            </span>
            <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
              {r('master.ch5.c1_body')}
            </p>
            <span className="text-2xs font-mono report-tone-plum block font-medium pl-1.5">
              Ref: Bates, Markets and States in Tropical Africa (1981)
            </span>
          </div>

          {/* Insight Surface */}
          <div className="density-card report-paper-card p-6 sm:p-7 rounded-2xl space-y-3.5 shadow-2xs relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full report-bar-slate" />
            <span className="font-serif font-semibold text-base sm:text-lg text-report-ink dark:text-report-ink-dark block pl-1.5">
              {r('master.ch5.c2_title')}
            </span>
            <p className="editorial-reading-lane !mx-0 density-prose text-xs sm:text-sm report-prose leading-relaxed font-light pl-1.5">
              {r('master.ch5.c2_pre')}<em>AER</em> {r('master.ch5.c2_post')}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2 pl-1.5 pt-1">
              <span className="text-2xs font-mono report-tone-slate font-medium">
                Ref: Michalopoulos & Papaioannou (AER 2016)
              </span>
              <button
                type="button"
                onClick={() => navigateToAtlasRoute('ethnic-tree', onNavigateTab)}
                className="report-inner-card inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold report-tone-slate hover:underline cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{r('master.ch5.ethnic_cta')}</span>
                <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default MasterReportInstitutionalChapters;
