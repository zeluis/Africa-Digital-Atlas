import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface CastasArchivalItem {
  id: string;
  title: string;
  creator: string;
  institution: string;
  date: string;
  category: string;
  description: string;
  historicalSignificance: string;
  imageUrl: string;
  thumbnailUrl: string;
}

const castasArchiveUrl = resolveLazyAssetUrl(() => new URL('./castasArchive.json', import.meta.url).href);

export const CASTAS_ARCHIVE_ITEMS: CastasArchivalItem[] = [];

const castasArchiveStore = createLazyAssetStore<CastasArchivalItem[]>(
  [castasArchiveUrl],
  ([payload]) => {
    if (Array.isArray(payload)) {
      CASTAS_ARCHIVE_ITEMS.splice(0, CASTAS_ARCHIVE_ITEMS.length, ...payload);
    }
    return CASTAS_ARCHIVE_ITEMS;
  },
  () => CASTAS_ARCHIVE_ITEMS
);

export const ensureCastasArchiveLoaded = castasArchiveStore.ensureLoaded;
export const isCastasArchiveLoaded = castasArchiveStore.isLoaded;
export const subscribeCastasArchive = castasArchiveStore.subscribe;
export const useCastasArchiveLoaded = castasArchiveStore.useLoaded;
export const useCastasArchiveStatus = castasArchiveStore.useStatus;
