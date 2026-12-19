import React from 'react';
import {
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
  XAxis,
  YAxis,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import { Globe2, Check } from 'lucide-react';
import type { AtlasEntity, IndicatorDefinition } from '../../data/types';
import { atlas } from '../../data/atlas-store';
import { formatValueByUnit } from '../../data/atlas-formatters';
import { CountryFlag } from '../CountryFlag';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import { AtlasChartTooltip } from '../common/AtlasChartTooltip';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { useOptionalTranslation } from '../../i18n/LanguageContext';

const COUNTRY_COLORS = [
  '#10b981',
  '#06b6d4',
  '#8b5cf6',
  '#f59e0b',
  '#f43f5e',
  '#3b82f6',
  '#ec4899',
  '#14b8a6',
];

export interface AnalyticsTimeSeriesTabProps {
  currentIndicator: IndicatorDefinition;
  selectedIndicatorId: string;
  selectedCountries: string[];
  onChangeSelectedCountries: React.Dispatch<React.SetStateAction<string[]>>;
  validSavedCountries: string[];
  allEntities: AtlasEntity[];
  timeSeriesData: Array<Record<string, number | string | null>>;
  prefersReducedMotion: boolean | null;
  loadSavedLabel: string;
  onNavigateTab?: (tab: string) => void;
}

export const AnalyticsTimeSeriesTab: React.FC<AnalyticsTimeSeriesTabProps> = ({
  currentIndicator,
  selectedCountries,
  onChangeSelectedCountries,
  validSavedCountries,
  allEntities,
  timeSeriesData,
  prefersReducedMotion,
  loadSavedLabel,
  onNavigateTab,
}) => {
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) =>
    i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact;

  return (
    <div className="density-section space-y-6 animate-in fade-in duration-150">
      {/* Country Selection Card */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
            <Globe2 className="w-3.5 h-3.5 text-emerald-500" />
            {tOr('analytics.ts_select_nations', 'Select Nations to Compare (Historical Trajectory 2015–2024):')}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {validSavedCountries.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => onChangeSelectedCountries(validSavedCountries)}
                  className="text-2xs font-mono font-semibold text-amber-700 dark:text-amber-300 hover:underline cursor-pointer"
                >
                  {loadSavedLabel} ({validSavedCountries.length})
                </button>
                <span className="text-zinc-300 dark:text-zinc-700">•</span>
              </>
            )}
            <button
              type="button"
              onClick={() => onChangeSelectedCountries(['NGA', 'ZAF', 'EGY', 'KEN', 'GHA'])}
              className="text-2xs font-mono text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              {tOr('analytics.reset_top5', 'Reset Top 5')}
            </button>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <span className="text-2xs font-mono text-zinc-400">{selectedCountries.length} {tOr('analytics.countries_selected', 'countries selected')}</span>
            {selectedCountries.length >= 2 && (
              <>
                <span className="text-zinc-300 dark:text-zinc-700">•</span>
                <button
                  type="button"
                  onClick={() =>
                    navigateToAtlasRoute(
                      `compare?countries=${selectedCountries.slice(0, 4).join(',')}`,
                      onNavigateTab
                    )
                  }
                  className="text-2xs font-mono font-bold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                >
                  {tOr('analytics.compare_verb', 'Compare')} {Math.min(4, selectedCountries.length)} {tOr('analytics.in_matrix_arrow', 'in Matrix →')}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {allEntities.slice(0, 24).map((e) => {
            const isSelected = selectedCountries.includes(e.id);
            return (
              <button
                key={e.id}
                type="button"
                onClick={() => {
                  if (isSelected) {
                    if (selectedCountries.length > 1) {
                      onChangeSelectedCountries(selectedCountries.filter((id) => id !== e.id));
                    }
                  } else {
                    onChangeSelectedCountries([...selectedCountries, e.id]);
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-400 dark:border-emerald-600 text-emerald-800 dark:text-emerald-300 shadow-xs'
                    : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <CountryFlag entityId={e.id} size="xs" />
                <span>{e.name}</span>
                {isSelected && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 ml-0.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Time Series Multi-Line Chart Card */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-8 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                {currentIndicator.domain}
              </span>
              <span aria-hidden="true" className="text-zinc-400">·</span>
              <h2 className="font-bold text-base md:text-lg text-zinc-900 dark:text-zinc-100">
                {currentIndicator.name} {tOr('analytics.trajectory_suffix', 'Trajectory (2015–2024)')}
              </h2>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-mono">
              {tOr('analytics.code_label', 'Code:')} <strong className="text-zinc-800 dark:text-zinc-200">{currentIndicator.id}</strong> · {tOr('analytics.unit_colon', 'Unit:')}{' '}
              <strong className="text-zinc-800 dark:text-zinc-200">{currentIndicator.unit}</strong> · {tOr('analytics.source_label', 'Source:')}{' '}
              {currentIndicator.preferredSource || 'World Bank / Multilateral'}
              {currentIndicator.sourceDataset ? ` (${currentIndicator.sourceDataset})` : ''}
            </p>
          </div>
        </div>

        <div className="h-96 min-h-[384px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={320}>
            <LineChart data={timeSeriesData} margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" className="dark:stroke-zinc-800" />
              <XAxis dataKey="year" stroke="#71717a" fontSize={11} />
              <YAxis stroke="#71717a" fontSize={11} />
              <Tooltip
                content={
                  <AtlasChartTooltip
                    labelFormatter={(yr) => `${yr} · ${currentIndicator.id} (${currentIndicator.preferredSource || 'Curated Snapshot'})`}
                    valueFormatter={(val, name) => [
                      val != null && !isNaN(Number(val)) ? formatValueByUnit(Number(val), currentIndicator.unit) : '—',
                      name,
                    ]}
                  />
                }
              />
              <Legend formatter={(value) => <span className="text-zinc-700 dark:text-zinc-300 font-medium text-xs">{value}</span>} />
              {selectedCountries.map((countryId, idx) => (
                <Line
                  key={countryId}
                  type="monotone"
                  dataKey={countryId}
                  name={atlas.getEntity(countryId)?.name || countryId}
                  stroke={COUNTRY_COLORS[idx % COUNTRY_COLORS.length]}
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 7 }}
                  isAnimationActive={!prefersReducedMotion}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <ChartAccessibleTable
          caption={`${currentIndicator.name} multi-country trajectory from 2015 to 2024`}
          headers={[tOr('analytics.year_col', 'Year'), ...selectedCountries.map((id) => atlas.getEntity(id)?.name || id)]}
          rows={timeSeriesData.map((pt) => [
            pt.year ?? '',
            ...selectedCountries.map((id) =>
              pt[id] !== undefined && pt[id] !== null ? formatValueByUnit(Number(pt[id]), currentIndicator.unit) : '—'
            ),
          ])}
        />
      </div>
    </div>
  );
};

export default AnalyticsTimeSeriesTab;
