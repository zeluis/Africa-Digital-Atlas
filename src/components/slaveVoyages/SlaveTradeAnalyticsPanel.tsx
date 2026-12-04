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
import { useReducedMotion } from 'motion/react';

export interface SlaveTradeAnalyticsPanelProps {
  epistemicMode: EpistemicMode;
}

export const SlaveTradeAnalyticsPanel: React.FC<SlaveTradeAnalyticsPanelProps> = ({
  epistemicMode,
}) => {
  const prefersReducedMotion = useReducedMotion();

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
            Captives Embarked by National Carrier (1501–1866)
          </h2>
          <p className="text-xs text-zinc-500">
            Portugal &amp; Brazil carried over 46% of all transatlantic captives, followed by Great Britain (26%).
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CARRIER_BREAKDOWN} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis type="number" tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M`} />
                <YAxis dataKey="carrier" type="category" width={110} fontSize={11} />
                <Tooltip formatter={(val: any) => [val.toLocaleString(), 'Captives']} />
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
            headers={['Carrier', 'Captives Embarked', 'Share (%)']}
            rows={CARRIER_BREAKDOWN.map(c => [
              c.carrier,
              c.embarkedImputed.toLocaleString(),
              `${c.pct}%`
            ])}
          />
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
            Embarkation Distribution by African Coast
          </h2>
          <p className="text-xs text-zinc-500">
            West Central Africa (Angola/Kongo) was the primary embarkation zone (5.69M captives).
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={EMBARKATION_REGION_TOTALS} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis type="number" tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M`} />
                <YAxis dataKey="region" type="category" width={110} fontSize={10} />
                <Tooltip formatter={(val: any) => [val.toLocaleString(), 'Captives']} />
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
            headers={['Region', 'Captives Embarked', 'Share (%)']}
            rows={EMBARKATION_REGION_TOTALS.map(r => [
              r.region,
              r.embarkedImputed.toLocaleString(),
              `${r.pct}%`
            ])}
          />
        </div>
      </div>
    </div>
  );
};

export default SlaveTradeAnalyticsPanel;
