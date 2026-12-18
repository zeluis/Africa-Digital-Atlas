import { useSyncExternalStore } from 'react';

const reducedMotionListeners = new Set<() => void>();
let activeReducedMotionMql: MediaQueryList | null = null;
const handleReducedMotionChange = () => {
  reducedMotionListeners.forEach((fn) => fn());
};

export const isReducedMotionActive = (): boolean => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

export const subscribeReducedMotion = (listener: () => void): (() => void) => {
  reducedMotionListeners.add(listener);
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    !activeReducedMotionMql
  ) {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    activeReducedMotionMql = media;
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', handleReducedMotionChange);
    } else if (typeof media.addListener === 'function') {
      media.addListener(handleReducedMotionChange);
    }
  }
  return () => {
    reducedMotionListeners.delete(listener);
    if (reducedMotionListeners.size === 0 && activeReducedMotionMql) {
      const media = activeReducedMotionMql;
      activeReducedMotionMql = null;
      if (typeof media.removeEventListener === 'function') {
        media.removeEventListener('change', handleReducedMotionChange);
      } else if (typeof media.removeListener === 'function') {
        media.removeListener(handleReducedMotionChange);
      }
    }
  };
};

export const usePrefersReducedMotion = (): boolean => {
  return useSyncExternalStore(subscribeReducedMotion, isReducedMotionActive, () => false);
};

/**
 * Wraps DOM-mutating state transitions (e.g., theme toggles, view switches) in
 * the Baseline View Transitions API when supported and reduced motion is off.
 */
export const runViewTransition = (update: () => void): void => {
  if (
    typeof document !== 'undefined' &&
    !isReducedMotionActive() &&
    typeof (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition === 'function'
  ) {
    (document as Document & { startViewTransition: (cb: () => void) => unknown }).startViewTransition(() => {
      update();
    });
    return;
  }
  update();
};
