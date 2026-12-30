import React, { useEffect, useCallback } from 'react';
import { dispatchViewportKeyboardShortcut } from '../../hooks/usePanZoomViewport';
import {
  HistoricalMapPlate,
  PreColonialEntity,
  PRE_COLONIAL_ENTITIES,
  HISTORICAL_MAP_PLATES,
} from '../../data/archivalCartographyData';
import type { ComparisonMode } from './PreColonialKingdomBeaconsLayer';
import type { TradeCorridorPath } from '../../data/preColonialKingdomsDetailed';
import {
  TOPONYM_LOCATIONS,
  KINGDOM_SPATIAL_COORDINATES,
} from '../../data/historicalToponymsData';

export interface UseCurtainViewerInteractionsParams {
  containerRef: React.RefObject<HTMLDivElement | null>;
  isDraggingCurtainRef: React.MutableRefObject<boolean>;
  selectedPlate: HistoricalMapPlate;
  onSelectPlate?: (plate: HistoricalMapPlate) => void;
  comparisonMode: ComparisonMode;
  setComparisonMode: React.Dispatch<React.SetStateAction<ComparisonMode>>;
  selectedEntity: PreColonialEntity | null;
  setSelectedEntity: React.Dispatch<React.SetStateAction<PreColonialEntity | null>>;
  selectedTradeCorridor: TradeCorridorPath | null;
  setSelectedTradeCorridor: React.Dispatch<React.SetStateAction<TradeCorridorPath | null>>;
  selectedChronologyYear: number | null;
  setSelectedChronologyYear: React.Dispatch<React.SetStateAction<number | null>>;
  setIsChronologyOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setShowPreColonialKingdoms: React.Dispatch<React.SetStateAction<boolean>>;
  setShowToponymPins: React.Dispatch<React.SetStateAction<boolean>>;
  activeToponymFocus: { name: string; note: string } | null;
  setActiveToponymFocus: React.Dispatch<React.SetStateAction<{ name: string; note: string } | null>>;
  setIsDossierOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsFilmstripOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setCurtainPosition: React.Dispatch<React.SetStateAction<number>>;
  setZoomLevel: React.Dispatch<React.SetStateAction<number>>;
  setPlateZoom: React.Dispatch<React.SetStateAction<number>>;
  setVectorZoom: React.Dispatch<React.SetStateAction<number>>;
  setPanOffset: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
  setPlatePanOffset: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
  setVectorPanOffset: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
  zoomPane: (target: 'both' | 'plate' | 'vector', delta: number) => void;
  resetPane: (target: 'both' | 'plate' | 'vector') => void;
  nudgePan: (dx: number, dy: number, target?: 'both' | 'plate' | 'vector') => void;
  toggleFullscreen: () => void;
  focusedEntity?: PreColonialEntity | null;
  onClearFocusedEntity?: () => void;
  initialToponym?: string;
  onToponymChange?: (toponym: string | undefined) => void;
  toponymsLoaded: boolean;
}

export function useCurtainViewerInteractions({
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
}: UseCurtainViewerInteractionsParams) {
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
    const currentHash = window.location.hash.replace(/^#\/?/, '').trim();
    if (!currentHash.startsWith('archival-cartography') && !currentHash.startsWith('cartography')) return;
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
    const qIdx = currentHash.indexOf('?');
    if (qIdx >= 0) {
      const existing = new URLSearchParams(currentHash.slice(qIdx + 1));
      const modal = existing.get('modal');
      if (modal) {
        params.set('modal', modal);
        const report = existing.get('report');
        if (report) params.set('report', report);
      }
    }
    const query = params.toString();
    const targetHash = query ? `archival-cartography?${query}` : 'archival-cartography';
    if (currentHash !== targetHash) {
      try {
        window.history.replaceState(null, '', `#${targetHash}`);
      } catch {
        // Ignore opaque-origin iframe history errors
      }
    }
  }, [selectedPlate.id, comparisonMode, selectedEntity, selectedChronologyYear, activeToponymFocus?.name]);

  // Curtain slider drag handlers
  const handleCurtainMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setCurtainPosition(percentage);
  }, [containerRef, setCurtainPosition]);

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

  // Toponym spatial focus handler
  const handleFocusToponym = useCallback((toponymName: string) => {
    const cleanName = toponymName.replace(/["'()]/g, '').trim();
    const match = TOPONYM_LOCATIONS[toponymName] ||
      Object.entries(TOPONYM_LOCATIONS).find(
        ([k]) => cleanName.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(cleanName.toLowerCase())
      )?.[1];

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
  }, [onToponymChange, selectedPlate.title, setActiveToponymFocus, setPanOffset, setPlatePanOffset, setPlateZoom, setVectorPanOffset, setVectorZoom, setZoomLevel]);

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
      y: Math.max(-150, Math.min(150, -((entity.svgCoordinates[1] - 2933) * 0.075))),
    };

    setShowPreColonialKingdoms(true);
    setSelectedEntity(entity);
    setSelectedTradeCorridor(null);
    setIsDossierOpen(false);
    setIsFilmstripOpen(false);
    setZoomLevel(zoom);
    setPlateZoom(zoom);
    setVectorZoom(zoom);
    setPanOffset(pan);
    setPlatePanOffset(pan);
    setVectorPanOffset(pan);
    setActiveToponymFocus(null);
  }, [setActiveToponymFocus, setIsDossierOpen, setIsFilmstripOpen, setPanOffset, setPlatePanOffset, setPlateZoom, setSelectedEntity, setSelectedTradeCorridor, setShowPreColonialKingdoms, setVectorPanOffset, setVectorZoom, setZoomLevel]);

  // Pre-colonial trade corridor spatial focus and centering handler
  const focusOnTradeCorridor = useCallback((corridor: TradeCorridorPath) => {
    setSelectedTradeCorridor(corridor);
    setSelectedEntity(null);
    setIsDossierOpen(false);
    setIsFilmstripOpen(false);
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
        y: Math.max(-130, Math.min(130, -((avgY - 2933) * 0.065))),
      };
      setZoomLevel(zoom);
      setPlateZoom(zoom);
      setVectorZoom(zoom);
      setPanOffset(pan);
      setPlatePanOffset(pan);
      setVectorPanOffset(pan);
      setActiveToponymFocus(null);
    }
  }, [setActiveToponymFocus, setIsDossierOpen, setIsFilmstripOpen, setPanOffset, setPlatePanOffset, setPlateZoom, setSelectedEntity, setSelectedTradeCorridor, setVectorPanOffset, setVectorZoom, setZoomLevel]);

  // Universal Keyboard Cartographic Navigation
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
  }, [containerRef, selectedEntity, selectedTradeCorridor, activeToponymFocus, onClearFocusedEntity, resetPane, nudgePan, zoomPane, selectedPlate.id, onSelectPlate, toggleFullscreen, setActiveToponymFocus, setSelectedEntity, setSelectedTradeCorridor]);

  // Center and zoom when focusedEntity prop is supplied
  useEffect(() => {
    if (focusedEntity) {
      focusOnEntity(focusedEntity);
    }
  }, [focusedEntity, focusOnEntity]);

  return {
    handleMouseDownCurtain,
    handleTouchStartCurtain,
    handleTouchMoveCurtain,
    handleCurtainKeyDown,
    handleFocusToponym,
    focusOnEntity,
    focusOnTradeCorridor,
  };
}
