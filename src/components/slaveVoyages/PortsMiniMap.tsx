import React from 'react';
import { AfricaVectorContinent } from '../common/AfricaVectorContinent';
import type { ViewBoxRect } from '../../hooks/usePanZoomViewport';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface PortsMiniMapProps {
  currentViewBox: ViewBoxRect;
  zoomPercent: number;
  onResetZoom: () => void;
}

export const PortsMiniMap: React.FC<PortsMiniMapProps> = ({
  currentViewBox,
  zoomPercent,
  onResetZoom,
}) => {
  const _er = useLocaleNamespace('editorial');
  return (
    <div className="flex items-center gap-2 shrink-0">
      <button
        type="button"
        onClick={onResetZoom}
        className="group relative flex items-center justify-center w-28 sm:w-32 h-10 sm:h-11 rounded-xl bg-white/90 dark:bg-stone-900/90 border border-stone-300 dark:border-stone-700 hover:border-amber-600 dark:hover:border-amber-500 transition-all overflow-hidden shadow-2xs cursor-pointer p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        title={_er('ports_mm.tip')}
        aria-label={_er('ports_mm.aria').replace('{pct}', String(zoomPercent))}
      >
        <div className="w-full h-full relative overflow-hidden rounded-lg bg-stone-100/90 dark:bg-stone-950/90 flex items-center justify-center">
          <svg viewBox="0 0 5796 5867" className="w-full h-full object-contain">
            <g opacity={0.48}>
              <AfricaVectorContinent mode="silhouette" theme="monochrome" strokeWidth={2} />
            </g>
            <rect
              x={Math.max(0, Math.min(5796, currentViewBox.x))}
              y={Math.max(0, Math.min(5867, currentViewBox.y))}
              width={Math.min(5796, Math.max(200, currentViewBox.w))}
              height={Math.min(5867, Math.max(200, currentViewBox.h))}
              fill="rgba(245, 158, 11, 0.24)"
              stroke="#d97706"
              strokeWidth={180}
              rx={120}
            />
          </svg>
        </div>
        <div className="absolute bottom-0.5 right-1 flex items-center gap-1 text-[8px] font-mono font-bold uppercase tracking-widest text-stone-600 dark:text-stone-400 group-hover:text-amber-800 dark:group-hover:text-amber-400 bg-white/85 dark:bg-stone-900/85 px-1 rounded">
          <span>RADAR</span>
          <span aria-hidden="true">·</span>
          <span>{zoomPercent}%</span>
        </div>
      </button>
    </div>
  );
};

export default PortsMiniMap;
