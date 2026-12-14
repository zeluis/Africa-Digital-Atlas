import React, { useState, useRef, useCallback, useEffect } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { useFullscreenContainer } from '../../hooks/useFullscreenContainer';
import {
  useTransformPanZoom,
  dispatchViewportKeyboardShortcut,
  isScrollablePanelTarget,
} from '../../hooks/usePanZoomViewport';
import { 
  HistoricalMapPlate, 
  PreColonialEntity, 
  PRE_COLONIAL_ENTITIES,
  HISTORICAL_MAP_PLATES 
} from '../../data/archivalCartographyData';
import { SlidersHorizontal } from 'lucide-react';
import { AfricaMapFinalLayer } from '../AfricaMapFinalLayer';
import { AfricanRegion } from '../../data/types';
import { useAfricaFinalMap } from '../../utils/svgMapLoader';
import { getRegionTonalPalette } from '../../data/unGeoschemeColors';
import { AFRICA_FINAL_VIEWBOX, AFRICA_FINAL_TRANSFORM } from '../../data/africaFinalGeometry';
import { getCanonicalCountryColor } from '../../data/africaCanonicalColorPalette';
import { AntiquePlateCanvas } from './AntiquePlateCanvas';
import { TradeCorridorVectorLayer } from './TradeCorridorParticleCanvas';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import {
  PreColonialKingdomBeaconsLayer,
  type ComparisonMode,
  type BorderVibrancy,
} from './PreColonialKingdomBeaconsLayer';
import { CurtainSideBySideViewport } from './CurtainSideBySideViewport';
import { CurtainTopBar } from './CurtainTopBar';
import {
  CurtainToponymCrosshairsSvg,
  CurtainToponymPlacard,
} from './CurtainToponymLayer';
import { CurtainInspectorDrawer } from './CurtainInspectorDrawer';
import { CurtainFilmstripRail, CurtainControlDeck } from './CurtainControlDeck';
import {
  DETAILED_KINGDOMS_DATA,
  ToponymConcordanceItem,
  TradeCorridorPath,
  useDetailedKingdomsLoaded
} from '../../data/preColonialKingdomsDetailed';
import {
  TOPONYM_LOCATIONS,
  KINGDOM_CHRONOLOGY,
  KINGDOM_SPATIAL_COORDINATES,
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

  // Deep-linking hash parsing on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (hash.startsWith('cartography') || hash.startsWith('archival-cartography')) {
      const params = new URLSearchParams(hash.includes('?') ? hash.split('?')[1] : '');
      const modeParam = params.get('mode');
      if (modeParam === 'curtain' || modeParam === 'opacity' || modeParam === 'sideBySide') {
        setComparisonMode(modeParam);
      }
      const kingdomParam = params.get('kingdom');
      if (kingdomParam) {
        const found = PRE_COLONIAL_ENTITIES.find(e => e.id === kingdomParam);
        if (found) {
          setSelectedEntity(found);
          setIsDossierOpen(true);
        }
      }
      const yearParam = params.get('year');
      if (yearParam && !isNaN(Number(yearParam))) {
        setSelectedChronologyYear(Number(yearParam));
        setIsChronologyOpen(true);
      }
      const toponymParam = params.get('toponym');
      if (toponymParam) {
        setShowToponymPins(true);
        setActiveToponymFocus({
          name: toponymParam,
          note: `Focused historical toponym on ${selectedPlate.title}.`,
        });
      }
    }
  }, []);

  // Sync state to URL hash query parameters
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams();
    if (HISTORICAL_MAP_PLATES[0] && selectedPlate.id !== HISTORICAL_MAP_PLATES[0].id) {
      params.set('plate', selectedPlate.id);
    }
    if (comparisonMode !== 'curtain') {
      params.set('mode', comparisonMode);
    }
    if (selectedEntity) {
      params.set('kingdom', selectedEntity.id);
    }
    if (selectedChronologyYear !== null) {
      params.set('year', String(selectedChronologyYear));
    }
    if (activeToponymFocus?.name) {
      params.set('toponym', activeToponymFocus.name);
    }
    const query = params.toString();
    const targetHash = query ? `archival-cartography?${query}` : 'archival-cartography';
    const currentHash = window.location.hash.replace(/^#\/?/, '').trim();
    if (currentHash !== targetHash) {
      window.history.replaceState(null, '', `#${targetHash}`);
    }
  }, [selectedPlate.id, comparisonMode, selectedEntity, selectedChronologyYear, activeToponymFocus?.name]);

  // Curtain slider drag handlers
  const handleCurtainMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setCurtainPosition(percentage);
  }, []);

  const handleMouseDownCurtain = (e: React.MouseEvent) => {
    e.stopPropagation();
    isDraggingCurtainRef.current = true;
    const onMouseMove = (moveEvent: MouseEvent) => {
      if (isDraggingCurtainRef.current) {
        handleCurtainMove(moveEvent.clientX);
      }
    };
    const onMouseUp = () => {
      isDraggingCurtainRef.current = false;
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  const handleTouchStartCurtain = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      e.stopPropagation();
      handleCurtainMove(e.touches[0].clientX);
    }
  };

  const handleTouchMoveCurtain = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      e.stopPropagation();
      handleCurtainMove(e.touches[0].clientX);
    }
  };

  const handleCurtainKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      e.stopPropagation();
      setCurtainPosition((prev) => Math.max(0, prev - step));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      e.stopPropagation();
      setCurtainPosition((prev) => Math.min(100, prev + step));
    } else if (e.key === 'Home') {
      e.preventDefault();
      e.stopPropagation();
      setCurtainPosition(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      e.stopPropagation();
      setCurtainPosition(100);
    }
  };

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

  // Toponym spatial focus handler
  const handleFocusToponym = useCallback((toponymName: string) => {
    const cleanName = toponymName.replace(/["'()]/g, '').trim();
    const match = TOPONYM_LOCATIONS[toponymName] || 
      Object.entries(TOPONYM_LOCATIONS).find(([k]) => cleanName.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(cleanName.toLowerCase()))?.[1];

    if (match) {
      setZoomLevel(match.zoom);
      setPlateZoom(match.zoom);
      setVectorZoom(match.zoom);
      setPanOffset({ x: match.x, y: match.y });
      setPlatePanOffset({ x: match.x, y: match.y });
      setVectorPanOffset({ x: match.x, y: match.y });
      setActiveToponymFocus({ name: toponymName, note: match.note });
    } else {
      setZoomLevel(1.85);
      setPlateZoom(1.85);
      setVectorZoom(1.85);
      setActiveToponymFocus({ name: toponymName, note: `Historic territory or maritime landmark observed on ${selectedPlate.title}.` });
    }
    onToponymChange?.(toponymName);
  }, [onToponymChange, selectedPlate.title]);

  // Focus initialToponym prop or URL hash toponym once spatial toponym coordinates hydrate
  useEffect(() => {
    const hashToponym =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.hash.includes('?') ? window.location.hash.split('?')[1] : '').get('toponym')
        : null;
    const targetToponym = initialToponym || hashToponym || activeToponymFocus?.name;
    if (targetToponym && toponymsLoaded) {
      setShowToponymPins(true);
      handleFocusToponym(targetToponym);
    }
  }, [initialToponym, toponymsLoaded]);

  // Pre-colonial kingdom spatial focus and centering handler
  const focusOnEntity = useCallback((entity: PreColonialEntity) => {
    const custom = KINGDOM_SPATIAL_COORDINATES[entity.id];
    const zoom = custom?.zoom || 1.40;
    const pan = custom?.panOffset || {
      x: Math.max(-180, Math.min(240, -((entity.svgCoordinates[0] - 2778) * 0.075) + 120)),
      y: Math.max(-150, Math.min(150, -((entity.svgCoordinates[1] - 2933) * 0.075)))
    };

    setShowPreColonialKingdoms(true);
    setSelectedEntity(entity);
    setSelectedTradeCorridor(null); // Clear trade corridor selection when a kingdom is selected
    setIsDossierOpen(false); // Hide Cartographic Dossier when an Old Kingdom is selected
    setIsFilmstripOpen(false); // Close Filmstrip to prevent viewport collision
    setZoomLevel(zoom);
    setPlateZoom(zoom);
    setVectorZoom(zoom);
    setPanOffset(pan);
    setPlatePanOffset(pan);
    setVectorPanOffset(pan);
    setActiveToponymFocus(null);
  }, []);

  // Pre-colonial trade corridor spatial focus and centering handler
  const focusOnTradeCorridor = useCallback((corridor: TradeCorridorPath) => {
    setSelectedTradeCorridor(corridor);
    setSelectedEntity(null);
    setIsDossierOpen(false);
    setIsFilmstripOpen(false); // Close Filmstrip to prevent viewport collision
    if (corridor.points.length > 0) {
      const xs = corridor.points.map(p => p[0]);
      const ys = corridor.points.map(p => p[1]);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const avgX = (minX + maxX) / 2;
      const avgY = (minY + maxY) / 2;
      const spanX = maxX - minX;
      const spanY = maxY - minY;
      const maxSpan = Math.max(spanX, spanY);

      let zoom = 1.35;
      if (maxSpan > 2000) zoom = 1.20;
      else if (maxSpan > 1000) zoom = 1.28;
      else if (maxSpan < 600) zoom = 1.42;

      const pan = {
        x: Math.max(-160, Math.min(220, -((avgX - 2778) * 0.065) + 110)),
        y: Math.max(-130, Math.min(130, -((avgY - 2933) * 0.065)))
      };
      setZoomLevel(zoom);
      setPlateZoom(zoom);
      setVectorZoom(zoom);
      setPanOffset(pan);
      setPlatePanOffset(pan);
      setVectorPanOffset(pan);
      setActiveToponymFocus(null);
    }
  }, []);

  // Universal Keyboard Cartographic Navigation (Arrow pan, +/- zoom, 0 reset, F fullscreen, Alt+Arrows plate step, Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      dispatchViewportKeyboardShortcut(e, {
        containerRef,
        panStep: 48,
        onEscape: () => {
          if (selectedEntity || selectedTradeCorridor || activeToponymFocus) {
            setSelectedEntity(null);
            setSelectedTradeCorridor(null);
            setActiveToponymFocus(null);
            if (onClearFocusedEntity) onClearFocusedEntity();
            resetPane('both');
          }
        },
        onPrev: () => {
          const prevIdx = (HISTORICAL_MAP_PLATES.findIndex(p => p.id === selectedPlate.id) - 1 + HISTORICAL_MAP_PLATES.length) % HISTORICAL_MAP_PLATES.length;
          const prevPlate = HISTORICAL_MAP_PLATES[prevIdx];
          if (onSelectPlate) onSelectPlate(prevPlate);
          resetPane('both');
        },
        onNext: () => {
          const nextIdx = (HISTORICAL_MAP_PLATES.findIndex(p => p.id === selectedPlate.id) + 1) % HISTORICAL_MAP_PLATES.length;
          const nextPlate = HISTORICAL_MAP_PLATES[nextIdx];
          if (onSelectPlate) onSelectPlate(nextPlate);
          resetPane('both');
        },
        onPan: (dx, dy) => nudgePan(dx, dy, 'both'),
        onZoomIn: () => zoomPane('both', 0.2),
        onZoomOut: () => zoomPane('both', -0.2),
        onReset: () => resetPane('both'),
        onToggleFullscreen: toggleFullscreen,
      });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEntity, selectedTradeCorridor, activeToponymFocus, onClearFocusedEntity, resetPane, nudgePan, zoomPane, selectedPlate.id, onSelectPlate, toggleFullscreen]);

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

  // Center and zoom when focusedEntity prop is supplied (e.g. from Kingdoms matrix view)
  useEffect(() => {
    if (focusedEntity) {
      focusOnEntity(focusedEntity);
    }
  }, [focusedEntity, focusOnEntity]);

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
            /* Full-Bleed Split-Curtain & Alpha Opacity Layered Viewport */
            <div
              className="w-full h-full flex items-center justify-center transition-transform duration-75 origin-center select-none touch-none cursor-grab active:cursor-grabbing"
              onMouseDown={primaryPanZoom.handleMouseDown}
              onMouseMove={primaryPanZoom.handleMouseMove}
              onMouseUp={primaryPanZoom.handleMouseUp}
              onMouseLeave={primaryPanZoom.handleMouseUp}
              onDoubleClick={(e) => {
                if (isCurtainOrControlTarget(e.target)) return;
                e.stopPropagation();
                zoomPane('both', 0.25);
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
                        visibleRegions={new Set(['Northern Africa', 'Western Africa', 'Central Africa', 'Eastern Africa', 'Southern Africa'])}
                        activeRegionFilter="All"
                        getCountryFill={getCountryFill}
                        handleCountryHover={() => {}}
                        handleCountryLeave={() => {}}
                        handleCountryClick={() => {}}
                        setHoveredAdmin1={() => {}}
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
                              strokeDasharray={isSelected ? "none" : "32 16"}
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
                          focusOnEntity(entity);
                          if (onSelectPreColonialEntity) onSelectPreColonialEntity(entity);
                        }}
                        onHoverEntity={setHoveredEntity}
                      />
                    )}

                    {/* Pre-Colonial Trade Corridors Vector Layer (Inside SVG coordinate space) */}
                    {showPreColonialKingdoms && showTradeCorridors && (
                      <g id="preColonialTradeCorridorsTop" transform={AFRICA_FINAL_TRANSFORM} className="pointer-events-auto">
                        <TradeCorridorVectorLayer
                          selectedCorridorId={selectedTradeCorridor?.id || null}
                          selectedKingdomId={selectedEntity?.id || null}
                          hoveredCorridorId={hoveredTradeCorridor?.id || null}
                          onSelectCorridor={(corr) => focusOnTradeCorridor(corr)}
                          onHoverCorridor={(corr) => setHoveredTradeCorridor(corr)}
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
                        onSelectToponymPin={setSelectedToponymPin}
                      />
                    )}
                  </svg>
                </div>
              )}

              {/* Floating Toponym Concordance Placard */}
              <CurtainToponymPlacard
                selectedToponymPin={selectedToponymPin}
                onSelectToponymPin={setSelectedToponymPin}
                onOpenConcordance={(antiqueName) => {
                  setSelectedToponymForModal(antiqueName);
                  setIsToponymConcordanceOpen(true);
                }}
              />

              {/* Floating Trade Corridor Hover Indicator */}
              <AnimatePresence>
                {hoveredTradeCorridor && !selectedTradeCorridor && (
                  <m.div
                    initial={{ opacity: 0, y: -15, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -15, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-16 left-1/2 -translate-x-1/2 z-35 px-4 py-2 rounded-2xl bg-stone-950/95 text-stone-100 border border-amber-500/50 shadow-2xl backdrop-blur-md text-xs font-sans flex items-center gap-3 pointer-events-none"
                  >
                    <svg viewBox="0 0 12 12" className="w-3 h-3 shrink-0 animate-pulse" aria-hidden="true">
                      <circle cx="6" cy="6" r="5" fill={hoveredTradeCorridor.color} />
                    </svg>
                    <div className="text-left">
                      <span className="font-bold text-amber-300 font-serif">{hoveredTradeCorridor.name}</span>
                      <span className="text-2xs text-stone-300 ml-2 font-mono">({hoveredTradeCorridor.startName} → {hoveredTradeCorridor.endName})</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-3xs font-mono uppercase font-bold border border-amber-500/40">
                      Click to Inspect Dossier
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
                  aria-label="Split curtain map divider"
                  aria-valuenow={Math.round(curtainPosition)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  tabIndex={0}
                  style={{ left: `${curtainPosition}%` }}
                  onMouseDown={handleMouseDownCurtain}
                  onTouchStart={handleTouchStartCurtain}
                  onTouchMove={handleTouchMoveCurtain}
                  onKeyDown={handleCurtainKeyDown}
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
