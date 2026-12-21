import React from 'react';
import { m } from 'motion/react';
import { TrendingUp, Globe2 } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { atlas } from '../../data/atlas-store';
import type { AtlasEntity } from '../../data/types';
import { SPRING_TACTILE } from '../../utils/motion';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import { AtlasTabList } from '../common/AtlasTabList';
import { AtlasSelect } from '../common/AtlasSelect';
import { AtlasChartTooltip, ATLAS_CHART_GRID_PROPS, ATLAS_CHART_AXIS_PROPS } from '../common/AtlasChartTooltip';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';

export interface CompareConvergenceCardProps {
  countries: AtlasEntity[];
  selectedIds: string[];
  convergenceMetricId: string;
  onChangeConvergenceMetricId: (id: string) => void;
  convergenceMetrics: { id: string; label: string; unit: string }[];
  availableSeriesByDomain: [string, { id: string; label: string; unit: string }[]][];
  convergenceData: Record<string, string | number | undefined>[];
  convergenceYearSpan: string;
  activeConvergenceTitle: string;
  valuationMode: 'nominal' | 'ppp';
  normalizationScale: 'aggregate' | 'perCapita';
  reducedMotion: boolean;
  countryChartColors: string[];
  onNavigateTab?: (tab: string) => void;
}

export const CompareConvergenceCard: React.FC<CompareConvergenceCardProps> = ({
  countries,
  selectedIds,
  convergenceMetricId,
  onChangeConvergenceMetricId,
  convergenceMetrics,
  availableSeriesByDomain,
  convergenceData,
  convergenceYearSpan,
  activeConvergenceTitle,
  valuationMode,
  normalizationScale,
  reducedMotion,
  countryChartColors,
  onNavigateTab,
}) => {
  const tOr = useTOr();
  const _ir = useLocaleNamespace('indicators');
  const d = (k: string) => _ir(`compare_conv.${k}`);

  return (
  <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-sm space-y-4">
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
      <div>
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 font-display">
            {tOr('compare.conv_title', 'Historical Convergence Trajectory')} ({convergenceYearSpan})
          </h2>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          {tOr('compare.conv_subtitle', 'Multi-year trajectory comparison tracking structural convergence between selected nations')}
        </p>
        {(() => {
          const activeInd = atlas.getIndicator(convergenceMetricId);
          return (
            <p className="text-2xs font-mono text-zinc-500 dark:text-zinc-400 mt-1">
              {tOr('analytics.code_label', 'Code:')} <strong className="text-zinc-800 dark:text-zinc-200">{convergenceMetricId}</strong> · {tOr('analytics.source_label', 'Source:')} {activeInd?.preferredSource || 'World Bank / Multilateral'}{activeInd?.sourceDataset ? ` (${activeInd.sourceDataset})` : ''}
            </p>
          );
        })()}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-2 max-w-full">
        <AtlasTabList<string>
          ariaLabel={tOr('compare.conv_presets_aria', 'Convergence trajectory quick presets')}
          className="flex flex-nowrap overflow-x-auto scroll-shadow-x no-scrollbar sm:flex-wrap items-center gap-1.5 pb-1 sm:pb-0 max-w-full"
          value={convergenceMetricId}
          onChange={onChangeConvergenceMetricId}
          items={convergenceMetrics.map((mItem) => ({ id: mItem.id, label: mItem.label }))}
          getTabClassName={(_item, isSelected) =>
            `relative px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl text-xs font-mono font-semibold transition-colors duration-150 cursor-pointer select-none border border-zinc-200 dark:border-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              isSelected
                ? 'text-white dark:text-zinc-950 font-bold shadow-xs'
                : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300'
            }`
          }
          renderActiveIndicator={() => (
            <m.div
              layoutId="compareConvergenceMetric"
              className="absolute inset-0 rounded-xl bg-zinc-900 dark:bg-zinc-100 shadow-xs"
              transition={SPRING_TACTILE}
            />
          )}
          renderItem={({ item, activeIndicator }) => (
            <>
              {activeIndicator}
              <span className="relative z-10">{item.label}</span>
            </>
          )}
        />

        {availableSeriesByDomain.length > 0 && (
          <AtlasSelect
            aria-label={tOr('compare.conv_select_aria', 'Select any multi-year indicator for convergence trajectory')}
            value={convergenceMetricId}
            onChange={(e) => onChangeConvergenceMetricId(e.target.value)}
            accent="emerald"
            size="xs"
            className="font-semibold py-1.5 min-w-[200px] max-w-[260px]"
          >
            {availableSeriesByDomain.map(([domain, list]) => (
              <optgroup key={domain} label={tOr(`analytics.domain_${domain.toLowerCase()}`, domain)}>
                {list.map((ind) => (
                  <option key={ind.id} value={ind.id}>
                    {ind.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </AtlasSelect>
        )}

        <button
          type="button"
          onClick={() => {
            const primaryCountry = selectedIds[0] ? `&country=${encodeURIComponent(selectedIds[0])}` : '';
            navigateToAtlasRoute(`map?metric=${encodeURIComponent(convergenceMetricId)}${primaryCountry}`, onNavigateTab);
          }}
          className="flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-xl text-2xs font-mono font-semibold bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          title={tOr('compare.visualize_map_title', 'Inspect selected convergence metric spatially on the interactive African map')}
        >
          <Globe2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>{tOr('compare.visualize_metric_map', 'Visualize Metric on Map ↗')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            const yAxis = convergenceMetricId === 'UNDP.HDI.INDEX' ? 'NY.GDP.MKTP.CD' : 'UNDP.HDI.INDEX';
            navigateToAtlasRoute(
              `analytics?tab=correlation&x=${encodeURIComponent(convergenceMetricId)}&y=${encodeURIComponent(yAxis)}`,
              onNavigateTab
            );
          }}
          className="flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-xl text-2xs font-mono font-semibold bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          title={tOr('compare.plot_corr_title', 'Plot this indicator against structural benchmarks in Correlation Analytics')}
        >
          <TrendingUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>{tOr('compare.plot_corr_btn', 'Plot in Correlation Analytics →')}</span>
        </button>
      </div>
    </div>

    <div className="h-64 sm:h-72 min-h-[256px] w-full min-w-0 pt-2">
      <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={220}>
        <LineChart data={convergenceData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid {...ATLAS_CHART_GRID_PROPS} />
          <XAxis dataKey="year" {...ATLAS_CHART_AXIS_PROPS} />
          <YAxis {...ATLAS_CHART_AXIS_PROPS} />
          <Tooltip
            content={
              <AtlasChartTooltip
                labelFormatter={(yr) => {
                  const activeInd = atlas.getIndicator(convergenceMetricId);
                  return `${yr} · ${convergenceMetricId} (${activeInd?.preferredSource || 'Curated Snapshot'})`;
                }}
              />
            }
          />
          <Legend formatter={(value) => <span className="text-zinc-700 dark:text-zinc-300 font-medium text-xs">{value}</span>} />
          {selectedIds.map((cId, idx) => {
            const ent = atlas.getEntity(cId);
            return (
              <Line
                key={cId}
                type="monotone"
                dataKey={cId}
                name={ent?.name || cId}
                stroke={countryChartColors[idx % countryChartColors.length]}
                strokeWidth={2.5}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
                isAnimationActive={!reducedMotion}
              />
            );
          })}
        </LineChart>
      </ResponsiveContainer>
    </div>
    <div role="status" aria-live="polite" className="sr-only">
      {d('live_status').replace('{names}', countries.map(c => c.name).join(', ')).replace('{title}', activeConvergenceTitle).replace('{mode}', valuationMode.toUpperCase()).replace('{scale}', normalizationScale)}
    </div>
    <ChartAccessibleTable
      caption={`${tOr('compare.conv_table_caption', 'Multi-country convergence trajectory:')} ${activeConvergenceTitle}`}
      headers={[tOr('analytics.year_col', 'Year'), ...countries.map(c => c.name)]}
      rows={convergenceData.map((pt: Record<string, string | number | undefined>) => [
        pt.year ?? '—',
        ...selectedIds.map(id => {
          const val = pt[id];
          return typeof val === 'number' ? Number(val.toFixed(2)) : (val ?? '—');
        })
      ])}
      summaryLabel={tOr('compare.inspect_trajectory_table', 'Inspect multi-country trajectory table')}
    />
  </div>
  );
};

export default CompareConvergenceCard;
