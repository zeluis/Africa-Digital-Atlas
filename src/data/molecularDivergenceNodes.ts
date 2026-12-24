import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface MolecularDivergenceNode {
  id: string;
  haplogroup: string;
  name: string;
  timeframe: string;
  region: string;
  coords: { x: number; y: number };
  description: string;
  significance: string;
  downstreamBranches: string[];
}

const molecularDivergenceNodesJsonUrl = resolveLazyAssetUrl(
  () => new URL('./molecularDivergenceNodes.json', import.meta.url).href
);

// Curated molecular divergence nodes for the Ethnic Tree overlay (lazily hydrated)
export const MOLECULAR_DIVERGENCE_NODES: MolecularDivergenceNode[] = [];

const molecularDivergenceNodesStore = createLazyAssetStore<MolecularDivergenceNode[]>(
  [molecularDivergenceNodesJsonUrl],
  ([payload]) => {
    if (Array.isArray(payload) && MOLECULAR_DIVERGENCE_NODES.length === 0) {
      MOLECULAR_DIVERGENCE_NODES.push(...payload);
    }
    return MOLECULAR_DIVERGENCE_NODES;
  },
  () => MOLECULAR_DIVERGENCE_NODES
);

export const ensureMolecularDivergenceNodesLoaded = molecularDivergenceNodesStore.ensureLoaded;
export const isMolecularDivergenceNodesLoaded = molecularDivergenceNodesStore.isLoaded;
export const subscribeMolecularDivergenceNodes = molecularDivergenceNodesStore.subscribe;
export const useMolecularDivergenceNodesLoaded = molecularDivergenceNodesStore.useLoaded;
export const useMolecularDivergenceNodesStatus = molecularDivergenceNodesStore.useStatus;
