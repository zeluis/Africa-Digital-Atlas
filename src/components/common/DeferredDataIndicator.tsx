import React, { useEffect, useState } from 'react';
import { AlertTriangle, Clock, RefreshCw } from 'lucide-react';
import { useTOr } from '../../i18n/LanguageContext';

/**
 * Timing thresholds aligned with perceived-performance UX standards:
 * - Below 150ms: local/Service-Worker cache hits render instantly with no spinner flash.
 * - 150ms–2,499ms: calm indeterminate rail + compact status label + layout-matched skeleton.
 * - 2,500ms+: gentle slow-connection notice with optional retry control.
 */
export const DEFERRED_LOAD_DELAY_MS = 150;
export const DEFERRED_LOAD_SLOW_MS = 2500;

export interface DelayedLoadingState {
  showIndicator: boolean;
  isSlow: boolean;
}

export function useDelayedLoading(
  active: boolean,
  delayMs: number = DEFERRED_LOAD_DELAY_MS,
  slowMs: number = DEFERRED_LOAD_SLOW_MS
): DelayedLoadingState {
  const [showIndicator, setShowIndicator] = useState(false);
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    if (!active) {
      setShowIndicator(false);
      setIsSlow(false);
      return;
    }

    const showTimer = window.setTimeout(() => {
      setShowIndicator(true);
    }, Math.max(0, delayMs));

    const slowTimer = window.setTimeout(() => {
      setIsSlow(true);
    }, Math.max(delayMs, slowMs));

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(slowTimer);
    };
  }, [active, delayMs, slowMs]);

  return { showIndicator, isSlow };
}

export type DeferredIndicatorVariant = 'inline' | 'banner' | 'section' | 'report-skeleton';

export interface DeferredDataIndicatorProps {
  variant?: DeferredIndicatorVariant;
  label?: string;
  slowLabel?: string;
  error?: Error | null;
  onRetry?: () => void;
  retryLabel?: string;
  delayMs?: number;
  slowMs?: number;
  className?: string;
  /** Number of skeleton section blocks rendered in `report-skeleton` variant. */
  skeletonSections?: number;
}

export const DeferredDataIndicator: React.FC<DeferredDataIndicatorProps> = ({
  variant = 'section',
  label,
  slowLabel,
  error = null,
  onRetry,
  retryLabel,
  delayMs = DEFERRED_LOAD_DELAY_MS,
  slowMs = DEFERRED_LOAD_SLOW_MS,
  className = '',
  skeletonSections = 3,
}) => {
  const tOr = useTOr();
  const { showIndicator, isSlow } = useDelayedLoading(!error, delayMs, slowMs);

  const resolvedLabel =
    label || tOr('deferred.loading_label', 'Loading research dataset...');
  const resolvedSlowLabel =
    slowLabel ||
    tOr(
      'deferred.loading_slow',
      'Still loading archived data — slower connection detected. Content will appear automatically.'
    );
  const resolvedRetryLabel = retryLabel || tOr('deferred.retry_btn', 'Retry Loading');

  if (error) {
    return (
      <div
        role="alert"
        className={`rounded-2xl border border-amber-300/80 dark:border-amber-800/80 bg-amber-50/90 dark:bg-amber-950/40 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
      >
        <div className="flex items-start gap-3 min-w-0">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1 min-w-0">
            <p className="text-sm font-semibold text-amber-950 dark:text-amber-100">
              {tOr('deferred.load_error_title', 'Unable to load deferred dataset')}
            </p>
            <p className="text-xs font-mono text-amber-900/80 dark:text-amber-200/80 break-words">
              {error.message}
            </p>
          </div>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-mono font-bold transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{resolvedRetryLabel}</span>
          </button>
        )}
      </div>
    );
  }

  const rail = (
    <div
      aria-hidden="true"
      className="relative w-full h-1 bg-zinc-200/80 dark:bg-zinc-800/80 rounded-full overflow-hidden"
    >
      <div className="absolute inset-y-0 w-2/5 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500 rounded-full animate-indeterminate" />
    </div>
  );

  const statusText = (
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-300">
      <div className="flex items-center gap-2 min-w-0">
        {isSlow ? (
          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
        ) : (
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-emerald-500 motion-safe:animate-pulse shrink-0"
          />
        )}
        <span className="font-mono font-medium leading-relaxed">
          {isSlow ? resolvedSlowLabel : resolvedLabel}
        </span>
      </div>
      {isSlow && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1 text-2xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
        >
          <RefreshCw className="w-3 h-3" />
          <span>{resolvedRetryLabel}</span>
        </button>
      )}
    </div>
  );

  if (variant === 'inline') {
    if (!showIndicator) {
      return <span className={`sr-only ${className}`} role="status" aria-live="polite">{resolvedLabel}</span>;
    }
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className={`flex flex-wrap items-center gap-2 py-2 text-xs text-zinc-600 dark:text-zinc-400 animate-in fade-in duration-150 ${className}`}
      >
        <span
          aria-hidden="true"
          className="w-1.5 h-1.5 rounded-full bg-amber-500 motion-safe:animate-pulse shrink-0"
        />
        <span className="font-mono">{isSlow ? resolvedSlowLabel : resolvedLabel}</span>
        {isSlow && onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="text-2xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            {resolvedRetryLabel}
          </button>
        )}
      </div>
    );
  }

  if (variant === 'banner') {
    if (!showIndicator) {
      return <span className={`sr-only ${className}`} role="status" aria-live="polite">{resolvedLabel}</span>;
    }
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-900/90 px-4 py-3 space-y-2 shadow-2xs animate-in fade-in duration-150 ${className}`}
      >
        {rail}
        {statusText}
      </div>
    );
  }

  if (variant === 'report-skeleton') {
    const pulse = 'motion-safe:animate-pulse';
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className={`space-y-6 min-h-[520px] ${className}`}
      >
        {showIndicator ? (
          <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/95 dark:bg-zinc-900/90 px-4 py-3.5 space-y-2.5 shadow-2xs animate-in fade-in duration-150">
            {rail}
            {statusText}
          </div>
        ) : (
          <span className="sr-only">{resolvedLabel}</span>
        )}
        {Array.from({ length: skeletonSections }).map((_, idx) => (
          <div
            key={idx}
            className="density-card p-6 sm:p-8 rounded-3xl bg-white/90 dark:bg-zinc-900/85 border border-zinc-200/80 dark:border-zinc-800/80 space-y-4"
          >
            <div className={`h-6 w-2/5 min-w-[180px] rounded-lg bg-zinc-200 dark:bg-zinc-800 ${pulse}`} />
            <div className="space-y-2.5">
              <div className={`h-3.5 w-full rounded bg-zinc-200/75 dark:bg-zinc-800/70 ${pulse}`} />
              <div className={`h-3.5 w-11/12 rounded bg-zinc-200/75 dark:bg-zinc-800/70 ${pulse}`} />
              <div className={`h-3.5 w-4/5 rounded bg-zinc-200/65 dark:bg-zinc-800/60 ${pulse}`} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Default: 'section'
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-900/85 p-6 sm:p-8 space-y-4 min-h-[220px] ${className}`}
    >
      {showIndicator ? (
        <div className="space-y-2.5 animate-in fade-in duration-150">
          {rail}
          {statusText}
        </div>
      ) : (
        <span className="sr-only">{resolvedLabel}</span>
      )}
      <div className="space-y-2.5 pt-2">
        <div className="h-5 w-1/3 min-w-[160px] rounded-lg bg-zinc-200 dark:bg-zinc-800 motion-safe:animate-pulse" />
        <div className="h-3.5 w-full rounded bg-zinc-200/75 dark:bg-zinc-800/70 motion-safe:animate-pulse" />
        <div className="h-3.5 w-5/6 rounded bg-zinc-200/70 dark:bg-zinc-800/65 motion-safe:animate-pulse" />
      </div>
    </div>
  );
};

export default DeferredDataIndicator;
