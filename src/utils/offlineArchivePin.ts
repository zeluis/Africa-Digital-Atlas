import { resolveAssetPath } from './assetPath';

export const OFFLINE_ARCHIVE_CACHE_NAME = 'afriata-pinned-archive';
const TIER_PIN_MARKER_PREFIX = '__tier_pinned__:';

export type OfflineArchiveTierId = 'vectors' | 'cartography' | 'scholarly';

export interface OfflineArchiveTierDescriptor {
  id: OfflineArchiveTierId;
  label: string;
  description: string;
  estimatedSizeLabel: string;
  assetPaths: string[];
  chunkLoaders: Array<{ label: string; load: () => Promise<unknown> }>;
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
  pinnedCount: number;
  totalCount: number;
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

export const OFFLINE_ARCHIVE_TIERS: OfflineArchiveTierDescriptor[] = [
  {
    id: 'vectors',
    label: 'Core Vector Plates & Audio Manifest',
    description: 'Continental cartography SVG, phylogenetic cladogram SVG, and voice pack manifest.',
    estimatedSizeLabel: '~1.3 MB',
    assetPaths: [
      'afriata-ethnic-tree.svg',
      'africa-final.svg',
      'audio/tongues/manifest.json',
    ],
    chunkLoaders: [],
  },
  {
    id: 'cartography',
    label: 'Extended Cartography & Port Geometry',
    description: 'Natural Earth coastline paths, country silhouettes, schematic SVGs, and embarkation ports.',
    estimatedSizeLabel: '~1.2 MB',
    assetPaths: [],
    chunkLoaders: [
      {
        label: 'Continental vector geometry',
        load: () => import('../data/svgMaps').then((m) => m.ensureAfricaSvgMapLoaded()),
      },
      {
        label: 'Sovereign nation silhouettes',
        load: () => import('../data/countrySilhouettes').then((m) => m.ensureCountrySilhouettesLoaded()),
      },
      {
        label: 'Atlantic Natural Earth coastline paths',
        load: () => import('../components/slaveVoyages/atlanticNaturalEarthPaths').then((m) => m.ensureAtlanticPathsLoaded()),
      },
      {
        label: 'African embarkation ports registry',
        load: () => import('../data/slaveVoyagesPorts').then((m) => m.ensureSlaveVoyagesPortsLoaded()),
      },
      {
        label: 'Admin-1 vector geometry index',
        load: () => import('./svgMapLoader').then((m) => m.loadAfricaFinalCountryMap()),
      },
    ],
  },
  {
    id: 'scholarly',
    label: 'Scholarly, Heritage & Ethnic Corpora',
    description: 'Extended macro catalog, iconography archive, pre-colonial kingdoms, UNESCO sites, and ethnic records.',
    estimatedSizeLabel: '~2.6 MB',
    assetPaths: [],
    chunkLoaders: [
      {
        label: 'Extended macroeconomic catalog',
        load: () => import('../data/atlas-store').then((m) => m.atlas.ensureExtendedCatalogLoaded()),
      },
      {
        label: 'Slave Trade digital iconography',
        load: () => import('../data/slaveTradeIllustrations').then((m) => m.ensureSlaveTradeIllustrationsHydrated()),
      },
      {
        label: 'Pre-colonial kingdoms dossiers',
        load: () => import('../data/preColonialKingdomsDetailed').then((m) => m.ensureDetailedKingdomsLoaded()),
      },
      {
        label: 'UNESCO World Heritage registry',
        load: () => import('../data/unescoHeritageRegistry').then((m) => m.ensureUnescoHeritageSitesLoaded()),
      },
      {
        label: 'Ethnographic & Wikipedia summaries',
        load: () => import('../data/wikipediaEthnicAtlas').then((m) => m.ensureWikipediaAtlasLoaded()),
      },
      {
        label: 'Phylogenetic ethnic nodes dataset',
        load: () => import('../data/ethnicTreeData').then((m) => m.ensureEthnicTreeDataLoaded()),
      },
      {
        label: 'Multilingual offline executive summaries',
        load: () => import('../i18n/offlineSummariesLoader').then((m) => m.ensureOfflineSummariesLoaded()),
      },
    ],
  },
];

function getTierMarkerUrl(tierId: OfflineArchiveTierId): string {
  return resolveAssetPath(`${TIER_PIN_MARKER_PREFIX}${tierId}`);
}

function getTierAssetUrls(tier: OfflineArchiveTierDescriptor): string[] {
  return tier.assetPaths.map((p) => resolveAssetPath(p));
}

function getExtendedArchiveAssetUrls(): string[] {
  return OFFLINE_ARCHIVE_TIERS.flatMap(getTierAssetUrls);
}

export function isExtendedArchivePinSupported(): boolean {
  return typeof window !== 'undefined' && 'caches' in window && typeof window.caches?.open === 'function';
}

export async function getExtendedArchivePinStatus(): Promise<ExtendedArchivePinStatus> {
  const staticUrls = getExtendedArchiveAssetUrls();
  if (!isExtendedArchivePinSupported()) {
    return {
      supported: false,
      isPinned: false,
      pinnedCount: 0,
      totalCount: staticUrls.length,
      tiers: OFFLINE_ARCHIVE_TIERS.map((tier) => ({
        id: tier.id,
        label: tier.label,
        description: tier.description,
        estimatedSizeLabel: tier.estimatedSizeLabel,
        isPinned: false,
        pinnedCount: 0,
        totalCount: tier.assetPaths.length + tier.chunkLoaders.length,
      })),
    };
  }

  try {
    const cache = await window.caches.open(OFFLINE_ARCHIVE_CACHE_NAME);
    const tierStatuses: OfflineArchiveTierStatus[] = await Promise.all(
      OFFLINE_ARCHIVE_TIERS.map(async (tier) => {
        const urls = getTierAssetUrls(tier);
        const assetTotal = urls.length + tier.chunkLoaders.length;
        if (urls.length > 0 && tier.chunkLoaders.length === 0) {
          const matches = await Promise.all(urls.map(async (url) => Boolean(await cache.match(url))));
          const pinnedCount = matches.filter(Boolean).length;
          return {
            id: tier.id,
            label: tier.label,
            description: tier.description,
            estimatedSizeLabel: tier.estimatedSizeLabel,
            isPinned: pinnedCount === urls.length,
            pinnedCount,
            totalCount: assetTotal,
          };
        }

        const markerHit = await cache.match(getTierMarkerUrl(tier.id));
        const isPinned = Boolean(markerHit);
        return {
          id: tier.id,
          label: tier.label,
          description: tier.description,
          estimatedSizeLabel: tier.estimatedSizeLabel,
          isPinned,
          pinnedCount: isPinned ? assetTotal : 0,
          totalCount: assetTotal,
        };
      })
    );

    const vectorTier = tierStatuses.find((t) => t.id === 'vectors');
    const staticPinnedCount = vectorTier ? vectorTier.pinnedCount : 0;
    const isPinned = staticUrls.length > 0 && staticPinnedCount === staticUrls.length;

    return {
      supported: true,
      isPinned,
      pinnedCount: staticPinnedCount,
      totalCount: staticUrls.length,
      tiers: tierStatuses,
    };
  } catch {
    return {
      supported: false,
      isPinned: false,
      pinnedCount: 0,
      totalCount: staticUrls.length,
      tiers: OFFLINE_ARCHIVE_TIERS.map((tier) => ({
        id: tier.id,
        label: tier.label,
        description: tier.description,
        estimatedSizeLabel: tier.estimatedSizeLabel,
        isPinned: false,
        pinnedCount: 0,
        totalCount: tier.assetPaths.length + tier.chunkLoaders.length,
      })),
    };
  }
}

export async function pinOfflineArchiveTier(
  tierId: OfflineArchiveTierId,
  onProgress?: (progress: OfflinePinProgress) => void
): Promise<{ pinnedCount: number; totalCount: number }> {
  return pinExtendedOfflineArchive({ tiers: [tierId], onProgress });
}

export async function pinExtendedOfflineArchive(
  options: PinExtendedArchiveOptions = {}
): Promise<{ pinnedCount: number; totalCount: number }> {
  const selectedIds = options.tiers && options.tiers.length > 0
    ? new Set<OfflineArchiveTierId>(options.tiers)
    : null;
  const targetTiers = selectedIds
    ? OFFLINE_ARCHIVE_TIERS.filter((t) => selectedIds.has(t.id))
    : OFFLINE_ARCHIVE_TIERS;

  const totalSteps = targetTiers.reduce(
    (sum, tier) => sum + tier.assetPaths.length + tier.chunkLoaders.length,
    0
  );
  const staticUrls = getExtendedArchiveAssetUrls();
  const isFullArchiveCall = !selectedIds;

  if (!isExtendedArchivePinSupported()) {
    return { pinnedCount: 0, totalCount: isFullArchiveCall ? staticUrls.length : totalSteps };
  }

  const cache = await window.caches.open(OFFLINE_ARCHIVE_CACHE_NAME);
  let completed = 0;
  let staticPinnedCount = 0;
  let totalPinnedCount = 0;

  const reportProgress = (currentLabel: string, tierId?: OfflineArchiveTierId) => {
    options.onProgress?.({
      completed,
      total: totalSteps,
      currentLabel,
      tierId,
    });
  };

  for (const tier of targetTiers) {
    let tierAllOk = true;
    const urls = getTierAssetUrls(tier);

    for (let i = 0; i < urls.length; i++) {
      const url = urls[i];
      const rawName = tier.assetPaths[i] || url;
      reportProgress(`Caching ${rawName}`, tier.id);
      try {
        const existing = await cache.match(url);
        if (existing) {
          staticPinnedCount += 1;
          totalPinnedCount += 1;
        } else {
          const response = await fetch(url, { credentials: 'same-origin' });
          if (response.ok) {
            await cache.put(url, response.clone());
            staticPinnedCount += 1;
            totalPinnedCount += 1;
          } else {
            tierAllOk = false;
          }
        }
      } catch {
        tierAllOk = false;
      }
      completed += 1;
      reportProgress(`Cached ${rawName}`, tier.id);
    }

    for (const loader of tier.chunkLoaders) {
      reportProgress(`Hydrating ${loader.label}`, tier.id);
      try {
        await loader.load();
        totalPinnedCount += 1;
      } catch {
        tierAllOk = false;
      }
      completed += 1;
      reportProgress(`Ready: ${loader.label}`, tier.id);
    }

    if (tierAllOk && tier.chunkLoaders.length > 0) {
      try {
        const markerResp = new Response(
          JSON.stringify({ tierId: tier.id, pinnedAt: new Date().toISOString() }),
          { headers: { 'Content-Type': 'application/json' } }
        );
        await cache.put(getTierMarkerUrl(tier.id), markerResp);
      } catch {
        // Ignore marker write failure if cache storage is full
      }
    }
  }

  return {
    pinnedCount: isFullArchiveCall ? staticPinnedCount : totalPinnedCount,
    totalCount: isFullArchiveCall ? staticUrls.length : totalSteps,
  };
}

export async function unpinOfflineArchiveTier(tierId: OfflineArchiveTierId): Promise<boolean> {
  if (!isExtendedArchivePinSupported()) return false;
  const tier = OFFLINE_ARCHIVE_TIERS.find((t) => t.id === tierId);
  if (!tier) return false;
  try {
    const cache = await window.caches.open(OFFLINE_ARCHIVE_CACHE_NAME);
    const urls = getTierAssetUrls(tier);
    await Promise.all([
      ...urls.map((url) => cache.delete(url)),
      cache.delete(getTierMarkerUrl(tierId)),
    ]);
    return true;
  } catch {
    return false;
  }
}

export async function unpinExtendedOfflineArchive(): Promise<boolean> {
  if (!isExtendedArchivePinSupported()) return false;
  try {
    return await window.caches.delete(OFFLINE_ARCHIVE_CACHE_NAME);
  } catch {
    return false;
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
