import { useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import { fetchWithTimeout, isPermittedJsonContentType } from './apiClient';

export interface LazyAssetStatus<T> {
  loaded: boolean;
  error: Error | null;
  retry: () => Promise<T>;
}

export interface LazyAssetStore<T> {
  isLoaded: () => boolean;
  getError: () => Error | null;
  ensureLoaded: () => Promise<T>;
  retry: () => Promise<T>;
  subscribe: (listener: () => void) => () => void;
  useLoaded: () => boolean;
  useStatus: () => LazyAssetStatus<T>;
}

/**
 * Guards `new URL('./foo.json', import.meta.url).href` calls so modules can be
 * safely imported in CommonJS or Node tooling where `import.meta.url` is absent.
 */
export function resolveLazyAssetUrl(factory: () => string): string {
  if (typeof import.meta === 'undefined' || !import.meta.url) {
    return '';
  }
  try {
    return factory();
  } catch {
    return '';
  }
}

/**
 * Creates an idempotent, React-subscribable lazy JSON loader backed by
 * Workbox-precached Vite asset URLs (`new URL('./foo.json', import.meta.url).href`).
 */
export function createLazyAssetStore<T>(
  urls: string[],
  hydrate: (payloads: any[]) => T,
  getCurrent: () => T
): LazyAssetStore<T> {
  let loaded = false;
  let lastError: Error | null = null;
  let loadPromise: Promise<T> | null = null;
  const listeners = new Set<() => void>();

  const isLoaded = () => loaded;
  const getError = () => lastError;

  const notify = () => {
    listeners.forEach((fn) => fn());
  };

  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  const ensureLoaded = (): Promise<T> => {
    if (loaded) return Promise.resolve(getCurrent());
    if (loadPromise) return loadPromise;
    if (typeof fetch === 'undefined') {
      return Promise.resolve(getCurrent());
    }

    lastError = null;

    loadPromise = Promise.all(
      urls.map(async (u) => {
        if (!u) {
          throw new Error('Lazy asset URL is unavailable in this environment');
        }
        const response = await fetchWithTimeout(u, { timeoutMs: 15000 });
        if (!response.ok) {
          throw new Error(
            `Failed to load lazy asset (${response.status}${response.statusText ? ` ${response.statusText}` : ''})`
          );
        }
        const contentType = response.headers?.get?.('content-type');
        if (contentType && !isPermittedJsonContentType(contentType)) {
          throw new Error(`Unexpected lazy asset Content-Type (${contentType})`);
        }
        const payload = await response.json();
        if (payload === null || payload === undefined) {
          throw new Error('Lazy asset payload was unexpectedly null');
        }
        return payload;
      })
    )
      .then((payloads) => {
        const result = hydrate(payloads);
        loaded = true;
        lastError = null;
        notify();
        return result;
      })
      .catch((err) => {
        loadPromise = null;
        lastError = err instanceof Error ? err : new Error(String(err));
        notify();
        return getCurrent();
      });

    return loadPromise;
  };

  const retry = (): Promise<T> => {
    if (loaded) return Promise.resolve(getCurrent());
    lastError = null;
    loadPromise = null;
    notify();
    return ensureLoaded();
  };

  const getSnapshot = () => loaded;

  const useLoaded = (): boolean => {
    const ready = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

    useEffect(() => {
      if (!loaded) {
        void ensureLoaded();
      }
    }, []);

    return ready;
  };

  const useStatus = (): LazyAssetStatus<T> => {
    const [snapshot, setSnapshot] = useState<{ loaded: boolean; error: Error | null }>(() => ({
      loaded,
      error: lastError,
    }));

    useEffect(() => {
      setSnapshot({ loaded, error: lastError });
      const unsub = subscribe(() => {
        setSnapshot({ loaded, error: lastError });
      });
      if (!loaded && !lastError) {
        void ensureLoaded();
      }
      return unsub;
    }, []);

    const handleRetry = useCallback(() => retry(), []);

    return {
      loaded: snapshot.loaded,
      error: snapshot.error,
      retry: handleRetry,
    };
  };

  return { isLoaded, getError, ensureLoaded, retry, subscribe, useLoaded, useStatus };
}

export type LazySubscriber = (listener: () => void) => () => void;

/**
 * Subscribes a single listener to multiple lazy dataset stores and returns a
 * combined cleanup callback.
 */
export function subscribeMany(
  subscribers: ReadonlyArray<LazySubscriber>,
  listener: () => void
): () => void {
  const unsubs = subscribers.map((subscribe) => subscribe(listener));
  return () => {
    for (const unsub of unsubs) {
      unsub();
    }
  };
}

