import { resolveAssetPath } from './assetPath';
import { fetchWithTimeout } from './apiClient';
import {
  OFFLINE_ARCHIVE_CACHE_NAME,
  DEFERRED_ATLAS_DATA_CACHE_NAME,
  getScopedArchivalCacheNames,
} from './storageCache';
import { ensureAfricaSvgMapLoaded } from '../data/svgMaps';
import { atlas } from '../data/atlas-store';
import { ensureCountryHeaderDataLoaded } from '../data/countryHeaderData';
import { resolveLazyAssetUrl } from './lazyDataLoader';

export { OFFLINE_ARCHIVE_CACHE_NAME, DEFERRED_ATLAS_DATA_CACHE_NAME };
export const OFFLINE_PIN_CHANGED_EVENT = 'afriata-offline-pin-changed';
const TIER_PIN_MARKER_PREFIX = '__tier_pinned__:';

async function warmDeferredJson(url: string): Promise<void> {
  const res = await fetchWithTimeout(url, { credentials: 'same-origin', timeoutMs: 8000 });
  if (!res.ok) {
    throw new Error(`Failed to cache deferred asset (${res.status}): ${url}`);
  }
}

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
    description: 'Natural Earth coastline paths, country silhouettes, archival plates, schematic SVGs, and embarkation ports.',
    estimatedSizeLabel: '~1.6 MB',
    assetPaths: [],
    chunkLoaders: [
      {
        label: 'Continental vector geometry',
        cachePattern: 'svgMaps',
        cachePatterns: ['svgMaps', 'africaSvgMap'],
        load: () => ensureAfricaSvgMapLoaded(),
      },
      {
        label: 'Canonical country color & choropleth registry',
        cachePattern: 'africaCanonicalColors',
        cachePatterns: ['africaCanonicalColors'],
        load: () => import('../data/africaCanonicalColorPalette').then((m) => m.ensureCanonicalPaletteLoaded()),
      },
      {
        label: 'Sovereign nation silhouettes',
        cachePattern: 'countrySilhouettes',
        load: () => import('../data/countrySilhouettes').then((m) => m.ensureCountrySilhouettesLoaded()),
      },
      {
        label: 'Atlantic Natural Earth coastline & zone geometry',
        cachePattern: 'atlanticMapGeometryData',
        load: () => import('../components/slaveVoyages/atlanticMapGeometry').then((m) => m.ensureAtlanticPathsLoaded()),
      },
      {
        label: 'Atlantic Natural Earth path segments',
        cachePattern: 'atlanticNaturalEarthPaths',
        load: () => import('../components/slaveVoyages/atlanticNaturalEarthPaths').then((m) => m.ensureAtlanticPathsLoaded()),
      },
      {
        label: 'African embarkation ports registry',
        cachePattern: 'slaveVoyagesPorts',
        load: () => import('../data/slaveVoyagesPorts').then((m) => m.ensureSlaveVoyagesPortsLoaded()),
      },
      {
        label: 'Archival cartography plates & currents',
        cachePattern: 'archivalCartographyData',
        cachePatterns: ['archivalCartographyData', 'seasonalHydroMetrics'],
        load: () =>
          Promise.all([
            import('../data/archivalCartographyData').then((m) => m.ensureArchivalCartographyLoaded()),
            import('../data/seasonalHydroMetrics').then((m) => m.ensureSeasonalHydroMetricsLoaded()),
          ]),
      },
      {
        label: 'Historical toponyms & kingdom chronologies',
        cachePattern: 'historicalToponymsData',
        load: () => import('../data/historicalToponymsData').then((m) => m.ensureHistoricalToponymsLoaded()),
      },
      {
        label: 'UN M49 sovereign & regional silhouettes',
        cachePattern: 'm49Entities',
        cachePatterns: ['m49Entities', 'unRegionalSilhouettes'],
        load: () =>
          import('../data/svgGeographySystem').then((m) =>
            Promise.all([m.ensureM49EntitiesLoaded(), m.ensureRegionalSilhouettesLoaded()])
          ),
      },
      {
        label: 'Admin-1 vector geometry index',
        cachePattern: 'africaFinal',
        load: () => import('./svgMapLoader').then((m) => m.loadAfricaFinalCountryMap()),
      },
      {
        label: 'Nautical ocean-current port dossier',
        cachePattern: 'nauticalPortsData',
        load: () => import('../components/cartography/nauticalPortsData').then((m) => m.ensureNauticalPortsLoaded()),
      },
    ],
  },
  {
    id: 'scholarly',
    label: 'Scholarly, Heritage & Ethnic Corpora',
    description: 'Extended macro indicators, country dossiers, regional & bloc atlases, essays, climate, minerals, UNESCO, linguistic typology, AKP overlays, and ethnic corpora.',
    estimatedSizeLabel: '~5.3 MB',
    assetPaths: [],
    chunkLoaders: [
      {
        label: 'Extended macroeconomic catalog',
        cachePattern: 'atlas',
        cachePatterns: [
          'atlas',
          'expandedIndicators',
          'externalApisIngestion',
          'worldBankComprehensiveData',
          'atlasRawSupplementary',
          'onboardingTranslations',
        ],
        load: () =>
          Promise.all([
            atlas.ensureExtendedCatalogLoaded(),
            import('../data/atlas-raw-data').then((m) => m.ensureAtlasRawSupplementaryLoaded()),
            import('../data/onboardingTranslations').then((m) => m.ensureOnboardingTranslationsLoaded()),
          ]),
      },
      {
        label: 'Country header & institutional metadata',
        cachePattern: 'countryHeaderData',
        load: () => ensureCountryHeaderDataLoaded(),
      },
      {
        label: 'Country historical trajectories',
        cachePattern: 'countryHistoricalDevelopmentData',
        load: () => import('../data/countryHistoricalDevelopmentData').then((m) => m.ensureCountryHistoricalLoaded()),
      },
      {
        label: 'Country landmark & pillar image manifests',
        cachePattern: 'countryLandmarkImages',
        cachePatterns: ['countryLandmarkImages', 'countryPillarImages'],
        load: () =>
          Promise.all([
            import('../data/countryLandmarkImages').then((m) => m.ensureCountryLandmarkImagesLoaded()),
            import('../data/countryPillarImages').then((m) => m.ensureCountryPillarImagesLoaded()),
          ]),
      },
      {
        label: 'UN M49 & specialized regional geo-dossiers',
        cachePattern: 'wikipediaRegionalAtlas',
        cachePatterns: ['wikipediaRegionalAtlas', 'regionalSpecializedAtlas', 'afriataGeographyData'],
        load: () =>
          Promise.all([
            import('../data/wikipediaRegionalAtlas').then((m) => m.ensureWikipediaRegionalAtlasLoaded()),
            import('../data/regionalSpecializedAtlas').then((m) => m.ensureRegionalSpecializedAtlasLoaded()),
            import('../data/afriataGeographyData').then((m) => m.ensureAfriataGeographyLoaded()),
          ]),
      },
      {
        label: 'Economic bloc & AfCFTA trade dossiers',
        cachePattern: 'wikipediaBlocAtlas',
        cachePatterns: ['wikipediaBlocAtlas', 'afcftaSimulatorData', 'entityBlocsDetails'],
        load: () =>
          Promise.all([
            import('../data/wikipediaBlocAtlas').then((m) => m.ensureWikipediaBlocAtlasLoaded()),
            import('../data/afcftaSimulatorData').then((m) => m.ensureAfcftaSimulatorDataLoaded()),
            import('../data/entityBlocs').then((m) => m.ensureEntityBlocsLoaded()),
          ]),
      },
      {
        label: 'African linguistic typology, catalog & audio packs',
        cachePattern: 'africanLinguisticTypology',
        cachePatterns: ['africanLinguisticTypology', 'motherTonguesAudioData', 'languagesCatalogData', 'staticAfricanAudioClips'],
        load: () =>
          Promise.all([
            import('../data/africanLinguisticTypology').then((m) => m.ensureAfricanTypologyLoaded()),
            import('../data/motherTonguesAudioData').then((m) => m.ensureMotherTonguesAudioLoaded()),
            import('../components/languages/languagesCatalog').then((m) => m.ensureLanguagesCatalogLoaded()),
            import('../data/staticAfricanAudioClips').then((m) => m.ensureStaticAudioClipsLoaded()),
          ]),
      },
      {
        label: 'Slave Trade digital iconography & descriptions',
        cachePattern: 'slaveTradeIllustrations',
        cachePatterns: [
          'slaveTradeIllustrations',
          'slaveTradeIllustrationsBase',
          'slaveTradeIllustrationsExtended',
          'records-index',
          'records-descriptions',
          'records-with-descriptions',
        ],
        load: () =>
          import('../data/slaveTradeIllustrations').then((m) =>
            Promise.all([
              m.ensureSlaveTradeIllustrationsHydrated(),
              m.ensureSlaveTradeRecordDetailsLoaded(),
            ])
          ),
      },
      {
        label: 'SlaveVoyages historical essays',
        cachePattern: 'slaveVoyagesEssays',
        load: () => import('../data/slaveVoyagesEssays').then((m) => m.ensureSlaveVoyagesEssaysLoaded()),
      },
      {
        label: 'Castas colonial iconography archive',
        cachePattern: 'castasArchive',
        load: () => import('../data/castasArchive').then((m) => m.ensureCastasArchiveLoaded()),
      },
      {
        label: 'Climate & ecological profiles',
        cachePattern: 'climateData',
        cachePatterns: ['climateData', 'sahelCorridorStations'],
        load: () =>
          Promise.all([
            import('../data/climateData').then((m) => m.ensureClimateDataLoaded()),
            import('../data/sahelCorridorStations').then((m) => m.ensureSahelCorridorStationsLoaded()),
          ]),
      },
      {
        label: 'Critical minerals & resource flows',
        cachePattern: 'criticalMineralsData',
        cachePatterns: ['criticalMineralsData', 'spatialMineralNodes'],
        load: () =>
          Promise.all([
            import('../data/criticalMineralsData').then((m) => m.ensureCriticalMineralsLoaded()),
            import('../data/spatialMineralNodes').then((m) => m.ensureSpatialMineralNodesLoaded()),
          ]),
      },
      {
        label: 'African Development & Molecular monographs',
        cachePattern: 'africanDevelopmentMasterData',
        cachePatterns: [
          'africanDevelopmentMasterData',
          'molecularLegaciesData',
          'molecularDivergenceNodes',
          'reportsDataBodies',
          'reportsDataSummaries',
          'markdownReportsManifestExtras',
        ],
        load: () =>
          Promise.all([
            import('../data/africanDevelopmentMasterData').then((m) => m.ensureAfricanDevelopmentMasterLoaded()),
            import('../data/molecularLegaciesData').then((m) => m.ensureMolecularLegaciesLoaded()),
            import('../data/molecularDivergenceNodes').then((m) => m.ensureMolecularDivergenceNodesLoaded()),
            import('../data/reportsData').then((m) => m.ensureReportsBodiesLoaded()),
            import('../data/reportsDataLoader').then((m) => m.ensureManifestExtrasLoaded()),
          ]),
      },
      {
        label: 'Pre-colonial kingdoms dossiers',
        cachePattern: 'preColonialKingdomsDetailed',
        cachePatterns: ['preColonialKingdomsDetailed', 'historicalEntityPronunciations'],
        load: () =>
          Promise.all([
            import('../data/preColonialKingdomsDetailed').then((m) => m.ensureDetailedKingdomsLoaded()),
            import('../data/historicalEntityPronunciations').then((m) => m.ensureHistoricalPronunciationsLoaded()),
          ]),
      },
      {
        label: 'UNESCO World Heritage registry & photos',
        cachePattern: 'unescoHeritageRegistry',
        cachePatterns: ['unescoHeritageSites', 'unescoPhotoRegistry'],
        load: () => import('../data/unescoHeritageRegistry').then((m) => m.ensureUnescoHeritageSitesLoaded()),
      },
      {
        label: 'Ethnographic & Wikipedia summaries',
        cachePattern: 'wikipediaEthnicAtlas',
        cachePatterns: ['wikipediaEthnicAtlas', 'wikipediaPreCache', 'wikipediaTableEntries'],
        load: () => import('../data/wikipediaEthnicAtlas').then((m) => m.ensureWikipediaAtlasLoaded()),
      },
      {
        label: 'Phylogenetic ethnic nodes & explorer maps',
        cachePattern: 'ethnicTreeData',
        cachePatterns: ['ethnicTreeData', 'afriataExplorerMaps'],
        load: () =>
          Promise.all([
            import('../data/ethnicTreeData').then((m) => m.ensureEthnicTreeDataLoaded()),
            import('../components/ethnicTree/afriataExplorerMaps').then((m) => m.ensureAfriataExplorerMapsLoaded()),
          ]),
      },
      {
        label: 'AKP thematic registry & infrastructure layers',
        cachePattern: 'akpDatasetsData',
        cachePatterns: ['akp'],
        load: () =>
          Promise.all([
            import('../data/akpDatasets').then((m) => m.ensureAkpDatasetsLoaded()),
            import('../data/akpRegistry241').then((m) => m.ensureAkpRegistry241Loaded()),
            import('../data/akpThematicOverlays').then((m) => m.ensureAkpThematicOverlaysLoaded()),
            import('../data/akpTelecomCables').then((m) => m.ensureAkpTelecomCablesLoaded()),
            import('../data/akpConflictSecurity').then((m) => m.ensureAkpConflictSecurityLoaded()),
            import('../data/akpSocialInfrastructure').then((m) => m.ensureAkpSocialInfrastructureLoaded()),
            import('../data/akpCulturalReserves').then((m) => m.ensureAkpCulturalReservesLoaded()),
          ]),
      },
      {
        label: 'Multilingual offline executive summaries',
        cachePattern: 'offlineSummaries',
        load: () => import('../i18n/offlineSummariesLoader').then((m) => m.ensureOfflineSummariesLoaded()),
      },
      {
        label: 'Verified DOI academic concordance',
        cachePattern: 'reportDoiConcordance',
        load: () => import('../data/reportDoiConcordance').then((m) => m.ensureDoiConcordanceLoaded()),
      },
      {
        label: 'Ethnic-to-country taxonomy index',
        cachePattern: 'ethnicToCountryMap',
        load: () => import('../data/ethnicToCountryMap').then((m) => m.ensureEthnicToCountryMapLoaded()),
      },
      {
        label: 'Methodology dossiers, institutional metadata & gallery slides',
        cachePattern: 'methodologyDossierDetails',
        cachePatterns: ['methodologyDossierDetails', 'organizationMetadata', 'storytellingGallerySlides', 'notebookSampleTemplates'],
        load: () =>
          Promise.all([
            import('../data/methodologyDossierData').then((m) => m.ensureMethodologyDetailsLoaded()),
            import('../components/OrganizationLogo').then((m) => m.ensureOrgMetadataLoaded()),
            warmDeferredJson(
              resolveLazyAssetUrl(() => new URL('../data/storytellingGallerySlides.json', import.meta.url).href)
            ),
            warmDeferredJson(
              resolveLazyAssetUrl(() => new URL('../data/notebookSampleTemplates.json', import.meta.url).href)
            ),
          ]),
      },
    ],
  },
];

export function notifyOfflinePinStateChanged(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OFFLINE_PIN_CHANGED_EVENT));
}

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

async function countArchivalCachedImages(): Promise<number> {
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

export async function getExtendedArchivePinStatus(): Promise<ExtendedArchivePinStatus> {
  const staticUrls = getExtendedArchiveAssetUrls();
  const unifiedTotalCount = OFFLINE_ARCHIVE_TIERS.reduce(
    (sum, tier) => sum + tier.assetPaths.length + tier.chunkLoaders.length,
    0
  );
  if (!isExtendedArchivePinSupported()) {
    return {
      supported: false,
      isPinned: false,
      isAnyTierPinned: false,
      allTiersPinned: false,
      pinnedTierCount: 0,
      totalTierCount: OFFLINE_ARCHIVE_TIERS.length,
      pinnedCount: 0,
      totalCount: staticUrls.length,
      unifiedPinnedCount: 0,
      unifiedTotalCount,
      archivalImagesCached: 0,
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
    const hasPinnedCache =
      typeof window.caches.has === 'function'
        ? await window.caches.has(OFFLINE_ARCHIVE_CACHE_NAME)
        : true;
    const [cache, archivalImagesCached] = await Promise.all([
      hasPinnedCache ? window.caches.open(OFFLINE_ARCHIVE_CACHE_NAME) : Promise.resolve(null),
      countArchivalCachedImages(),
    ]);
    const tierStatuses: OfflineArchiveTierStatus[] = await Promise.all(
      OFFLINE_ARCHIVE_TIERS.map(async (tier) => {
        const urls = getTierAssetUrls(tier);
        const assetTotal = urls.length + tier.chunkLoaders.length;
        if (!cache) {
          return {
            id: tier.id,
            label: tier.label,
            description: tier.description,
            estimatedSizeLabel: tier.estimatedSizeLabel,
            isPinned: false,
            pinnedCount: 0,
            totalCount: assetTotal,
          };
        }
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
    const pinnedTierCount = tierStatuses.filter((t) => t.isPinned).length;
    const unifiedPinnedCount = tierStatuses.reduce((sum, t) => sum + t.pinnedCount, 0);

    return {
      supported: true,
      isPinned,
      isAnyTierPinned: pinnedTierCount > 0,
      allTiersPinned: tierStatuses.length > 0 && pinnedTierCount === tierStatuses.length,
      pinnedTierCount,
      totalTierCount: tierStatuses.length,
      pinnedCount: staticPinnedCount,
      totalCount: staticUrls.length,
      unifiedPinnedCount,
      unifiedTotalCount,
      archivalImagesCached,
      tiers: tierStatuses,
    };
  } catch {
    return {
      supported: false,
      isPinned: false,
      isAnyTierPinned: false,
      allTiersPinned: false,
      pinnedTierCount: 0,
      totalTierCount: OFFLINE_ARCHIVE_TIERS.length,
      pinnedCount: 0,
      totalCount: staticUrls.length,
      unifiedPinnedCount: 0,
      unifiedTotalCount,
      archivalImagesCached: 0,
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

  if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.persist === 'function') {
    void navigator.storage.persist().catch(() => false);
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
          const response = await fetchWithTimeout(url, { credentials: 'same-origin', timeoutMs: 12000 });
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

  notifyOfflinePinStateChanged();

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

    // Also evict matching runtime entries in Workbox's deferred-atlas-data-cache
    try {
      const patterns = tier.chunkLoaders
        .flatMap((c) => [c.cachePattern, ...(c.cachePatterns || [])])
        .map((p) => p?.toLowerCase())
        .filter((p): p is string => Boolean(p));
      if (patterns.length > 0) {
        const deferredCache = await window.caches.open(DEFERRED_ATLAS_DATA_CACHE_NAME);
        if (typeof deferredCache?.keys === 'function') {
          const cachedRequests = await deferredCache.keys();
          await Promise.all(
            cachedRequests
              .filter((req) => {
                const lower = req.url.toLowerCase();
                return patterns.some((p) => lower.includes(p));
              })
              .map((req) => deferredCache.delete(req))
          );
        }
      }
    } catch {
      // Ignore deferred runtime cache eviction errors on unsupported environments
    }

    notifyOfflinePinStateChanged();
    return true;
  } catch {
    return false;
  }
}

export async function unpinExtendedOfflineArchive(): Promise<boolean> {
  if (!isExtendedArchivePinSupported()) return false;
  try {
    const deleted = await window.caches.delete(OFFLINE_ARCHIVE_CACHE_NAME);
    await Promise.allSettled([window.caches.delete(DEFERRED_ATLAS_DATA_CACHE_NAME)]);
    notifyOfflinePinStateChanged();
    return deleted;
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
