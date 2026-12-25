import React, { Suspense } from 'react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { AfricanRegion, AfriataAdmin1 } from '../../data/types';
import { AFRICA_FINAL_VIEWBOX, AfricaFinalCountryPath } from '../../data/africaFinalGeometry';
import { AfricaMapFinalLayer } from '../AfricaMapFinalLayer';
import type { AnyThematicItem, LayerVisibilityState } from '../ThematicOverlaysLayer';
import { UnescoSiteMetadata } from '../../data/slaveTradeIllustrations';
import { AkpCategory, AkpInfrastructurePoint, AkpProtectedArea } from '../../data/akpDatasets';
import type { SpatialMineralNode } from '../../data/spatialMineralNodes';

const CriticalMineralsMapLayer = lazyWithRetry(
  () => import('../cartography/CriticalMineralsMapLayer').then((m) => ({ default: m.CriticalMineralsMapLayer })),
  'CriticalMineralsMapLayer'
);
import type { MapDisplayMode } from './useAfricaMapLayerState';
import { useTOr } from '../../i18n/LanguageContext';
import { ATLAS_DOI } from '../../data/platformMetadata';

export interface AfricaMapSvgCanvasProps {
  svgRef: React.RefObject<SVGSVGElement | null>;
  mapMode: MapDisplayMode;
  panOffset: { x: number; y: number };
  zoomLevel: number;
  isDragging: boolean;
  onMouseDown: (e: React.MouseEvent<SVGSVGElement>) => void;
  onMouseMove: (e: React.MouseEvent<SVGSVGElement>) => void;
  onMouseUp: () => void;
  onDismissTooltip: (e: React.MouseEvent) => void;
  finalMapData: Record<string, AfricaFinalCountryPath>;
  selectedEntityId?: string;
  activeTooltipEntityId: string | null;
  hoveredEntityId: string | null;
  hoveredAdmin1: { id: string; name: string; countryId: string } | null;
  selectedAdmin1: AfriataAdmin1 | null;
  cartographySource: 'authentic_final' | 'schematic';
  showAdmin1Borders: boolean;
  showGraticuleAndCompass: boolean;
  showCartouche: boolean;
  activeMetricName: string;
  showPowerPlants: boolean;
  showProtectedAreas: boolean;
  showThematicOverlays: boolean;
  showItcz: boolean;
  showSolarTerminator: boolean;
  activeAkpCategory: AkpCategory;
  layerVisibility: LayerVisibilityState;
  hoveredThematicItem: AnyThematicItem | null;
  onHoverThematicItem: (item: AnyThematicItem | null) => void;
  onClickThematicItem: (item: AnyThematicItem | null) => void;
  hoveredAkpNode: AkpInfrastructurePoint | AkpProtectedArea | null;
  onHoverAkpNode: (node: AkpInfrastructurePoint | AkpProtectedArea | null) => void;
  showUnescoSites: boolean;
  unescoSites: UnescoSiteMetadata[];
  selectedUnescoSite: UnescoSiteMetadata | null;
  hoveredUnescoSite: UnescoSiteMetadata | null;
  onHoverUnescoSite: (site: UnescoSiteMetadata | null) => void;
  onSelectUnescoSite: (site: UnescoSiteMetadata | null) => void;
  visibleRegions: Set<AfricanRegion>;
  activeRegionFilter: AfricanRegion | 'All';
  activeBlocFilter: string;
  blocMemberSet: Set<string> | null;
  getCountryFill: (
    country: { id: string; unRegion: AfricanRegion; originalColor?: string },
    isSelected: boolean,
    isHovered: boolean
  ) => string;
  handleCountryHover: (countryId: string, event?: React.SyntheticEvent) => void;
  handleCountryLeave: () => void;
  handleCountryClick: (countryId: string, event?: React.SyntheticEvent) => void;
  handleAdmin1Click: (sub: { id: string; name: string; countryId: string }, e: React.MouseEvent) => void;
  setHoveredAdmin1: React.Dispatch<React.SetStateAction<{ id: string; name: string; countryId: string } | null>>;
  onOpenColophonModal: () => void;
  isolatedCountryId: string | null;
  showCriticalMinerals: boolean;
  selectedMineralNode: SpatialMineralNode | null;
  onSelectMineral: (node: SpatialMineralNode | null) => void;
  onSelectCountry: (entityId: string) => void;
  savedCountrySet?: ReadonlySet<string>;
  showSavedOnly?: boolean;
}

export const AfricaMapSvgCanvas: React.FC<AfricaMapSvgCanvasProps> = ({
  svgRef,
  mapMode,
  panOffset,
  zoomLevel,
  isDragging,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onDismissTooltip,
  finalMapData,
  selectedEntityId,
  activeTooltipEntityId,
  hoveredEntityId,
  hoveredAdmin1,
  selectedAdmin1,
  cartographySource,
  showAdmin1Borders,
  showGraticuleAndCompass,
  showCartouche,
  activeMetricName,
  showPowerPlants,
  showProtectedAreas,
  showThematicOverlays,
  showItcz,
  showSolarTerminator,
  activeAkpCategory,
  layerVisibility,
  hoveredThematicItem,
  onHoverThematicItem,
  onClickThematicItem,
  hoveredAkpNode,
  onHoverAkpNode,
  showUnescoSites,
  unescoSites,
  selectedUnescoSite,
  hoveredUnescoSite,
  onHoverUnescoSite,
  onSelectUnescoSite,
  visibleRegions,
  activeRegionFilter,
  activeBlocFilter,
  blocMemberSet,
  getCountryFill,
  handleCountryHover,
  handleCountryLeave,
  handleCountryClick,
  handleAdmin1Click,
  setHoveredAdmin1,
  onOpenColophonModal,
  isolatedCountryId,
  showCriticalMinerals,
  selectedMineralNode,
  onSelectMineral,
  onSelectCountry,
  savedCountrySet,
  showSavedOnly,
}) => {
  const tOr = useTOr();
  return (
  <svg
    ref={svgRef}
    viewBox={AFRICA_FINAL_VIEWBOX}
    width="100%"
    height="100%"
    preserveAspectRatio="xMidYMid meet"
    xmlns="http://www.w3.org/2000/svg"
    data-author="ZéLuis F. Correia"
    data-curator="Afriata"
    data-license="CC BY 4.0 (LICENSE-ASSETS)"
    data-copyright="© 2024-2026 ZéLuis F. Correia (Afriata). Licensed under CC BY 4.0."
    data-doi={ATLAS_DOI}
    role="region"
    aria-label={tOr('map.aria_label', 'Interactive Cartographic Map Observatory')}
    className="w-full h-full cursor-grab active:cursor-grabbing select-none block touch-none"
    onMouseDown={onMouseDown}
    onMouseMove={onMouseMove}
    onMouseUp={onMouseUp}
    onMouseLeave={onMouseUp}
  >
    <defs>
      <radialGradient id="oceanGlow" cx="50%" cy="50%" r="65%">
        <stop offset="0%" stopColor={mapMode === 'antique_parchment' ? '#F9F5EB' : '#f8fafc'} stopOpacity="1" />
        <stop offset="100%" stopColor={mapMode === 'antique_parchment' ? '#EFE5D3' : '#f1f5f9'} stopOpacity="1" />
      </radialGradient>
    </defs>

    {/* Oceanic Backdrop */}
    <rect
      x="-6000"
      y="-6000"
      width="18000"
      height="18000"
      fill="url(#oceanGlow)"
      rx="16"
      onClick={onDismissTooltip}
      className="cursor-grab active:cursor-grabbing"
    />

    {/* Zoomable & Pannable Layer with GPU optimization */}
    <g
      id="africa-map-viewport"
      transform={`translate(${panOffset.x}, ${panOffset.y}) scale(${zoomLevel})`}
      className={`origin-[2898px_2933px] [contain:paint] ${
        isDragging
          ? 'will-change-transform'
          : 'transition-transform duration-200 ease-[cubic-bezier(0.2,0.8,0.2,1)]'
      }`}
    >
      <AfricaMapFinalLayer
        mapData={finalMapData}
        selectedEntityId={selectedEntityId ?? null}
        activeTooltipEntityId={activeTooltipEntityId}
        hoveredEntityId={hoveredEntityId}
        hoveredAdmin1={hoveredAdmin1}
        selectedAdmin1={selectedAdmin1}
        showAdmin1Borders={cartographySource === 'schematic' ? false : showAdmin1Borders}
        showGraticuleAndCompass={showGraticuleAndCompass}
        showCartouche={showCartouche}
        activeMetricName={activeMetricName}
        showPowerPlants={showPowerPlants}
        showProtectedAreas={showProtectedAreas}
        showThematicOverlays={showThematicOverlays}
        showItcz={showItcz}
        showSolarTerminator={showSolarTerminator}
        activeThematicTheme={activeAkpCategory}
        layerVisibility={layerVisibility}
        hoveredThematicItem={hoveredThematicItem}
        onHoverThematicItem={onHoverThematicItem}
        onClickThematicItem={onClickThematicItem}
        hoveredAkpNode={hoveredAkpNode}
        onHoverAkpNode={onHoverAkpNode}
        showUnescoSites={showUnescoSites}
        unescoSites={unescoSites}
        selectedUnescoSite={selectedUnescoSite}
        hoveredUnescoSite={hoveredUnescoSite}
        onHoverUnescoSite={onHoverUnescoSite}
        onSelectUnescoSite={onSelectUnescoSite}
        visibleRegions={visibleRegions}
        activeRegionFilter={activeRegionFilter}
        activeBlocFilter={activeBlocFilter}
        blocMemberSet={blocMemberSet}
        getCountryFill={getCountryFill}
        handleCountryHover={handleCountryHover}
        handleCountryLeave={handleCountryLeave}
        handleCountryClick={handleCountryClick}
        handleAdmin1Click={handleAdmin1Click}
        setHoveredAdmin1={setHoveredAdmin1}
        onOpenColophonModal={onOpenColophonModal}
        isolatedCountryId={isolatedCountryId}
        savedCountrySet={savedCountrySet}
        showSavedOnly={showSavedOnly}
      />

      {showCriticalMinerals && (
        <Suspense fallback={null}>
          <CriticalMineralsMapLayer
            activeMineralId={selectedMineralNode?.id}
            onSelectMineral={(node) => onSelectMineral(node)}
            onSelectCountry={onSelectCountry}
          />
        </Suspense>
      )}
    </g>
  </svg>
  );
};
