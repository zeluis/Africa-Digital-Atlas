import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import { SlidersHorizontal } from 'lucide-react';
import { AfricaMapFinalLayer } from '../AfricaMapFinalLayer';
import { AfricanRegion } from '../../data/types';
import { ALL_AFRICAN_REGIONS_SET } from '../../utils/countryClassification';
import { AFRICA_FINAL_VIEWBOX, AFRICA_FINAL_TRANSFORM, type AfricaFinalCountryPath } from '../../data/africaFinalGeometry';
import {
  HistoricalMapPlate,
  PreColonialEntity,
  PRE_COLONIAL_ENTITIES,
} from '../../data/archivalCartographyData';
import {
  DETAILED_KINGDOMS_DATA,
  ToponymConcordanceItem,
  TradeCorridorPath,
} from '../../data/preColonialKingdomsDetailed';
import { AntiquePlateCanvas } from './AntiquePlateCanvas';
import { TradeCorridorVectorLayer } from './TradeCorridorParticleCanvas';
import {
  PreColonialKingdomBeaconsLayer,
  type ComparisonMode,
  type BorderVibrancy,
} from './PreColonialKingdomBeaconsLayer';
import {
  CurtainToponymCrosshairsSvg,
  CurtainToponymPlacard,
} from './CurtainToponymLayer';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface CurtainLayeredViewportProps {
  mapData: Record<string, AfricaFinalCountryPath> | undefined;
  selectedPlate: HistoricalMapPlate;
  comparisonMode: ComparisonMode;
  curtainPosition: number;
  opacityLevel: number;
  borderVibrancy: BorderVibrancy;
  zoomLevel: number;
  panOffset: { x: number; y: number };
  showModernBorders: boolean;
  showGraticules: boolean;
  showPreColonialKingdoms: boolean;
  showKingdomTerritoryPolygons: boolean;
  showTradeCorridors: boolean;
  showToponymPins: boolean;
  activeCommodityFilter: string;
  selectedChronologyYear: number | null;
  dimInactiveKingdoms: boolean;
  selectedEntity: PreColonialEntity | null;
  hoveredEntity: PreColonialEntity | null;
  selectedTradeCorridor: TradeCorridorPath | null;
  hoveredTradeCorridor: TradeCorridorPath | null;
  selectedToponymPin: ToponymConcordanceItem | null;
  isCurtainOrControlTarget: (target: EventTarget | null) => boolean;
  isEntityActiveInChronology: (entityId: string) => boolean;
  getCountryFill: (country: { id: string; unRegion: AfricanRegion; originalColor?: string; name?: string }) => string;
  onMouseDown: React.MouseEventHandler<HTMLDivElement>;
  onMouseMove: React.MouseEventHandler<HTMLDivElement>;
  onMouseUp: React.MouseEventHandler<HTMLDivElement>;
  onZoomInStep: () => void;
  onFocusEntity: (entity: PreColonialEntity) => void;
  onSelectPreColonialEntity?: (entity: PreColonialEntity) => void;
  onHoverEntity: (entity: PreColonialEntity | null) => void;
  onFocusTradeCorridor: (corridor: TradeCorridorPath) => void;
  onHoverTradeCorridor: (corridor: TradeCorridorPath | null) => void;
  onSelectToponymPin: (pin: ToponymConcordanceItem | null) => void;
  onOpenConcordance: (antiqueName: string) => void;
  onMouseDownCurtain: React.MouseEventHandler<HTMLDivElement>;
  onTouchStartCurtain: React.TouchEventHandler<HTMLDivElement>;
  onTouchMoveCurtain: React.TouchEventHandler<HTMLDivElement>;
  onCurtainKeyDown: React.KeyboardEventHandler<HTMLDivElement>;
}

export const CurtainLayeredViewport: React.FC<CurtainLayeredViewportProps> = ({
  mapData,
  selectedPlate,
  comparisonMode,
  curtainPosition,
  opacityLevel,
  borderVibrancy,
  zoomLevel,
  panOffset,
  showModernBorders,
  showGraticules,
  showPreColonialKingdoms,
  showKingdomTerritoryPolygons,
  showTradeCorridors,
  showToponymPins,
  activeCommodityFilter,
  selectedChronologyYear,
  dimInactiveKingdoms,
  selectedEntity,
  hoveredEntity,
  selectedTradeCorridor,
  hoveredTradeCorridor,
  selectedToponymPin,
  isCurtainOrControlTarget,
  isEntityActiveInChronology,
  getCountryFill,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onZoomInStep,
  onFocusEntity,
  onSelectPreColonialEntity,
  onHoverEntity,
  onFocusTradeCorridor,
  onHoverTradeCorridor,
  onSelectToponymPin,
  onOpenConcordance,
  onMouseDownCurtain,
  onTouchStartCurtain,
  onTouchMoveCurtain,
  onCurtainKeyDown,
}) => {
  const e = useLocaleNamespace('editorial');
  return (
    <div
      className="w-full h-full flex items-center justify-center transition-transform duration-75 origin-center select-none touch-none cursor-grab active:cursor-grabbing"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onDoubleClick={(e) => {
        if (isCurtainOrControlTarget(e.target)) return;
        e.stopPropagation();
        onZoomInStep();
      }}
      style={{
        transform: `scale(${zoomLevel}) translate(${panOffset.x / zoomLevel}px, ${panOffset.y / zoomLevel}px)`
      }}
    >
      {/* 1. Underlying Modern 2026 Sovereign Vector Map (Base Layer) */}
      {showModernBorders && (
        <div className="absolute inset-0 flex items-center justify-center p-2 sm:p-4 pointer-events-none">
          <svg
            viewBox={AFRICA_FINAL_VIEWBOX}
            className="w-full h-full max-w-[92vw] max-h-[calc(100vh-140px)] select-none pointer-events-auto"
            preserveAspectRatio="xMidYMid meet"
          >
            <g
              key={`curtain-vibrancy-${borderVibrancy}`}
              opacity={0.92}
            >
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
                visibleRegions={ALL_AFRICAN_REGIONS_SET}
                activeRegionFilter="All"
                getCountryFill={getCountryFill}
              />
            </g>
          </svg>
        </div>
      )}

      {/* 2. Historical Antique Map Overlay (Controlled by Curtain or Opacity) */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center"
        style={{
          clipPath:
            comparisonMode === 'curtain'
              ? `polygon(0% 0%, ${curtainPosition}% 0%, ${curtainPosition}% 100%, 0% 100%)`
              : undefined,
          opacity: comparisonMode === 'opacity' ? opacityLevel / 100 : 1
        }}
      >
        <div className="w-full h-full max-w-[92vw] max-h-[calc(100vh-140px)] flex items-center justify-center p-2">
          <AntiquePlateCanvas plate={selectedPlate} className="w-full h-full object-contain" />
        </div>
      </div>

      {/* 3. Pre-Colonial Empires & Kingdoms Vector Beacons & Extents & Toponym Crosshairs (Top Layer) */}
      {(showPreColonialKingdoms || showToponymPins) && (
        <div className="absolute inset-0 flex items-center justify-center p-2 sm:p-4 pointer-events-auto z-20">
          <svg
            viewBox={AFRICA_FINAL_VIEWBOX}
            className="w-full h-full max-w-[92vw] max-h-[calc(100vh-140px)] select-none pointer-events-auto"
            preserveAspectRatio="xMidYMid meet"
          >
            {/* Pre-Colonial Peak Territorial Extents Polygons */}
            {showPreColonialKingdoms && showKingdomTerritoryPolygons && (
              <g id="preColonialTerritoryPolygons" transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-none">
                {PRE_COLONIAL_ENTITIES.map(entity => {
                  const detailed = DETAILED_KINGDOMS_DATA[entity.id];
                  if (!detailed || !detailed.territoryPolygonPath) return null;
                  const isChronologyActive = isEntityActiveInChronology(entity.id);
                  if (!isChronologyActive && !dimInactiveKingdoms) return null;
                  const isSelected = selectedEntity?.id === entity.id;

                  let polygonOpacity = 1.0;
                  if (selectedEntity) {
                    polygonOpacity = isSelected ? 1.0 : 0.04;
                  } else if (selectedTradeCorridor) {
                    const isRelatedKingdom = selectedTradeCorridor.kingdomId === entity.id;
                    polygonOpacity = isRelatedKingdom ? 0.85 : 0.04;
                  } else if (!isChronologyActive) {
                    polygonOpacity = 0.2;
                  }

                  return (
                    <path
                      key={`polygon-${entity.id}`}
                      d={detailed.territoryPolygonPath}
                      fill={entity.color}
                      fillOpacity={isSelected ? 0.32 : 0.12}
                      stroke={entity.color}
                      strokeWidth={isSelected ? 26 : 14}
                      strokeDasharray={isSelected ? 'none' : '32 16'}
                      className="transition-all duration-300"
                      opacity={polygonOpacity}
                    />
                  );
                })}
              </g>
            )}

            {showPreColonialKingdoms && (
              <PreColonialKingdomBeaconsLayer
                id="preColonialKingdomBeaconsTop"
                keyPrefix="svg-beacon-top"
                variant="detailed"
                entities={PRE_COLONIAL_ENTITIES}
                selectedEntityId={selectedEntity?.id || null}
                hoveredEntityId={hoveredEntity?.id || null}
                selectedTradeCorridorKingdomId={selectedTradeCorridor?.kingdomId || null}
                dimInactiveKingdoms={dimInactiveKingdoms}
                isEntityActiveInChronology={isEntityActiveInChronology}
                onSelectEntity={(entity) => {
                  onFocusEntity(entity);
                  if (onSelectPreColonialEntity) onSelectPreColonialEntity(entity);
                }}
                onHoverEntity={onHoverEntity}
              />
            )}

            {/* Pre-Colonial Trade Corridors Vector Layer (Inside SVG coordinate space) */}
            {showPreColonialKingdoms && showTradeCorridors && (
              <g id="preColonialTradeCorridorsTop" transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-auto">
                <TradeCorridorVectorLayer
                  selectedCorridorId={selectedTradeCorridor?.id || null}
                  selectedKingdomId={selectedEntity?.id || null}
                  hoveredCorridorId={hoveredTradeCorridor?.id || null}
                  onSelectCorridor={(corr) => onFocusTradeCorridor(corr)}
                  onHoverCorridor={(corr) => onHoverTradeCorridor(corr)}
                  activeCentury={selectedChronologyYear ? Math.ceil(selectedChronologyYear / 100) : null}
                  activeCommodityFilter={activeCommodityFilter}
                  showLabels={zoomLevel >= 1.25}
                />
              </g>
            )}

            {/* Synchronized Dual-Era Toponym Crosshairs Layer */}
            {showToponymPins && (
              <CurtainToponymCrosshairsSvg
                selectedToponymPin={selectedToponymPin}
                onSelectToponymPin={onSelectToponymPin}
              />
            )}
          </svg>
        </div>
      )}

      {/* Floating Toponym Concordance Placard */}
      <CurtainToponymPlacard
        selectedToponymPin={selectedToponymPin}
        onSelectToponymPin={onSelectToponymPin}
        onOpenConcordance={onOpenConcordance}
      />

      {/* Floating Trade Corridor Hover Indicator */}
      <AnimatePresence>
        {hoveredTradeCorridor && !selectedTradeCorridor && (
          <m.div
            initial={{ opacity: 0, y: -15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-16 left-1/2 -translate-x-1/2 z-35 px-4 py-2 rounded-2xl bg-stone-950 text-stone-100 border border-amber-500/50 shadow-2xl text-xs font-sans flex items-center gap-3 pointer-events-none"
          >
            <svg viewBox="0 0 12 12" className="w-3 h-3 shrink-0 motion-safe:animate-pulse" aria-hidden="true">
              <circle cx="6" cy="6" r="5" fill={hoveredTradeCorridor.color} />
            </svg>
            <div className="text-left">
              <span className="font-bold text-amber-300 font-serif">{hoveredTradeCorridor.name}</span>
              <span className="text-2xs text-stone-300 ml-2 font-mono">({hoveredTradeCorridor.startName} → {hoveredTradeCorridor.endName})</span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-3xs font-mono uppercase font-bold border border-amber-500/40">
              {e('cartography.click_inspect_dossier')}
            </span>
          </m.div>
        )}
      </AnimatePresence>

      {/* 5. Split-Curtain Draggable Divider Line */}
      {comparisonMode === 'curtain' && (
        <div
          data-curtain-handle="true"
          role="separator"
          aria-orientation="vertical"
          aria-label={e('cartography.split_divider_aria', 'Split curtain map divider')}
          aria-valuenow={Math.round(curtainPosition)}
          aria-valuemin={0}
          aria-valuemax={100}
          tabIndex={0}
          style={{ left: `${curtainPosition}%` }}
          onMouseDown={onMouseDownCurtain}
          onTouchStart={onTouchStartCurtain}
          onTouchMove={onTouchMoveCurtain}
          onKeyDown={onCurtainKeyDown}
          className="absolute top-0 bottom-0 -translate-x-1/2 w-9 flex items-center justify-center cursor-ew-resize z-30 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <div className="w-0.5 h-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.7)]" />
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-stone-900 text-amber-400 border-2 border-amber-500 shadow-md flex items-center justify-center group-hover:scale-110 transition-transform">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </div>
          <div className="absolute top-4 -translate-x-1/2 px-2 py-0.5 rounded-md bg-stone-900/95 text-amber-300 text-4xs font-mono font-bold font-tabular border border-amber-500/50 shadow-xs pointer-events-none">
            {Math.round(curtainPosition)}%
          </div>
        </div>
      )}
    </div>
  );
};

export default CurtainLayeredViewport;
