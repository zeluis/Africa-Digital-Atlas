import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface SpatialMineralNode {
  id: string;
  countryCode: string;
  countryName: string;
  depositName: string;
  mineral: string;
  symbol: string;
  category: 'Battery Mineral' | 'Magnet & REE' | 'Industrial Metallurgy' | 'Clean Tech Catalyst';
  globalSharePct?: number;
  africanRank?: string;
  refiningStatus:
    | 'Raw Ore Export'
    | 'Local Primary Smelting'
    | 'Downstream Processing Planned'
    | 'Domestic Value Addition';
  strategicApplication: string;
  // Normalized coordinates in native 5796 x 5867 SVG coordinate space
  svgX: number;
  svgY: number;
}

const spatialMineralNodesJsonUrl = resolveLazyAssetUrl(
  () => new URL('./spatialMineralNodes.json', import.meta.url).href
);

// Curated spatial coordinates for African critical mineral deposits (lazily hydrated)
export const SPATIAL_MINERAL_NODES: SpatialMineralNode[] = [];

const spatialMineralNodesStore = createLazyAssetStore<SpatialMineralNode[]>(
  [spatialMineralNodesJsonUrl],
  ([payload]) => {
    if (Array.isArray(payload) && SPATIAL_MINERAL_NODES.length === 0) {
      SPATIAL_MINERAL_NODES.push(...payload);
    }
    return SPATIAL_MINERAL_NODES;
  },
  () => SPATIAL_MINERAL_NODES
);

export const ensureSpatialMineralNodesLoaded = spatialMineralNodesStore.ensureLoaded;
export const isSpatialMineralNodesLoaded = spatialMineralNodesStore.isLoaded;
export const subscribeSpatialMineralNodes = spatialMineralNodesStore.subscribe;
export const useSpatialMineralNodesLoaded = spatialMineralNodesStore.useLoaded;
export const useSpatialMineralNodesStatus = spatialMineralNodesStore.useStatus;
