import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  Castle,
  Compass,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Layers,
  Contrast,
  X,
  PanelRightClose,
  PanelRightOpen,
  Wind,
  Play,
  Pause,
} from 'lucide-react';
import { AfricanEmbarkationPort } from '../../data/slaveVoyagesPorts';
import { ViewportZoomControls } from '../common/ViewportZoomControls';
import type { ViewBoxRect } from '../../hooks/usePanZoomViewport';
import { PortsMiniMap } from './PortsMiniMap';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export interface PortsMapToolbarProps {
  activePort: AfricanEmbarkationPort | null;
  currentIndex: number;
  filteredCount: number;
  onClose?: () => void;
  onSwitchToFlowMap?: () => void;
  onPrevPort: () => void;
  onNextPort: () => void;
  zoomPercent: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  isHighContrast: boolean;
  onToggleHighContrast: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  isFilmstripOpen: boolean;
  onToggleFilmstrip: () => void;
  isMetadataOpen: boolean;
  onCloseDossier: () => void;
  onOpenDossier: () => void;
  currentViewBox: ViewBoxRect;
  isTimelinePlaying: boolean;
  onToggleTimelinePlaying: () => void;
  yearRange: [number, number];
  onChangeYearRange: (range: [number, number]) => void;
  showOceanVectors: boolean;
  onToggleOceanVectors: () => void;
  isLegendOpen: boolean;
  onToggleLegend: () => void;
}

const CENTURY_PRESETS: Array<{ label: string; range: [number, number] }> = [
  { label: 'All', range: [1514, 1866] },
  { label: '16th', range: [1514, 1600] },
  { label: '17th', range: [1601, 1700] },
  { label: '18th', range: [1701, 1800] },
  { label: '19th', range: [1801, 1866] },
];

export const PortsMapToolbar: React.FC<PortsMapToolbarProps> = ({
  activePort,
  currentIndex,
  filteredCount,
  onClose,
  onSwitchToFlowMap,
  onPrevPort,
  onNextPort,
  zoomPercent,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  isHighContrast,
  onToggleHighContrast,
  isFullscreen,
  onToggleFullscreen,
  isFilmstripOpen,
  onToggleFilmstrip,
  isMetadataOpen,
  onCloseDossier,
  onOpenDossier,
  currentViewBox,
  isTimelinePlaying,
  onToggleTimelinePlaying,
  yearRange,
  onChangeYearRange,
  showOceanVectors,
  onToggleOceanVectors,
  isLegendOpen,
  onToggleLegend,
}) => {
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  return (
    <header className="w-full shrink-0 z-30 flex flex-col rounded-t-3xl border-b border-stone-200/90 dark:border-stone-800 bg-parchment-muted/98 dark:bg-stone-900/98 backdrop-blur-md shadow-sm">
      {/* Tier 1: Port Context, Quick Stepper, Zoom & Primary Actions */}
      <div className="flex flex-wrap items-center justify-between px-3.5 sm:px-5 py-2.5 gap-2 sm:gap-3">
        <div className="flex items-center gap-2 min-w-0 pr-1">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1 rounded-xl text-xs font-mono font-bold transition-all border border-stone-300 dark:border-stone-700 bg-white/90 dark:bg-stone-800/90 text-stone-700 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white hover:border-amber-600/50 flex items-center gap-1 shadow-2xs cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              title={tOr('slave_trade.ports_back_title', 'Return to Transatlantic Slave Trade Overview')}
            >
              <span>← {tOr('common.back', 'Back')}</span>
              <span className="hidden sm:inline text-stone-600 dark:text-stone-300 font-medium">{tOr('slave_trade.to_overview', 'to Overview')}</span>
            </button>
          )}
          {onSwitchToFlowMap && (
            <button
              type="button"
              onClick={onSwitchToFlowMap}
              className="px-2.5 py-1 rounded-xl text-xs font-mono font-bold transition-all border border-amber-300/80 dark:border-amber-700/70 bg-amber-50/90 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 flex items-center gap-1 shadow-2xs cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
              title={tOr('slave_trade.switch_flow_title', 'Switch directly to Atlantic Geodesic Flow Map')}
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{tOr('slave_trade.flow_map_short', 'Flow Map')}</span>
            </button>
          )}
          {activePort && (
            <div className="px-2 py-0.5 rounded-md bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/15 dark:border-amber-400/20 text-amber-900 dark:text-amber-300 text-3xs font-mono font-bold uppercase tracking-wider shrink-0 flex items-center gap-1.5">
              <Castle className="w-3 h-3 text-amber-700 dark:text-amber-400" aria-hidden="true" />
              <span>{activePort.id.replace('port-', '').toUpperCase()}</span>
            </div>
          )}
          <h2 className="text-xs sm:text-sm md:text-base font-serif font-bold text-stone-900 dark:text-stone-100 truncate">
            {activePort ? activePort.name : tOr('slave_trade.ports_default_title', 'African Embarkation Ports & Coastal Enclaves')}
          </h2>
          {activePort && (
            <span className="hidden md:inline-flex text-2xs font-mono text-stone-500 dark:text-stone-400 shrink-0">
              ({currentIndex + 1} {tOr('common.of_word', 'of')} {filteredCount})
            </span>
          )}
          {filteredCount > 1 && (
            <div className="flex items-center gap-0.5 bg-stone-200/70 dark:bg-stone-800 border border-stone-300/80 dark:border-stone-700/80 rounded-xl p-0.5 ml-1 shrink-0">
              <button
                type="button"
                onClick={onPrevPort}
                className="p-1 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                title={tOr('slave_trade.prev_port_title', 'Previous Port (Alt + ←)')}
                aria-label={tOr('slave_trade.prev_port', 'Previous Port')}
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onNextPort}
                className="p-1 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
                title={tOr('slave_trade.next_port_title', 'Next Port (Alt + →)')}
                aria-label={tOr('slave_trade.next_port', 'Next Port')}
              >
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Right Toolbar Controls */}
        <div role="toolbar" aria-label={tOr('slave_trade.ports_toolbar_aria', 'Cartographic viewer controls')} className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="flex items-center bg-stone-200/70 dark:bg-stone-800 border border-stone-300/80 dark:border-stone-700/80 rounded-xl p-0.5 gap-0.5">
            <ViewportZoomControls
              zoomPercent={zoomPercent}
              onZoomIn={onZoomIn}
              onZoomOut={onZoomOut}
              onResetZoom={onResetZoom}
              resetTitle={_er('ports_tb.reset_title')}
              resetAriaLabel={_er('ports_tb.reset_aria')}
              resetIcon="rotate-cw"
              buttonClassName="p-1.5 rounded-lg hover:bg-stone-300/80 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
              percentClassName="text-2xs font-mono px-1.5 text-stone-700 dark:text-stone-300 select-none font-semibold tabular-nums min-w-[38px] text-center"
              dividerClassName="w-px h-3.5 bg-stone-300 dark:bg-stone-700 mx-0.5"
            />

            <button
              type="button"
              onClick={onToggleHighContrast}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isHighContrast
                  ? 'bg-amber-900 text-amber-50 font-bold dark:bg-amber-500 dark:text-stone-950'
                  : 'hover:bg-stone-300/80 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300'
              }`}
              title={_er('ports_tb.hc_title')}
              aria-label={_er('ports_tb.hc_aria')}
            >
              <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isFullscreen
                  ? 'bg-amber-900 text-amber-50 font-bold dark:bg-amber-500 dark:text-stone-950'
                  : 'hover:bg-stone-300/80 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300'
              }`}
              title={isFullscreen ? tOr('cartography.curtain_exit_fullscreen', 'Exit Fullscreen (F)') : tOr('cartography.curtain_enter_fullscreen', 'Enter Fullscreen (F)')}
              aria-label={_er('ports_tb.fs_aria')}
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleFilmstrip}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
              isFilmstripOpen
                ? 'bg-amber-900 text-amber-50 dark:bg-amber-500/20 dark:text-amber-300 shadow-2xs'
                : 'bg-stone-200/70 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-300/80 border border-stone-300/70 dark:border-stone-700'
            }`}
            title={isFilmstripOpen ? tOr('slave_trade.collapse_ports', 'Collapse Ports Tray') : tOr('slave_trade.open_ports', 'Open Ports Tray')}
          >
            <Castle className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{tOr('slave_trade.ports_short', 'Ports')} ({filteredCount})</span>
          </button>

          <AnimatePresence mode="wait">
            {isMetadataOpen ? (
              <m.button
                key="hide-details-btn"
                type="button"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                onClick={onCloseDossier}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer bg-stone-200/70 hover:bg-stone-300 text-stone-800 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-200 border border-stone-300/70 dark:border-stone-700 shadow-2xs"
                title={tOr('slave_trade.hide_dossier_title', 'Hide Dossier & Reset View')}
              >
                <PanelRightClose className="w-4 h-4 text-amber-800 dark:text-amber-400" aria-hidden="true" />
                <span className="hidden sm:inline">{tOr('slave_trade.hide_dossier', 'Hide Dossier')}</span>
              </m.button>
            ) : (
              <m.button
                key="show-details-btn"
                type="button"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                onClick={onOpenDossier}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer bg-amber-900/10 hover:bg-amber-900/20 text-amber-900 border border-amber-900/25 dark:bg-amber-500/20 dark:text-amber-300 shadow-2xs"
                title={tOr('slave_trade.show_dossier', 'Show Port Dossier')}
              >
                <PanelRightOpen className="w-4 h-4 text-amber-800 dark:text-amber-400" aria-hidden="true" />
                <span className="hidden sm:inline">{tOr('slave_trade.show_dossier', 'Show Dossier')}</span>
              </m.button>
            )}
          </AnimatePresence>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-stone-200/70 hover:bg-red-100 hover:text-red-900 dark:bg-stone-800 dark:hover:bg-red-950/60 dark:hover:text-red-300 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer border border-stone-300/70 dark:border-stone-700"
              title={tOr('common.close_viewer', 'Close Viewer')}
              aria-label={tOr('common.close_viewer', 'Close Viewer')}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Tier 2: Integrated Radar Mini-Map + Timeline Engine & Ocean Vectors */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 sm:px-5 py-2 border-t border-stone-200/80 dark:border-stone-800/80 bg-[#EFE8DC]/60 dark:bg-stone-950/60 text-xs">
        <PortsMiniMap
          currentViewBox={currentViewBox}
          zoomPercent={zoomPercent}
          onResetZoom={onResetZoom}
        />

        {/* Integrated Timeline Animation Engine & Scrubber (1514–1866) */}
        <div className="flex flex-1 items-center gap-2 sm:gap-3 min-w-[280px] max-w-3xl px-3 py-1.5 rounded-xl bg-white/90 dark:bg-stone-900/90 border border-stone-300/80 dark:border-stone-700/80 shadow-2xs">
          <button
            type="button"
            onClick={onToggleTimelinePlaying}
            className="w-7 h-7 rounded-lg bg-amber-900 hover:bg-amber-800 text-amber-50 dark:bg-amber-500 dark:hover:bg-amber-400 dark:text-stone-950 flex items-center justify-center transition-colors cursor-pointer shadow-xs shrink-0"
            title={
              isTimelinePlaying
                ? _er('ports_tb.pause_title')
                : _er('ports_tb.play_title')
            }
            aria-label={isTimelinePlaying ? _er('ports_tb.pause_aria') : _er('ports_tb.play_aria')}
          >
            {isTimelinePlaying ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
            )}
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-serif font-bold text-stone-900 dark:text-stone-100 text-xs tabular-nums">
              {yearRange[0]}–{yearRange[1]}
            </span>
            <span className="text-3xs font-mono font-bold text-amber-800 dark:text-amber-400 hidden sm:inline">
              {_er('ports_tb.ports_count').replace('{count}', String(filteredCount))}
            </span>
          </div>

          <input
            type="range"
            min="1514"
            max="1866"
            value={yearRange[1]}
            onChange={(e) => onChangeYearRange([yearRange[0], Number(e.target.value)])}
            className="flex-1 min-w-[70px] accent-amber-700 dark:accent-amber-400 cursor-pointer h-1.5 bg-stone-200 dark:bg-stone-700 rounded-lg"
            title={_er('ports_tb.slider_title').replace('{year}', String(yearRange[1]))}
            aria-label={_er('ports_tb.slider_aria')}
          />

          <div className="hidden md:flex items-center gap-1 shrink-0">
            {CENTURY_PRESETS.map((b) => (
              <button
                key={b.label}
                type="button"
                onClick={() => onChangeYearRange(b.range)}
                className={`px-2 py-0.5 rounded text-3xs font-mono transition-all cursor-pointer ${
                  yearRange[0] === b.range[0] && yearRange[1] === b.range[1]
                    ? 'bg-amber-900 text-white font-bold dark:bg-amber-500 dark:text-stone-950'
                    : 'text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-800'
                }`}
              >
                {_er(`ports_tb.century_${b.label.toLowerCase()}`)}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Marine Currents & Corridors Toggles */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleOceanVectors}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all border cursor-pointer ${
              showOceanVectors
                ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400 dark:border-sky-600 text-sky-800 dark:text-sky-300 shadow-2xs'
                : 'bg-white/90 dark:bg-stone-900/90 border-stone-300/80 dark:border-stone-700/80 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
            title={_er('ports_tb.currents_title')}
          >
            <Wind
              className={`w-3.5 h-3.5 ${
                showOceanVectors ? 'text-sky-600 dark:text-sky-400 motion-safe:animate-spin-slow' : 'text-stone-400'
              }`}
              aria-hidden="true"
            />
            <span>{tOr('cartography.currents_label', 'Currents')} {showOceanVectors ? tOr('common.on_caps', 'ON') : tOr('common.off_caps', 'OFF')}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLegend}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all border cursor-pointer ${
              isLegendOpen
                ? 'bg-amber-900 text-white dark:bg-amber-500 dark:text-stone-950 border-amber-900 dark:border-amber-500 shadow-2xs'
                : 'bg-white/90 dark:bg-stone-900/90 border-stone-300/80 dark:border-stone-700/80 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
            title={isLegendOpen ? tOr('slave_trade.close_corridors_legend', 'Close 8 Corridors Legend') : tOr('slave_trade.open_corridors_legend', 'Open 8 Corridors Legend')}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{tOr('cartography.drawer_corridors', 'Corridors')}</span>
            {isLegendOpen ? (
              <ChevronUp className="w-3 h-3" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3 h-3" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default PortsMapToolbar;
