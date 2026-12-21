import React from 'react';
import { ZoomIn, ZoomOut, RotateCw, RotateCcw } from 'lucide-react';
import { useTOr } from '../../i18n/LanguageContext';

export interface ViewportZoomControlsProps {
  zoomPercent: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  resetTitle?: string;
  resetAriaLabel?: string;
  resetIcon?: 'rotate-cw' | 'rotate-ccw';
  buttonClassName?: string;
  percentClassName?: string;
  dividerClassName?: string;
  trailing?: React.ReactNode;
}

const DEFAULT_BUTTON_CLASS =
  'p-1.5 rounded-lg hover:bg-stone-200/80 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600';

const DEFAULT_PERCENT_CLASS =
  'text-2xs font-mono px-1.5 text-stone-700 dark:text-stone-300 select-none font-semibold tabular-nums min-w-[38px] text-center';

const DEFAULT_DIVIDER_CLASS = 'w-px h-3.5 bg-stone-300 dark:bg-stone-700 mx-0.5';

/**
 * Shared zoom-in / percentage readout / zoom-out / reset cluster used across
 * heavy cartographic and flow-map viewports.
 */
export const ViewportZoomControls: React.FC<ViewportZoomControlsProps> = ({
  zoomPercent,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  resetTitle,
  resetAriaLabel,
  resetIcon = 'rotate-ccw',
  buttonClassName = DEFAULT_BUTTON_CLASS,
  percentClassName = DEFAULT_PERCENT_CLASS,
  dividerClassName = DEFAULT_DIVIDER_CLASS,
  trailing,
}) => {
  const tOr = useTOr();
  const ResetIcon = resetIcon === 'rotate-cw' ? RotateCw : RotateCcw;
  const zoomInLabel = tOr('map.zoom_in', 'Zoom In');
  const zoomOutLabel = tOr('map.zoom_out', 'Zoom Out');
  const defaultReset = tOr('map.reset_view', 'Reset View');

  return (
    <>
      <button
        type="button"
        onClick={onZoomIn}
        className={buttonClassName}
        title={`${zoomInLabel} (+)`}
        aria-label={zoomInLabel}
      >
        <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
      <span className={percentClassName}>{zoomPercent}%</span>
      <button
        type="button"
        onClick={onZoomOut}
        className={buttonClassName}
        title={`${zoomOutLabel} (-)`}
        aria-label={zoomOutLabel}
      >
        <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
      <div className={dividerClassName} />
      <button
        type="button"
        onClick={onResetZoom}
        className={buttonClassName}
        title={resetTitle ?? `${defaultReset} (0)`}
        aria-label={resetAriaLabel ?? defaultReset}
      >
        <ResetIcon className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
      {trailing}
    </>
  );
};

export default ViewportZoomControls;
