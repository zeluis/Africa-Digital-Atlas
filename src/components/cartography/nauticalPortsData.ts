import { createLazyAssetStore, resolveLazyAssetUrl } from '../../utils/lazyDataLoader';

export interface NauticalPortItem {
  name: string;
  lat: number;
  lng: number;
  type: 'african-port' | 'american-port' | 'european-port';
  regionLabel: string;
  dotColor: string;
  pulseColor: string;
  labelColorLight: string;
  labelColorDark: string;
  note: string;
  svgCoord?: [number, number];
  labelAnchor?: 'start' | 'end' | 'middle';
  dx?: number;
  dy?: number;
  middlePassageDuration?: string;
  primaryDestination?: string;
  historicalEmbarkations?: string;
}

// Major coastal nodes for visual geographic grounding (Accurately calibrated with UN geoscheme & transatlantic corridor colors)
export const NAUTICAL_PORTS: NauticalPortItem[] = [];

const nauticalPortsUrl = resolveLazyAssetUrl(
  () => new URL('./nauticalPortsData.json', import.meta.url).href
);

export function seedNauticalPortsForTest(payload: NauticalPortItem[]): void {
  if (Array.isArray(payload) && NAUTICAL_PORTS.length === 0) {
    NAUTICAL_PORTS.push(...payload);
  }
}

const nauticalPortsStore = createLazyAssetStore<NauticalPortItem[]>(
  [nauticalPortsUrl],
  ([payload]) => {
    if (Array.isArray(payload)) {
      NAUTICAL_PORTS.splice(0, NAUTICAL_PORTS.length, ...(payload as NauticalPortItem[]));
    }
    return NAUTICAL_PORTS;
  },
  () => NAUTICAL_PORTS
);

export const ensureNauticalPortsLoaded = nauticalPortsStore.ensureLoaded;
export const useNauticalPortsLoaded = nauticalPortsStore.useLoaded;
