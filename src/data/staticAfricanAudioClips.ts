import { createLazyAssetStore, resolveLazyAssetUrl } from '../utils/lazyDataLoader';

export interface StaticAudioClipSpec {
  id: string;
  tier?: 'core' | 'extended';
  file: string;
  langTag: string;
  phrase: string;
  durationSeconds: number;
  engineLabel: string;
  provenanceBadge?: string;
  isProxy?: boolean;
  proxyNote?: string;
}

export const STATIC_AFRICAN_AUDIO_CLIPS: Record<string, StaticAudioClipSpec> = {};

const staticAudioClipsUrl = resolveLazyAssetUrl(
  () => new URL('./staticAfricanAudioClips.json', import.meta.url).href
);

export function seedStaticAudioClipsForTest(
  payload: Record<string, StaticAudioClipSpec>
): void {
  if (payload && typeof payload === 'object') {
    Object.assign(STATIC_AFRICAN_AUDIO_CLIPS, payload);
  }
}

const staticAudioClipsStore = createLazyAssetStore<Record<string, StaticAudioClipSpec>>(
  [staticAudioClipsUrl],
  ([payload]) => {
    if (payload && typeof payload === 'object') {
      Object.assign(STATIC_AFRICAN_AUDIO_CLIPS, payload as Record<string, StaticAudioClipSpec>);
    }
    return STATIC_AFRICAN_AUDIO_CLIPS;
  },
  () => STATIC_AFRICAN_AUDIO_CLIPS
);

export const ensureStaticAudioClipsLoaded = staticAudioClipsStore.ensureLoaded;
export const isStaticAudioClipsLoaded = staticAudioClipsStore.isLoaded;
export const subscribeStaticAudioClips = staticAudioClipsStore.subscribe;
export const useStaticAudioClipsLoaded = staticAudioClipsStore.useLoaded;
