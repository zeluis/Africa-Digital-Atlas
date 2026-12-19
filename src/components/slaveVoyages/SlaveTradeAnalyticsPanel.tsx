import React from 'react';
import {
  CARRIER_BREAKDOWN,
  EMBARKATION_REGION_TOTALS,
} from '../../data/slaveVoyagesData';
import { EpistemicMode } from '../../data/slaveVoyagesTypes';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import {
  AtlasChartTooltip,
  ATLAS_CHART_GRID_PROPS,
  ATLAS_CHART_AXIS_PROPS,
} from '../common/AtlasChartTooltip';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { usePrefersReducedMotion } from '../../utils/motion';
import { useOptionalTranslation } from '../../i18n/LanguageContext';

export interface SlaveTradeAnalyticsPanelProps {
  epistemicMode: EpistemicMode;
  onNavigateTab?: (tab: string) => void;
}

export const SlaveTradeAnalyticsPanel: React.FC<SlaveTradeAnalyticsPanelProps> = ({
  epistemicMode,
  onNavigateTab,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) =>
    i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact;

  const captivesLabel = tOr('slave_trade.unit_captives', 'Captives');
  const embarkedLabel = tOr('slave_trade.col_embarked', 'Captives Embarked');
  const shareLabel = tOr('slave_trade.col_share', 'Share (%)');

  return (
    <div
      role="tabpanel"
      id="slavetrade-aq-panel-analytics"
      aria-labelledby="slavetrade-aq-tab-analytics"
      className="space-y-6"
    >
      <div className="density-grid grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="density-card p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
            {tOr('slave_trade.chart_carrier_title', 'Captives Embarked by National Carrier (1501–1866)')}
          </h2>
          <p className="text-xs text-zinc-500">
            {tOr('slave_trade.chart_carrier_sub', 'Portugal & Brazil carried over 46% of all transatlantic captives, followed by Great Britain (26%).')}
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CARRIER_BREAKDOWN} layout="vertical">
                <CartesianGrid {...ATLAS_CHART_GRID_PROPS} />
                <XAxis
                  type="number"
                  {...ATLAS_CHART_AXIS_PROPS}
                  tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M`}
                />
                <YAxis
                  dataKey="carrier"
                  type="category"
                  width={110}
                  {...ATLAS_CHART_AXIS_PROPS}
                />
                <Tooltip content={<AtlasChartTooltip valueFormatter={(val) => [Number(val ?? 0).toLocaleString(), captivesLabel]} />} />
                <Bar
                  dataKey={epistemicMode === 'observed' ? 'embarkedObserved' : 'embarkedImputed'}
                  fill="#10b981"
                  radius={[0, 8, 8, 0]}
                  isAnimationActive={!prefersReducedMotion}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <ChartAccessibleTable
            caption="Captives embarked by national carrier between 1501 and 1866"
            headers={[tOr('slave_trade.col_carrier', 'Carrier'), embarkedLabel, shareLabel]}
            rows={CARRIER_BREAKDOWN.map(c => [
              c.carrier,
              c.embarkedImputed.toLocaleString(),
              `${c.pct}%`
            ])}
          />
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
            {tOr('slave_trade.chart_coast_title', 'Embarkation Distribution by African Coast')}
          </h2>
          <p className="text-xs text-zinc-500">
            {tOr('slave_trade.chart_coast_sub', 'West Central Africa (Angola/Kongo) was the primary embarkation zone (5.69M captives).')}
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={EMBARKATION_REGION_TOTALS} layout="vertical">
                <CartesianGrid {...ATLAS_CHART_GRID_PROPS} />
                <XAxis
                  type="number"
                  {...ATLAS_CHART_AXIS_PROPS}
                  tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M`}
                />
                <YAxis
                  dataKey="region"
                  type="category"
                  width={110}
                  {...ATLAS_CHART_AXIS_PROPS}
                  fontSize={10}
                />
                <Tooltip content={<AtlasChartTooltip valueFormatter={(val) => [Number(val ?? 0).toLocaleString(), captivesLabel]} />} />
                <Bar
                  dataKey={epistemicMode === 'observed' ? 'embarkedObserved' : 'embarkedImputed'}
                  fill="#6366f1"
                  radius={[0, 8, 8, 0]}
                  isAnimationActive={!prefersReducedMotion}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <ChartAccessibleTable
            caption="Embarkation distribution by African coastal region"
            headers={[tOr('slave_trade.col_region', 'Region'), embarkedLabel, shareLabel]}
            rows={EMBARKATION_REGION_TOTALS.map(r => [
              r.region,
              r.embarkedImputed.toLocaleString(),
              `${r.pct}%`
            ])}
          />
          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center gap-2 text-2xs font-mono">
            <span className="text-zinc-500 uppercase font-bold">{tOr('slave_trade.cross_archives', 'Cross-Archives:')}</span>
            <button
              type="button"
              onClick={() => navigateToAtlasRoute('archival-cartography?tab=streamlines', onNavigateTab)}
              className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-zinc-800 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-emerald-300 border border-zinc-200 dark:border-zinc-700 font-semibold cursor-pointer transition-colors"
            >
              {tOr('slave_trade.link_streamlines', 'Atlantic Wind & Current Streamlines →')}
            </button>
            <button
              type="button"
              onClick={() => navigateToAtlasRoute('archival-cartography?tab=kingdoms', onNavigateTab)}
              className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-zinc-800 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-emerald-300 border border-zinc-200 dark:border-zinc-700 font-semibold cursor-pointer transition-colors"
            >
              {tOr('slave_trade.link_polities', 'Pre-Colonial Polities →')}
            </button>
            <button
              type="button"
              onClick={() => navigateToAtlasRoute('ethnic-tree', onNavigateTab)}
              className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-zinc-800 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-emerald-300 border border-zinc-200 dark:border-zinc-700 font-semibold cursor-pointer transition-colors"
            >
              {tOr('slave_trade.link_ethnic_tree', 'Ethnic Lineage Tree →')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlaveTradeAnalyticsPanel;
