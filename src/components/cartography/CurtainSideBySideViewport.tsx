import React from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  Link2,
  Unlink2,
} from 'lucide-react';
import type { HistoricalMapPlate, PreColonialEntity } from '../../data/archivalCartographyData';
import type { AfricanRegion } from '../../data/types';
import type { TradeCorridorPath } from '../../data/preColonialKingdomsDetailed';
import type { useAfricaFinalMap } from '../../utils/svgMapLoader';
import { AFRICA_FINAL_VIEWBOX, AFRICA_FINAL_TRANSFORM } from '../../data/africaFinalGeometry';
import { AfricaMapFinalLayer } from '../AfricaMapFinalLayer';
import { AntiquePlateCanvas } from './AntiquePlateCanvas';
import { TradeCorridorVectorLayer } from './TradeCorridorParticleCanvas';
import { PreColonialKingdomBeaconsLayer, type BorderVibrancy } from './PreColonialKingdomBeaconsLayer';

export interface CurtainSideBySideViewportProps {
  selectedPlate: HistoricalMapPlate;
  mapData: ReturnType<typeof useAfricaFinalMap>['mapData'];
  borderVibrancy: BorderVibrancy;
  isSyncedPanZoom: boolean;
  onToggleSyncPanZoom: () => void;
  zoomLevel: number;
  plateZoom: number;
  vectorZoom: number;
  panOffset: { x: number; y: number };
  platePanOffset: { x: number; y: number };
  vectorPanOffset: { x: number; y: number };
  platePaneRef?: React.RefObject<HTMLDivElement | null>;
  vectorPaneRef?: React.RefObject<HTMLDivElement | null>;
  onSyncMouseDown?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onSyncMouseMove?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onSyncMouseUp?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onPlateMouseDown?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onPlateMouseMove?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onPlateMouseUp?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onVectorMouseDown?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onVectorMouseMove?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onVectorMouseUp?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onZoomPane: (target: 'both' | 'plate' | 'vector', delta: number) => void;
  onResetPane: (target: 'both' | 'plate' | 'vector') => void;
  onNudgePan: (dx: number, dy: number, target?: 'both' | 'plate' | 'vector') => void;
  showGraticules: boolean;
  getCountryFill: (country: { id: string; unRegion: AfricanRegion; originalColor?: string; name?: string }) => string;
  showPreColonialKingdoms: boolean;
  preColonialEntities: PreColonialEntity[];
  selectedEntityId: string | null;
  hoveredEntityId: string | null;
  selectedTradeCorridorId: string | null;
  selectedTradeCorridorKingdomId: string | null;
  hoveredTradeCorridorId: string | null;
  dimInactiveKingdoms: boolean;
  isEntityActiveInChronology: (entityId: string) => boolean;
  onFocusEntity: (entity: PreColonialEntity) => void;
  onSelectPreColonialEntity?: (entity: PreColonialEntity) => void;
  onHoverEntity: (entity: PreColonialEntity | null) => void;
  showTradeCorridors: boolean;
  onFocusTradeCorridor: (corridor: TradeCorridorPath) => void;
  onHoverTradeCorridor: (corridor: TradeCorridorPath | null) => void;
  selectedChronologyYear: number | null;
  activeCommodityFilter: string;
}

export const CurtainSideBySideViewport: React.FC<CurtainSideBySideViewportProps> = ({
  selectedPlate,
  mapData,
  borderVibrancy,
  isSyncedPanZoom,
  onToggleSyncPanZoom,
  zoomLevel,
  plateZoom,
  vectorZoom,
  panOffset,
  platePanOffset,
  vectorPanOffset,
  platePaneRef,
  vectorPaneRef,
  onSyncMouseDown,
  onSyncMouseMove,
  onSyncMouseUp,
  onPlateMouseDown,
  onPlateMouseMove,
  onPlateMouseUp,
  onVectorMouseDown,
  onVectorMouseMove,
  onVectorMouseUp,
  onZoomPane,
  onResetPane,
  onNudgePan,
  showGraticules,
  getCountryFill,
  showPreColonialKingdoms,
  preColonialEntities,
  selectedEntityId,
  hoveredEntityId,
  selectedTradeCorridorId,
  selectedTradeCorridorKingdomId,
  hoveredTradeCorridorId,
  dimInactiveKingdoms,
  isEntityActiveInChronology,
  onFocusEntity,
  onSelectPreColonialEntity,
  onHoverEntity,
  showTradeCorridors,
  onFocusTradeCorridor,
  onHoverTradeCorridor,
  selectedChronologyYear,
  activeCommodityFilter,
}) => {
  return (
    <div
      className="w-full h-full grid grid-cols-1 lg:grid-cols-2 gap-3 p-2 sm:p-3 relative overflow-hidden"
      onMouseDown={isSyncedPanZoom ? onSyncMouseDown : undefined}
      onMouseMove={isSyncedPanZoom ? onSyncMouseMove : undefined}
      onMouseUp={isSyncedPanZoom ? onSyncMouseUp : undefined}
      onMouseLeave={isSyncedPanZoom ? onSyncMouseUp : undefined}
    >
      {/* Historical Plate Pane */}
      <div
        ref={platePaneRef}
        className="relative rounded-2xl overflow-hidden border border-stone-300 dark:border-stone-800 bg-parchment-muted dark:bg-stone-900 flex flex-col shadow-xs select-none touch-none cursor-grab active:cursor-grabbing group"
        onMouseDown={!isSyncedPanZoom ? onPlateMouseDown : undefined}
        onMouseMove={!isSyncedPanZoom ? onPlateMouseMove : undefined}
        onMouseUp={!isSyncedPanZoom ? onPlateMouseUp : undefined}
        onMouseLeave={!isSyncedPanZoom ? onPlateMouseUp : undefined}
        onDoubleClick={(e) => {
          if ((e.target as Element | null)?.closest?.('[data-pan-ignore="true"], button')) return;
          e.stopPropagation();
          onZoomPane('plate', 0.25);
        }}
      >
        <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-2 max-w-[calc(100%-170px)] pointer-events-none">
          <div className="px-2.5 py-0.5 rounded-md bg-stone-900/85 text-amber-300 font-mono text-3xs font-bold backdrop-blur-md border border-amber-500/30 truncate shadow-xs">
            {selectedPlate.year} · {selectedPlate.shortTitle || selectedPlate.cartographer}
          </div>
        </div>

        <div
          data-pan-ignore="true"
          className="absolute top-2.5 right-2.5 z-20 flex items-center gap-0.5 bg-stone-900/90 text-white rounded-xl p-0.5 border border-white/20 backdrop-blur-md shadow-md"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onZoomPane('plate', -0.2)}
            className="p-1 rounded-lg hover:bg-white/20 text-stone-200 hover:text-white transition-colors cursor-pointer"
            title={isSyncedPanZoom ? 'Zoom Out Both Viewports' : 'Zoom Out Historical Plate'}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-4xs font-bold px-1.5 min-w-[2.6rem] text-center font-tabular text-amber-300">
            {Math.round((isSyncedPanZoom ? zoomLevel : plateZoom) * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onZoomPane('plate', 0.2)}
            className="p-1 rounded-lg hover:bg-white/20 text-stone-200 hover:text-white transition-colors cursor-pointer"
            title={isSyncedPanZoom ? 'Zoom In Both Viewports' : 'Zoom In Historical Plate'}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onResetPane('plate')}
            className="p-1 rounded-lg hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
            title={isSyncedPanZoom ? 'Reset Both to 100%' : 'Reset Historical Plate to 100%'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="w-full h-full flex items-center justify-center p-2 overflow-hidden pointer-events-none">
          <div
            className="w-full h-full flex items-center justify-center transition-transform duration-75 origin-center pointer-events-none"
            style={{
              transform: `scale(${isSyncedPanZoom ? zoomLevel : plateZoom}) translate(${(isSyncedPanZoom ? panOffset.x : platePanOffset.x) / (isSyncedPanZoom ? zoomLevel : plateZoom)}px, ${(isSyncedPanZoom ? panOffset.y : platePanOffset.y) / (isSyncedPanZoom ? zoomLevel : plateZoom)}px)`,
            }}
          >
            <AntiquePlateCanvas plate={selectedPlate} className="w-full h-full max-h-[78vh] rounded-xl object-contain pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Contemporary Sovereign Vector Pane */}
      <div
        ref={vectorPaneRef}
        className="relative rounded-2xl overflow-hidden border border-stone-300 dark:border-stone-800 bg-parchment dark:bg-stone-950 flex flex-col items-center justify-center p-2 shadow-xs select-none touch-none cursor-grab active:cursor-grabbing group"
        onMouseDown={!isSyncedPanZoom ? onVectorMouseDown : undefined}
        onMouseMove={!isSyncedPanZoom ? onVectorMouseMove : undefined}
        onMouseUp={!isSyncedPanZoom ? onVectorMouseUp : undefined}
        onMouseLeave={!isSyncedPanZoom ? onVectorMouseUp : undefined}
        onDoubleClick={(e) => {
          if ((e.target as Element | null)?.closest?.('[data-pan-ignore="true"], button')) return;
          e.stopPropagation();
          onZoomPane('vector', 0.25);
        }}
      >
        <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-2 max-w-[calc(100%-170px)] pointer-events-none">
          <div className="px-2.5 py-0.5 rounded-md bg-emerald-950/85 text-emerald-300 font-mono text-3xs font-bold backdrop-blur-md border border-emerald-500/30 truncate shadow-xs">
            2026 Sovereign Map (54 Nations)
          </div>
        </div>

        <div
          data-pan-ignore="true"
          className="absolute top-2.5 right-2.5 z-20 flex items-center gap-0.5 bg-stone-900/90 text-white rounded-xl p-0.5 border border-white/20 backdrop-blur-md shadow-md"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => onZoomPane('vector', -0.2)}
            className="p-1 rounded-lg hover:bg-white/20 text-stone-200 hover:text-white transition-colors cursor-pointer"
            title={isSyncedPanZoom ? 'Zoom Out Both Viewports' : 'Zoom Out Contemporary Map'}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-4xs font-bold px-1.5 min-w-[2.6rem] text-center font-tabular text-emerald-300">
            {Math.round((isSyncedPanZoom ? zoomLevel : vectorZoom) * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onZoomPane('vector', 0.2)}
            className="p-1 rounded-lg hover:bg-white/20 text-stone-200 hover:text-white transition-colors cursor-pointer"
            title={isSyncedPanZoom ? 'Zoom In Both Viewports' : 'Zoom In Contemporary Map'}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onResetPane('vector')}
            className="p-1 rounded-lg hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
            title={isSyncedPanZoom ? 'Reset Both to 100%' : 'Reset Contemporary Map to 100%'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="w-full h-full flex items-center justify-center overflow-hidden pointer-events-none">
          <div
            className="w-full h-full flex items-center justify-center transition-transform duration-75 origin-center pointer-events-none"
            style={{
              transform: `scale(${isSyncedPanZoom ? zoomLevel : vectorZoom}) translate(${(isSyncedPanZoom ? panOffset.x : vectorPanOffset.x) / (isSyncedPanZoom ? zoomLevel : vectorZoom)}px, ${(isSyncedPanZoom ? panOffset.y : vectorPanOffset.y) / (isSyncedPanZoom ? zoomLevel : vectorZoom)}px)`,
            }}
          >
            <svg
              viewBox={AFRICA_FINAL_VIEWBOX}
              className="w-full h-full max-w-[92vw] max-h-[78vh] select-none"
              preserveAspectRatio="xMidYMid meet"
            >
              <g key={`side-by-side-vibrancy-${borderVibrancy}`} opacity={0.92}>
                <AfricaMapFinalLayer
                  mapData={mapData}
                  selectedEntityId={null}
                  activeTooltipEntityId={null}
                  hoveredEntityId={null}
                  hoveredAdmin1={null}
                  showAdmin1Borders={borderVibrancy === 'contrast' || borderVibrancy === 'vibrant'}
                  showGraticuleAndCompass={showGraticules}
                  showThematicOverlays={false}
                  showPowerPlants={false}
                  showProtectedAreas={false}
                  visibleRegions={new Set(['Northern Africa', 'Western Africa', 'Central Africa', 'Eastern Africa', 'Southern Africa'])}
                  activeRegionFilter="All"
                  getCountryFill={getCountryFill}
                  handleCountryHover={() => {}}
                  handleCountryLeave={() => {}}
                  handleCountryClick={() => {}}
                  setHoveredAdmin1={() => {}}
                />
              </g>

              {showPreColonialKingdoms && (
                <PreColonialKingdomBeaconsLayer
                  id="preColonialKingdomBeaconsSideBySide"
                  keyPrefix="svg-beacon-sbs"
                  variant="compact"
                  entities={preColonialEntities}
                  selectedEntityId={selectedEntityId}
                  hoveredEntityId={hoveredEntityId}
                  selectedTradeCorridorKingdomId={selectedTradeCorridorKingdomId}
                  dimInactiveKingdoms={dimInactiveKingdoms}
                  isEntityActiveInChronology={isEntityActiveInChronology}
                  onSelectEntity={(entity) => {
                    onFocusEntity(entity);
                    if (onSelectPreColonialEntity) onSelectPreColonialEntity(entity);
                  }}
                  onHoverEntity={onHoverEntity}
                />
              )}

              {showTradeCorridors && (
                <g id="preColonialTradeCorridorsSideBySide" transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-auto">
                  <TradeCorridorVectorLayer
                    selectedCorridorId={selectedTradeCorridorId}
                    selectedKingdomId={selectedEntityId}
                    hoveredCorridorId={hoveredTradeCorridorId}
                    onSelectCorridor={onFocusTradeCorridor}
                    onHoverCorridor={onHoverTradeCorridor}
                    activeCentury={selectedChronologyYear ? Math.ceil(selectedChronologyYear / 100) : null}
                    activeCommodityFilter={activeCommodityFilter}
                    showLabels={(isSyncedPanZoom ? zoomLevel : vectorZoom) >= 1.25}
                  />
                </g>
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Floating Synchronized Navigation & Directional Pan Toolbar */}
      <div
        data-pan-ignore="true"
        className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-stone-900/90 text-white border border-white/20 backdrop-blur-md shadow-xl text-2xs font-mono"
      >
        <button
          type="button"
          onClick={onToggleSyncPanZoom}
          className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg font-bold transition-all cursor-pointer ${
            isSyncedPanZoom
              ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs'
              : 'bg-white/10 text-stone-300 hover:text-white'
          }`}
          title={isSyncedPanZoom ? 'Pan & Zoom is Synchronized between panes (Click to unlock independent pan)' : 'Pan & Zoom is Independent (Click to synchronize)'}
        >
          {isSyncedPanZoom ? <Link2 className="w-3.5 h-3.5" /> : <Unlink2 className="w-3.5 h-3.5 text-stone-400" />}
          <span>{isSyncedPanZoom ? 'Pan & Zoom Synced' : 'Independent'}</span>
        </button>

        <div className="w-px h-4 bg-white/20 shrink-0" />

        <div className="flex items-center gap-0.5" title="Directional Pan Nudge">
          <button
            type="button"
            onClick={() => onNudgePan(60, 0)}
            className="p-1 rounded-md hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
            title="Pan Left"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNudgePan(0, 60)}
            className="p-1 rounded-md hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
            title="Pan Up"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNudgePan(0, -60)}
            className="p-1 rounded-md hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
            title="Pan Down"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNudgePan(-60, 0)}
            className="p-1 rounded-md hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
            title="Pan Right"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="w-px h-4 bg-white/20 shrink-0" />

        <button
          type="button"
          onClick={() => onResetPane('both')}
          className="flex items-center gap-1 px-2 py-0.5 rounded-lg hover:bg-white/20 text-stone-300 hover:text-white transition-colors cursor-pointer"
          title="Reset Both Viewports to 100%"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">Reset Both</span>
        </button>
      </div>
    </div>
  );
};

export default CurtainSideBySideViewport;
