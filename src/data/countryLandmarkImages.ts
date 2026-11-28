/**
 * countryLandmarkImages.ts - Curated African Landmark, Geography & Nature Imagery
 * Strictly curated photography: landscapes, national parks, geographical features, natural reserves,
 * ancient monuments, satellite topography, and capital cities across all 54 sovereign African states.
 * (No flags, coats of arms, or political logos).
 */

import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface CountryLandmarkImage {
  id: string; // ISO3
  country: string;
  title: string;
  category: 'Landmark' | 'National Park' | 'Geography' | 'Cityscape' | 'Nature Reserve' | 'Heritage';
  imageUrl: string;
  caption: string;
  credit: string;
}

const countryLandmarkImagesUrl = resolveLazyAssetUrl(() => new URL('./countryLandmarkImages.json', import.meta.url).href);

export const COUNTRY_LANDMARK_IMAGES: Record<string, CountryLandmarkImage> = {};

const countryLandmarkImagesStore = createLazyAssetStore<Record<string, CountryLandmarkImage>>(
  [countryLandmarkImagesUrl],
  ([payload]) => {
    if (payload && typeof payload === 'object') {
      Object.assign(COUNTRY_LANDMARK_IMAGES, payload);
    }
    return COUNTRY_LANDMARK_IMAGES;
  },
  () => COUNTRY_LANDMARK_IMAGES
);

export const ensureCountryLandmarkImagesLoaded = countryLandmarkImagesStore.ensureLoaded;
export const isCountryLandmarkImagesLoaded = countryLandmarkImagesStore.isLoaded;
export const subscribeCountryLandmarkImages = countryLandmarkImagesStore.subscribe;
export const useCountryLandmarkImagesLoaded = countryLandmarkImagesStore.useLoaded;
export const useCountryLandmarkImagesStatus = countryLandmarkImagesStore.useStatus;

/**
 * Get curated landmark & landscape image for a sovereign African country
 */
export function getCountryLandmarkImage(entityId: string): CountryLandmarkImage {
  const code = entityId.toUpperCase();
  if (COUNTRY_LANDMARK_IMAGES[code]) {
    return COUNTRY_LANDMARK_IMAGES[code];
  }

  return {
    id: code,
    country: 'African Sovereign Nation',
    title: 'Continental Geography & Environmental Heritage',
    category: 'Geography',
    imageUrl: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=80',
    caption: 'Panoramic landscape and strategic ecological matrix of the sovereign state.',
    credit: 'African Continental Atlas'
  };
}
