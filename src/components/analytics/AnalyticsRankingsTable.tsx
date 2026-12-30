import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { AtlasEntity, IndicatorDefinition } from '../../data/types';
import { CountryFlag } from '../CountryFlag';
import { DataSourceBadge } from '../DataSourceBadge';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';

export interface AnalyticsRankingRow {
  rank: number;
  entity: AtlasEntity;
  value: number;
  formattedValue: string;
  unit: string;
  year: number;
  source: string;
}

export interface AnalyticsRankingsTableProps {
  currentIndicator: IndicatorDefinition;
  selectedIndicatorId: string;
  rankings: AnalyticsRankingRow[];
  timelineYear: number;
  setTimelineYear: React.Dispatch<React.SetStateAction<number>>;
  isPlayingTimeline: boolean;
  setIsPlayingTimeline: React.Dispatch<React.SetStateAction<boolean>>;
  playSpeed: number;
  setPlaySpeed: React.Dispatch<React.SetStateAction<number>>;
  onSelectCountry: (entityId: string) => void;
  focusedCountryId?: string;
}

export const AnalyticsRankingsTable: React.FC<AnalyticsRankingsTableProps> = ({
  currentIndicator,
  selectedIndicatorId,
  rankings,
  timelineYear,
  setTimelineYear,
  isPlayingTimeline,
  setIsPlayingTimeline,
  playSpeed,
  setPlaySpeed,
  onSelectCountry,
  focusedCountryId,
}) => {
  const tOr = useTOr();
  const _ir = useLocaleNamespace('indicators');
  const fmtNum = useFormatNumber();
  const d = (k: string, f?: string) => _ir(`analytics_rank.${k}`, f);

  return (
  <>
    {/* Interactive Historical Playback Scrubber (2015–2024) */}
    <div className="rounded-2xl border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/30 p-3 sm:p-4 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-3 shadow-xs">
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => setIsPlayingTimeline(prev => !prev)}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer shadow-xs ${
            isPlayingTimeline
              ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-amber-700/30'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30'
          }`}
          title={isPlayingTimeline ? tOr('analytics.pause_playback', 'Pause temporal playback') : tOr('analytics.play_playback', 'Play 2015–2024 temporal progression')}
          aria-label={isPlayingTimeline ? tOr('analytics.pause_aria', 'Pause playback') : tOr('analytics.play_aria', 'Play progression')}
        >
          {isPlayingTimeline ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setTimelineYear(prev => Math.max(2015, prev - 1))}
            disabled={timelineYear <= 2015}
            className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 disabled:opacity-40 cursor-pointer"
            title={d('step_back')}
            aria-label={d('step_back')}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setTimelineYear(prev => Math.min(2024, prev + 1))}
            disabled={timelineYear >= 2024}
            className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 disabled:opacity-40 cursor-pointer"
            title={d('step_fwd')}
            aria-label={d('step_fwd')}
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setTimelineYear(2024)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-emerald-600 transition-colors cursor-pointer"
            title={d('reset_2024_title')}
            aria-label={d('reset_2024_aria')}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center ml-1 bg-white dark:bg-zinc-900 p-0.5 rounded-lg border border-emerald-200/80 dark:border-emerald-800/80">
            {[0.5, 1, 2].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setPlaySpeed(s)}
                className={`px-1.5 py-0.5 rounded text-4xs font-mono font-bold transition-all cursor-pointer ${
                  playSpeed === s
                    ? 'bg-emerald-700 text-white shadow-2xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-emerald-700'
                }`}
                title={d('play_speed').replace('{speed}', String(s))}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col pl-2 border-l border-emerald-300 dark:border-emerald-800">
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-black font-mono font-tabular tabular-nums text-emerald-950 dark:text-emerald-100">
              {timelineYear}
            </span>
            <span className="text-3xs font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400">
              {timelineYear === 2024 ? tOr('analytics.baseline', 'Baseline') : `${2024 - timelineYear}${tOr('analytics.yrs_ago_suffix', 'y ago')}`}
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 w-full max-w-lg flex items-center gap-3">
        <span className="text-3xs font-mono font-bold text-zinc-600 dark:text-zinc-400">2015</span>
        <input
          type="range"
          min={2015}
          max={2024}
          step={1}
          value={timelineYear}
          onChange={(e) => setTimelineYear(Number(e.target.value))}
          className="w-full h-1.5 bg-emerald-200 dark:bg-emerald-900/60 rounded-lg appearance-none cursor-pointer accent-emerald-700"
          aria-label={tOr('analytics.select_obs_year', 'Select Observation Year')}
        />
        <span className="text-3xs font-mono font-bold text-zinc-600 dark:text-zinc-400">2024</span>
      </div>
    </div>

    {/* Rankings Table Card */}
    <div className="overflow-x-auto rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-xl">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/90 font-mono text-zinc-600 dark:text-zinc-400">
          <tr>
            <th className="py-3.5 px-4 w-16 text-center">{tOr('analytics.col_rank', 'Rank')}</th>
            <th className="py-3.5 px-4">{tOr('analytics.col_country_state', 'Country / Sovereign State')}</th>
            <th className="py-3.5 px-4">{tOr('analytics.col_un_region', 'UN Region')}</th>
            <th className="py-3.5 px-4 text-right">{tOr('analytics.col_obs_value', 'Observation Value')} ({currentIndicator.unit})</th>
            <th className="py-3.5 px-4 text-right">{tOr('analytics.col_ref_year', 'Reference Year')}</th>
            <th className="py-3.5 px-4 text-center">{tOr('analytics.col_source_prov', 'Data Source & Provenance')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
          {rankings.map(item => {
            const isFocused = Boolean(focusedCountryId && item.entity.id === focusedCountryId.toUpperCase());
            return (
            <tr
              key={item.entity.id}
              className={`transition-colors group ${
                isFocused
                  ? 'bg-amber-50/70 dark:bg-amber-950/30 ring-1 ring-inset ring-amber-400/50'
                  : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/50'
              }`}
            >
              <td className="py-3.5 px-4 font-mono tabular-nums font-bold text-center text-zinc-500 group-hover:text-emerald-600">
                #{item.rank}
              </td>
              <td className="py-3.5 px-4">
                <button
                  type="button"
                  onClick={() => onSelectCountry(item.entity.id)}
                  className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md"
                >
                  <CountryFlag entityId={item.entity.id} size="sm" />
                  <span className="font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {item.entity.name}
                  </span>
                  <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">{item.entity.id}</span>
                  {isFocused && (
                    <span className="text-4xs font-mono font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      · {tOr('analytics.focused_label', 'Focused')}
                    </span>
                  )}
                </button>
              </td>
              <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400">{item.entity.region}</td>
              <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                {item.value != null && !isNaN(item.value) ? fmtNum(item.value) : '—'}{' '}
                <span className="text-xs font-normal text-zinc-600 dark:text-zinc-400">{item.unit}</span>
              </td>
              <td className="py-3.5 px-4 text-right font-mono tabular-nums text-zinc-600 dark:text-zinc-400">{item.year}</td>
              <td className="py-3.5 px-4 text-center">
                <DataSourceBadge entityId={item.entity.id} indicatorId={selectedIndicatorId} />
              </td>
            </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </>
  );
};

export default AnalyticsRankingsTable;
