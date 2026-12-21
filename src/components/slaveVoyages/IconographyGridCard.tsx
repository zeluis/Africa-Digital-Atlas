import React from 'react';
import { m } from 'motion/react';
import { BookOpen, Calendar, Eye } from 'lucide-react';
import { SPRING_SNAPPY, SPRING_TACTILE } from '../../utils/motion';
import { ProgressiveImage } from '../common/ProgressiveImage';
import type { SlaveTradeIllustration } from '../../data/slaveTradeIllustrations';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface IconographyGridCardProps {
  item: SlaveTradeIllustration;
  priority: boolean;
  reducedMotion: boolean;
  onSelect: (item: SlaveTradeIllustration) => void;
}

export const IconographyGridCard: React.FC<IconographyGridCardProps> = ({
  item,
  priority,
  reducedMotion,
  onSelect,
}) => {
  const ed = useLocaleNamespace('editorial');
  return (
  <m.div
    layout="position"
    tabIndex={0}
    role="button"
    aria-label={ed('icon_card.inspect_aria', { title: item.title })}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect(item);
      }
    }}
    onClick={() => onSelect(item)}
    whileHover={
      reducedMotion
        ? undefined
        : {
            y: -4,
            boxShadow: '0 12px 28px -6px rgba(180, 83, 9, 0.22)',
            borderColor: 'rgba(217, 119, 6, 0.6)',
            transition: SPRING_SNAPPY,
          }
    }
    whileTap={
      reducedMotion
        ? undefined
        : {
            scale: 0.985,
            transition: SPRING_TACTILE,
          }
    }
    className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl overflow-hidden hover:shadow-md transition-colors flex flex-col justify-between cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 select-none"
  >
    {/* Graphic container with high contrast scrim and LQIP blur-up */}
    <div className="aspect-video w-full relative bg-stone-100 dark:bg-stone-950 overflow-hidden">
      {item.imageUrls && item.imageUrls[0] ? (
        <ProgressiveImage
          src={item.imageUrls[0]}
          alt={item.title}
          priority={priority}
          className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300 filter saturate-90 dark:brightness-90"
          containerClassName="w-full h-full"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-stone-200 dark:bg-stone-950">
          <BookOpen className="w-8 h-8 text-stone-400" />
        </div>
      )}
      {/* ID badge overlay */}
      <div className="absolute top-3 left-3 z-20 bg-black/70 text-white font-mono text-4xs font-bold px-2 py-0.5 rounded-md backdrop-blur-xs">
        {item.regId}
      </div>
      {/* View Action overlay on hover */}
      <div className="absolute inset-0 z-20 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
        <div className="p-3 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/20">
          <Eye className="w-5 h-5" />
        </div>
      </div>
    </div>

    {/* Text Meta Fields */}
    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {item.collectionNames.slice(0, 1).map((name) => (
            <span
              key={name}
              className="text-4xs font-sans font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-md border border-amber-200/40 dark:border-amber-900/40"
            >
              {name}
            </span>
          ))}
          {item.date && (
            <span className="text-3xs font-mono font-bold text-stone-600 dark:text-stone-400 flex items-center gap-1">
              <Calendar className="w-3 h-3 shrink-0" />
              <span>{item.date}</span>
            </span>
          )}
        </div>

        <h3 className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100 leading-snug line-clamp-2">
          {item.title}
        </h3>

        <p className="text-2xs font-sans text-stone-600 dark:text-stone-400 line-clamp-3 leading-relaxed">
          {ed('icon_card.source_fmt', { source: item.source })}
        </p>
      </div>

      {/* Bottom Footer Controls */}
      <div className="pt-3 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between text-2xs font-mono text-stone-600 dark:text-stone-400">
        <span>{ed('icon_card.ref_fmt', { ref: item.identifier || ed('icon_card.na') })}</span>
        <span className="text-amber-800 dark:text-amber-500 font-sans font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
          <span>{ed('icon_card.inspect_cta')}</span>
          <span>→</span>
        </span>
      </div>
    </div>
  </m.div>
  );
};

export default IconographyGridCard;
