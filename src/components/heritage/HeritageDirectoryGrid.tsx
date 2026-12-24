import React from 'react';
import { m } from 'motion/react';
import { AlertTriangle, Calendar, Camera, Eye, Globe2, MapPin } from 'lucide-react';
import {
  SPRING_SNAPPY,
  SPRING_TACTILE,
  StaggerGrid,
  getRegionCardTonalStyle,
} from '../../utils/motion';
import { atlas } from '../../data/atlas-store';
import { getCountryRegionTonalPalette } from '../../data/unGeoschemeColors';
import { CountryFlag } from '../CountryFlag';
import { ProgressiveImage } from '../common/ProgressiveImage';
import { deriveSiteBiome } from '../../data/unescoHeritageRegistry';
import type { SlaveTradeIllustration } from '../../data/slaveTradeIllustrations';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface HeritageDirectoryGridProps {
  illustrationsList: SlaveTradeIllustration[];
  density: string;
  reducedMotion: boolean;
  onInspectIllustration: (item: SlaveTradeIllustration) => void;
  onSelectCountry: (entityId: string) => void;
  tOr: (key: string, enExact: string) => string;
}

export const HeritageDirectoryGrid: React.FC<HeritageDirectoryGridProps> = ({
  illustrationsList,
  density,
  reducedMotion,
  onInspectIllustration,
  onSelectCountry,
  tOr,
}) => {
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`heritage_dir.${k}`);

  return (
    <div
      id="heritage-view-panel-directory"
      role="tabpanel"
      aria-labelledby="heritage-view-tab-directory"
      className="flex-1 w-full min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8"
    >
      <StaggerGrid
        role="region"
        aria-label={e('grid_aria')}
        className={`density-grid max-w-[1440px] mx-auto grid ${
          density === 'analytical'
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3'
            : density === 'editorial'
              ? 'grid-cols-1 md:grid-cols-2 gap-7'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5'
        } pb-12`}
      >
        {illustrationsList.map((item) => {
          const meta = item.unescoMeta!;
          const country = meta.entityId ? atlas.getEntity(meta.entityId) : undefined;
          const tonal = getCountryRegionTonalPalette(meta.entityId || 'EGY');
          const regionTonal = country?.region
            ? getRegionCardTonalStyle(country.region)
            : getRegionCardTonalStyle('Northern Africa');

          return (
            <m.div
              key={item.objectId}
              layout="position"
              role="button"
              tabIndex={0}
              aria-label={e('inspect_site_aria').replace('{site}', meta.site)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onInspectIllustration(item);
                }
              }}
              onClick={() => onInspectIllustration(item)}
              whileHover={
                reducedMotion
                  ? undefined
                  : {
                      y: -4,
                      boxShadow: regionTonal.hoverGlow,
                      borderColor: regionTonal.hoverBorder,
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
              className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-hidden shadow-sm transition-colors flex flex-col justify-between cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 select-none"
            >
              {/* Thumbnail Preview */}
              <div className="aspect-video w-full relative bg-stone-100 dark:bg-stone-950 overflow-hidden">
                <ProgressiveImage
                  src={item.imageUrls[0]}
                  alt={item.title}
                  width={640}
                  height={360}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-black/75 text-amber-300 font-mono text-3xs font-bold backdrop-blur-xs">
                  WHC #{meta.idNumber} · {meta.region}
                </div>
                {meta.danger && (
                  <div className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-rose-600/90 text-white font-mono text-3xs font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span>{tOr('heritage.danger_label', 'In Danger')}</span>
                  </div>
                )}
                {/* Photographer & License Attribution on Thumbnail */}
                <div className="absolute bottom-2.5 right-2.5 z-10 px-2.5 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-amber-300 font-mono text-4xs font-bold flex items-center gap-1.5 border border-white/15 shadow-md">
                  <Camera className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="truncate max-w-[120px] sm:max-w-[160px] text-stone-200">
                    {meta.photographer || 'UNESCO Photobank'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-300 font-bold text-[8.5px]">
                    {meta.license || 'CC BY-SA 3.0 IGO'}
                  </span>
                </div>
                <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="px-3 py-1.5 rounded-xl bg-stone-900/90 text-amber-300 font-mono text-xs font-bold flex items-center gap-1.5 shadow-md">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{tOr('heritage.open_viewer', 'Open in Heritage Viewer')}</span>
                  </span>
                </div>
              </div>

              <div className="density-card-sm p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-3xs uppercase font-mono font-bold px-2.5 py-0.5 rounded-md border ${
                        meta.category === 'Cultural'
                          ? 'bg-amber-50 dark:bg-amber-950/80 border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-300'
                          : meta.category === 'Natural'
                            ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                            : 'bg-cyan-50 dark:bg-cyan-950/80 border-cyan-200 dark:border-cyan-700 text-cyan-800 dark:text-cyan-300'
                      }`}
                    >
                      {meta.category} • {meta.criteriaTxt}
                    </span>
                    <div className="flex items-center gap-1 font-mono text-xs text-stone-600 dark:text-stone-400">
                      <Calendar className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                      <span>{meta.dateInscribed}</span>
                    </div>
                  </div>

                  {meta.danger && (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-800 dark:text-rose-300 text-3xs font-mono font-bold">
                      <AlertTriangle className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
                      <span>
                        {tOr('heritage.danger_label', 'In Danger')} {meta.dangerDates ? `(${meta.dangerDates})` : ''}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5 text-3xs font-mono text-emerald-700 dark:text-emerald-400">
                    <Globe2 className="w-3 h-3 shrink-0" />
                    <span>{deriveSiteBiome(meta)}</span>
                  </div>

                  <h3 className="font-serif font-bold text-base text-stone-900 dark:text-stone-100 leading-snug group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                    {meta.site}
                  </h3>

                  <p className="density-prose density-line-clamp text-xs font-serif text-stone-600 dark:text-stone-400 leading-relaxed line-clamp-3">
                    {meta.shortDescription}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between gap-2">
                  {meta.entityId && country ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCountry(meta.entityId!);
                      }}
                      className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-xl border transition-all cursor-pointer ${tonal.badge.bg} ${tonal.badge.border} ${tonal.badge.text}`}
                    >
                      <CountryFlag entityId={meta.entityId} size="xs" />
                      <span className="truncate max-w-[140px]">{meta.states}</span>
                    </button>
                  ) : (
                    <span className="text-xs font-mono font-semibold text-stone-700 dark:text-stone-300 truncate max-w-[160px]">
                      {meta.states}
                    </span>
                  )}

                  <div className="flex items-center gap-1.5 text-2xs font-mono text-stone-500 truncate max-w-[170px]">
                    {meta.license && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-900/10 dark:bg-amber-400/10 text-amber-900 dark:text-amber-300 text-4xs font-bold border border-amber-900/15 dark:border-amber-400/20">
                        {meta.license}
                      </span>
                    )}
                    <MapPin className="w-3 h-3 text-amber-700 dark:text-amber-400 shrink-0" />
                    <span className="truncate">{meta.location || meta.region}</span>
                  </div>
                </div>
              </div>
            </m.div>
          );
        })}
      </StaggerGrid>
    </div>
  );
};

export default HeritageDirectoryGrid;
