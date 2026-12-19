import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useFullscreenContainer } from '../../hooks/useFullscreenContainer';
import {
  useTransformPanZoom,
  isScrollablePanelTarget,
} from '../../hooks/usePanZoomViewport';
import { 
  HistoricalMapPlate, 
  PreColonialEntity, 
  PRE_COLONIAL_ENTITIES,
  HISTORICAL_MAP_PLATES 
} from '../../data/archivalCartographyData';
import { AfricanRegion } from '../../data/types';
import { useAfricaFinalMap } from '../../utils/svgMapLoader';
import { getRegionTonalPalette } from '../../data/unGeoschemeColors';
import { getCanonicalCountryColor } from '../../data/africaCanonicalColorPalette';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import {
  type ComparisonMode,
  type BorderVibrancy,
} from './PreColonialKingdomBeaconsLayer';
import { CurtainSideBySideViewport } from './CurtainSideBySideViewport';
import { CurtainLayeredViewport } from './CurtainLayeredViewport';
import { CurtainTopBar } from './CurtainTopBar';
import { CurtainInspectorDrawer } from './CurtainInspectorDrawer';
import { CurtainFilmstripRail, CurtainControlDeck } from './CurtainControlDeck';
import { useCurtainViewerInteractions } from './useCurtainViewerInteractions';
import {
  ToponymConcordanceItem,
  TradeCorridorPath,
  useDetailedKingdomsLoaded
} from '../../data/preColonialKingdomsDetailed';
import {
  KINGDOM_CHRONOLOGY,
  useHistoricalToponymsLoaded,
} from '../../data/historicalToponymsData';

interface HistoricalMapCurtainViewerProps {
  selectedPlate: HistoricalMapPlate;
  onSelectPlate?: (plate: HistoricalMapPlate) => void;
  onSelectPreColonialEntity?: (entity: PreColonialEntity) => void;
  activeWorkbenchTab?: 'curtain' | 'streamlines' | 'kingdoms';
  onSelectWorkbenchTab?: (tab: 'curtain' | 'streamlines' | 'kingdoms') => void;
  focusedEntity?: PreColonialEntity | null;
  onClearFocusedEntity?: () => void;
  onNavigateToCountry?: (iso3: string) => void;
  initialToponym?: string;
  onToponymChange?: (toponym: string | undefined) => void;
}



const CURTAIN_MIN_ZOOM = 0.6;
const CURTAIN_MAX_ZOOM = 4.0;

const clampCurtainZoom = (value: number): number =>
  Math.max(CURTAIN_MIN_ZOOM, Math.min(CURTAIN_MAX_ZOOM, Number(value.toFixed(2))));

const isCurtainOrControlTarget = (target: EventTarget | null): boolean => {
  const el = target instanceof Element ? target : (target as Node | null)?.parentElement ?? null;
  if (!el || typeof el.closest !== 'function') return false;
  return Boolean(
    el.closest('[data-curtain-handle="true"], [data-pan-ignore="true"], button, input, select, textarea, a')
  );
};

export const HistoricalMapCurtainViewer: React.FC<HistoricalMapCurtainViewerProps> = ({
  selectedPlate,
  onSelectPlate,
  onSelectPreColonialEntity,
  activeWorkbenchTab = 'curtain',
  onSelectWorkbenchTab,
  focusedEntity,
  onClearFocusedEntity,
  onNavigateToCountry,
  initialToponym,
  onToponymChange
}) => {
  const { mapData } = useAfricaFinalMap();
  useDetailedKingdomsLoaded();
  const toponymsLoaded = useHistoricalToponymsLoaded();

  // Mode & Controls state
  const [comparisonMode, setComparisonMode] = useState<ComparisonMode>('curtain');
  const [curtainPosition, setCurtainPosition] = useState<number>(50); // percentage (0 - 100)
  const [opacityLevel, setOpacityLevel] = useState<number>(65); // percentage (0 - 100)
  const [borderVibrancy, setBorderVibrancy] = useState<BorderVibrancy>('vibrant');
  
  // Synchronization state for side-by-side panes (zoom & pan state managed via usePanZoomViewport)
  const [isSyncedPanZoom, setIsSyncedPanZoom] = useState<boolean>(true);

  // Overlays & Panels state
  const [showPreColonialKingdoms, setShowPreColonialKingdoms] = useState<boolean>(true);
  const [showKingdomTerritoryPolygons, setShowKingdomTerritoryPolygons] = useState<boolean>(true);
  const [showTradeCorridors, setShowTradeCorridors] = useState<boolean>(true);
  const [activeCommodityFilter, setActiveCommodityFilter] = useState<string>('all');
  const [showModernBorders, setShowModernBorders] = useState<boolean>(true);
  const [showGraticules, setShowGraticules] = useState<boolean>(true);
  const [selectedEntity, setSelectedEntity] = useState<PreColonialEntity | null>(null);
  const [hoveredEntity, setHoveredEntity] = useState<PreColonialEntity | null>(null);
  const [selectedTradeCorridor, setSelectedTradeCorridor] = useState<TradeCorridorPath | null>(null);
  const [hoveredTradeCorridor, setHoveredTradeCorridor] = useState<TradeCorridorPath | null>(null);

  // Modal dialog states
  const [isDynasticTreeOpen, setIsDynasticTreeOpen] = useState<boolean>(false);
  const [isArtifact3DOpen, setIsArtifact3DOpen] = useState<boolean>(false);
  const [isToponymConcordanceOpen, setIsToponymConcordanceOpen] = useState<boolean>(false);
  const [selectedToponymForModal, setSelectedToponymForModal] = useState<string>('');
  const [activeArtifactId, setActiveArtifactId] = useState<string | undefined>(undefined);

  // Chronology Scrubber state for Pre-Colonial Kingdoms
  const [selectedChronologyYear, setSelectedChronologyYear] = useState<number | null>(null);
  const [isChronologyOpen, setIsChronologyOpen] = useState<boolean>(false);
  const [dimInactiveKingdoms, setDimInactiveKingdoms] = useState<boolean>(true);

  // Toponym Spatial Callout state
  const [activeToponymFocus, setActiveToponymFocus] = useState<{ name: string; note: string } | null>(null);
  const [showToponymPins, setShowToponymPins] = useState<boolean>(false);
  const [selectedToponymPin, setSelectedToponymPin] = useState<ToponymConcordanceItem | null>(null);

  // Deep link & citation sharing state
  const {
    copiedKey: copiedItemKey,
    liveAnnouncement: copyLiveAnnouncement,
    copyToClipboard,
  } = useCopyToClipboard({ resetMs: 2500 });
  const copiedDeepLink = copiedItemKey === 'deeplink';
  const copiedCitation = copiedItemKey === 'citation';
  const [isExportingPlatePDF, setIsExportingPlatePDF] = useState<boolean>(false);

  // Vector map country hover in side-by-side
  const [hoveredCountryInfo, setHoveredCountryInfo] = useState<{ name: string; region: string } | null>(null);

  // Immersive layout state - Single-Active Drawer System
  const [isDossierOpen, setIsDossierOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });
  const [isFilmstripOpen, setIsFilmstripOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1440;
    }
    return false;
  });

  // Single-Active Drawer System: Prevents overlapping panels from cluttering the cartographic canvas
  const handleOpenFilmstrip = useCallback(() => {
    setIsFilmstripOpen(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1440) {
      setIsDossierOpen(false);
    }
  }, []);

  const handleCloseFilmstrip = useCallback(() => {
    setIsFilmstripOpen(false);
  }, []);

  const handleOpenDossier = useCallback(() => {
    setIsDossierOpen(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1440) {
      setIsFilmstripOpen(false);
    }
  }, []);

  const handleCloseDossier = useCallback(() => {
    setIsDossierOpen(false);
  }, []);

  const viewerRootRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const platePaneRef = useRef<HTMLDivElement>(null);
  const vectorPaneRef = useRef<HTMLDivElement>(null);
  const isDraggingCurtainRef = useRef<boolean>(false);
  const { isFullscreen, toggleFullscreen } = useFullscreenContainer({ targetRef: viewerRootRef });

  const isPrimaryPanZoomActive = comparisonMode !== 'sideBySide' || isSyncedPanZoom;
  const isIndependentSideBySideActive = comparisonMode === 'sideBySide' && !isSyncedPanZoom;

  const primaryPanZoom = useTransformPanZoom(containerRef, {
    minZoom: CURTAIN_MIN_ZOOM,
    maxZoom: CURTAIN_MAX_ZOOM,
    initialZoom: 1.0,
    wheelStep: 0.15,
    zoomStep: 0.15,
    resetKey: selectedPlate.id,
    requireZoomToPan: false,
    enabled: isPrimaryPanZoomActive,
    shouldIgnoreWheel: (e) => isScrollablePanelTarget(e.target),
    shouldIgnoreTouch: (e) => isCurtainOrControlTarget(e.target),
    shouldIgnoreMouseDown: (e) => isCurtainOrControlTarget(e.target),
  });

  const platePanZoom = useTransformPanZoom(platePaneRef, {
    minZoom: CURTAIN_MIN_ZOOM,
    maxZoom: CURTAIN_MAX_ZOOM,
    initialZoom: 1.0,
    wheelStep: 0.15,
    zoomStep: 0.15,
    resetKey: selectedPlate.id,
    requireZoomToPan: false,
    enabled: isIndependentSideBySideActive,
    shouldIgnoreWheel: (e) => isScrollablePanelTarget(e.target),
    shouldIgnoreTouch: (e) => isCurtainOrControlTarget(e.target),
    shouldIgnoreMouseDown: (e) => isCurtainOrControlTarget(e.target),
  });

  const vectorPanZoom = useTransformPanZoom(vectorPaneRef, {
    minZoom: CURTAIN_MIN_ZOOM,
    maxZoom: CURTAIN_MAX_ZOOM,
    initialZoom: 1.0,
    wheelStep: 0.15,
    zoomStep: 0.15,
    resetKey: selectedPlate.id,
    requireZoomToPan: false,
    enabled: isIndependentSideBySideActive,
    shouldIgnoreWheel: (e) => isScrollablePanelTarget(e.target),
    shouldIgnoreTouch: (e) => isCurtainOrControlTarget(e.target),
    shouldIgnoreMouseDown: (e) => isCurtainOrControlTarget(e.target),
  });

  const {
    zoomLevel,
    setZoomLevel,
    panOffset,
    setPanOffset,
  } = primaryPanZoom;
  const {
    zoomLevel: plateZoom,
    setZoomLevel: setPlateZoom,
    panOffset: platePanOffset,
    setPanOffset: setPlatePanOffset,
  } = platePanZoom;
  const {
    zoomLevel: vectorZoom,
    setZoomLevel: setVectorZoom,
    panOffset: vectorPanOffset,
    setPanOffset: setVectorPanOffset,
  } = vectorPanZoom;

  // Clear active toponym focus banner upon new plate selection (pan/zoom reset handled by hook resetKey)
  useEffect(() => {
    setActiveToponymFocus(null);
  }, [selectedPlate.id]);



  // Zoom Pane function (supports both synchronized and independent zoom via usePanZoomViewport controllers)
  const zoomPane = useCallback((target: 'both' | 'plate' | 'vector', delta: number) => {
    if (target === 'both' || isSyncedPanZoom) {
      setZoomLevel(prev => {
        const next = clampCurtainZoom(prev + delta);
        setPlateZoom(next);
        setVectorZoom(next);
        if (next === 1.0) {
          setPanOffset({ x: 0, y: 0 });
          setPlatePanOffset({ x: 0, y: 0 });
          setVectorPanOffset({ x: 0, y: 0 });
        }
        return next;
      });
    } else if (target === 'plate') {
      setPlateZoom(prev => {
        const next = clampCurtainZoom(prev + delta);
        if (next === 1.0) setPlatePanOffset({ x: 0, y: 0 });
        return next;
      });
    } else if (target === 'vector') {
      setVectorZoom(prev => {
        const next = clampCurtainZoom(prev + delta);
        if (next === 1.0) setVectorPanOffset({ x: 0, y: 0 });
        return next;
      });
    }
  }, [isSyncedPanZoom, setPanOffset, setPlatePanOffset, setPlateZoom, setVectorPanOffset, setVectorZoom, setZoomLevel]);

  const resetPane = useCallback((target: 'both' | 'plate' | 'vector') => {
    if (target === 'both' || isSyncedPanZoom) {
      primaryPanZoom.reset();
      platePanZoom.reset();
      vectorPanZoom.reset();
      setActiveToponymFocus(null);
      onToponymChange?.(undefined);
    } else if (target === 'plate') {
      platePanZoom.reset();
    } else if (target === 'vector') {
      vectorPanZoom.reset();
    }
  }, [isSyncedPanZoom, onToponymChange, platePanZoom, primaryPanZoom, vectorPanZoom]);

  const nudgePan = useCallback((dx: number, dy: number, target: 'both' | 'plate' | 'vector' = 'both') => {
    if (target === 'both' || isSyncedPanZoom) {
      primaryPanZoom.panBy(dx, dy);
      platePanZoom.panBy(dx, dy);
      vectorPanZoom.panBy(dx, dy);
    } else if (target === 'plate') {
      platePanZoom.panBy(dx, dy);
    } else if (target === 'vector') {
      vectorPanZoom.panBy(dx, dy);
    }
  }, [isSyncedPanZoom, platePanZoom, primaryPanZoom, vectorPanZoom]);

  const {
    handleMouseDownCurtain,
    handleTouchStartCurtain,
    handleTouchMoveCurtain,
    handleCurtainKeyDown,
    handleFocusToponym,
    focusOnEntity,
    focusOnTradeCorridor,
  } = useCurtainViewerInteractions({
    containerRef,
    isDraggingCurtainRef,
    selectedPlate,
    onSelectPlate,
    comparisonMode,
    setComparisonMode,
    selectedEntity,
    setSelectedEntity,
    selectedTradeCorridor,
    setSelectedTradeCorridor,
    selectedChronologyYear,
    setSelectedChronologyYear,
    setIsChronologyOpen,
    setShowPreColonialKingdoms,
    setShowToponymPins,
    activeToponymFocus,
    setActiveToponymFocus,
    setIsDossierOpen,
    setIsFilmstripOpen,
    setCurtainPosition,
    setZoomLevel,
    setPlateZoom,
    setVectorZoom,
    setPanOffset,
    setPlatePanOffset,
    setVectorPanOffset,
    zoomPane,
    resetPane,
    nudgePan,
    toggleFullscreen,
    focusedEntity,
    onClearFocusedEntity,
    initialToponym,
    onToponymChange,
    toponymsLoaded,
  });

  // Selection of an antique plate: opens Provenance dossier, collapses kingdom panel, and resets zoom
  const handleSelectPlateItem = useCallback((plate: HistoricalMapPlate) => {
    if (onSelectPlate) onSelectPlate(plate);
    setIsDossierOpen(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1280) {
      setIsFilmstripOpen(false);
    }
    setSelectedEntity(null);
    setZoomLevel(1.0);
    setPlateZoom(1.0);
    setVectorZoom(1.0);
    setPanOffset({ x: 0, y: 0 });
    setPlatePanOffset({ x: 0, y: 0 });
    setVectorPanOffset({ x: 0, y: 0 });
    setActiveToponymFocus(null);
  }, [onSelectPlate]);

  // Plate pagination handlers
  const currentPlateIndex = HISTORICAL_MAP_PLATES.findIndex(p => p.id === selectedPlate.id);
  const handlePrevPlate = useCallback(() => {
    const prevIdx = (currentPlateIndex - 1 + HISTORICAL_MAP_PLATES.length) % HISTORICAL_MAP_PLATES.length;
    handleSelectPlateItem(HISTORICAL_MAP_PLATES[prevIdx]);
  }, [currentPlateIndex, handleSelectPlateItem]);

  const handleNextPlate = useCallback(() => {
    const nextIdx = (currentPlateIndex + 1) % HISTORICAL_MAP_PLATES.length;
    handleSelectPlateItem(HISTORICAL_MAP_PLATES[nextIdx]);
  }, [currentPlateIndex, handleSelectPlateItem]);



  // Pre-colonial kingdom active checker based on chronology
  const isEntityActiveInChronology = useCallback((entityId: string): boolean => {
    if (selectedChronologyYear === null) return true;
    const span = KINGDOM_CHRONOLOGY[entityId];
    if (!span) return true;
    return selectedChronologyYear >= span.start && selectedChronologyYear <= span.end;
  }, [selectedChronologyYear]);

  // Deep-link copy handler
  const handleCopyDeepLink = async () => {
    const origin = window.location.origin;
    const pathname = window.location.pathname;
    const params = new URLSearchParams();
    params.set('plate', selectedPlate.id);
    if (comparisonMode !== 'curtain') params.set('mode', comparisonMode);
    if (selectedEntity) params.set('kingdom', selectedEntity.id);
    if (selectedChronologyYear !== null) params.set('year', String(selectedChronologyYear));
    if (activeToponymFocus?.name) params.set('toponym', activeToponymFocus.name);
    const url = `${origin}${pathname}#archival-cartography?${params.toString()}`;
    await copyToClipboard(url, 'deeplink', 'Copied deep link to clipboard');
  };

  // Copy citation handler
  const handleCopyCitation = async () => {
    const text = `${selectedPlate.cartographer} (${selectedPlate.year}). "${selectedPlate.title}." ${selectedPlate.source}. Preserved at ${selectedPlate.institution}.`;
    await copyToClipboard(text, 'citation', 'Copied archival plate citation to clipboard');
  };

  // Dynamic Country fill function
  const getCountryFill = useCallback((country: { id: string; unRegion: AfricanRegion; originalColor?: string; name?: string }) => {
    const canonicalColor = getCanonicalCountryColor(country.id);
    const baseColor = canonicalColor || country.originalColor || getRegionTonalPalette(country.unRegion).unBaseColor || '#0a9bc3';

    const activeTarget = hoveredEntity || selectedEntity;
    if (activeTarget) {
      const isEncompassed = activeTarget.modernCountries.some(
        c => c.toLowerCase() === (country.name || '').toLowerCase() || country.id.toLowerCase().includes(c.toLowerCase().slice(0, 3))
      );
      if (isEncompassed) {
        return activeTarget.color;
      }
    }

    const hex = baseColor.startsWith('#') ? baseColor.slice(0, 7) : baseColor;

    if (borderVibrancy === 'vibrant') {
      return hex;
    } else if (borderVibrancy === 'balanced') {
      return `${hex}cc`;
    } else if (borderVibrancy === 'subdued') {
      return `${hex}80`;
    } else if (borderVibrancy === 'contrast') {
      return hex;
    }
    return hex;
  }, [borderVibrancy, hoveredEntity, selectedEntity]);

  return (
    <div
      ref={viewerRootRef}
      className={`w-full flex flex-col overflow-hidden bg-parchment dark:bg-stone-950 select-none ${
        isFullscreen ? 'fixed inset-0 z-50 h-[100dvh]' : 'relative h-[calc(100vh-64px)] min-h-[600px]'
      }`}
    >
      
      {/* 1. Integrated Full-Bleed Viewer Header Controls Bar */}
      <CurtainTopBar
        selectedPlate={selectedPlate}
        showPreColonialKingdoms={showPreColonialKingdoms}
        onTogglePreColonialKingdoms={() => setShowPreColonialKingdoms((v) => !v)}
        isChronologyOpen={isChronologyOpen}
        onToggleChronologyOpen={() => setIsChronologyOpen((o) => !o)}
        selectedChronologyYear={selectedChronologyYear}
        onSelectChronologyYear={setSelectedChronologyYear}
        dimInactiveKingdoms={dimInactiveKingdoms}
        onToggleDimInactive={() => setDimInactiveKingdoms((d) => !d)}
        isEntityActiveInChronology={isEntityActiveInChronology}
        showKingdomTerritoryPolygons={showKingdomTerritoryPolygons}
        onToggleKingdomTerritoryPolygons={() => setShowKingdomTerritoryPolygons((p) => !p)}
        showTradeCorridors={showTradeCorridors}
        onToggleTradeCorridors={() => {
          setShowTradeCorridors((tc) => !tc);
          if (showTradeCorridors) {
            setSelectedTradeCorridor(null);
          }
        }}
        activeCommodityFilter={activeCommodityFilter}
        onChangeCommodityFilter={setActiveCommodityFilter}
        onOpenConcordanceModal={() => setIsToponymConcordanceOpen(true)}
        showToponymPins={showToponymPins}
        onToggleToponymPins={() => {
          setShowToponymPins((tp) => !tp);
          if (showToponymPins) setSelectedToponymPin(null);
        }}
        showModernBorders={showModernBorders}
        onToggleModernBorders={() => setShowModernBorders((v) => !v)}
        comparisonMode={comparisonMode}
        onChangeComparisonMode={setComparisonMode}
        isSyncedPanZoom={isSyncedPanZoom}
        onToggleSyncPanZoom={() => setIsSyncedPanZoom((s) => !s)}
        zoomLevel={zoomLevel}
        onZoomIn={() => zoomPane('both', 0.15)}
        onZoomOut={() => zoomPane('both', -0.15)}
        onResetZoom={() => resetPane('both')}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        activeWorkbenchTab={activeWorkbenchTab}
        onSelectWorkbenchTab={onSelectWorkbenchTab}
        curtainPosition={curtainPosition}
        onChangeCurtainPosition={setCurtainPosition}
        opacityLevel={opacityLevel}
        onChangeOpacityLevel={setOpacityLevel}
        borderVibrancy={borderVibrancy}
        onChangeBorderVibrancy={setBorderVibrancy}
      />

      {/* =========================================================================
          2. MIDDLE VIEWPORT: VERTICAL FILMSTRIP (LEFT) + MAP CANVAS + DOSSIER (RIGHT)
          (Dossier extends full-height to the bottom; Filmstrip is docked on the left)
          ========================================================================= */}
      <div className="flex-1 w-full flex flex-row overflow-hidden relative min-h-0">
        
        <CurtainFilmstripRail
          selectedPlate={selectedPlate}
          isFilmstripOpen={isFilmstripOpen}
          onOpenFilmstrip={handleOpenFilmstrip}
          onCloseFilmstrip={handleCloseFilmstrip}
          onSelectPlateItem={handleSelectPlateItem}
          activeToponymFocus={activeToponymFocus}
          onResetView={() => resetPane('both')}
        />

        {/* Main Map Viewport */}
        <div
          ref={containerRef}
          tabIndex={0}
          aria-label="Historical map comparison viewport. Use arrow keys to pan, plus or minus to zoom, 0 to reset, F for fullscreen, and Alt plus arrows to switch plates."
          className={`flex-1 relative w-full ${isDossierOpen ? 'lg:w-7/12 xl:w-2/3' : ''} h-full overflow-hidden flex items-center justify-center select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500`}
        >
          {comparisonMode === 'sideBySide' ? (
            <CurtainSideBySideViewport
              selectedPlate={selectedPlate}
              mapData={mapData}
              borderVibrancy={borderVibrancy}
              isSyncedPanZoom={isSyncedPanZoom}
              onToggleSyncPanZoom={() => setIsSyncedPanZoom(s => !s)}
              zoomLevel={zoomLevel}
              plateZoom={plateZoom}
              vectorZoom={vectorZoom}
              panOffset={panOffset}
              platePanOffset={platePanOffset}
              vectorPanOffset={vectorPanOffset}
              platePaneRef={platePaneRef}
              vectorPaneRef={vectorPaneRef}
              onSyncMouseDown={primaryPanZoom.handleMouseDown}
              onSyncMouseMove={primaryPanZoom.handleMouseMove}
              onSyncMouseUp={primaryPanZoom.handleMouseUp}
              onPlateMouseDown={platePanZoom.handleMouseDown}
              onPlateMouseMove={platePanZoom.handleMouseMove}
              onPlateMouseUp={platePanZoom.handleMouseUp}
              onVectorMouseDown={vectorPanZoom.handleMouseDown}
              onVectorMouseMove={vectorPanZoom.handleMouseMove}
              onVectorMouseUp={vectorPanZoom.handleMouseUp}
              onZoomPane={zoomPane}
              onResetPane={resetPane}
              onNudgePan={nudgePan}
              showGraticules={showGraticules}
              getCountryFill={getCountryFill}
              showPreColonialKingdoms={showPreColonialKingdoms}
              preColonialEntities={PRE_COLONIAL_ENTITIES}
              selectedEntityId={selectedEntity?.id || null}
              hoveredEntityId={hoveredEntity?.id || null}
              selectedTradeCorridorId={selectedTradeCorridor?.id || null}
              selectedTradeCorridorKingdomId={selectedTradeCorridor?.kingdomId || null}
              hoveredTradeCorridorId={hoveredTradeCorridor?.id || null}
              dimInactiveKingdoms={dimInactiveKingdoms}
              isEntityActiveInChronology={isEntityActiveInChronology}
              onFocusEntity={focusOnEntity}
              onSelectPreColonialEntity={onSelectPreColonialEntity}
              onHoverEntity={setHoveredEntity}
              showTradeCorridors={showTradeCorridors}
              onFocusTradeCorridor={focusOnTradeCorridor}
              onHoverTradeCorridor={setHoveredTradeCorridor}
              selectedChronologyYear={selectedChronologyYear}
              activeCommodityFilter={activeCommodityFilter}
            />
          ) : (
            <CurtainLayeredViewport
              mapData={mapData}
              selectedPlate={selectedPlate}
              comparisonMode={comparisonMode}
              curtainPosition={curtainPosition}
              opacityLevel={opacityLevel}
              borderVibrancy={borderVibrancy}
              zoomLevel={zoomLevel}
              panOffset={panOffset}
              showModernBorders={showModernBorders}
              showGraticules={showGraticules}
              showPreColonialKingdoms={showPreColonialKingdoms}
              showKingdomTerritoryPolygons={showKingdomTerritoryPolygons}
              showTradeCorridors={showTradeCorridors}
              showToponymPins={showToponymPins}
              activeCommodityFilter={activeCommodityFilter}
              selectedChronologyYear={selectedChronologyYear}
              dimInactiveKingdoms={dimInactiveKingdoms}
              selectedEntity={selectedEntity}
              hoveredEntity={hoveredEntity}
              selectedTradeCorridor={selectedTradeCorridor}
              hoveredTradeCorridor={hoveredTradeCorridor}
              selectedToponymPin={selectedToponymPin}
              isCurtainOrControlTarget={isCurtainOrControlTarget}
              isEntityActiveInChronology={isEntityActiveInChronology}
              getCountryFill={getCountryFill}
              onMouseDown={primaryPanZoom.handleMouseDown}
              onMouseMove={primaryPanZoom.handleMouseMove}
              onMouseUp={primaryPanZoom.handleMouseUp}
              onZoomInStep={() => zoomPane('both', 0.25)}
              onFocusEntity={focusOnEntity}
              onSelectPreColonialEntity={onSelectPreColonialEntity}
              onHoverEntity={setHoveredEntity}
              onFocusTradeCorridor={focusOnTradeCorridor}
              onHoverTradeCorridor={setHoveredTradeCorridor}
              onSelectToponymPin={setSelectedToponymPin}
              onOpenConcordance={(antiqueName) => {
                setSelectedToponymForModal(antiqueName);
                setIsToponymConcordanceOpen(true);
              }}
              onMouseDownCurtain={handleMouseDownCurtain}
              onTouchStartCurtain={handleTouchStartCurtain}
              onTouchMoveCurtain={handleTouchMoveCurtain}
              onCurtainKeyDown={handleCurtainKeyDown}
            />
          )}
        </div>

        {/* Right Docked Cartographic Dossier & Provenance Panel */}
        <CurtainInspectorDrawer
          selectedPlate={selectedPlate}
          isDossierOpen={isDossierOpen}
          onOpenDossier={handleOpenDossier}
          onCloseDossier={handleCloseDossier}
          currentPlateIndex={currentPlateIndex}
          onPrevPlate={handlePrevPlate}
          onNextPlate={handleNextPlate}
          copiedCitation={copiedCitation}
          onCopyCitation={handleCopyCitation}
          isExportingPlatePDF={isExportingPlatePDF}
          onSetExportingPlatePDF={setIsExportingPlatePDF}
          onOpenConcordanceWithToponym={(toponym) => {
            setSelectedToponymForModal(toponym);
            setIsToponymConcordanceOpen(true);
          }}
        />

        <CurtainControlDeck
          selectedEntity={selectedEntity}
          selectedTradeCorridor={selectedTradeCorridor}
          isFilmstripOpen={isFilmstripOpen}
          isDynasticTreeOpen={isDynasticTreeOpen}
          isArtifact3DOpen={isArtifact3DOpen}
          isToponymConcordanceOpen={isToponymConcordanceOpen}
          activeArtifactId={activeArtifactId}
          selectedToponymForModal={selectedToponymForModal}
          onClearEntity={() => {
            setSelectedEntity(null);
            if (onClearFocusedEntity) onClearFocusedEntity();
            resetPane('both');
          }}
          onClearTradeCorridor={() => {
            setSelectedTradeCorridor(null);
            resetPane('both');
          }}
          onFocusEntity={focusOnEntity}
          onFocusTradeCorridor={focusOnTradeCorridor}
          onOpenDynasticTree={() => setIsDynasticTreeOpen(true)}
          onCloseDynasticTree={() => setIsDynasticTreeOpen(false)}
          onOpenArtifact3D={(artId) => {
            setActiveArtifactId(artId);
            setIsArtifact3DOpen(true);
          }}
          onCloseArtifact3D={() => setIsArtifact3DOpen(false)}
          onCloseToponymConcordance={() => setIsToponymConcordanceOpen(false)}
          onFocusToponym={handleFocusToponym}
          onNavigateToCountry={onNavigateToCountry}
        />
      </div>
    </div>
  );
};

export default HistoricalMapCurtainViewer;
