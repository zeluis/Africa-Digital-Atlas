import React, { useEffect, useRef, useCallback } from 'react';
import { CX, CY } from '../../data/afriataMasterTreeData';
import { getCanonicalCountryForEthnic } from '../../data/ethnicToCountryMap';
import type { MolecularDivergenceNode } from './MolecularMigrationOverlay';
import { SelectedEntityData, normalizeCountrySlug } from './afriataExplorerMaps';
import { computeCountryRegionBounds } from './afriataCountryZoom';

export interface AfriataLayerVisibility {
  nodes: boolean;
  branches: boolean;
  crucibles: boolean;
  labels: boolean;
  tastCohorts: boolean;
}

export interface UseAfriataCameraControlsParams {
  containerRef: React.RefObject<HTMLDivElement | null>;
  setFitScale: React.Dispatch<React.SetStateAction<number>>;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  setPos: React.Dispatch<React.SetStateAction<{ x: number; y: number }>>;
  panToCoordinates: (x: number, y: number, targetZoom: number, options?: { xOffset?: number }) => void;
  fitToBounds: (
    bounds: { minX: number; minY: number; maxX: number; maxY: number },
    options?: { padding?: number; maxZoom?: number; minZoom?: number; drawerWidth?: number }
  ) => void;
  resetTerritoryDisplacements: () => void;
  alignCountryGeometryUnderLabel: (countryName: string) => void;
  isDossierCollapsed: boolean;
  setSelectedEntity: React.Dispatch<React.SetStateAction<SelectedEntityData | null>>;
  setSelectedMolecularNode: React.Dispatch<React.SetStateAction<MolecularDivergenceNode | null>>;
  setIsMolecularOverlayOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setLayerVisibility: React.Dispatch<React.SetStateAction<AfriataLayerVisibility>>;
  setActiveTastLayer: React.Dispatch<React.SetStateAction<'all' | 'first' | 'second' | 'third'>>;
  setLiveAnnouncement: React.Dispatch<React.SetStateAction<string>>;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  setSelectedRegion: React.Dispatch<React.SetStateAction<string>>;
  setSelectedCountry: React.Dispatch<React.SetStateAction<string>>;
  setSelectedLinguisticFamily: React.Dispatch<React.SetStateAction<string>>;
  setIsSearchDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export function useAfriataCameraControls({
  containerRef,
  setFitScale,
  setZoom,
  setPos,
  panToCoordinates,
  fitToBounds,
  resetTerritoryDisplacements,
  alignCountryGeometryUnderLabel,
  isDossierCollapsed,
  setSelectedEntity,
  setSelectedMolecularNode,
  setIsMolecularOverlayOpen,
  setLayerVisibility,
  setActiveTastLayer,
  setLiveAnnouncement,
  setSearchQuery,
  setSelectedRegion,
  setSelectedCountry,
  setSelectedLinguisticFamily,
  setIsSearchDropdownOpen,
}: UseAfriataCameraControlsParams) {
  const crucibleTimerRef = useRef<number | null>(null);
  const initialFramedRef = useRef(false);
  const hasUserInteractedRef = useRef(false);

  // Fit View: Full continental tree overview (hard minimum scale limit 64% enforced, centered)
  const fitView = useCallback(() => {
    resetTerritoryDisplacements();
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;

    const optimalScale = Math.max(clientWidth, clientHeight) / 2800;
    const clampedScale = Math.min(Math.max(optimalScale, 0.45), 1.25);
    const minZoom = 0.64;

    setFitScale(clampedScale);
    setZoom(minZoom);
    const nextScale = clampedScale * minZoom;
    setPos({
      x: clientWidth / 2 - CX * nextScale,
      y: clientHeight / 2 - CY * nextScale,
    });
  }, [containerRef, setFitScale, setZoom, setPos, resetTerritoryDisplacements]);

  // Molecular Migration Overlay Toggle Handler
  const handleToggleMolecularOverlay = useCallback(() => {
    setIsMolecularOverlayOpen(prev => {
      const next = !prev;
      if (next) {
        resetTerritoryDisplacements();
        setSelectedEntity(null);
        panToCoordinates(CX, CY, 1.15, { xOffset: 0 });
        setLayerVisibility({
          nodes: false,
          branches: false,
          crucibles: false,
          labels: false,
          tastCohorts: false,
        });
        setActiveTastLayer('all');
        setLiveAnnouncement('Molecular Migration & Genetics Overlay activated: centered on continental divergence hub, layers toggled off');
      } else {
        setSelectedMolecularNode(null);
        resetTerritoryDisplacements();
        fitView();
        setLayerVisibility({
          nodes: true,
          branches: true,
          crucibles: true,
          labels: true,
          tastCohorts: true,
        });
        setActiveTastLayer('all');
        setLiveAnnouncement('Molecular Migration Overlay closed: reset to Full Tree overview with all layers toggled ON');
      }
      return next;
    });
  }, [panToCoordinates, resetTerritoryDisplacements, fitView, setActiveTastLayer, setIsMolecularOverlayOpen, setLayerVisibility, setLiveAnnouncement, setSelectedEntity, setSelectedMolecularNode]);

  // Prominent view: Zoom and center directly on the Cabo Verde Maritime Crucible ellipse node & lineages
  const panToCrucible = useCallback(() => {
    resetTerritoryDisplacements();
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    const optimalScale = Math.max(clientWidth, clientHeight) / 2800;
    const clampedScale = Math.min(Math.max(optimalScale, 0.45), 1.25);
    const targetZoom = 2.8;
    setFitScale(clampedScale);
    setZoom(targetZoom);
    const targetX = 1188.4369;
    const targetY = 2708.2075;
    const nextScale = clampedScale * targetZoom;
    setPos({
      x: clientWidth / 2 - targetX * nextScale,
      y: clientHeight / 2 - targetY * nextScale,
    });
    setLiveAnnouncement('Framed West Africa conduit: Cabo Verde Maritime Crucible & Atlantic lineages');
    if (crucibleTimerRef.current !== null) {
      window.clearTimeout(crucibleTimerRef.current);
    }
    crucibleTimerRef.current = window.setTimeout(() => {
      crucibleTimerRef.current = null;
      alignCountryGeometryUnderLabel('Cabo Verde');
    }, 60);
  }, [containerRef, setFitScale, setZoom, setPos, resetTerritoryDisplacements, alignCountryGeometryUnderLabel, setLiveAnnouncement]);

  useEffect(() => {
    return () => {
      if (crucibleTimerRef.current !== null) {
        window.clearTimeout(crucibleTimerRef.current);
        crucibleTimerRef.current = null;
      }
    };
  }, []);

  // Upper middle top region start view
  const startUpperTopView = useCallback(() => {
    resetTerritoryDisplacements();
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    const optimalScale = Math.max(clientWidth, clientHeight) / 2800;
    const clampedScale = Math.min(Math.max(optimalScale, 0.45), 1.25);
    const startZoom = 1.0;
    setFitScale(clampedScale);
    setZoom(startZoom);
    const targetX = CX;
    const targetY = 1150;
    const nextScale = clampedScale * startZoom;
    setPos({
      x: clientWidth / 2 - targetX * nextScale,
      y: clientHeight / 2 - targetY * nextScale,
    });
  }, [containerRef, setFitScale, setZoom, setPos, resetTerritoryDisplacements]);

  // Handler to clear all selection and reset view and search fields
  const handleClearFocus = useCallback(() => {
    setSelectedEntity(null);
    setSearchQuery('');
    setSelectedRegion('All');
    setSelectedCountry('All');
    setSelectedLinguisticFamily('All');
    setIsSearchDropdownOpen(false);
    resetTerritoryDisplacements();
    fitView();
    setLiveAnnouncement('View reset to full continental overview');
  }, [fitView, resetTerritoryDisplacements, setIsSearchDropdownOpen, setLiveAnnouncement, setSearchQuery, setSelectedCountry, setSelectedEntity, setSelectedLinguisticFamily, setSelectedRegion]);

  // Initial load: start at upper canopy, and on resize re-center until user interacts
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const tryFrameOrUpdateFit = () => {
      if (el.clientWidth <= 0 || el.clientHeight <= 0) return;
      if (!initialFramedRef.current || !hasUserInteractedRef.current) {
        initialFramedRef.current = true;
        startUpperTopView();
      } else {
        const optimalScale = Math.max(el.clientWidth, el.clientHeight) / 2800;
        const clampedScale = Math.min(Math.max(optimalScale, 0.45), 1.25);
        setFitScale(clampedScale);
      }
    };

    tryFrameOrUpdateFit();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(tryFrameOrUpdateFit);
      observer.observe(el);
    }
    window.addEventListener('resize', tryFrameOrUpdateFit);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', tryFrameOrUpdateFit);
    };
  }, [containerRef, setFitScale, startUpperTopView]);

  // Precision aggregate zoom transition to bring all country branches, nodes, labels, and contours clearly in view
  const zoomToCountryRegion = useCallback((countryName: string, entityFallbackCoords?: { x: number; y: number }) => {
    if (!containerRef.current || !countryName) return;

    const authorCountry = getCanonicalCountryForEthnic(countryName);
    const canonicalCountry = authorCountry || countryName;
    const cleanSlug = normalizeCountrySlug(canonicalCountry);

    alignCountryGeometryUnderLabel(canonicalCountry);

    const { conduit, bounds } = computeCountryRegionBounds({
      containerEl: containerRef.current,
      canonicalCountry,
      cleanSlug,
      entityFallbackCoords,
    });

    const drawerOffset = isDossierCollapsed ? 0 : 380;
    if (bounds) {
      fitToBounds(bounds, { padding: 90, maxZoom: 2.6, minZoom: 0.85, drawerWidth: drawerOffset });
      setLiveAnnouncement(`Framed sovereign country silhouette, lineage branches, and nodes for ${canonicalCountry}`);
      return;
    }

    if (conduit) {
      panToCoordinates(conduit.labelX, conduit.labelY, 1.9, { xOffset: drawerOffset });
      setLiveAnnouncement(`Framed ${canonicalCountry} conduit and branches`);
    } else if (entityFallbackCoords && entityFallbackCoords.x > 100 && entityFallbackCoords.y > 100) {
      panToCoordinates(entityFallbackCoords.x, entityFallbackCoords.y, 1.9, { xOffset: drawerOffset });
      setLiveAnnouncement(`Framed ${canonicalCountry} lineages`);
    }
  }, [containerRef, fitToBounds, panToCoordinates, isDossierCollapsed, alignCountryGeometryUnderLabel, setLiveAnnouncement]);

  return {
    hasUserInteractedRef,
    fitView,
    handleToggleMolecularOverlay,
    panToCrucible,
    handleClearFocus,
    zoomToCountryRegion,
  };
}
