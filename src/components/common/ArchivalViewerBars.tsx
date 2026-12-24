import React from 'react';
import {
  Camera,
  Compass,
  ChevronLeft,
  ChevronRight,
  FileText,
} from 'lucide-react';
import { ProgressiveImage } from './ProgressiveImage';
import type { SlaveTradeIllustration } from '../../data/slaveTradeIllustrations';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface ArchivalCaptionBarProps {
  illustration: SlaveTradeIllustration;
  resolvedPhotographer?: string;
  resolvedLicense?: string;
  onOpenRightsMetadata: () => void;
}

export const ArchivalCaptionBar: React.FC<ArchivalCaptionBarProps> = ({
  illustration,
  resolvedPhotographer,
  resolvedLicense,
  onOpenRightsMetadata,
}) => {
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`arch_bar.${k}`);
  return (
  <div className="w-full max-w-full overflow-hidden shrink-0 px-3 sm:px-4 py-2.5 bg-parchment-muted/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200/90 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-xs z-10">
    {/* Archival Plate Caption */}
    <div className="flex items-center gap-2 min-w-0 max-w-full sm:max-w-xl text-stone-700 dark:text-stone-300">
      <span className="font-serif font-semibold text-stone-900 dark:text-stone-100 truncate">
        {illustration.title}
      </span>
      {illustration.date && (
        <span className="text-stone-600 dark:text-stone-400 font-mono text-2xs shrink-0">
          ({illustration.date})
        </span>
      )}
    </div>

    {/* Navigation Information Label / Pill & Photographer / License Pill */}
    <div className="flex items-center gap-2 min-w-0 max-w-full text-3xs font-mono text-stone-600 dark:text-stone-400 flex-wrap">
      {(resolvedPhotographer || resolvedLicense) && (
        <button
          type="button"
          onClick={onOpenRightsMetadata}
          className="inline-flex items-center gap-1.5 max-w-full min-w-0 px-3 py-1 rounded-full bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/20 dark:border-amber-400/20 text-amber-950 dark:text-amber-200 shadow-2xs hover:bg-amber-900/15 dark:hover:bg-amber-400/20 transition-all cursor-pointer"
          title={e('rights_tip')}
        >
          <Camera className="w-3 h-3 text-amber-700 dark:text-amber-400 shrink-0" />
          <span className="font-semibold truncate max-w-[140px] sm:max-w-[180px]">{resolvedPhotographer}</span>
          <span className="w-1 h-1 rounded-full bg-amber-400/60 shrink-0" />
          <span className="text-4xs px-1.5 py-0.5 rounded bg-amber-900/15 dark:bg-amber-400/20 font-bold shrink-0">
            {resolvedLicense}
          </span>
        </button>
      )}

      <span className="hidden md:inline-flex items-center gap-1.5 text-2xs font-mono text-stone-600 dark:text-stone-400">
        <Compass className="w-3 h-3 text-amber-700 dark:text-amber-400" />
        <span>{e('nav_hint')}</span>
      </span>
    </div>
  </div>
  );
};

export interface ArchivalFilmstripBarProps {
  illustration: SlaveTradeIllustration;
  illustrationsList: SlaveTradeIllustration[];
  filmstripRef: React.RefObject<HTMLDivElement | null>;
  onScrollFilmstrip: (direction: 'left' | 'right') => void;
  onSelectIllustration?: (item: SlaveTradeIllustration) => void;
}

export const ArchivalFilmstripBar: React.FC<ArchivalFilmstripBarProps> = ({
  illustration,
  illustrationsList,
  filmstripRef,
  onScrollFilmstrip,
  onSelectIllustration,
}) => {
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`arch_bar.${k}`);
  return (
  <div className="w-full shrink-0 bg-parchment/95 dark:bg-stone-950/95 backdrop-blur-md border-t border-stone-200/90 dark:border-stone-800 p-2.5 z-20 flex items-center gap-2 shadow-md">
    <div className="flex items-center gap-1 shrink-0 px-2 text-2xs font-mono text-stone-600 dark:text-stone-400">
      <span className="font-bold text-amber-900 dark:text-amber-400 uppercase tracking-wider">
        {e('all_plates').replace('{count}', String(illustrationsList.length))}
      </span>
    </div>

    {/* Left Scroll Trigger */}
    <button
      type="button"
      onClick={() => onScrollFilmstrip('left')}
      aria-label={e('scroll_left')}
      className="p-1.5 rounded-lg bg-stone-200/80 hover:bg-stone-300 text-stone-700 dark:bg-stone-900 dark:hover:bg-stone-800 dark:text-stone-300 border border-stone-300 dark:border-stone-700/60 transition-colors cursor-pointer shrink-0"
      title={e('scroll_left')}
    >
      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
    </button>

    {/* Scrollable Container with all images */}
    <div
      ref={filmstripRef}
      className="flex items-center gap-2.5 overflow-x-auto py-1 scroll-smooth sleek-scrollbar flex-1 min-w-0 overscroll-contain"
    >
      {illustrationsList.map((item, idx) => {
        const isCurrent = item.objectId === illustration.objectId;
        const rawThumb = item.imageUrls?.[0] || '';
        return (
          <button
            type="button"
            key={item.objectId}
            data-thumb-id={item.objectId}
            onClick={() => onSelectIllustration?.(item)}
            className={`group relative w-16 sm:w-20 h-14 sm:h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer flex flex-col justify-end bg-stone-100 dark:bg-stone-900 ${
              isCurrent
                ? 'border-amber-900 dark:border-amber-400 ring-2 ring-amber-900/30 dark:ring-amber-400/50 scale-105 shadow-md'
                : 'border-stone-300/80 dark:border-stone-800 opacity-75 hover:opacity-100 hover:border-amber-800/60 dark:hover:border-amber-500/50'
            }`}
            title={`${item.regId}: ${item.title}`}
          >
            {rawThumb ? (
              <div className="absolute inset-0">
                <ProgressiveImage
                  src={rawThumb}
                  alt={item.title}
                  width={80}
                  height={64}
                  showParchementPlaceholder={false}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover group-hover:scale-110 transition-[opacity,transform] duration-300"
                />
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-stone-200 dark:bg-stone-800 text-stone-400">
                <FileText className="w-5 h-5" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />
            <div className="relative z-10 px-1 py-0.5 text-4xs font-mono font-bold text-amber-200 dark:text-amber-300 truncate w-full bg-black/60 backdrop-blur-xs text-center">
              {item.regId || `#${idx + 1}`}
            </div>
          </button>
        );
      })}
    </div>

    {/* Right Scroll Trigger */}
    <button
      type="button"
      onClick={() => onScrollFilmstrip('right')}
      aria-label={e('scroll_right')}
      className="p-1.5 rounded-lg bg-stone-200/80 hover:bg-stone-300 text-stone-700 dark:bg-stone-900 dark:hover:bg-stone-800 dark:text-stone-300 border border-stone-300 dark:border-stone-700/60 transition-colors cursor-pointer shrink-0"
      title={e('scroll_right')}
    >
      <ChevronRight className="w-4 h-4" aria-hidden="true" />
    </button>
  </div>
  );
};

export default ArchivalFilmstripBar;
