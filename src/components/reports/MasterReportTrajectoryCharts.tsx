import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  COMPOUNDING_STRUCTURAL_EPOCHS,
  GEONOMIC_DIVERSITY_GRADIENT,
} from '../../data/africanDevelopmentMasterData';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import { AtlasChartTooltip } from '../common/AtlasChartTooltip';

const EPOCH_ACCENT_BAR_CLASSES: Record<string, string> = {
  'rao-deep-time': 'report-bar-amber',
  'pre-colonial-polities': 'report-bar-amber',
  'slave-trades': 'report-bar-terra',
  'berlin-monopsony': 'report-bar-slate',
  'post-colonial-path': 'report-bar-plum',
  'contemporary-ascent': 'report-bar-sage',
};

export interface MasterEpochTrajectoryFigureProps {
  prefersReducedMotion: boolean | null;
}

export const MasterEpochTrajectoryFigure: React.FC<MasterEpochTrajectoryFigureProps> = ({
  prefersReducedMotion,
}) => {
  const [activeEpochIndex, setActiveEpochIndex] = useState<number>(0);
  const activeEpoch = COMPOUNDING_STRUCTURAL_EPOCHS[activeEpochIndex] || COMPOUNDING_STRUCTURAL_EPOCHS[0];

  if (!activeEpoch) return null;

  const accentBarClass = EPOCH_ACCENT_BAR_CLASSES[activeEpoch.id] || 'report-bar-amber';

  return (
    <figure className="my-12 sm:my-14 pb-6 border-b border-report-border dark:border-report-border-dark space-y-5">
      <figcaption className="mb-2">
        <span className="text-xs font-mono uppercase tracking-[0.1em] report-tone-amber font-semibold block mb-1.5">
          Fig. 01 // Structural Trajectory
        </span>
        <h3 className="font-serif text-xl sm:text-2xl font-normal text-report-ink dark:text-report-ink-dark mb-1.5">
          Compounding Epochs of African Comparative Development
        </h3>
        <p className="text-xs sm:text-sm text-report-muted dark:text-report-muted-dark leading-relaxed">
          Interactive multi-channel trajectory tracking how prehistoric genetic baselines, transatlantic demographic extractions, colonial trade monopsonies, and 2026 multilateral rule-making power shaped structural economic outcomes (150,000 BP – 2026+ CE).
        </p>
      </figcaption>

      {/* Epoch Selector Stepper Bar */}
      <div className="flex items-center gap-2 overflow-x-auto scroll-shadow-x pb-1.5 no-scrollbar">
        {COMPOUNDING_STRUCTURAL_EPOCHS.map((epoch, idx) => (
          <button
            key={epoch.id}
            type="button"
            onClick={() => setActiveEpochIndex(idx)}
            className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 shrink-0 ${
              activeEpochIndex === idx
                ? 'report-toc-btn-active font-semibold shadow-2xs'
                : 'report-inner-card text-report-muted dark:text-report-muted-dark hover:text-report-ink dark:hover:text-report-ink-dark'
            }`}
          >
            <span className="font-mono text-3xs opacity-75 tabular-nums">{epoch.epochLabel}</span>
            <span className="truncate max-w-[140px] sm:max-w-none">{epoch.title.split(' ')[0]}</span>
          </button>
        ))}
      </div>

      {/* Interactive Trajectory Chart */}
      <div className="p-6 sm:p-7 rounded-2xl report-inner-card shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-report-border/60 dark:border-report-border-dark">
          <span className="font-mono text-2xs report-subtle uppercase tracking-wider">
            Econometric Indicators Across Epochs (0–100 Scale)
          </span>
          <span className="text-2xs font-mono report-tone-amber">
            Selected Epoch: <strong>{activeEpoch.timeRange}</strong>
          </span>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={COMPOUNDING_STRUCTURAL_EPOCHS}
              margin={{ top: 15, right: 20, left: -10, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#ECE8DC" strokeOpacity={0.8} vertical={false} />
              <XAxis
                dataKey="epochLabel"
                stroke="#8A8A80"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="#8A8A80"
                fontSize={11}
                domain={[0, 100]}
                tickLine={false}
              />
              <Tooltip
                content={
                  <AtlasChartTooltip
                    variant="editorial"
                    valueFormatter={(val, name) => [`${val ?? 0}% / Index`, name]}
                  />
                }
              />
              <Legend
                wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                formatter={(value) => <span className="report-body font-medium">{value}</span>}
              />
              <Area
                type="monotone"
                dataKey="extractivePressurePct"
                name="Extractive Institutional Pressure (%)"
                fill="#A64E3E"
                fillOpacity={0.12}
                stroke="#A64E3E"
                strokeWidth={1.8}
                strokeDasharray="4 4"
                isAnimationActive={!prefersReducedMotion}
              />
              <Line
                type="monotone"
                dataKey="gainsFromTradePct"
                name="Peasant Gains from Trade Retention (%)"
                stroke="#3F6955"
                strokeWidth={2.4}
                dot={{ r: 4 }}
                isAnimationActive={!prefersReducedMotion}
              />
              <Line
                type="monotone"
                dataKey="socialTrustScore"
                name="Interpersonal Trust Index (0–100)"
                stroke="#7D511E"
                strokeWidth={2.4}
                dot={{ r: 4 }}
                isAnimationActive={!prefersReducedMotion}
              />
              <Line
                type="monotone"
                dataKey="sovereignAgencyPct"
                name="Sovereign Rule-Making Agency (%)"
                stroke="#3B5B75"
                strokeWidth={2.4}
                dot={{ r: 4 }}
                isAnimationActive={!prefersReducedMotion}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <ChartAccessibleTable
          caption="Econometric Indicators Across Epochs (0–100 Scale)"
          headers={[
            'Epoch',
            'Time Range',
            'Extractive Pressure (%)',
            'Peasant Gains from Trade (%)',
            'Interpersonal Trust Index (0–100)',
            'Sovereign Agency (%)',
          ]}
          rows={COMPOUNDING_STRUCTURAL_EPOCHS.map((e) => [
            e.epochLabel,
            e.timeRange,
            e.extractivePressurePct,
            e.gainsFromTradePct,
            e.socialTrustScore,
            e.sovereignAgencyPct,
          ])}
        />
      </div>

      {/* Active Epoch Deep-Dive Dossier */}
      <div className="p-6 sm:p-8 rounded-2xl report-paper-card space-y-4 shadow-2xs relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-1.5 h-full ${accentBarClass}`} />

        <div className="flex flex-wrap items-center justify-between gap-2 pl-1.5">
          <div>
            <span className="font-mono text-xs report-subtle block tabular-nums">{activeEpoch.timeRange}</span>
            <h4 className="font-serif font-semibold text-lg sm:text-xl text-report-ink dark:text-report-ink-dark">
              {activeEpoch.title}
            </h4>
          </div>
          <span className="text-2xs font-mono report-prose font-semibold">
            {activeEpoch.keyScholarsOrAccord}
          </span>
        </div>

        <p className="text-xs sm:text-sm report-prose leading-relaxed font-light ps-1.5">
          <strong>Causal Transmission Mechanism:</strong> {activeEpoch.primaryMechanism}
        </p>

        {/* 4 Quantitative Metric Meters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs ps-1.5 tabular-nums">
          <div className="p-3.5 sm:p-4 rounded-xl report-metric-card shadow-2xs space-y-1">
            <span className="report-subtle text-3xs block">Peasant GFT Retention:</span>
            <div className="font-mono font-semibold report-tone-sage text-sm sm:text-base">
              {activeEpoch.gainsFromTradePct}%
            </div>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl report-metric-card shadow-2xs space-y-1">
            <span className="report-subtle text-3xs block">Social Trust Index:</span>
            <div className="font-mono font-semibold report-tone-amber text-sm sm:text-base">
              {activeEpoch.socialTrustScore} / 100
            </div>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl report-metric-card shadow-2xs space-y-1">
            <span className="report-subtle text-3xs block">Sovereign Agency:</span>
            <div className="font-mono font-semibold report-tone-slate text-sm sm:text-base">
              {activeEpoch.sovereignAgencyPct}%
            </div>
          </div>

          <div className="p-3.5 sm:p-4 rounded-xl report-metric-card shadow-2xs space-y-1">
            <span className="report-subtle text-3xs block">Extractive Pressure:</span>
            <div className="font-mono font-semibold report-tone-terra text-sm sm:text-base">
              {activeEpoch.extractivePressurePct}%
            </div>
          </div>
        </div>
      </div>

      {/* Key Epoch Baseline Cards (Clickable to switch epoch) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <button
          type="button"
          onClick={() => setActiveEpochIndex(0)}
          data-active={activeEpochIndex === 0 ? 'true' : undefined}
          className="p-5 rounded-xl text-left transition-all cursor-pointer space-y-2 shadow-2xs report-kpi-amber"
        >
          <span className="font-mono text-3xs report-tone-amber font-semibold block">150,000 – 60,000 BP</span>
          <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark block">Recent African Origin (RAO)</span>
          <p className="text-xs report-body leading-relaxed font-light">
            Mitochondrial Eve and Y-Chromosomal Adam coalesce in East Africa. Serial Founder Effect leaves Sub-Saharan Africa with the world’s highest genetic diversity.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveEpochIndex(2)}
          data-active={activeEpochIndex === 2 ? 'true' : undefined}
          className="p-5 rounded-xl text-left transition-all cursor-pointer space-y-2 shadow-2xs report-kpi-terra"
        >
          <span className="font-mono text-3xs report-tone-terra font-semibold block">1400 – 1900 CE</span>
          <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark block">The Quadruple Slave Trades</span>
          <p className="text-xs report-body leading-relaxed font-light">
            18M+ individuals exported across Atlantic, Saharan, Red Sea, and Indian Ocean routes. Depletes demographics and embeds the intergenerational "Mistrust Scar".
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveEpochIndex(3)}
          data-active={activeEpochIndex === 3 ? 'true' : undefined}
          className="p-5 rounded-xl text-left transition-all cursor-pointer space-y-2 shadow-2xs report-kpi-slate"
        >
          <span className="font-mono text-3xs report-tone-slate font-semibold block">1884 – 1960 CE</span>
          <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark block">Berlin Partition &amp; Monopsony</span>
          <p className="text-xs report-body leading-relaxed font-light">
            45,000 decentralized polities subjugated under autocratic Indirect Rule. Colonial trading cartels extract up to 85% of peasant Gains from Trade.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveEpochIndex(5)}
          data-active={activeEpochIndex === 5 ? 'true' : undefined}
          className="p-5 rounded-xl text-left transition-all cursor-pointer space-y-2 shadow-2xs report-kpi-sage"
        >
          <span className="font-mono text-3xs report-tone-sage font-semibold block">1960 – 2026+ CE</span>
          <span className="font-serif font-semibold text-sm sm:text-base text-report-ink dark:text-report-ink-dark block">Path Persistence to Global Ascent</span>
          <p className="text-xs report-body leading-relaxed font-light">
            State marketing boards perpetuate urban bias. By 2026, AU and CARICOM mobilize UN resolutions, Bridgetown 3.0, and G20 leadership for structural reform.
          </p>
        </button>
      </div>
    </figure>
  );
};

export interface AshrafGalorTradeoffFigureProps {
  prefersReducedMotion: boolean | null;
}

export const AshrafGalorTradeoffFigure: React.FC<AshrafGalorTradeoffFigureProps> = ({
  prefersReducedMotion,
}) => {
  return (
    <figure className="my-12 sm:my-14 pb-6 border-b border-report-border dark:border-report-border-dark space-y-5">
      <figcaption className="mb-2">
        <span className="text-xs font-mono uppercase tracking-[0.1em] report-tone-amber font-semibold block mb-1.5">
          Fig. 02 // Econometric Diversity Trade-Off
        </span>
        <h3 className="font-serif text-xl sm:text-2xl font-normal text-report-ink dark:text-report-ink-dark mb-1.5">
          Ashraf &amp; Galor (2013) Hump-Shaped Trade-Off
        </h3>
        <p className="text-xs text-report-muted dark:text-report-muted-dark leading-relaxed">
          Opposing channels: Cognitive Specialization &amp; Technological Innovation (+) vs. Social Fragmentation &amp; Mistrust Transaction Costs (-) (<em>AER</em> 2013).
        </p>
      </figcaption>

      <div className="p-6 sm:p-7 rounded-2xl report-inner-card shadow-2xs">
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={GEONOMIC_DIVERSITY_GRADIENT}
              margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#ECE8DC" strokeOpacity={0.8} vertical={false} />
              <XAxis
                dataKey="migratoryDistanceKm"
                stroke="#8A8A80"
                fontSize={11}
                tickFormatter={(val) => `${(val / 1000).toFixed(0)}k km`}
              />
              <YAxis
                stroke="#8A8A80"
                fontSize={11}
                domain={[30, 100]}
              />
              <Tooltip content={<AtlasChartTooltip variant="editorial" />} />
              <Legend
                wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                formatter={(value) => <span className="report-body font-medium">{value}</span>}
              />
              <Line
                type="monotone"
                dataKey="cognitiveSpecializationScore"
                name="Cognitive Innovation Channel (+)"
                stroke="#7D511E"
                strokeWidth={2.2}
                dot={{ r: 3.5 }}
                isAnimationActive={!prefersReducedMotion}
              />
              <Line
                type="monotone"
                dataKey="socialCoordinationTrustScore"
                name="Social Cohesion Channel (- friction)"
                stroke="#3B5B75"
                strokeWidth={2.2}
                dot={{ r: 3.5 }}
                isAnimationActive={!prefersReducedMotion}
              />
              <Area
                type="monotone"
                dataKey="compositeProductivity"
                name="Ashraf-Galor Hump (Net Dev)"
                fill="#3F6955"
                fillOpacity={0.12}
                stroke="#3F6955"
                strokeWidth={2.5}
                isAnimationActive={!prefersReducedMotion}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <ChartAccessibleTable
          caption="Ashraf & Galor (2013) Hump-Shaped Econometric Diversity Trade-Off"
          headers={[
            'Migratory Distance (km)',
            'Region',
            'Cognitive Innovation (+)',
            'Social Cohesion (- friction)',
            'Ashraf-Galor Hump (Net Dev)',
          ]}
          rows={GEONOMIC_DIVERSITY_GRADIENT.map((d) => [
            d.migratoryDistanceKm.toLocaleString(),
            d.region,
            d.cognitiveSpecializationScore,
            d.socialCoordinationTrustScore,
            d.compositeProductivity,
          ])}
        />
      </div>
    </figure>
  );
};

export default MasterEpochTrajectoryFigure;
