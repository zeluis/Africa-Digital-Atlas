import React from 'react';
import { atlasModalStore } from '../../stores/useAtlasModalStore';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import type { LiveObservationDiff, LiveSyncStatus } from '../../hooks/useLiveObservationSync';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export interface LiveOverridesBannerProps {
  diffs: LiveObservationDiff[];
  syncStatus?: LiveSyncStatus;
  onDismissStatus?: () => void;
  onRevertDiffs: (diffs: LiveObservationDiff[]) => void;
  onNavigateTab?: (tab: string) => void;
  includeEntityInSummary?: boolean;
  className?: string;
}

export const LiveOverridesBanner: React.FC<LiveOverridesBannerProps> = ({
  diffs,
  syncStatus,
  onDismissStatus,
  onRevertDiffs,
  onNavigateTab,
  includeEntityInSummary = false,
  className = 'mt-4',
}) => {
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`live_ov.${k}`);
  const hasMessage = Boolean(syncStatus?.message);
  const hasDiffs = diffs.length > 0;
  if (!hasMessage && !hasDiffs) return null;

  return (
    <div className={className}>
      {hasMessage && syncStatus?.message && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-2xl border px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 ${
            syncStatus.state === 'error'
              ? 'border-rose-300/80 dark:border-rose-800/70 bg-rose-50/90 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200'
              : 'border-emerald-200/80 dark:border-emerald-800/60 bg-white/85 dark:bg-zinc-900/80 text-zinc-800 dark:text-zinc-200'
          }`}
        >
          <span>{syncStatus.message}</span>
          {onDismissStatus && (
            <button
              type="button"
              onClick={onDismissStatus}
              className="text-2xs font-mono font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
            >
              {tOr('compare.dismiss', 'Dismiss')}
            </button>
          )}
        </div>
      )}

      {hasDiffs && (
        <div
          className={`${
            hasMessage ? 'mt-3 ' : ''
          }rounded-2xl border border-emerald-300/80 dark:border-emerald-800/70 bg-emerald-50/85 dark:bg-emerald-950/50 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs`}
        >
          <div className="text-emerald-900 dark:text-emerald-200 font-sans">
            <strong className="font-semibold">{e('active').replace('{count}', String(diffs.length))}</strong>{' '}
            <span className="font-mono tabular-nums">
              {diffs
                .slice(0, 3)
                .map((d) =>
                  includeEntityInSummary
                    ? `${d.override.entityId} ${d.override.indicatorId} (${d.override.period})`
                    : `${d.override.indicatorId} (${d.override.period})`
                )
                .join(' · ')}
              {diffs.length > 3 ? ` · ${e('more').replace('{count}', String(diffs.length - 3))}` : ''}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onRevertDiffs(diffs)}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {diffs.length === 1 ? e('revert_one') : e('reset_many').replace('{count}', String(diffs.length))}
            </button>
            <button
              type="button"
              onClick={() => atlasModalStore.openApiHub()}
              className="text-emerald-800 dark:text-emerald-300 font-semibold hover:underline underline-offset-2 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {tOr('analytics.api_hub', 'API Hub')}
            </button>
            <button
              type="button"
              onClick={() => navigateToAtlasRoute('provenance', onNavigateTab)}
              className="text-emerald-800 dark:text-emerald-300 font-semibold underline underline-offset-2 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {e('inspect_diffs')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveOverridesBanner;
