import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  Contrast,
  X,
  Maximize2,
  Minimize2,
  Grid,
  ChevronLeft,
  ChevronRight,
  Star,
} from 'lucide-react';
import { DynamicIcon } from '../DynamicIcon';
import type { SlaveTradeIllustration } from '../../data/slaveTradeIllustrations';

export interface ArchivalViewerHeaderProps {
  illustration: SlaveTradeIllustration;
  illustrationsListLength: number;
  currentIndex: number;
  zoomLevel: number;
  isFullscreen: boolean;
  isHighContrast: boolean;
  canonicalPlateId: string | null;
  isPlateSaved: boolean;
  isThumbnailsOpen: boolean;
  isMetadataOpen: boolean;
  mode: 'modal' | 'embedded' | 'fullscreen';
  onPrevIllustration: () => void;
  onNextIllustration: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleFullscreen: () => void;
  onResetViewport: () => void;
  onToggleContrast: () => void;
  onToggleSavePlate: (plateId: string) => void;
  onOpenModal?: () => void;
  onToggleThumbnails: () => void;
  onSetMetadataOpen: (open: boolean) => void;
  onClose?: () => void;
  tOr: (key: string, fallback: string) => string;
  ed: (key: string) => string;
  e: (key: string) => string;
}

export const ArchivalViewerHeader: React.FC<ArchivalViewerHeaderProps> = ({
  illustration,
  illustrationsListLength,
  currentIndex,
  zoomLevel,
  isFullscreen,
  isHighContrast,
  canonicalPlateId,
  isPlateSaved,
  isThumbnailsOpen,
  isMetadataOpen,
  mode,
  onPrevIllustration,
  onNextIllustration,
  onZoomIn,
  onZoomOut,
  onToggleFullscreen,
  onResetViewport,
  onToggleContrast,
  onToggleSavePlate,
  onOpenModal,
  onToggleThumbnails,
  onSetMetadataOpen,
  onClose,
  tOr,
  ed,
  e,
}) => {
  return (
    <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-stone-200/90 dark:border-stone-800 bg-parchment-muted/90 dark:bg-stone-900/90 backdrop-blur-md shrink-0 z-20">
      <div className="flex items-center gap-3 min-w-0 pr-4">
        <span className="px-2 py-0.5 rounded-md bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/15 dark:border-amber-400/20 text-amber-900 dark:text-amber-300 text-3xs font-mono font-bold uppercase tracking-wider shrink-0">
          {tOr('iconography.plate_prefix', 'Plate')} {illustration.regId}
        </span>
        <h2 className="text-xs sm:text-sm md:text-base font-serif font-bold text-stone-900 dark:text-stone-100 truncate">
          {illustration.title}
        </h2>
        {currentIndex !== -1 && illustrationsListLength > 0 && (
          <span className="hidden md:inline-flex text-2xs font-mono text-stone-700 dark:text-stone-300">
            ({currentIndex + 1} {tOr('common.of_word', 'of')} {illustrationsListLength})
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Previous / Next Quick Stepper */}
        {illustrationsListLength > 1 && (
          <div className="flex items-center gap-0.5 bg-stone-200/70 dark:bg-stone-900 border border-stone-300/80 dark:border-stone-700/80 rounded-xl p-0.5 mr-1">
            <button
              type="button"
              onClick={onPrevIllustration}
              aria-label={ed('cartography.prev_plate')}
              className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
              title={e('prev_plate_tip')}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onNextIllustration}
              aria-label={tOr('iconography.next_plate', 'Next Plate')}
              className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
              title={e('next_plate_tip')}
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Integrated Zoom, Full-Screen, Reset & Contrast Pill */}
        <div className="hidden sm:flex items-center bg-stone-200/70 dark:bg-stone-900 border border-stone-300/80 dark:border-stone-700/80 rounded-xl p-0.5 gap-0.5">
          <button
            type="button"
            onClick={onZoomIn}
            aria-label={tOr('map.zoom_in', 'Zoom In')}
            className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
            title={e('zoom_in_tip')}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <span className="text-2xs font-mono px-1.5 text-stone-700 dark:text-stone-300 select-none font-semibold">
            {Math.round(zoomLevel * 100)}%
          </span>
          <button
            type="button"
            onClick={onZoomOut}
            aria-label={tOr('map.zoom_out', 'Zoom Out')}
            className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
            title={e('zoom_out_tip')}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-3.5 bg-stone-300 dark:bg-white/20 mx-0.5" />

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? e('exit_fullscreen') : e('enter_fullscreen')}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isFullscreen
                ? 'bg-amber-900 text-amber-50 font-bold dark:bg-amber-500 dark:text-stone-950'
                : 'hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300'
            }`}
            title={isFullscreen ? e('exit_fullscreen_tip') : e('enter_fullscreen_tip')}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onResetViewport}
            aria-label={e('reset_viewport')}
            className="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
            title={e('reset_viewport')}
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleContrast}
            aria-label={e('toggle_contrast')}
            aria-pressed={isHighContrast}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              isHighContrast
                ? 'bg-amber-900 text-amber-50 font-bold dark:bg-amber-500 dark:text-stone-950'
                : 'hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300'
            }`}
            title={e('high_contrast_tip')}
          >
            <Contrast className="w-3.5 h-3.5" />
          </button>
        </div>

        {canonicalPlateId && (
          <button
            type="button"
            onClick={() => onToggleSavePlate(canonicalPlateId)}
            aria-pressed={isPlateSaved}
            aria-label={isPlateSaved
              ? `${tOr('inspector.remove_saved', 'Remove from Saved Workspace')}: ${illustration?.title || canonicalPlateId}`
              : `${tOr('inspector.save_workspace', 'Pin to Saved Workspace')}: ${illustration?.title || canonicalPlateId}`}
            title={isPlateSaved
              ? tOr('inspector.remove_saved', 'Remove from Saved Workspace')
              : tOr('inspector.save_workspace', 'Pin to Saved Workspace')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer border ${
              isPlateSaved
                ? 'bg-amber-500/15 border-amber-500/50 text-amber-800 dark:text-amber-300 shadow-2xs'
                : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300/80 border-stone-300/70 dark:border-stone-700'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isPlateSaved ? 'fill-amber-500 text-amber-500' : ''}`} />
            <span className="hidden md:inline">{isPlateSaved ? tOr('explore.saved_label', 'Saved') : tOr('country.save_quick', 'Save')}</span>
          </button>
        )}

        {/* Sleek Unified Pill containing Modal button */}
        {onOpenModal && (
          <div className="flex items-center bg-stone-200/70 dark:bg-stone-900 border border-stone-300/80 dark:border-stone-700/80 rounded-xl p-0.5">
            <button
              type="button"
              onClick={onOpenModal}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer hover:bg-stone-300/80 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300"
              title={e('open_modal_tip')}
            >
              <DynamicIcon icon="carbon:expand-screen" className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" />
              <span className="hidden md:inline">{e('modal_btn')}</span>
            </button>
          </div>
        )}

        {/* Toggle Thumbnails Strip */}
        {illustrationsListLength > 0 && (
          <button
            type="button"
            onClick={onToggleThumbnails}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
              isThumbnailsOpen
                ? 'bg-amber-900 text-amber-50 dark:bg-amber-500/20 dark:text-amber-300 shadow-2xs'
                : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300/80 border border-stone-300/70 dark:border-stone-700'
            }`}
            title={e('toggle_filmstrip')}
          >
            <Grid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{e('filmstrip_count').replace('{count}', String(illustrationsListLength))}</span>
          </button>
        )}

        {/* Collapsible Metadata Drawer Toggle with spring pop-up animation */}
        <AnimatePresence mode="wait">
          {isMetadataOpen ? (
            <m.button
              key="hide-details-btn"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              onClick={() => onSetMetadataOpen(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer bg-stone-200/70 hover:bg-stone-300 text-stone-800 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-200 border border-stone-300/70 dark:border-stone-700 shadow-2xs"
              title={e('hide_details_tip')}
            >
              <DynamicIcon icon="codicon:layout-sidebar-right-off" className="w-4 h-4 text-amber-800 dark:text-amber-400" />
              <span className="hidden sm:inline">{e('hide_details')}</span>
            </m.button>
          ) : (
            <m.button
              key="show-details-btn"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              onClick={() => onSetMetadataOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer bg-amber-900/10 hover:bg-amber-900/20 text-amber-900 border border-amber-900/25 dark:bg-amber-500/20 dark:text-amber-300 shadow-2xs"
              title={e('show_details_tip')}
            >
              <DynamicIcon icon="codicon:layout-sidebar-right" className="w-4 h-4 text-amber-800 dark:text-amber-400" />
              <span className="hidden sm:inline">{e('show_details')}</span>
            </m.button>
          )}
        </AnimatePresence>

        {mode === 'modal' && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-200/70 hover:bg-red-100 hover:text-red-900 dark:bg-stone-800 dark:hover:bg-red-950/60 dark:hover:text-red-300 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer border border-stone-300/70 dark:border-stone-700"
            aria-label={e('close_aria')}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ArchivalViewerHeader;
