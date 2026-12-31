import React, { ReactNode } from 'react';
import {
  getAtlasCacheStorageNames,
  isAtlasOrWorkboxCacheName,
  readSessionString,
  writeSessionString,
} from './storageCache';

const LazyRetryEpochContext = React.createContext<number>(0);

/**
 * Retries transient dynamic import failures (such as dev server restarts or
 * flaky network responses) with capped exponential backoff.
 */
export function importWithRetry<T>(
  factory: () => Promise<T>,
  retries = 2,
  delayMs = 300
): Promise<T> {
  return factory().catch((err) => {
    if (retries <= 0) throw err;
    return new Promise<void>((resolve) => setTimeout(resolve, delayMs)).then(() =>
      importWithRetry(factory, retries - 1, Math.min(delayMs * 1.5, 1500))
    );
  });
}

/**
 * Fires an opportunistic dynamic module preload with automatic retry while
 * suppressing errors so background hover/focus preloads never emit unhandled rejections.
 */
export function preloadSafely<T>(
  factory: () => Promise<T>,
  label?: string
): Promise<void> {
  return importWithRetry(factory, 2, 300)
    .then(() => undefined)
    .catch((err) => {
      console.debug(
        `[Module Preload] Deferred preload skipped${label ? ` (${label})` : ''}:`,
        err instanceof Error ? err.message : err
      );
    });
}

/**
 * Robust lazy import with automatic retry on chunk failure.
 * Retries transient module load failures smoothly before delegating to the ErrorBoundary.
 */
export function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  componentName?: string
): React.LazyExoticComponent<T> & { preload: () => Promise<unknown> };
export function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T } | T | unknown>,
  componentName?: string
): React.LazyExoticComponent<T> & { preload: () => Promise<unknown> };
export function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T } | T | unknown>,
  componentName: string = 'Component'
): React.LazyExoticComponent<T> & { preload: () => Promise<unknown> } {
  let resolvedModule: { default: T } | null = null;
  let activeLoadPromise: Promise<{ default: T }> | null = null;
  let activePreloadPromise: Promise<{ default: T }> | null = null;

  const attemptImport = (
    retriesLeft: number,
    delay: number,
    isPreload: boolean
  ): Promise<{ default: T }> =>
    factory()
      .then((module) => {
        // Robust component extraction supporting default export, named export matching componentName, or single functional export
        const modObj = typeof module === 'object' && module !== null ? (module as Record<string, unknown>) : null;
        let comp: unknown = modObj?.default;
        if (!comp && modObj && componentName in modObj) {
          comp = modObj[componentName];
        }
        if (!comp && modObj) {
          const matchedKey = Object.keys(modObj).find((k) => k.toLowerCase() === componentName.toLowerCase());
          if (matchedKey && modObj[matchedKey]) {
            comp = modObj[matchedKey];
          }
        }
        if (!comp && (typeof module === 'function' || (modObj && '$$typeof' in modObj))) {
          comp = module;
        }
        if (!comp && modObj) {
          const exportValues = Object.values(modObj).filter(
            (v) => typeof v === 'function' || (typeof v === 'object' && v !== null && '$$typeof' in v)
          );
          if (exportValues.length === 1) {
            comp = exportValues[0];
          }
        }

        if (!comp) {
          throw new Error(`Module "${componentName}" did not provide a valid React component export.`);
        }
        const wrapped = { default: comp as T };
        resolvedModule = wrapped;
        return wrapped;
      })
      .catch((error) => {
        if (retriesLeft > 0) {
          if (!isPreload) {
            console.warn(`[Module Loader] Retrying dynamic import for "${componentName}" (${retriesLeft} retries left)...`);
          }
          return new Promise<void>((resolve) => setTimeout(resolve, delay)).then(() =>
            attemptImport(retriesLeft - 1, Math.min(delay * 1.5, 1500), isPreload)
          );
        }
        if (!isPreload) {
          console.error(`[Module Loader] Failed to load component "${componentName}":`, error);
          const msg = String(error?.message || error || '');
          const isStaleChunkError =
            msg.includes('dynamically imported module') ||
            msg.includes('Loading chunk') ||
            msg.includes('MIME type') ||
            msg.includes('Failed to fetch');
          if (
            isStaleChunkError &&
            typeof window !== 'undefined' &&
            !(import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV
          ) {
            const key = 'afriata_chunk_reload_at';
            const last = Number(readSessionString(key, '0') || 0);
            if (!last || Date.now() - last > 60_000) {
              writeSessionString(key, String(Date.now()));
              window.location.reload();
            }
          }
        }
        throw error;
      });

  const loadForRender = (): Promise<{ default: T }> => {
    if (resolvedModule) return Promise.resolve(resolvedModule);
    if (activeLoadPromise) return activeLoadPromise;

    const basePromise = activePreloadPromise
      ? activePreloadPromise.catch(() => attemptImport(5, 300, false))
      : attemptImport(5, 300, false);

    activeLoadPromise = basePromise.finally(() => {
      activeLoadPromise = null;
    });
    return activeLoadPromise;
  };

  let lazyEpoch = 0;
  let currentLazy = React.lazy(() => loadForRender());

  const RetryableLazy: React.FC<React.ComponentProps<T>> & { preload?: () => Promise<unknown> } = (props) => {
    const epoch = React.useContext(LazyRetryEpochContext);
    if (lazyEpoch !== epoch) {
      lazyEpoch = epoch;
      resolvedModule = null;
      activeLoadPromise = null;
      activePreloadPromise = null;
      currentLazy = React.lazy(() => loadForRender());
    }
    const ActiveLazy = currentLazy;
    return <ActiveLazy {...props} />;
  };
  RetryableLazy.displayName = `LazyWithRetry(${componentName})`;
  RetryableLazy.preload = () => {
    if (resolvedModule) return Promise.resolve(resolvedModule);
    if (activeLoadPromise) return activeLoadPromise.catch(() => undefined);
    if (!activePreloadPromise) {
      activePreloadPromise = attemptImport(2, 300, true).finally(() => {
        activePreloadPromise = null;
      });
    }
    return activePreloadPromise.catch((err) => {
      // Safe preload suppression - errors will be handled gracefully if/when view is actually rendered
      console.debug(`[Module Preload] Idle preload completed for "${componentName}" with fallback:`, err?.message || err);
    });
  };
  return RetryableLazy as unknown as React.LazyExoticComponent<T> & { preload: () => Promise<unknown> };
}

export interface ViewErrorBoundaryLabels {
  compactFallback?: string;
  reload?: string;
  chunkTitle?: string;
  genericTitle?: string;
  chunkBody?: string;
  genericBody?: string;
  reloadAndUpdate?: string;
  dismissRetry?: string;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  compact?: boolean;
  resetKey?: string | number;
  labels?: ViewErrorBoundaryLabels;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  retryCount: number;
}

/**
 * ViewErrorBoundary prevents unhandled view-level or dynamic import errors
 * from causing a blank screen. Displays an elegant recovery interface.
 */
export class ViewErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public override state: ErrorBoundaryState = { hasError: false, error: null, retryCount: 0 };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  override componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState(prev => ({ hasError: false, error: null, retryCount: prev.retryCount + 1 }));
    }
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[ViewErrorBoundary] Caught view rendering error:', error, errorInfo);
  }

  handleReload = async () => {
    // Purge Afriata & Workbox service worker caches to ensure fresh assets without affecting sibling apps on the origin
    if ('caches' in window) {
      try {
        const atlasCacheNames = new Set(getAtlasCacheStorageNames());
        const cacheKeys = await caches.keys();
        const appCacheKeys = cacheKeys.filter(
          (k) => atlasCacheNames.has(k) || isAtlasOrWorkboxCacheName(k, true)
        );
        await Promise.all(appCacheKeys.map((key) => caches.delete(key)));
      } catch (e) {
        console.debug('[ViewErrorBoundary] Cache purge skipped:', e instanceof Error ? e.message : e);
      }
    }
    // Hard reload
    window.location.reload();
  };

  handleReset = () => {
    this.setState(prev => ({ hasError: false, error: null, retryCount: prev.retryCount + 1 }));
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      const labels = this.props.labels;
      const isChunkError = 
        this.state.error?.message?.includes('dynamically imported module') ||
        this.state.error?.message?.includes('Loading chunk') ||
        this.state.error?.message?.includes('Failed to fetch') ||
        this.state.error?.message?.includes('Invalid hook call') ||
        this.state.error?.message?.includes('useState');

      if (this.props.compact) {
        return (
          <div className="p-3 rounded-xl border border-amber-200/80 dark:border-amber-900/40 bg-[#FCFAF7] dark:bg-[#181A16] text-xs text-stone-700 dark:text-stone-300 flex items-center justify-between gap-3">
            <span className="font-medium truncate">
              {this.props.fallbackTitle || labels?.compactFallback || 'Navigation module interrupted'}
            </span>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-2.5 py-1 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-semibold shrink-0 cursor-pointer"
            >
              {labels?.reload || 'Reload'}
            </button>
          </div>
        );
      }

      return (
        <div className="w-full min-h-[500px] flex items-center justify-center p-6 sm:p-12">
          <div className="max-w-xl w-full p-8 rounded-3xl bg-[#FCFAF7] dark:bg-[#181A16] border border-amber-200/80 dark:border-amber-900/40 shadow-xl text-center">
            <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-amber-100 dark:bg-amber-950/80 border border-amber-300 dark:border-amber-800 flex items-center justify-center text-amber-800 dark:text-amber-300">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            <h3 className="text-xl font-bold font-display text-stone-900 dark:text-stone-100 mb-2">
              {isChunkError
                ? (labels?.chunkTitle || 'Application Updated / Connection Interrupted')
                : (this.props.fallbackTitle || labels?.genericTitle || 'Unable to Load View')}
            </h3>

            <p className="text-sm text-stone-600 dark:text-stone-300 mb-6 leading-relaxed">
              {isChunkError 
                ? (labels?.chunkBody || 'A new build of the Africa Data Atlas was recently deployed. Reloading the application will sync all data models and assets.')
                : (labels?.genericBody || 'A temporary rendering or data synchronization issue occurred while displaying this module.')}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="px-5 py-2.5 text-xs font-bold rounded-xl bg-amber-700 hover:bg-amber-800 text-white dark:bg-amber-500 dark:hover:bg-amber-400 dark:text-stone-950 shadow-sm transition-all cursor-pointer"
              >
                {labels?.reloadAndUpdate || 'Reload & Update Atlas'}
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="px-5 py-2.5 text-xs font-semibold rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 border border-stone-300 dark:border-stone-700 transition-colors cursor-pointer"
              >
                {labels?.dismissRetry || 'Dismiss & Retry'}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <LazyRetryEpochContext.Provider value={this.state.retryCount}>
        {this.props.children}
      </LazyRetryEpochContext.Provider>
    );
  }
}
