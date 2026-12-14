import React from 'react';

export interface AtlasChartTooltipPayloadItem {
  name?: string;
  value?: unknown;
  color?: string;
  dataKey?: string | number;
  payload?: Record<string, unknown>;
}

export interface AtlasChartTooltipProps {
  active?: boolean;
  payload?: AtlasChartTooltipPayloadItem[];
  label?: string | number;
  variant?: 'default' | 'editorial';
  labelFormatter?: (label: string | number | undefined, payload: AtlasChartTooltipPayloadItem[]) => React.ReactNode;
  valueFormatter?: (value: unknown, name: string | undefined, item: AtlasChartTooltipPayloadItem) => [React.ReactNode, React.ReactNode?];
}

export const ATLAS_CHART_GRID_PROPS = {
  strokeDasharray: '3 3',
  stroke: '#e4e4e7',
  className: 'dark:stroke-zinc-800',
} as const;

export const ATLAS_CHART_AXIS_PROPS = {
  stroke: '#71717a',
  fontSize: 11,
} as const;

export const AtlasChartTooltip: React.FC<AtlasChartTooltipProps> = ({
  active,
  payload,
  label,
  variant = 'default',
  labelFormatter,
  valueFormatter,
}) => {
  if (!active || !payload || payload.length === 0) return null;

  const formattedLabel = labelFormatter ? labelFormatter(label, payload) : label;
  const containerClass =
    variant === 'editorial'
      ? 'rounded-xl border border-[#DCD9CE] dark:border-[#343430] bg-[#FAF8F5]/95 dark:bg-[#1E1E1C]/95 px-3 py-2 text-xs text-[#1E1E1C] dark:text-[#FAF8F5] shadow-md backdrop-blur-xs'
      : 'rounded-2xl border border-zinc-200/90 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900/95 px-3.5 py-2.5 text-xs text-zinc-900 dark:text-zinc-100 shadow-xl backdrop-blur-xs';

  const labelClass =
    variant === 'editorial'
      ? 'mb-1.5 font-mono text-2xs font-bold text-[#5C5C54] dark:text-[#A8A499] border-b border-[#DCD9CE]/80 dark:border-[#343430] pb-1'
      : 'mb-1.5 font-mono text-2xs font-bold text-zinc-600 dark:text-zinc-300 border-b border-zinc-200/80 dark:border-zinc-700/70 pb-1';

  const nameClass =
    variant === 'editorial'
      ? 'text-[#343430] dark:text-[#CCC8BC] font-medium truncate max-w-[200px]'
      : 'text-zinc-600 dark:text-zinc-300 font-medium truncate max-w-[200px]';

  const valueClass =
    variant === 'editorial'
      ? 'font-mono font-bold tabular-nums text-[#1A1A18] dark:text-[#FAF8F5] shrink-0'
      : 'font-mono font-bold tabular-nums text-zinc-950 dark:text-white shrink-0';

  return (
    <div className={containerClass}>
      {formattedLabel !== undefined && formattedLabel !== null && formattedLabel !== '' && (
        <div className={labelClass}>
          {formattedLabel}
        </div>
      )}
      <div className="space-y-1">
        {payload.map((entry, idx) => {
          const rawName = entry.name !== undefined ? String(entry.name) : String(entry.dataKey ?? '');
          const [displayVal, displayName] = valueFormatter
            ? valueFormatter(entry.value, rawName, entry)
            : [entry.value !== undefined && entry.value !== null ? String(entry.value) : '—', rawName];

          return (
            <div key={`${rawName}-${idx}`} className="flex items-center justify-between gap-4">
              <span className={nameClass}>
                {displayName ?? rawName}
              </span>
              <span className={valueClass}>
                {displayVal}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AtlasChartTooltip;
