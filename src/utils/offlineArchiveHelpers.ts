import { fetchWithTimeout } from './apiClient';
import { DEFERRED_ATLAS_DATA_CACHE_NAME, getScopedArchivalCacheNames } from './storageCache';

export type OfflineArchiveTierId = 'vectors' | 'cartography' | 'scholarly';

export interface OfflineArchiveTierDescriptor {
  id: OfflineArchiveTierId;
  label: string;
  description: string;
  estimatedSizeLabel: string;
  assetPaths: string[];
  chunkLoaders: Array<{ label: string; cachePattern?: string; cachePatterns?: string[]; load: () => Promise<unknown> }>;
}

export interface OfflineArchiveTierStatus {
  id: OfflineArchiveTierId;
  label: string;
  description: string;
  estimatedSizeLabel: string;
  isPinned: boolean;
  pinnedCount: number;
  totalCount: number;
}

export interface ExtendedArchivePinStatus {
  supported: boolean;
  isPinned: boolean;
  isAnyTierPinned: boolean;
  allTiersPinned: boolean;
  pinnedTierCount: number;
  totalTierCount: number;
  pinnedCount: number;
  totalCount: number;
  unifiedPinnedCount: number;
  unifiedTotalCount: number;
  archivalImagesCached: number;
  tiers: OfflineArchiveTierStatus[];
}

export interface OfflinePinProgress {
  completed: number;
  total: number;
  currentLabel: string;
  tierId?: OfflineArchiveTierId;
}

export interface PinExtendedArchiveOptions {
  tiers?: OfflineArchiveTierId[];
  onProgress?: (progress: OfflinePinProgress) => void;
}

export async function warmDeferredJson(url: string): Promise<void> {
  const res = await fetchWithTimeout(url, { credentials: 'same-origin', timeoutMs: 8000 });
  if (!res.ok) {
    throw new Error(`Failed to cache deferred asset (${res.status}): ${url}`);
  }
}

export function isExtendedArchivePinSupported(): boolean {
  return typeof window !== 'undefined' && 'caches' in window && typeof window.caches?.open === 'function';
}

export async function countArchivalCachedImages(): Promise<number> {
  if (!isExtendedArchivePinSupported()) return 0;
  try {
    const cacheNames = getScopedArchivalCacheNames();
    let total = 0;
    for (const name of cacheNames) {
      if (typeof window.caches.has === 'function' && !(await window.caches.has(name))) {
        continue;
      }
      const cache = await window.caches.open(name);
      if (typeof cache?.keys === 'function') {
        const keys = await cache.keys();
        total += keys.length;
      }
    }
    return total;
  } catch {
    return 0;
  }
}

export function buildEmptyTierStatuses(tiers: OfflineArchiveTierDescriptor[]): OfflineArchiveTierStatus[] {
  return tiers.map((tier) => ({
    id: tier.id,
    label: tier.label,
    description: tier.description,
    estimatedSizeLabel: tier.estimatedSizeLabel,
    isPinned: false,
    pinnedCount: 0,
    totalCount: tier.assetPaths.length + tier.chunkLoaders.length,
  }));
}

export async function evictDeferredTierCache(tier: OfflineArchiveTierDescriptor): Promise<void> {
  try {
    const patterns = tier.chunkLoaders
      .flatMap((c) => [c.cachePattern, ...(c.cachePatterns || [])])
      .map((p) => p?.toLowerCase())
      .filter((p): p is string => Boolean(p));
    if (patterns.length === 0) return;
    const deferredCache = await window.caches.open(DEFERRED_ATLAS_DATA_CACHE_NAME);
    if (typeof deferredCache?.keys !== 'function') return;
    const cachedRequests = await deferredCache.keys();
    await Promise.all(
      cachedRequests
        .filter((req) => {
          const lower = req.url.toLowerCase();
          return patterns.some((p) => lower.includes(p));
        })
        .map((req) => deferredCache.delete(req))
    );
  } catch {
    // Ignore deferred runtime cache eviction errors on unsupported environments
  }
}

export async function getStorageEstimate(): Promise<{ usageMB: number; quotaMB: number } | null> {
  if (typeof navigator === 'undefined' || !navigator.storage || typeof navigator.storage.estimate !== 'function') {
    return null;
  }
  try {
    const est = await navigator.storage.estimate();
    const usageMB = typeof est.usage === 'number' ? Math.round((est.usage / (1024 * 1024)) * 10) / 10 : 0;
    const quotaMB = typeof est.quota === 'number' ? Math.round(est.quota / (1024 * 1024)) : 0;
    return { usageMB, quotaMB };
  } catch {
    return null;
  }
}
