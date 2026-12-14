import { useEffect, useState } from 'react';

/**
 * Scroll-driven reading progress percentage hook.
 * Uses CSS `animation-timeline: scroll()` natively without touching inline styles (returns 100);
 * falls back to a passive rAF scroll listener returning 0..100 for declarative SVG progress bars when unsupported.
 */
export function useReadingProgress(): number {
  const supportsScrollTimeline =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('animation-timeline', 'scroll()');

  const [progress, setProgress] = useState<number>(supportsScrollTimeline ? 100 : 0);

  useEffect(() => {
    if (supportsScrollTimeline) {
      setProgress(100);
      return;
    }

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      const next =
        totalHeight > 0 ? Math.min(Math.max((window.scrollY / totalHeight) * 100, 0), 100) : 0;
      setProgress(next);
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [supportsScrollTimeline]);

  return progress;
}

export default useReadingProgress;
