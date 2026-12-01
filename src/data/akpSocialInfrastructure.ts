/**
 * akpSocialInfrastructure.ts - Hospitals, Referral Centers & Educational Clusters
 * Coordinate Space: 5796 x 5867 Native SVG Space
 * Curated Sources: WHO Global Health Observatory, UNESCO UIS, healthsites.io & World Bank
 */
import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export type SocialFacilityType = 'hospital' | 'school_university';

export interface SocialInfrastructureFacility {
  id: string;
  name: string;
  city: string;
  countryIso3: string;
  countryName: string;
  type: SocialFacilityType;
  x: number;
  y: number;
  capacityValue: number;
  capacityUnit: string;
  categoryLabel: string;
  color: string;
  pulseColor: string;
  radius: number;
  specialization: string;
  stats: { label: string; value: string }[];
  description: string;
  source: string;
  labelOffset?: { x: number; y: number };
}

export const SOCIAL_FACILITY_TYPES = {
  hospital: {
    label: 'Tertiary Hospital & Medical Centers',
    color: '#06b6d4',
    pulseColor: 'rgba(6, 182, 212, 0.45)',
    icon: 'Hospital'
  },
  school_university: {
    label: 'Universities & Academic Mega-Clusters',
    color: '#f59e0b',
    pulseColor: 'rgba(245, 158, 11, 0.45)',
    icon: 'GraduationCap'
  }
};

const akpSocialInfrastructureUrl = resolveLazyAssetUrl(() => new URL('./akpSocialInfrastructure.json', import.meta.url).href);

export const SOCIAL_INFRASTRUCTURE_DATA: SocialInfrastructureFacility[] = [];

const akpSocialInfrastructureStore = createLazyAssetStore<SocialInfrastructureFacility[]>(
  [akpSocialInfrastructureUrl],
  ([payload]) => {
    if (Array.isArray(payload) && SOCIAL_INFRASTRUCTURE_DATA.length === 0) {
      SOCIAL_INFRASTRUCTURE_DATA.push(...payload);
    }
    return SOCIAL_INFRASTRUCTURE_DATA;
  },
  () => SOCIAL_INFRASTRUCTURE_DATA
);

export const ensureAkpSocialInfrastructureLoaded = akpSocialInfrastructureStore.ensureLoaded;
export const isAkpSocialInfrastructureLoaded = akpSocialInfrastructureStore.isLoaded;
export const subscribeAkpSocialInfrastructure = akpSocialInfrastructureStore.subscribe;
export const useAkpSocialInfrastructureLoaded = akpSocialInfrastructureStore.useLoaded;
