import React from 'react';
import { m } from 'motion/react';
import { ArrowRight, Crown, Sparkles } from 'lucide-react';
import { StaggerGrid, SPRING_SNAPPY, SPRING_TACTILE } from '../../utils/motion';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import {
  PRE_COLONIAL_ENTITIES,
  type PreColonialEntity,
} from '../../data/archivalCartographyData';

export interface PreColonialKingdomsGridProps {
  highlightedKingdomId?: string | null;
  reducedMotion: boolean;
  onOpenArtifact: (entity: PreColonialEntity) => void;
  onOpenDynasty: (entity: PreColonialEntity) => void;
  onOpenOnCurtain: (entity: PreColonialEntity) => void;
}

export const PreColonialKingdomsGrid: React.FC<PreColonialKingdomsGridProps> = ({
  highlightedKingdomId,
  reducedMotion,
  onOpenArtifact,
  onOpenDynasty,
  onOpenOnCurtain,
}) => {
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');

  return (
    <StaggerGrid
      role="region"
      aria-label={tOr('cartography.kingdoms_grid_aria', 'Pre-Colonial Kingdoms and Polities Grid')}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 text-left"
    >
      {PRE_COLONIAL_ENTITIES.map((entity) => (
        <m.div
          key={entity.id}
          layout="position"
          whileHover={
            reducedMotion
              ? undefined
              : {
                  y: -4,
                  boxShadow: `0 12px 28px -6px ${entity.color}35`,
                  borderColor: `${entity.color}70`,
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
          className={`p-5 rounded-3xl bg-white dark:bg-stone-900 border shadow-xs transition-colors flex flex-col justify-between space-y-4 group select-none ${
            highlightedKingdomId === entity.id
              ? 'border-purple-500 ring-2 ring-purple-500/60 dark:border-purple-400'
              : 'border-stone-200 dark:border-stone-800'
          }`}
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2 text-2xs">
              <span className="inline-flex items-center gap-1.5 font-sans font-bold text-stone-800 dark:text-stone-200">
                <svg viewBox="0 0 8 8" className="w-2 h-2 shrink-0" aria-hidden="true">
                  <circle cx="4" cy="4" r="4" fill={entity.color} />
                </svg>
                <span className="truncate max-w-[140px]">{entity.regionBadge}</span>
              </span>

              <span className="text-3xs font-mono font-bold text-stone-600 dark:text-stone-400 shrink-0 text-right">
                {entity.period}
              </span>
            </div>

            <div>
              <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100 group-hover:text-purple-700 dark:group-hover:text-purple-400 transition-colors leading-snug">
                {entity.name}
              </h3>
            </div>

            <p className="font-sans text-xs sm:text-[13px] leading-relaxed text-stone-700 dark:text-stone-300 font-normal">
              {entity.significance}
            </p>
          </div>

          <div className="space-y-2.5 pt-3.5 border-t border-stone-100 dark:border-stone-800 font-sans text-xs">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-stone-500 dark:text-stone-400 shrink-0 font-medium">{tOr('cartography.historical_capital', 'Historical Capital:')}</span>
              <span className="font-semibold text-stone-900 dark:text-stone-100 text-right truncate">
                {entity.capital}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-stone-500 dark:text-stone-400 shrink-0 font-medium">{tOr('cartography.trade_specialties', 'Trade Specialties:')}</span>
              <span className="font-semibold text-stone-900 dark:text-stone-100 text-right truncate">
                {entity.tradeSpecialty}
              </span>
            </div>
            <div className="pt-1">
              <span className="text-stone-500 dark:text-stone-400 block text-3xs uppercase font-mono font-bold">
                {tOr('cartography.modern_footprint', 'Modern Territorial Footprint:')}
              </span>
              <span className="text-purple-700 dark:text-purple-300 font-semibold leading-tight block mt-0.5">
                {entity.modernCountries.join(', ')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 mt-2">
              <button
                type="button"
                onClick={() => onOpenArtifact(entity)}
                className="py-2 px-2 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-900 dark:text-purple-200 border border-purple-500/30 text-3xs font-mono font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-2xs"
                title={ed('cartography.inspect_artifacts_title', 'Inspect {name} 3D Material Culture Artifacts', { name: entity.name })}
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                <span>{tOr('cartography.btn_3d_artifact', '3D Artifact')}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenDynasty(entity)}
                className="py-2 px-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-900 dark:text-amber-200 border border-amber-500/30 text-3xs font-mono font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-2xs"
                title={ed('cartography.inspect_dynasty_title', 'Inspect {name} Dynastic Succession & Queen Mothers', { name: entity.name })}
              >
                <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{tOr('cartography.btn_dynasty', 'Dynasty')}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenOnCurtain(entity)}
                className="py-2 px-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 border border-stone-300/80 dark:border-stone-700 text-3xs font-sans font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer shadow-2xs"
                title={ed('cartography.view_curtain_title', 'View {name} on Map Curtain', { name: entity.name })}
              >
                <span>{tOr('cartography.btn_curtain', 'Curtain')}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          </div>
        </m.div>
      ))}
    </StaggerGrid>
  );
};

export default PreColonialKingdomsGrid;
