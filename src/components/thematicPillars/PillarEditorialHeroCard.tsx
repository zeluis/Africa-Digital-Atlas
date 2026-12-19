import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { ProgressiveImage } from '../common/ProgressiveImage';

export interface PillarEditorialHeroCardProps {
  imageKey: string;
  imageUrl: string;
  title: string;
  category: string;
  caption?: string;
  credit: string;
  showFullCaption: boolean;
  onToggleCaption: () => void;
  tOr?: (key: string, enExact: string) => string;
}

export const PillarEditorialHeroCard: React.FC<PillarEditorialHeroCardProps> = ({
  imageKey,
  imageUrl,
  title,
  category,
  caption,
  credit,
  showFullCaption,
  onToggleCaption,
  tOr = (_k, fb) => fb,
}) => {
  return (
    <div className="relative w-full rounded-2xl overflow-hidden shadow-sm border border-zinc-200/80 dark:border-zinc-800/80 group">
      <div className="relative w-full h-60 sm:h-72 lg:h-80 overflow-hidden bg-zinc-900">
        <ProgressiveImage
          key={imageKey}
          src={imageUrl}
          alt={title}
          width={960}
          height={320}
          referrerPolicy="no-referrer"
          containerClassName="w-full h-full"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />

        <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 rounded-2xl p-3 sm:p-4 backdrop-blur-md bg-[#14100f]/82 shadow-[0_8px_32px_-4px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-0 transition-all duration-300">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap text-3xs font-mono">
              <span className="font-bold uppercase tracking-wider text-amber-300">
                {category}
              </span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span className="font-semibold text-zinc-100">
                {title}
              </span>
            </div>

            <div>
              <p
                className={`font-sans text-xs sm:text-[13px] font-normal leading-relaxed text-zinc-100 drop-shadow-xs transition-all duration-300 ${
                  showFullCaption ? '' : 'line-clamp-2'
                }`}
              >
                {caption}
                {caption && caption.length > 40 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleCaption();
                    }}
                    className="ml-1.5 text-2xs font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-2 inline-flex items-center gap-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
                  >
                    <span>{showFullCaption ? tOr('pillars.hero_show_less', 'Show less') : tOr('pillars.hero_read_more', 'Read more')}</span>
                    {showFullCaption ? (
                      <ChevronUp className="w-2.5 h-2.5 inline" />
                    ) : (
                      <ChevronDown className="w-2.5 h-2.5 inline" />
                    )}
                  </button>
                )}
              </p>
            </div>
          </div>

          <span className="text-3xs font-mono font-medium tracking-wide text-emerald-300 shrink-0 self-start sm:self-center">
            {credit}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PillarEditorialHeroCard;
