/**
 * Safe localStorage JSON helpers and bounded LRU storage cache.
 * Handles restricted iframe SecurityError, quota exhaustion, and malformed JSON gracefully.
 */
import { getDeploymentCacheScope } from './assetPath';

export function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof globalThis !== 'undefined') {
      const storage = (globalThis as { localStorage?: Storage }).localStorage;
      if (storage) return storage;
    }
  } catch {
    // Access to localStorage can throw SecurityError in sandboxed iframes
  }
  return null;
}

export interface StorageReadOptions {
  legacyKey?: string;
  migrateLegacy?: boolean;
}

export function readStorageString(
  key: string,
  fallback?: string,
  options?: StorageReadOptions
): string | undefined {
  const storage = getSafeLocalStorage();
  if (!storage) return fallback;
  try {
    let raw = storage.getItem(key);
    let fromLegacy = false;
    if (raw === null && options?.legacyKey) {
      raw = storage.getItem(options.legacyKey);
      fromLegacy = raw !== null;
    }
    if (raw === null) return fallback;
    if (fromLegacy && options?.legacyKey && options.migrateLegacy !== false) {
      try {
        storage.setItem(key, raw);
        storage.removeItem(options.legacyKey);
      } catch {
        // Ignore migration write failure
      }
    }
    return raw;
  } catch {
    return fallback;
  }
}

export function writeStorageString(key: string, value: string): boolean {
  const storage = getSafeLocalStorage();
  if (!storage) return false;
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeStorageKey(key: string, legacyKey?: string): void {
  const storage = getSafeLocalStorage();
  if (!storage) return;
  try {
    storage.removeItem(key);
    if (legacyKey) {
      storage.removeItem(legacyKey);
    }
  } catch {
    // Ignore restricted iframe storage errors
  }
}

export function readStorageJson<T>(
  key: string,
  fallback: T,
  options?: StorageReadOptions
): T {
  const raw = readStorageString(key, undefined, options);
  if (raw === undefined) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorageJson(key: string, value: unknown): boolean {
  try {
    return writeStorageString(key, JSON.stringify(value));
  } catch {
    return false;
  }
}

function getSafeSessionStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
    if (typeof globalThis !== 'undefined') {
      const storage = (globalThis as { sessionStorage?: Storage }).sessionStorage;
      if (storage) return storage;
    }
  } catch {
    // Access to sessionStorage can throw SecurityError in sandboxed iframes
  }
  return null;
}

export function readSessionString(key: string, fallback?: string): string | undefined {
  const storage = getSafeSessionStorage();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    return raw === null ? fallback : raw;
  } catch {
    return fallback;
  }
}

export function writeSessionString(key: string, value: string): boolean {
  const storage = getSafeSessionStorage();
  if (!storage) return false;
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeSessionKey(key: string): void {
  const storage = getSafeSessionStorage();
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch {
    // Ignore restricted iframe sessionStorage errors
  }
}

export interface BoundedStorageLruOptions {
  prefix: string;
  indexKey: string;
  maxEntries: number;
  legacyPrefix?: string;
}

export interface BoundedStorageLru<T> {
  get: (entryKey: string) => T | null;
  set: (entryKey: string, value: T) => boolean;
  remove: (entryKey: string) => void;
}

export function createBoundedStorageLru<T>({
  prefix,
  indexKey,
  maxEntries,
  legacyPrefix,
}: BoundedStorageLruOptions): BoundedStorageLru<T> {
  const limit = Math.max(1, Math.floor(maxEntries));

  const readIndex = (storage: Storage): string[] => {
    try {
      const raw = storage.getItem(indexKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === 'string')
        : [];
    } catch {
      return [];
    }
  };

  const bumpIndex = (storage: Storage, entryKey: string) => {
    try {
      const indexList = readIndex(storage);
      const existingIdx = indexList.indexOf(entryKey);
      if (existingIdx !== -1) {
        indexList.splice(existingIdx, 1);
      }
      indexList.push(entryKey);
      while (indexList.length > limit) {
        const oldestKey = indexList.shift();
        if (oldestKey) {
          storage.removeItem(`${prefix}${oldestKey}`);
        }
      }
      storage.setItem(indexKey, JSON.stringify(indexList));
    } catch {
      // Ignore quota or index update failures
    }
  };

  return {
    get(entryKey: string): T | null {
      const storage = getSafeLocalStorage();
      if (!storage) return null;

      const fullKey = `${prefix}${entryKey}`;
      const legacyKey = legacyPrefix ? `${legacyPrefix}${entryKey}` : null;
      let raw: string | null = null;
      let fromLegacy = false;

      try {
        raw = storage.getItem(fullKey);
        if (raw === null && legacyKey) {
          raw = storage.getItem(legacyKey);
          fromLegacy = raw !== null;
        }
      } catch {
        return null;
      }

      if (raw === null) return null;

      let parsed: T;
      try {
        parsed = JSON.parse(raw) as T;
      } catch {
        try {
          storage.removeItem(fullKey);
          if (legacyKey) storage.removeItem(legacyKey);
        } catch {
          // ignore
        }
        return null;
      }

      if (fromLegacy && legacyKey) {
        try {
          storage.setItem(fullKey, raw);
          storage.removeItem(legacyKey);
        } catch {
          // ignore migration write failure
        }
      }

      bumpIndex(storage, entryKey);
      return parsed;
    },

    set(entryKey: string, value: T): boolean {
      const storage = getSafeLocalStorage();
      if (!storage) return false;
      try {
        storage.setItem(`${prefix}${entryKey}`, JSON.stringify(value));
        bumpIndex(storage, entryKey);
        return true;
      } catch {
        return false;
      }
    },

    remove(entryKey: string): void {
      const storage = getSafeLocalStorage();
      if (!storage) return;
      try {
        storage.removeItem(`${prefix}${entryKey}`);
        if (legacyPrefix) {
          storage.removeItem(`${legacyPrefix}${entryKey}`);
        }
        const indexList = readIndex(storage).filter((k) => k !== entryKey);
        storage.setItem(indexKey, JSON.stringify(indexList));
      } catch {
        // ignore
      }
    },
  };
}

export const ATLAS_STORAGE_KEYS = [
  'afriata_onboarding_v1',
  'africalia_onboarding_v1',
  'afriata_theme',
  'atlas_theme',
  'afriata_language',
  'atlas_language',
  'atlas_language_v1',
  'afriata_density',
  'atlas_density',
  'atlas_saved_countries',
  'atlas_saved_regions',
  'atlas_saved_plates',
  'atlas_recent_searches',
  'afriata_unesco_xml_sites_v1',
  'africalia_unesco_xml_sites_v1',
  'afriata_custom_working_papers',
  'africalia_custom_working_papers',
  'afriata_custom_reports',
  'africalia_custom_reports',
  'afriata_user_doi_concordance_v1',
  'AFRICA_DATA_ATLAS_VERSION',
  'AFRICA_DATA_ATLAS_LAST_SYNC',
  'afriata_crossref_index_v1',
  'atlas_weather_cache_index_v1',
  'wiki_summary_index',
  'afriata_crossref_lru_v1',
] as const;

export const ATLAS_STORAGE_PREFIXES = [
  'afriata_crossref_v1_',
  'atlas_weather_cache_',
  'wiki_summary_',
] as const;

export const ATLAS_SESSION_KEYS = [
  'afriata_live_observations_v1',
] as const;

export const OFFLINE_ARCHIVE_CACHE_NAME = 'afriata-pinned-archive';
export const DEFERRED_ATLAS_DATA_CACHE_NAME = 'deferred-atlas-data-cache';

export const ATLAS_CACHE_STORAGE_NAMES = [
  OFFLINE_ARCHIVE_CACHE_NAME,
  DEFERRED_ATLAS_DATA_CACHE_NAME,
  'locale-fonts-cache',
  'local-media',
  'wikimedia-thumbs',
] as const;

export function getArchivalPlatesCacheName(scope: string = getDeploymentCacheScope()): string {
  return `africa-archival-plates-${scope}-v1`;
}

export function getUnescoHeritageCacheName(scope: string = getDeploymentCacheScope()): string {
  return `africa-atlas-heritage-${scope}-v1.4`;
}

export function getScopedArchivalCacheNames(scope: string = getDeploymentCacheScope()): [string, string] {
  return [getArchivalPlatesCacheName(scope), getUnescoHeritageCacheName(scope)];
}

export function getAtlasCacheStorageNames(): string[] {
  return Array.from(
    new Set<string>([
      ...ATLAS_CACHE_STORAGE_NAMES,
      ...getScopedArchivalCacheNames(),
    ])
  );
}

export function isAtlasOrWorkboxCacheName(key: string, includeSuffixCache: boolean = false): boolean {
  return (
    key.startsWith('workbox-') ||
    key.startsWith('africa-') ||
    key.startsWith('afriata-') ||
    (includeSuffixCache && key.endsWith('-cache'))
  );
}

export function clearAllAtlasClientStorage(options: { clearCacheStorage?: boolean } = {}): number {
  let removedCount = 0;
  const storage = getSafeLocalStorage();
  if (storage) {
    try {
      for (const key of ATLAS_STORAGE_KEYS) {
        if (storage.getItem(key) !== null) {
          removedCount += 1;
        }
        storage.removeItem(key);
      }

      const keysToDelete: string[] = [];
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (!key) continue;
        if (ATLAS_STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix))) {
          keysToDelete.push(key);
        }
      }
      for (const key of keysToDelete) {
        storage.removeItem(key);
        removedCount += 1;
      }
    } catch {
      // Ignore sandboxed storage access errors
    }
  }

  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      for (const key of ATLAS_SESSION_KEYS) {
        if (window.sessionStorage.getItem(key) !== null) {
          removedCount += 1;
        }
        window.sessionStorage.removeItem(key);
      }
      const sessionPrefixes: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i++) {
        const key = window.sessionStorage.key(i);
        if (key && key.startsWith('afriata_chunk_reload_')) {
          sessionPrefixes.push(key);
        }
      }
      for (const key of sessionPrefixes) {
        window.sessionStorage.removeItem(key);
        removedCount += 1;
      }
    }
  } catch {
    // Ignore restricted sessionStorage errors
  }

  if (options.clearCacheStorage !== false && typeof window !== 'undefined' && 'caches' in window) {
    for (const cacheName of getAtlasCacheStorageNames()) {
      void window.caches.delete(cacheName).catch(() => {});
    }
  }

  return removedCount;
}

