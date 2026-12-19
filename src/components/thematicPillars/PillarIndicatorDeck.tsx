import React from 'react';

export interface PillarIndicatorDeckItem {
  id: string;
  name: string;
  domain: string;
  unit: string;
  formattedValue: string;
  subtext?: string;
  source: string;
  status: string;
}

export interface PillarIndicatorDeckProps {
  primaryIndicators: PillarIndicatorDeckItem[];
  calmClass: string;
  blocs: string[];
  tOr?: (key: string, enExact: string) => string;
}

export const PillarIndicatorDeck: React.FC<PillarIndicatorDeckProps> = ({
  primaryIndicators,
  calmClass,
  blocs,
  tOr = (_k, fb) => fb,
}) => (
  <div className="lg:col-span-5">
    <div className="density-card rounded-3xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/95 dark:bg-zinc-950/95 p-6 space-y-5 shadow-sm hover:shadow-md transition-all duration-300 lg:max-h-[820px] overflow-y-auto custom-scrollbar flex flex-col">
      <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/80 pb-3 shrink-0">
        <div>
          <h3 className="font-serif-display font-medium text-base text-zinc-900 dark:text-zinc-100 tracking-tight">
            {tOr('pillars.deck_title', 'Empirical Indicator Deck')}
          </h3>
          <p className="text-3xs text-zinc-500 dark:text-zinc-400 font-mono">
            {tOr('pillars.deck_subtitle', 'Official & Harmonized Sovereign Datasets')}
          </p>
        </div>
        <span className="text-2xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
          {tOr('pillars.snapshot_2015_2024', '2015–2024 Snapshot')}
        </span>
      </div>

      {/* Indicator Metric Cards */}
      <div className="space-y-3 flex-1">
        {primaryIndicators.map((ind) => (
          <div
            key={ind.id}
            className={`p-4 rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 shadow-xs space-y-2.5 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm transition-all duration-200 ${calmClass}`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-sans text-xs font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
                {ind.name}
              </span>
              <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400 shrink-0 font-medium text-right">
                {ind.source}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xl md:text-2xl font-black font-mono tabular-nums text-zinc-900 dark:text-zinc-100 tracking-tight">
                {ind.formattedValue}
              </span>
              <span className="text-xs font-mono text-zinc-600 dark:text-zinc-300 shrink-0 font-medium">
                {ind.unit}
              </span>
            </div>

            {(ind.subtext || ind.status) && (
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-zinc-200/40 dark:border-zinc-700/60 text-2xs">
                {ind.subtext && (
                  <span className="font-sans text-zinc-600 dark:text-zinc-300 font-medium truncate">
                    {ind.subtext}
                  </span>
                )}
                {ind.status && (
                  <span
                    className={`text-3xs font-mono font-semibold shrink-0 ${
                      ind.status === 'Unavailable'
                        ? 'text-zinc-500 dark:text-zinc-400'
                        : ind.status === 'Proxy Series'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {ind.status}
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Regional Bloc Affiliation Quick Strip */}
      <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-1 shrink-0">
        <div className="text-3xs font-mono uppercase font-bold text-zinc-500 dark:text-zinc-400">
          {tOr('pillars.sovereign_blocs', 'Sovereign Blocs & Communities')}
        </div>
        <p className="text-xs font-mono font-semibold text-zinc-700 dark:text-zinc-300">
          {blocs.join(' · ')}
        </p>
      </div>
    </div>
  </div>
);

export default PillarIndicatorDeck;
