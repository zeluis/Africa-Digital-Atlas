import React from 'react';
import {
  SlidersHorizontal,
  Columns2,
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Sparkles,
  MapPin,
  BookOpen,
  Compass,
  Link2,
  Unlink2,
  Clock,
  Crosshair,
  Star,
} from 'lucide-react';
import { HistoricalMapPlate } from '../../data/archivalCartographyData';
import { TOPONYM_CONCORDANCE_INDEX } from '../../data/preColonialKingdomsDetailed';
import type { ComparisonMode, BorderVibrancy } from './PreColonialKingdomBeaconsLayer';
import { CurtainChronologyScrubber } from './CurtainChronologyScrubber';
import { ArchivalWorkbenchTabs } from './ArchivalWorkbenchTabs';
import { useOptionalSavedEntities } from '../../contexts/SavedEntitiesContext';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';

export interface CurtainTopBarProps {
  selectedPlate: HistoricalMapPlate;
  showPreColonialKingdoms: boolean;
  onTogglePreColonialKingdoms: () => void;
  isChronologyOpen: boolean;
  onToggleChronologyOpen: () => void;
  selectedChronologyYear: number | null;
  onSelectChronologyYear: (year: number | null) => void;
  dimInactiveKingdoms: boolean;
  onToggleDimInactive: () => void;
  isEntityActiveInChronology: (entityId: string) => boolean;
  showKingdomTerritoryPolygons: boolean;
  onToggleKingdomTerritoryPolygons: () => void;
  showTradeCorridors: boolean;
  onToggleTradeCorridors: () => void;
  activeCommodityFilter: string;
  onChangeCommodityFilter: (commodity: string) => void;
  onOpenConcordanceModal: () => void;
  showToponymPins: boolean;
  onToggleToponymPins: () => void;
  showModernBorders: boolean;
  onToggleModernBorders: () => void;
  comparisonMode: ComparisonMode;
  onChangeComparisonMode: (mode: ComparisonMode) => void;
  isSyncedPanZoom: boolean;
  onToggleSyncPanZoom: () => void;
  zoomLevel: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  activeWorkbenchTab?: 'curtain' | 'streamlines' | 'kingdoms';
  onSelectWorkbenchTab?: (tab: 'curtain' | 'streamlines' | 'kingdoms') => void;
  curtainPosition: number;
  onChangeCurtainPosition: (pos: number) => void;
  opacityLevel: number;
  onChangeOpacityLevel: (opacity: number) => void;
  borderVibrancy: BorderVibrancy;
  onChangeBorderVibrancy: (vibrancy: BorderVibrancy) => void;
}

const COMMODITY_FILTERS = ['all', 'gold', 'salt', 'copper', 'cowries', 'kola', 'ivory'] as const;
const BORDER_VIBRANCY_MODES: BorderVibrancy[] = ['vibrant', 'balanced', 'subdued', 'contrast'];

export const CurtainTopBar: React.FC<CurtainTopBarProps> = ({
  selectedPlate,
  showPreColonialKingdoms,
  onTogglePreColonialKingdoms,
  isChronologyOpen,
  onToggleChronologyOpen,
  selectedChronologyYear,
  onSelectChronologyYear,
  dimInactiveKingdoms,
  onToggleDimInactive,
  isEntityActiveInChronology,
  showKingdomTerritoryPolygons,
  onToggleKingdomTerritoryPolygons,
  showTradeCorridors,
  onToggleTradeCorridors,
  activeCommodityFilter,
  onChangeCommodityFilter,
  onOpenConcordanceModal,
  showToponymPins,
  onToggleToponymPins,
  showModernBorders,
  onToggleModernBorders,
  comparisonMode,
  onChangeComparisonMode,
  isSyncedPanZoom,
  onToggleSyncPanZoom,
  zoomLevel,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  isFullscreen,
  onToggleFullscreen,
  activeWorkbenchTab = 'curtain',
  onSelectWorkbenchTab,
  curtainPosition,
  onChangeCurtainPosition,
  opacityLevel,
  onChangeOpacityLevel,
  borderVibrancy,
  onChangeBorderVibrancy,
}) => {
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const savedCtx = useOptionalSavedEntities();
  const isPlateSaved = savedCtx.isPlateSaved(selectedPlate.id);

  return (
    <header className="w-full shrink-0 border-b border-stone-200/90 dark:border-stone-800/90 bg-parchment/98 dark:bg-stone-950/98 backdrop-blur-md pl-14 sm:pl-16 lg:pl-18 pr-3 sm:pr-4 lg:pr-5 py-2 flex flex-col gap-1.5 z-20 overflow-x-auto no-scrollbar shadow-xs">
      {/* ROW 1: Title, Plate Badge, Layer Toggles, and Zoom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 min-w-0">
        {/* Left: View Title & Active Plate Badge */}
        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 min-w-0 flex-1">
          <h1 className="font-serif font-bold text-xs sm:text-sm md:text-base text-stone-900 dark:text-stone-100 whitespace-nowrap">
            {tOr('cartography.curtain_title', 'Georeferenced Map Curtain')}
          </h1>
          <span className="text-stone-400" aria-hidden="true">·</span>
          <span className="font-mono text-3xs font-bold text-amber-900 dark:text-amber-300 truncate max-w-[260px] sm:max-w-none">
            {selectedPlate.year} · {selectedPlate.shortTitle || selectedPlate.cartographer}
          </span>
          <button
            type="button"
            onClick={() => savedCtx.toggleSavePlate(selectedPlate.id)}
            aria-pressed={isPlateSaved}
            aria-label={isPlateSaved
              ? `${tOr('inspector.remove_saved', 'Remove from Saved Workspace')}: ${selectedPlate.shortTitle || selectedPlate.title}`
              : `${tOr('inspector.save_workspace', 'Pin to Saved Workspace')}: ${selectedPlate.shortTitle || selectedPlate.title}`}
            title={isPlateSaved
              ? tOr('inspector.remove_saved', 'Remove from Saved Workspace')
              : tOr('inspector.save_workspace', 'Pin to Saved Workspace')}
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg border text-3xs font-mono font-bold transition-colors cursor-pointer shrink-0 ${
              isPlateSaved
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-800 dark:text-amber-300'
                : 'bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10 border-parchment-border dark:border-parchment-border-dark text-stone-600 dark:text-stone-300'
            }`}
          >
            <Star className={`w-3 h-3 ${isPlateSaved ? 'fill-amber-500 text-amber-500' : ''}`} aria-hidden="true" />
            <span className="hidden lg:inline">{isPlateSaved ? tOr('explore.saved_label', 'Saved') : tOr('country.save_quick', 'Save')}</span>
          </button>
          <span className="text-3xs font-mono text-stone-500 dark:text-stone-400 hidden 2xl:inline truncate">
            · {e('cart_tb.era_span')}
          </span>
        </div>

        {/* Right: Layer Toggles & Zoom Controls */}
        <div className="flex items-center flex-wrap gap-1 sm:gap-2 shrink-0 text-xs">
          {/* Layer Toggles (Kingdoms & Borders) + Chronology Scrubber Trigger */}
          <div className="flex items-center gap-1 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-parchment-border dark:border-parchment-border-dark">
            <button
              type="button"
              onClick={onTogglePreColonialKingdoms}
              className={`px-2 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                showPreColonialKingdoms
                  ? 'bg-purple-500/20 text-purple-900 dark:text-purple-200 border-purple-500/50 shadow-2xs'
                  : 'bg-transparent text-stone-500 border-transparent opacity-60 line-through'
              }`}
              title={tOr('cartography.tip_kingdoms', 'Toggle Pre-Colonial Kingdoms overlay')}
            >
              <MapPin className="w-3 h-3 text-purple-600 dark:text-purple-400" aria-hidden="true" />
              <span className="hidden sm:inline">{tOr('cartography.curtain_kingdoms', 'Kingdoms')}</span>
            </button>

            {showPreColonialKingdoms && (
              <button
                type="button"
                onClick={onToggleChronologyOpen}
                className={`px-2 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                  isChronologyOpen || selectedChronologyYear !== null
                    ? 'bg-purple-700 text-white border-purple-700 shadow-2xs'
                    : 'bg-transparent text-purple-700 dark:text-purple-300 border-purple-400/40 hover:bg-purple-50 dark:hover:bg-purple-900/30'
                }`}
                title={tOr('cartography.tip_timeline', 'Toggle Chronological Era Scrubber (100–1900 CE)')}
              >
                <Clock className="w-3 h-3" aria-hidden="true" />
                <span className="hidden md:inline">
                  {selectedChronologyYear ? `${selectedChronologyYear} CE` : tOr('cartography.curtain_timeline', 'Timeline')}
                </span>
              </button>
            )}

            {showPreColonialKingdoms && (
              <>
                <button
                  type="button"
                  onClick={onToggleKingdomTerritoryPolygons}
                  className={`px-2 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                    showKingdomTerritoryPolygons
                      ? 'bg-purple-500/20 text-purple-900 dark:text-purple-200 border-purple-500/50 shadow-2xs'
                      : 'bg-transparent text-stone-500 border-transparent opacity-60 line-through'
                  }`}
                  title={tOr('cartography.tip_extents', 'Toggle Pre-Colonial Imperial Extent Polygons')}
                >
                  <Compass className="w-3 h-3 text-purple-600 dark:text-purple-400" aria-hidden="true" />
                  <span className="hidden md:inline">{tOr('cartography.curtain_extents', 'Extents')}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleTradeCorridors}
                  className={`px-2 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                    showTradeCorridors
                      ? 'bg-amber-500/20 text-amber-900 dark:text-amber-200 border-amber-500/50 shadow-2xs'
                      : 'bg-transparent text-stone-500 border-transparent opacity-60 line-through'
                  }`}
                  title={tOr('cartography.tip_trade', 'Toggle Historical Trade Corridors (Gold, Salt, Cowries, Copper, Ivory)')}
                >
                  <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  <span className="hidden md:inline">{tOr('cartography.curtain_trade_corridors', 'Trade Corridors')}</span>
                </button>

                {showTradeCorridors && (
                  <div className="hidden xl:flex items-center gap-0.5 p-0.5 rounded-lg bg-black/5 dark:bg-white/5 border border-parchment-border dark:border-parchment-border-dark text-4xs font-mono">
                    {COMMODITY_FILTERS.map((com) => (
                      <button
                        key={com}
                        type="button"
                        onClick={() => onChangeCommodityFilter(com)}
                        className={`px-1.5 py-0.5 rounded uppercase font-bold transition-all cursor-pointer ${
                          activeCommodityFilter === com
                            ? 'bg-amber-700 text-white shadow-2xs'
                            : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
                        }`}
                        title={e('cart_tb.filter_corridor', { commodity: tOr(`cartography.curtain_com_${com}`, com) })}
                      >
                        {tOr(`cartography.curtain_com_${com}`, com)}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={onOpenConcordanceModal}
                  className="px-2 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border bg-blue-500/15 text-blue-900 dark:text-blue-200 border-blue-500/40 hover:bg-blue-500/25"
                  title={tOr('cartography.tip_concordance', 'Open Toponymic Concordance Index (Antique Names ⇄ Indigenous ⇄ 2026 Nations)')}
                >
                  <BookOpen className="w-3 h-3 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span className="hidden lg:inline">{tOr('cartography.concordance', 'Concordance')}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleToponymPins}
                  className={`px-2 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                    showToponymPins
                      ? 'bg-rose-500/20 text-rose-900 dark:text-rose-200 border-rose-500/50 shadow-2xs font-bold'
                      : 'bg-transparent text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                  title={tOr('cartography.tip_crosshairs', 'Toggle Synchronized Dual-Era Toponym Crosshairs')}
                >
                  <Crosshair className={`w-3 h-3 ${showToponymPins ? 'text-rose-600 dark:text-rose-400' : 'text-stone-500'}`} aria-hidden="true" />
                  <span className="hidden sm:inline">{tOr('cartography.curtain_crosshairs', 'Crosshairs')}</span>
                  <span className="text-4xs font-mono tabular-nums text-rose-800 dark:text-rose-300 font-bold opacity-85">
                    · {TOPONYM_CONCORDANCE_INDEX.length}
                  </span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onToggleModernBorders}
              className={`px-2 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                showModernBorders
                  ? 'bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 border-emerald-500/50 shadow-2xs'
                  : 'bg-transparent text-stone-500 border-transparent opacity-60 line-through'
              }`}
              title={tOr('cartography.tip_borders', 'Toggle Modern 2026 Sovereign Borders')}
            >
              <Layers className="w-3 h-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span className="hidden sm:inline">{tOr('cartography.curtain_borders', 'Borders')}</span>
            </button>
          </div>

          {/* Side-by-Side Pan/Zoom Synchronization Toggle */}
          {comparisonMode === 'sideBySide' && (
            <div className="flex items-center gap-1 p-0.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
              <button
                type="button"
                onClick={onToggleSyncPanZoom}
                className={`px-2 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  isSyncedPanZoom
                    ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-2xs'
                    : 'bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                }`}
                title={
                  isSyncedPanZoom
                    ? tOr('cartography.tip_synced', 'Pan & Zoom is Synchronized between panes (Click to unlock independent pan)')
                    : tOr('cartography.tip_independent', 'Pan & Zoom is Independent (Click to synchronize)')
                }
              >
                {isSyncedPanZoom ? (
                  <Link2 className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Unlink2 className="w-3 h-3 text-stone-400" aria-hidden="true" />
                )}
                <span className="hidden md:inline">{isSyncedPanZoom ? tOr('cartography.curtain_synced', 'Synced') : tOr('cartography.curtain_independent', 'Independent')}</span>
              </button>
            </div>
          )}

          <div className="w-px h-4 bg-parchment-border dark:bg-parchment-border-dark shrink-0 hidden sm:block" />

          {/* Zoom Controls */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-parchment-border dark:border-parchment-border-dark">
            <button
              type="button"
              onClick={onZoomOut}
              aria-label={tOr('map.zoom_out', 'Zoom Out')}
              className="w-6 h-6 rounded-lg flex items-center justify-center text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title={e('cart_tb.zoom_out_title')}
            >
              <ZoomOut className="w-3 h-3" aria-hidden="true" />
            </button>

            <span className="text-3xs font-mono font-bold text-stone-800 dark:text-stone-200 min-w-[2.2rem] text-center font-tabular">
              {Math.round(zoomLevel * 100)}%
            </span>

            <button
              type="button"
              onClick={onZoomIn}
              aria-label={tOr('map.zoom_in', 'Zoom In')}
              className="w-6 h-6 rounded-lg flex items-center justify-center text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title={e('cart_tb.zoom_in_title')}
            >
              <ZoomIn className="w-3 h-3" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onResetZoom}
              aria-label={tOr('cartography.curtain_reset_aria', 'Reset View to 100%')}
              className="w-6 h-6 rounded-lg flex items-center justify-center text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              title={tOr('cartography.tip_reset', 'Reset to 100% Uncropped Full Africa View')}
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? tOr('cartography.curtain_exit_fullscreen', 'Exit Fullscreen') : tOr('cartography.curtain_enter_fullscreen', 'Enter Fullscreen')}
              className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                isFullscreen
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              title={isFullscreen ? e('cart_tb.exit_fs_title') : e('cart_tb.enter_fs_title')}
            >
              {isFullscreen ? (
                <Minimize2 className="w-3 h-3" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ROW 2: Workbench Switcher, Comparison Modes, Slider, and Border Vibrancy */}
      <div className="flex items-center justify-between gap-2 min-w-0 pt-0.5 border-t border-stone-200/60 dark:border-stone-800/60">
        {/* Left: Workbench Switcher */}
        <div className="flex items-center gap-1 shrink-0">
          {onSelectWorkbenchTab && (
            <ArchivalWorkbenchTabs
              activeTab={activeWorkbenchTab}
              onSelectTab={onSelectWorkbenchTab}
              curtainLabel={tOr('cartography.btn_curtain', 'Curtain')}
            />
          )}
        </div>

        {/* Right: Comparison Mode Tabs, Dynamic Slider & Vibrancy */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0 text-xs">
          <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-parchment-border dark:border-parchment-border-dark">
            <button
              type="button"
              onClick={() => onChangeComparisonMode('curtain')}
              className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-3xs font-mono font-bold transition-all cursor-pointer ${
                comparisonMode === 'curtain'
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
              title={tOr('cartography.tip_mode_split', 'Interactive Split Curtain Comparison')}
            >
              <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
              <span>{tOr('cartography.curtain_mode_split', 'Split Curtain')}</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeComparisonMode('opacity')}
              className={`flex items-center gap-1 px-2 py-0.5 rounded-lg text-3xs font-mono font-bold transition-all cursor-pointer ${
                comparisonMode === 'opacity'
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
              title={tOr('cartography.tip_mode_opacity', 'Alpha Opacity Blend Mode')}
            >
              <Layers className="w-3 h-3" aria-hidden="true" />
              <span>{tOr('cartography.curtain_mode_opacity', 'Opacity')}</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeComparisonMode('sideBySide')}
              className={`hidden md:flex items-center gap-1 px-2 py-0.5 rounded-lg text-3xs font-mono font-bold transition-all cursor-pointer ${
                comparisonMode === 'sideBySide'
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
              title={tOr('cartography.tip_mode_side_by_side', 'Dual Side-by-Side Viewport')}
            >
              <Columns2 className="w-3 h-3" aria-hidden="true" />
              <span>{tOr('cartography.curtain_mode_side_by_side', 'Side-by-Side')}</span>
            </button>
          </div>

          {comparisonMode === 'curtain' && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-parchment-border dark:border-parchment-border-dark text-3xs font-mono">
              <input
                type="range"
                min="0"
                max="100"
                value={curtainPosition}
                aria-label={tOr('cartography.curtain_pos_aria', 'Curtain Position Percentage')}
                onChange={(e) => onChangeCurtainPosition(Number(e.target.value))}
                className="w-14 sm:w-20 accent-amber-700 cursor-pointer"
                title={e('cart_tb.curtain_pos_title')}
              />
              <span className="w-7 text-right font-bold text-amber-800 dark:text-amber-300 font-tabular">
                {Math.round(curtainPosition)}%
              </span>
            </div>
          )}

          {comparisonMode === 'opacity' && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-parchment-border dark:border-parchment-border-dark text-3xs font-mono">
              <input
                type="range"
                min="0"
                max="100"
                value={opacityLevel}
                aria-label={tOr('cartography.curtain_opacity_aria', 'Historical Plate Opacity Percentage')}
                onChange={(e) => onChangeOpacityLevel(Number(e.target.value))}
                className="w-14 sm:w-20 accent-amber-700 cursor-pointer"
                title={e('cart_tb.opacity_title')}
              />
              <span className="w-7 text-right font-bold text-amber-800 dark:text-amber-300 font-tabular">
                {Math.round(opacityLevel)}%
              </span>
            </div>
          )}

          {/* 2026 Borders Vibrancy */}
          <div className="hidden xl:flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-parchment-border dark:border-parchment-border-dark">
            {BORDER_VIBRANCY_MODES.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChangeBorderVibrancy(mode)}
                className={`px-1.5 py-0.5 rounded text-4xs font-mono font-bold capitalize transition-all cursor-pointer ${
                  borderVibrancy === mode
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
                }`}
                title={e('cart_tb.vib_title', { mode: tOr(`cartography.curtain_vib_${mode}`, mode) })}
              >
                {tOr(`cartography.curtain_vib_${mode}`, mode)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chronology Scrubber Drawer */}
      <CurtainChronologyScrubber
        isOpen={showPreColonialKingdoms && isChronologyOpen}
        selectedYear={selectedChronologyYear}
        onSelectYear={onSelectChronologyYear}
        dimInactiveKingdoms={dimInactiveKingdoms}
        onToggleDimInactive={onToggleDimInactive}
        isEntityActiveInChronology={isEntityActiveInChronology}
      />
    </header>
  );
};

export default CurtainTopBar;
