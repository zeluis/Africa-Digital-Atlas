import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import { RotateCcw, Compass } from 'lucide-react';
import { triggerHaptic } from '../../utils/mobileHaptics';
import { useOptionalTranslation } from '../../i18n/LanguageContext';
import { DEFAULT_MAP_ZOOM } from './africaMapPresets';

export interface AfricaMapMobileChromeProps {
  showTouchHud: boolean;
  zoomLevel: number;
  panOffset: { x: number; y: number };
  onResetZoom: () => void;
}

export const AfricaMapMobileChrome: React.FC<AfricaMapMobileChromeProps> = ({
  showTouchHud,
  zoomLevel,
  panOffset,
  onResetZoom,
}) => {
  const i18n = useOptionalTranslation();
  const tOr = (key: string, fallback: string) => {
    if (!i18n || i18n.language === 'en') return fallback;
    const translated = i18n.t(key);
    return translated === key ? fallback : translated;
  };

  const isMoved = zoomLevel !== DEFAULT_MAP_ZOOM || panOffset.x !== 0 || panOffset.y !== 0;

  return (
    <>
      {/* Accessible 2-Finger Touch HUD cue */}
      <AnimatePresence>
        {showTouchHud && (
          <m.div
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 py-2 rounded-full bg-zinc-900/95 dark:bg-zinc-100/95 text-white dark:text-zinc-900 text-xs font-mono font-bold shadow-2xl flex items-center gap-2 border border-zinc-700/50 dark:border-zinc-300/50"
            role="status"
            aria-live="polite"
          >
            <Compass className="w-4 h-4 text-amber-400 dark:text-amber-600 motion-safe:animate-spin" />
            <span>{tOr('map.touch_hud_cue', 'Use 2 fingers to zoom & pan')}</span>
          </m.div>
        )}
      </AnimatePresence>

      {/* Thumb-friendly Floating 1-Tap "Recenter / Reset View" Button pinned above mobile bottom nav */}
      <div className="fixed bottom-20 right-4 z-30 lg:hidden">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('medium');
            onResetZoom();
          }}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl shadow-xl transition-all active-tactile cursor-pointer ${
            isMoved
              ? 'bg-amber-700 hover:bg-amber-800 text-white border border-amber-600/80 shadow-amber-600/25'
              : 'bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-zinc-200/90 dark:border-zinc-800/90'
          }`}
          title={tOr('map.recenter_title', 'Recenter and reset map view (100%)')}
          aria-label={tOr('map.recenter_aria', 'Recenter / Reset Map View')}
        >
          <RotateCcw
            className={`w-4 h-4 ${isMoved ? 'text-white' : 'text-zinc-500 dark:text-zinc-400'}`}
          />
          <span className="text-xs font-mono font-bold tracking-tight">
            {tOr('map.recenter', 'Recenter')}
          </span>
          {zoomLevel !== DEFAULT_MAP_ZOOM && (
            <span className="text-3xs font-mono px-1.5 py-0.5 rounded-md bg-black/25 text-white font-bold">
              {Math.round(zoomLevel * 100)}%
            </span>
          )}
        </button>
      </div>
    </>
  );
};
