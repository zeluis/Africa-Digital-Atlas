import React from 'react';
import { Sparkles } from 'lucide-react';
import { StaggerGrid, StaggerGridItem } from '../../utils/motion';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import type {
  HsCommodity,
  SimulationResult,
  TradeCorridorPreset,
} from '../../data/afcftaSimulatorData';

export interface AfcftaOutcomesDashboardProps {
  selectedCorridor: TradeCorridorPreset;
  selectedCommodity: HsCommodity;
  simulation: SimulationResult;
  regimeComparisonRows: string[][];
  tOr: (key: string, fallback: string) => string;
  fmtNum: (value: number) => string;
}

export const AfcftaOutcomesDashboard: React.FC<AfcftaOutcomesDashboardProps> = ({
  selectedCorridor,
  selectedCommodity,
  simulation,
  regimeComparisonRows,
  tOr,
  fmtNum,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          {tOr('afcfta.step4_outcomes', '4. Simulated Economic & Logistics Outcomes:')}
        </h3>
        <span className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold tabular-nums">
          {tOr('afcfta.total_savings', 'Total Landed Savings: ${amount} USD').replace('{amount}', fmtNum(simulation.totalLandedSavingsUSD))}
        </span>
      </div>

      {/* 4 Metric KPI Cards with StaggerGrid */}
      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            card: 'border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20',
            lbl: 'text-emerald-800 dark:text-emerald-400',
            val: 'text-emerald-700 dark:text-emerald-300',
            div: 'border-emerald-200/50 dark:border-emerald-800/40',
            label: tOr('afcfta.kpi_duty_label', 'Customs Duty Savings'),
            value: <>${fmtNum(simulation.directTariffSavingsUSD)}</>,
            sub: tOr('afcfta.kpi_duty_sub', 'Reduced from ${mfnUsd} ({mfnPct}%) to ${simUsd} ({simPct}%)')
              .replace('{mfnUsd}', fmtNum(simulation.mfnDutyUSD))
              .replace('{mfnPct}', String(simulation.mfnDutyPct))
              .replace('{simUsd}', fmtNum(simulation.simulatedDutyUSD))
              .replace('{simPct}', String(simulation.simulatedDutyPct)),
          },
          {
            card: 'border-cyan-500/30 bg-cyan-50/50 dark:bg-cyan-950/20',
            lbl: 'text-cyan-800 dark:text-cyan-400',
            val: 'text-cyan-700 dark:text-cyan-300',
            div: 'border-cyan-200/50 dark:border-cyan-800/40',
            label: tOr('afcfta.kpi_papss_label', 'PAPSS FX Elimination Gain'),
            value: <>${fmtNum(simulation.papssFxSavingsUSD)}</>,
            sub: tOr('afcfta.kpi_papss_sub', 'Zero 3rd-party USD correspondent banking fees on bilateral trade settlement'),
          },
          {
            card: 'border-amber-500/30 bg-amber-50/50 dark:bg-amber-950/20',
            lbl: 'text-amber-800 dark:text-amber-400',
            val: 'text-amber-700 dark:text-amber-300 flex items-center gap-2',
            div: 'border-amber-200/50 dark:border-amber-800/40',
            label: tOr('afcfta.kpi_transit_label', 'Corridor Transit Time'),
            value: (
              <>
                <span>{tOr('afcfta.days_value', '{days} Days').replace('{days}', String(simulation.simulatedTransitDays))}</span>
                <span className="text-xs font-sans text-stone-500 line-through">{simulation.baselineTransitDays}d</span>
              </>
            ),
            sub: tOr('afcfta.kpi_transit_sub', 'Saved {days} days of idle transit demurrage and driver per-diem').replace('{days}', String(simulation.daysSaved)),
          },
          {
            card: 'border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-950/20',
            lbl: 'text-indigo-800 dark:text-indigo-400',
            val: 'text-indigo-700 dark:text-indigo-300',
            div: 'border-indigo-200/50 dark:border-indigo-800/40',
            label: tOr('afcfta.kpi_border_label', 'Total Border Clearance'),
            value: <>{tOr('afcfta.hours_value', '{hours} Hours').replace('{hours}', String(simulation.borderClearanceHoursTotal))}</>,
            sub: tOr('afcfta.kpi_border_sub', 'Down from {base}h across {count} international border crossings')
              .replace('{base}', String(simulation.borderClearanceHoursBaseline))
              .replace('{count}', String(selectedCorridor.borderPosts.length)),
          },
        ].map((k) => (
          <StaggerGridItem key={k.label}>
            <div className={`p-5 rounded-2xl border ${k.card} space-y-2 h-full flex flex-col justify-between`}>
              <div>
                <span className={`text-3xs uppercase font-mono font-bold ${k.lbl} block`}>{k.label}</span>
                <div className={`text-2xl sm:text-3xl font-black font-mono ${k.val} mt-1`}>{k.value}</div>
              </div>
              <p className={`text-2xs text-stone-600 dark:text-stone-400 pt-1 border-t ${k.div}`}>{k.sub}</p>
            </div>
          </StaggerGridItem>
        ))}
      </StaggerGrid>

      <ChartAccessibleTable
        caption={tOr('afcfta.table_caption', 'AfCFTA Regime Comparison for {corridor} carrying {commodity}')
          .replace('{corridor}', selectedCorridor.name)
          .replace('{commodity}', selectedCommodity.name)}
        summaryLabel={tOr('afcfta.table_summary', 'Inspect full tariff regime & landed cost comparison')}
        headers={[
          tOr('afcfta.col_regime', 'Regime'),
          tOr('afcfta.col_duty_rate', 'Duty Rate'),
          tOr('afcfta.col_customs_duty', 'Customs Duty'),
          tOr('afcfta.col_savings', 'Total Landed Savings'),
          tOr('afcfta.col_transit', 'Transit'),
          tOr('afcfta.col_border_hours', 'Border Hours'),
          tOr('afcfta.col_roo_status', 'RoO Status'),
        ]}
        rows={regimeComparisonRows}
      />
    </div>
  );
};

export default AfcftaOutcomesDashboard;
