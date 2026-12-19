import React, { useState, useMemo, useRef } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Sparkles, Download, TrendingUp, Globe2 } from 'lucide-react';
import type { IndicatorDefinition } from '../../data/types';
import { atlas } from '../../data/atlas-store';
import { IndicatorQuickSearch } from '../IndicatorQuickSearch';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import { AtlasChartTooltip } from '../common/AtlasChartTooltip';
import {
  exportBivariateCorrelationToCsv,
  downloadFile,
  serializeSvgWithExportStyles,
} from '../../utils/exportUtils';
import { buildRegressionTrendline, type LinearRegressionResult } from '../../utils/statistics';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { useOptionalTranslation } from '../../i18n/LanguageContext';

export interface CorrelationPoint {
  entityId: string;
  name: string;
  region: string;
  x: number;
  y: number;
  size: number;
}

export interface AnalyticsCorrelationTabProps {
  corrIndicatorX: string;
  corrIndicatorY: string;
  onUpdateCorrAxes: (nextX: string, nextY: string) => void;
  allIndicators: IndicatorDefinition[];
  correlationData: CorrelationPoint[];
  correlationStats: LinearRegressionResult;
  prefersReducedMotion: boolean | null;
  visualizeMapLabel: string;
  onSelectCountry: (entityId: string) => void;
  onVisualizeBivariateOnMap: (varX: string, varY: string) => void;
  onNavigateTab?: (tab: string) => void;
}

const CORRELATION_PRESETS = [
  { key: 'analytics.preset_gdp_le', label: 'GDP vs. Life Expectancy', x: 'NY.GDP.PCAP.CD', y: 'SP.DYN.LE00.IN' },
  { key: 'analytics.preset_elec_urb', label: 'Electricity Access vs. Urbanization', x: 'EG.ELC.ACCS.ZS', y: 'SP.URB.TOTL.IN.ZS' },
  { key: 'analytics.preset_renew_co2', label: 'Renewable Energy % vs. CO2 Emissions', x: 'EG.FEC.RNEW.ZS', y: 'EN.ATM.CO2E.PC' },
  { key: 'analytics.preset_trade_growth', label: 'Trade Openness vs. GDP Growth', x: 'NE.TRD.GNFS.ZS', y: 'NY.GDP.MKTP.KD.ZG' },
  { key: 'analytics.preset_health_maternal', label: 'Health Spend % vs. Maternal Health', x: 'SH.XPD.GHED.GD.ZS', y: 'SH.STA.MMRT' },
  { key: 'analytics.preset_school_lit', label: 'Primary Enrollment vs. Adult Literacy', x: 'SE.PRM.ENRR', y: 'SE.ADT.LITR.ZS' },
  { key: 'analytics.preset_cpi_gov', label: 'Corruption Perception vs. Governance Score', x: 'TI.CPI.SCORE', y: 'MO.IIAG.SCORE' },
] as const;

export const AnalyticsCorrelationTab: React.FC<AnalyticsCorrelationTabProps> = ({
  corrIndicatorX,
  corrIndicatorY,
  onUpdateCorrAxes,
  allIndicators,
  correlationData,
  correlationStats,
  prefersReducedMotion,
  visualizeMapLabel,
  onSelectCountry,
  onVisualizeBivariateOnMap,
  onNavigateTab,
}) => {
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) =>
    i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact;
  const [bubbleSizing, setBubbleSizing] = useState<'population' | 'uniform'>('population');
  const [showRegressionLine, setShowRegressionLine] = useState<boolean>(true);
  const chartContainerRef = useRef<HTMLDivElement>(null);

  const effectiveCorrelationData = useMemo(
    () =>
      correlationData.map((d) => ({
        ...d,
        size: bubbleSizing === 'population' ? d.size : 120,
      })),
    [correlationData, bubbleSizing]
  );

  const trendlineData = useMemo(() => {
    if (!showRegressionLine) return [];
    return buildRegressionTrendline(correlationData, correlationStats);
  }, [correlationData, correlationStats, showRegressionLine]);

  const handleDownloadChartSvg = (filename: string) => {
    const svgEl = chartContainerRef.current?.querySelector('.recharts-surface') as SVGSVGElement | null;
    if (!svgEl) return;
    const source = serializeSvgWithExportStyles(svgEl);
    downloadFile(`${filename}.svg`, source, 'image/svg+xml;charset=utf-8');
  };

  return (
    <div className="density-section space-y-6 animate-in fade-in duration-150">
      {/* Preset Indicator Exploration Pills Card */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 font-mono uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            {tOr('analytics.corr_presets_heading', 'EMPIRICAL HYPOTHESIS & CORRELATION PRESETS:')}
          </span>
          <button
            type="button"
            onClick={() => {
              const indX = atlas.getIndicator(corrIndicatorX) || allIndicators[0];
              const indY = atlas.getIndicator(corrIndicatorY) || allIndicators[1];
              exportBivariateCorrelationToCsv(
                indX,
                indY,
                correlationData.map((d) => ({
                  entityId: d.entityId,
                  entityName: d.name,
                  region: d.region,
                  x: d.x,
                  y: d.y,
                  size: d.size,
                })),
                correlationStats
              );
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-semibold border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Download className="w-3.5 h-3.5 text-emerald-500" /> {tOr('analytics.export_corr_csv', 'Export Correlation Matrix (.csv)')}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {CORRELATION_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => onUpdateCorrAxes(preset.x, preset.y)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer border ${
                corrIndicatorX === preset.x && corrIndicatorY === preset.y
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 border-zinc-900 dark:border-zinc-100 font-bold shadow-sm'
                  : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              {tOr(preset.key, preset.label)}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Search Axis Selectors Card */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-xl space-y-4">
        <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <IndicatorQuickSearch
              selectedIndicatorId={corrIndicatorX}
              onSelectIndicator={(id) => onUpdateCorrAxes(id, corrIndicatorY)}
              label={tOr('analytics.x_axis_label', 'X-Axis Independent Variable (Quick Search):')}
              placeholder={tOr('analytics.x_axis_ph', 'Type to search X-Axis indicator...')}
              compact
            />
          </div>

          <div className="space-y-2">
            <IndicatorQuickSearch
              selectedIndicatorId={corrIndicatorY}
              onSelectIndicator={(id) => onUpdateCorrAxes(corrIndicatorX, id)}
              label={tOr('analytics.y_axis_label', 'Y-Axis Dependent Variable (Quick Search):')}
              placeholder={tOr('analytics.y_axis_ph', 'Type to search Y-Axis indicator...')}
              compact
            />
          </div>
        </div>
      </div>

      {/* Statistical Regression Readout Bar */}
      <div className="density-grid grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
        <div className="density-kpi p-5 rounded-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <p className="text-2xs font-mono uppercase text-zinc-500 dark:text-zinc-400">{tOr('analytics.pearson_r', 'Pearson Correlation (r)')}</p>
          <p className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
            {correlationStats.r >= 0 ? `+${correlationStats.r.toFixed(3)}` : correlationStats.r.toFixed(3)}
          </p>
          <p className="density-compact-hide text-2xs text-zinc-600 dark:text-zinc-400 mt-1">{correlationStats.strength}</p>
        </div>

        <div className="density-kpi p-5 rounded-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <p className="text-2xs font-mono uppercase text-zinc-500 dark:text-zinc-400">{tOr('analytics.determination_r2', 'Determination (R²)')}</p>
          <p className="text-2xl font-bold font-mono text-cyan-600 dark:text-cyan-400 mt-1">
            {(correlationStats.r2 * 100).toFixed(1)}%
          </p>
          <p className="density-compact-hide text-2xs text-zinc-600 dark:text-zinc-400 mt-1">{tOr('analytics.variance_explained', 'Variance explained')}</p>
        </div>

        <div className="density-kpi p-5 rounded-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <p className="text-2xs font-mono uppercase text-zinc-500 dark:text-zinc-400">{tOr('analytics.linear_slope', 'Linear Slope (m)')}</p>
          <p className="text-2xl font-bold font-mono text-zinc-900 dark:text-zinc-100 mt-1">
            {correlationStats.slope.toFixed(4)}
          </p>
          <p className="density-compact-hide text-2xs text-zinc-600 dark:text-zinc-400 mt-1">{tOr('analytics.delta_y_unit', 'ΔY per 1.0 unit of X')}</p>
        </div>

        <div className="density-kpi p-5 rounded-2xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <p className="text-2xs font-mono uppercase text-zinc-500 dark:text-zinc-400">{tOr('analytics.sample_size', 'Sample Size')}</p>
          <p className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
            N = {correlationData.length}
          </p>
          <p className="density-compact-hide text-2xs text-zinc-600 dark:text-zinc-400 mt-1">{tOr('analytics.sovereign_nations', 'African Sovereign Nations')}</p>
        </div>
      </div>

      {/* Scatter Plot Card */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <div>
            <h2 className="font-bold text-base md:text-lg text-zinc-900 dark:text-zinc-100">
              {tOr('analytics.scatter_title', 'Cross-Sectional African Scatter Matrix & Regression')}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {tOr('analytics.scatter_click_hint', 'Click any country bubble to inspect its national dossier')} ·{' '}
              {bubbleSizing === 'population' ? tOr('analytics.bubble_pop_scaled', 'Bubble size scaled to population') : tOr('analytics.bubble_uniform', 'Uniform dot mode')}
            </p>
            <p className="text-2xs font-mono text-zinc-500 dark:text-zinc-400 mt-0.5">
              X: {corrIndicatorX} ({atlas.getIndicator(corrIndicatorX)?.preferredSource || 'Multilateral'}) · Y: {corrIndicatorY}{' '}
              ({atlas.getIndicator(corrIndicatorY)?.preferredSource || 'Multilateral'})
            </p>
          </div>

          {/* Scatter Chart Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Bubble Sizing Switcher */}
            <div className="flex items-center rounded-xl bg-zinc-100 dark:bg-zinc-900 p-0.5 border border-zinc-200 dark:border-zinc-800 text-2xs font-mono">
              <button
                type="button"
                onClick={() => setBubbleSizing('population')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  bubbleSizing === 'population'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-bold shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {tOr('analytics.pop_scaled', 'Pop-Scaled')}
              </button>
              <button
                type="button"
                onClick={() => setBubbleSizing('uniform')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  bubbleSizing === 'uniform'
                    ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-bold shadow-xs'
                    : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                }`}
              >
                {tOr('analytics.uniform_mode', 'Uniform')}
              </button>
            </div>

            {/* Trendline Toggle */}
            <button
              type="button"
              onClick={() => setShowRegressionLine((v) => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-2xs font-mono font-semibold transition-all border cursor-pointer ${
                showRegressionLine
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                  : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500'
              }`}
              title={tOr('analytics.ols_toggle_title', 'Toggle Ordinary Least Squares (OLS) Linear Regression Line')}
            >
              <TrendingUp className="w-3 h-3 text-amber-500" />
              <span>{tOr('analytics.ols_line', 'OLS Line')} ({showRegressionLine ? tOr('map.on_label', 'ON') : tOr('map.off_label', 'OFF')})</span>
            </button>

            {/* Map Bridge CTA */}
            <button
              type="button"
              onClick={() => onVisualizeBivariateOnMap(corrIndicatorX, corrIndicatorY)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-2xs font-mono font-semibold bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title={tOr('analytics.bivariate_map_title', 'Inspect bivariate correlation (X × Y) spatially on the interactive African map')}
            >
              <Globe2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>{visualizeMapLabel}</span>
            </button>

            {effectiveCorrelationData.length >= 2 && (
              <button
                type="button"
                onClick={() =>
                  navigateToAtlasRoute(
                    `compare?countries=${effectiveCorrelationData.slice(0, 4).map((d) => d.entityId).join(',')}`,
                    onNavigateTab
                  )
                }
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-2xs font-mono font-semibold bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                title={tOr('analytics.compare_top_title', 'Compare top plotted nations side-by-side in the Comparative Matrix')}
              >
                <span>{tOr('analytics.compare_top_plotted', 'Compare Top Plotted →')}</span>
              </button>
            )}

            {/* Vector SVG Export */}
            <button
              type="button"
              onClick={() => handleDownloadChartSvg('africa_cross_sectional_regression')}
              className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-2xs font-mono font-semibold bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer"
              title={tOr('analytics.export_svg_title', 'Export Chart as Pure Vector SVG')}
            >
              <Download className="w-3 h-3 text-emerald-500" />
              <span>{tOr('analytics.export_svg', 'Export SVG')}</span>
            </button>
          </div>
        </div>

        <div ref={chartContainerRef} className="h-96 min-h-[384px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={320}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" className="dark:stroke-zinc-800" />
              <XAxis
                type="number"
                dataKey="x"
                name={atlas.getIndicator(corrIndicatorX)?.name || 'X'}
                stroke="#71717a"
                fontSize={11}
              />
              <YAxis
                type="number"
                dataKey="y"
                name={atlas.getIndicator(corrIndicatorY)?.name || 'Y'}
                stroke="#71717a"
                fontSize={11}
              />
              <ZAxis type="number" dataKey="size" range={[60, 450]} />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={
                  <AtlasChartTooltip
                    labelFormatter={(_label, payload) => {
                      const pt = payload?.[0]?.payload;
                      return pt?.name
                        ? `${String(pt.name)} (${String(pt.region ?? '')})`
                        : `${corrIndicatorX} vs ${corrIndicatorY}`;
                    }}
                    valueFormatter={(val, name) => [
                      val != null && !isNaN(Number(val)) ? Number(val).toLocaleString() : '—',
                      name,
                    ]}
                  />
                }
              />
              <Legend />
              <Scatter
                name={tOr('analytics.african_nations_legend', 'African Nations')}
                data={effectiveCorrelationData}
                fill="#10b981"
                onClick={(point: { payload?: CorrelationPoint }) => {
                  if (point?.payload?.entityId) {
                    onSelectCountry(point.payload.entityId);
                  }
                }}
                cursor="pointer"
                isAnimationActive={!prefersReducedMotion}
              />
              {showRegressionLine && trendlineData.length > 0 && (
                <Scatter
                  name={`${tOr('analytics.ols_regression_legend', 'OLS Regression')} (r=${correlationStats.r >= 0 ? '+' : ''}${correlationStats.r.toFixed(2)}, R²=${(correlationStats.r2 * 100).toFixed(0)}%)`}
                  data={trendlineData}
                  line={{ stroke: '#f59e0b', strokeWidth: 2.5, strokeDasharray: '6 4' }}
                  shape={() => null}
                  legendType="line"
                  isAnimationActive={!prefersReducedMotion}
                />
              )}
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        <ChartAccessibleTable
          caption={tOr('analytics.corr_table_caption', 'Cross-sectional bivariate correlation dataset across African nations')}
          headers={[
            tOr('analytics.col_country', 'Country'),
            tOr('analytics.col_region', 'Region'),
            atlas.getIndicator(corrIndicatorX)?.name || corrIndicatorX,
            atlas.getIndicator(corrIndicatorY)?.name || corrIndicatorY,
          ]}
          rows={correlationData.map((d) => [d.name, d.region, d.x, d.y])}
        />
      </div>
    </div>
  );
};

export default AnalyticsCorrelationTab;
