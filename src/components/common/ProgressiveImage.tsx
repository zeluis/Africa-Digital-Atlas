import React, { useState, useEffect } from 'react';
import { resolveAssetPath, getAssetCandidateUrls } from '../../utils/assetPath';
import { BookOpen } from 'lucide-react';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

const ASPECT_RATIO_CLASS_MAP: Record<string, string> = {
  '1/1': 'aspect-square',
  square: 'aspect-square',
  '4/3': 'aspect-4/3',
  '3/4': 'aspect-3/4',
  '16/9': 'aspect-video',
  video: 'aspect-video',
  '16/10': 'aspect-[16/10]',
  '3/2': 'aspect-3/2',
  '2/3': 'aspect-2/3',
  '21/9': 'aspect-[21/9]',
  auto: 'aspect-auto',
};

function resolveAspectRatioClass(aspectRatio?: string): string {
  if (!aspectRatio) return '';
  const normalized = aspectRatio.replace(/\s+/g, '');
  return ASPECT_RATIO_CLASS_MAP[normalized] || '';
}

interface ProgressiveImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'style'> {
  src: string;
  alt: string;
  placeholderSrc?: string;
  className?: string;
  containerClassName?: string;
  aspectRatio?: string;
  showParchementPlaceholder?: boolean;
  priority?: boolean;
  fetchPriority?: 'high' | 'low' | 'auto';
  fallbackSrc?: string;
}

export const ProgressiveImage: React.FC<ProgressiveImageProps> = ({
  src,
  alt,
  placeholderSrc,
  className = '',
  containerClassName = '',
  aspectRatio,
  showParchementPlaceholder = true,
  priority = false,
  loading,
  fetchPriority,
  fallbackSrc,
  ...props
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [candidateIdx, setCandidateIdx] = useState(0);
  const [hasFailedAll, setHasFailedAll] = useState(false);
  const ed = useLocaleNamespace('editorial');

  const candidates = React.useMemo(() => {
    const primary = getAssetCandidateUrls(src);
    if (!fallbackSrc) return primary;
    const fallbacks = getAssetCandidateUrls(fallbackSrc);
    return [...primary, ...fallbacks.filter((url) => !primary.includes(url))];
  }, [src, fallbackSrc]);

  useEffect(() => {
    setIsLoaded(false);
    setCandidateIdx(0);
    setHasFailedAll(false);
  }, [src, fallbackSrc]);

  const currentSrc = candidates[candidateIdx] || resolveAssetPath(src);

  const handleError = () => {
    if (candidateIdx + 1 < candidates.length) {
      setCandidateIdx((prev) => prev + 1);
    } else {
      setHasFailedAll(true);
    }
  };

  const imgRefCallback = (el: HTMLImageElement | null) => {
    if (el && el.complete && el.naturalWidth > 0 && !isLoaded) {
      setIsLoaded(true);
    }
  };

  const computedLoading = loading || (priority ? 'eager' : 'lazy');
  const computedFetchPriority = fetchPriority || (priority ? 'high' : 'auto');
  const aspectClass = resolveAspectRatioClass(aspectRatio);

  return (
    <div
      className={`relative overflow-hidden bg-[#F2EDE4] dark:bg-[#1a1714] select-none ${aspectClass} ${containerClassName}`.trim()}
    >
      {/* 1. Lightweight Parchment / Thumbnail Placeholder (opacity-only, zero blur filter passes) */}
      {!isLoaded && !hasFailedAll && (
        <div className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
          {placeholderSrc ? (
            <img
              src={resolveAssetPath(placeholderSrc)}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover opacity-65"
            />
          ) : (
            <div className="w-full h-full relative bg-gradient-to-br from-[#F5F0E6] via-[#EADBCE] to-[#DDD0BE] dark:from-stone-900 dark:via-stone-950 dark:to-stone-900">
              <div className="absolute inset-0 opacity-[0.08] dark:opacity-[0.06] pointer-events-none parchment-dot-matting" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-100/30 dark:via-amber-900/10 to-transparent motion-safe:animate-pulse" />
              {showParchementPlaceholder && (
                <div className="absolute inset-0 flex items-center justify-center text-amber-900/30 dark:text-amber-100/15">
                  <BookOpen className="w-6 h-6 motion-safe:animate-pulse" />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. Main Image with compositor-friendly opacity fade */}
      {!hasFailedAll && (
        <img
          ref={imgRefCallback}
          src={currentSrc}
          alt={alt}
          loading={computedLoading}
          fetchPriority={computedFetchPriority}
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={handleError}
          className={`relative z-10 w-full h-full transition-opacity duration-300 ease-out ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
          {...props}
        />
      )}

      {/* 3. Fallback state if all candidate URLs fail */}
      {hasFailedAll && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-3 text-center text-xs font-mono text-stone-500 dark:text-stone-400 bg-parchment-muted dark:bg-stone-900/90 border border-stone-300 dark:border-stone-800">
          <BookOpen className="w-5 h-5 text-amber-800/40 dark:text-amber-400/40 mb-1" />
          <span className="text-3xs uppercase font-bold tracking-wider">{ed('prog_img.preserved')}</span>
          <span className="text-4xs text-stone-400 dark:text-stone-500 truncate max-w-[90%] mt-0.5">{alt}</span>
        </div>
      )}
    </div>
  );
};

