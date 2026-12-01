/**
 * akpConflictSecurity.ts - Conflict, Security & Stability Beacons
 * Native SVG Coordinate Engine: 5796 x 5867
 * Curated Sources: ACLED, UCDP (Uppsala Conflict Data Program), IIAG, AU Peace & Security Council, UN Peacekeeping
 */
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export type ConflictCategory = 'battle' | 'civilian_violence' | 'remote_strike' | 'resource_dispute';

export interface ConflictBeacon {
  id: string;
  name: string;
  countryIso3: string;
  countryName: string;
  category: ConflictCategory;
  categoryLabel: string;
  intensity: 'critical' | 'high' | 'moderate' | 'monitoring';
  x: number;
  y: number;
  radius: number;
  color: string;
  pulseColor: string;
  eventCount12M: number;
  fatalities12M: number;
  actorsInvolved: string[];
  peaceMission?: string;
  humanitarianImpact: string;
  description: string;
  source: string;
  labelOffset?: { x: number; y: number };
}

export const CONFLICT_CATEGORY_CONFIG: Record<ConflictCategory, { label: string; color: string; pulseColor: string; badge: string }> = {
  battle: {
    label: 'Armed Battles & Clashes',
    color: '#ef4444',
    pulseColor: 'rgba(239, 68, 68, 0.45)',
    badge: 'Armed Battles'
  },
  civilian_violence: {
    label: 'Violence Against Civilians',
    color: '#f97316',
    pulseColor: 'rgba(249, 115, 22, 0.45)',
    badge: 'Civilian Risk'
  },
  remote_strike: {
    label: 'Remote Explosions & Air Operations',
    color: '#a855f7',
    pulseColor: 'rgba(168, 85, 247, 0.45)',
    badge: 'Remote Strikes'
  },
  resource_dispute: {
    label: 'Resource & Maritime Security',
    color: '#eab308',
    pulseColor: 'rgba(234, 179, 8, 0.45)',
    badge: 'Maritime / Corridor'
  }
};

const akpConflictSecurityUrl = resolveLazyAssetUrl(() => new URL('./akpConflictSecurity.json', import.meta.url).href);

export const CONFLICT_BEACONS_DATA: ConflictBeacon[] = [];

const akpConflictSecurityStore = createLazyAssetStore<ConflictBeacon[]>(
  [akpConflictSecurityUrl],
  ([payload]) => {
    if (Array.isArray(payload) && CONFLICT_BEACONS_DATA.length === 0) {
      CONFLICT_BEACONS_DATA.push(...payload);
    }
    return CONFLICT_BEACONS_DATA;
  },
  () => CONFLICT_BEACONS_DATA
);

export const ensureAkpConflictSecurityLoaded = akpConflictSecurityStore.ensureLoaded;
export const isAkpConflictSecurityLoaded = akpConflictSecurityStore.isLoaded;
export const subscribeAkpConflictSecurity = akpConflictSecurityStore.subscribe;
export const useAkpConflictSecurityLoaded = akpConflictSecurityStore.useLoaded;
