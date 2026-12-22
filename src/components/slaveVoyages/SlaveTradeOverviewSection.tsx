import React from 'react';
import {
  TIMELINE_MILESTONES,
  CENTURY_TIME_SERIES,
} from '../../data/slaveVoyagesData';
import type { EpistemicMode } from '../../data/slaveVoyagesTypes';
import { EpistemicStatusBadge } from './EpistemicStatusBadge';
import {
  Compass,
  Calendar,
  ArrowRight,
  Castle,
  ExternalLink,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { usePrefersReducedMotion } from '../../utils/motion';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import { AtlasChartTooltip } from '../common/AtlasChartTooltip';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';

const EMBARKATION_MATRIX = [
  { name: 'West Central Africa', embarked: 5694574, pct: 45.5, dest: 'Brazil (90%) · Spanish Caribbean', mortality: '10.8%' },
  { name: 'Bight of Benin', embarked: 1999060, pct: 16.0, dest: 'Bahia · Saint-Domingue · Cuba', mortality: '14.2%' },
  { name: 'Bight of Biafra', embarked: 1595960, pct: 12.8, dest: 'British Caribbean · Virginia', mortality: '15.6%' },
  { name: 'Gold Coast', embarked: 1209321, pct: 9.7, dest: 'Jamaica · Barbados · Guianas', mortality: '12.4%' },
  { name: 'Senegambia', embarked: 755713, pct: 6.0, dest: 'French Caribbean · Chesapeake', mortality: '13.1%' },
  { name: 'SE Africa & Indian Ocean', embarked: 542748, pct: 4.3, dest: 'Rio de Janeiro · Mascarenes', mortality: '18.9%' },
  { name: 'Sierra Leone', embarked: 388771, pct: 3.1, dest: 'Carolinas · British Caribbean', mortality: '11.9%' },
  { name: 'Windward Coast', embarked: 336868, pct: 2.7, dest: 'Caribbean · North America', mortality: '13.7%' },
];
const MAX_EMBARKATION_VOLUME = Math.max(...EMBARKATION_MATRIX.map(r => r.embarked));

export interface SlaveTradeCompanionLinkItem {
  id: string;
  title: string;
  meta: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
}

export interface SlaveTradeOverviewSectionProps {
  epistemicMode: EpistemicMode;
  companionLinks: ReadonlyArray<SlaveTradeCompanionLinkItem>;
  onSelectMapTab: (subTab: 'flow-map' | 'ports') => void;
}

export const SlaveTradeOverviewSection: React.FC<SlaveTradeOverviewSectionProps> = ({
  epistemicMode,
  companionLinks,
  onSelectMapTab,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const fmtNum = useFormatNumber();

  return (
    <div
      role="tabpanel"
      id="slavetrade-section-panel-overview"
      aria-labelledby="slavetrade-section-tab-overview"
      className="space-y-8"
    >
      {/* Standalone GIS Map Launchpad */}
      <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#FAF5EE] via-[#F3EADB] to-[#E9DEC9] dark:from-zinc-900 dark:via-zinc-900/90 dark:to-zinc-950 border border-[#D5C6AC] dark:border-zinc-800 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-amber-900 dark:text-amber-300">
              <Compass className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              <span className="font-bold uppercase tracking-wider">{tOr('slave_trade.launchpad_eyebrow', 'Interactive Geodesic Flow Engine')}</span>
              <span aria-hidden="true">·</span>
              <span className="text-stone-500 dark:text-zinc-400">{tOr('slave_trade.launchpad_workspace', 'Dedicated Full-Bleed Workspace')}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-zinc-100 tracking-tight">
              {tOr('slave_trade.launchpad_title', 'Atlantic Geodesic Network: 36,108 Transatlantic Voyage Trajectories')}
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 dark:text-zinc-300 leading-relaxed">
              {e('slave_trade.launchpad_desc')}
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-2 text-xs text-stone-500 dark:text-zinc-400 font-mono">
              <span>{tOr('slave_trade.launchpad_chip1', '36,108 Voyages')}</span>
              <span aria-hidden="true">·</span>
              <span>{tOr('slave_trade.launchpad_chip2', '8 African Embarkation Coasts')}</span>
              <span aria-hidden="true">·</span>
              <span>{tOr('slave_trade.launchpad_chip3', '47 Mapped Forts & Enclaves')}</span>
              <span aria-hidden="true">·</span>
              <span>{tOr('slave_trade.launchpad_chip4', 'Observed vs Imputed Data')}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectMapTab('flow-map')}
              className="px-5 py-3 rounded-2xl bg-amber-700 hover:bg-amber-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md shadow-amber-700/20 cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>{tOr('slave_trade.launch_flow_map', 'Launch Atlantic Flow Map')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onSelectMapTab('ports')}
              className="px-5 py-2.5 rounded-2xl bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Castle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{tOr('slave_trade.inspect_ports_gis', 'Inspect Forts & Enclaves GIS')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Coastal African Embarkation Demographics (1501–1866) Matrix */}
      <div className="density-card p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <div>
            <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
              {tOr('slave_trade.embark_matrix_title', 'African Embarkation Coasts: Cumulative Demographic Volume (1501–1866)')}
            </h2>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {e('slave_trade.embark_matrix_sub')}
            </p>
          </div>
          <EpistemicStatusBadge currentMode={epistemicMode} interactive={false} />
        </div>

        <div className="density-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {EMBARKATION_MATRIX.map((region) => {
            const relativePct = Math.round((region.embarked / MAX_EMBARKATION_VOLUME) * 100);
            return (
              <div
                key={region.name}
                className="density-card-sm p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 hover:border-amber-500/40 transition-colors"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">{region.name}</span>
                  <span className="font-mono tabular-nums text-2xs font-bold text-amber-700 dark:text-amber-400">
                    {region.pct}%
                  </span>
                </div>
                <div
                  className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden"
                  role="progressbar"
                  aria-label={e('slave_trade.embarkation_share_aria', '{region} embarkation share', { region: region.name })}
                  aria-valuenow={region.pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <svg
                    viewBox="0 0 100 6"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="block w-full h-full"
                  >
                    <defs>
                      <linearGradient id={`slave-reg-grad-${region.name.replace(/\W+/g, '-')}`} x1="0" x2="1" y1="0" y2="0">
                        <stop offset="0%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#f97316" />
                      </linearGradient>
                    </defs>
                    <rect
                      x="0"
                      y="0"
                      width={relativePct}
                      height="6"
                      rx="3"
                      fill={`url(#slave-reg-grad-${region.name.replace(/\W+/g, '-')})`}
                    />
                  </svg>
                </div>
                <div className="flex items-baseline justify-between pt-1">
                  <span className="text-sm font-black font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                    {(region.embarked / 1000000).toFixed(2)}M
                  </span>
                  <span className="text-3xs font-mono tabular-nums text-rose-700 dark:text-rose-400">
                    {tOr('slave_trade.avg_mort_tpl', 'avg {pct} mort.').replace('{pct}', region.mortality)}
                  </span>
                </div>
                <div className="text-2xs text-zinc-500 dark:text-zinc-400 truncate">
                  {tOr('slave_trade.destination_label', 'Destination:')} <span className="font-medium text-zinc-700 dark:text-zinc-300">{region.dest}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Temporal Volume Chart over Centuries */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <div>
            <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
              {tOr('slave_trade.century_chart_title', 'Century-by-Century Captives Transported (1501–1866)')}
            </h2>
            <p className="text-xs text-zinc-500">
              {tOr('slave_trade.century_chart_sub', 'Comparing Observed vs Imputed vs Historical Estimate bounds')}
            </p>
          </div>
          <EpistemicStatusBadge currentMode={epistemicMode} interactive={false} />
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={CENTURY_TIME_SERIES}>
              <defs>
                <linearGradient id="colorImputed" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorEstimates" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" opacity={0.4} />
              <XAxis dataKey="century" stroke="#71717a" fontSize={11} />
              <YAxis
                stroke="#71717a"
                fontSize={11}
                tickFormatter={(val) => `${(val / 1000000).toFixed(1)}M`}
              />
              <Tooltip
                content={
                  <AtlasChartTooltip
                    valueFormatter={(val) => [
                      typeof val === 'number' ? fmtNum(val) : String(val ?? '—'),
                      tOr('slave_trade.captives_unit', 'Captives'),
                    ]}
                  />
                }
              />
              <Legend formatter={(value) => <span className="text-zinc-700 dark:text-zinc-300 font-medium text-xs">{value}</span>} />
              <Area type="monotone" dataKey="estimates" name={tOr('slave_trade.series_estimates', 'Macro Estimates')} stroke="#6366f1" fillOpacity={1} fill="url(#colorEstimates)" isAnimationActive={!prefersReducedMotion} />
              <Area type="monotone" dataKey="imputed" name={tOr('slave_trade.observed_imputed', 'Observed + Imputed')} stroke="#10b981" fillOpacity={1} fill="url(#colorImputed)" isAnimationActive={!prefersReducedMotion} />
              <Area type="monotone" dataKey="observed" name={tOr('slave_trade.series_observed_logs', 'Observed Logbooks')} stroke="#f59e0b" fillOpacity={0.3} fill="#f59e0b" isAnimationActive={!prefersReducedMotion} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <ChartAccessibleTable
          caption={tOr('slave_trade.century_chart_title', 'Century-by-century captives transported from 1501 to 1866')}
          headers={[
            tOr('slave_trade.col_century', 'Century'),
            tOr('slave_trade.series_observed_logs', 'Observed Logbooks'),
            tOr('slave_trade.observed_imputed', 'Observed + Imputed'),
            tOr('slave_trade.series_estimates', 'Macro Estimates'),
          ]}
          rows={CENTURY_TIME_SERIES.map(c => [
            c.century,
            fmtNum(c.observed),
            fmtNum(c.imputed),
            fmtNum(c.estimates),
          ])}
        />
      </div>

      {/* Consolidated Companion Modules & Monograph Band */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <div>
            <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
              {tOr('slave_trade.companion_title', 'Companion Archives & Research Monographs')}
            </h2>
            <p className="text-xs text-zinc-500">
              {e('slave_trade.companion_sub')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {companionLinks.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50 text-left space-y-2 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <Icon className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-2xs font-mono text-zinc-500 dark:text-zinc-400">
                    {item.meta}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Key Historical Milestones */}
      <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-3">
          <Calendar className="w-5 h-5 text-emerald-500" />
          <h2 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100">
            {tOr('slave_trade.milestones_title', 'Major Historical Milestones & Legislation (1518–1866)')}
          </h2>
        </div>

        <div className="density-grid grid grid-cols-1 md:grid-cols-2 gap-4">
          {TIMELINE_MILESTONES.map((m, idx) => (
            <div
              key={idx}
              className="density-card-sm p-4 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 space-y-2 hover:border-emerald-500/40 transition-colors"
            >
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="font-black text-emerald-700 dark:text-emerald-400">{m.year}</span>
                <span aria-hidden="true" className="text-zinc-400">·</span>
                <span className="uppercase text-2xs text-zinc-500 dark:text-zinc-400 font-semibold">
                  {m.category}
                </span>
              </div>
              <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">
                {m.title}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {m.description}
              </p>
              <div className="pt-1 text-2xs text-zinc-500 font-medium border-t border-zinc-200 dark:border-zinc-800/80">
                <strong>{tOr('slave_trade.impact_label', 'Impact on Trade:')}</strong> {m.impactOnTrade}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SlaveTradeOverviewSection;
