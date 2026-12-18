import React, { useState, useEffect, useRef, useCallback, useMemo, Suspense } from 'react';
import './ethnicTreeCanvas.css';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import type { MolecularDivergenceNode } from './MolecularMigrationOverlay';
import { extractCspSafeSvg, CspSafeSvgResult } from '../../utils/sanitizeSvg';
import { useAdoptedCssStyleSheet } from '../../hooks/useAdoptedCssStyleSheet';
import {
  VBW,
  VBH,
  CX,
  CY,
  AFRIATA_COUNTRY_CONDUITS,
} from '../../data/afriataMasterTreeData';
import { getMajorLinguisticFamilies } from '../../services/wikipediaService';
import { findWikipediaEntry, useWikipediaAtlasLoaded } from '../../data/wikipediaEthnicAtlas';
import { useAfriataGeographyLoaded } from '../../data/afriataGeographyData';
import { useFocalCanvasPanZoom } from '../../hooks/usePanZoomViewport';
import { getCanonicalCountryForEthnic, useEthnicToCountryMapLoaded } from '../../data/ethnicToCountryMap';
import type { WorkerSearchRequest, WorkerSearchResponse } from '../../workers/ethnicAtlasWorker';
import {
  SelectedEntityData,
  COUNTRY_TO_GEO_ID_MAP,
  getGeoCountryId,
  HISTORICAL_REGION_COUNTRY_MAP,
  getCachedEthnicTreeSvg,
  loadSharedEthnicTreeSvg,
  normalizeCountrySlug,
} from './afriataExplorerMaps';
import {
  DisplacedGeoElement,
  resetDisplacedTerritories,
  alignCountryGeometryToLabel,
} from './afriataTerritoryAlignment';
import { computeCountryRegionBounds } from './afriataCountryZoom';
import {
  AfriataWorkerSearchItem,
  buildAfriataSearchIndex,
  filterAfriataSearchResults,
} from './afriataSearchIndex';
import { resolveEntityFromSvgElementData } from './afriataExplorerResolver';
import { resolveSvgClickEntity } from './afriataSvgClick';
import { AfriataExplorerTopBar } from './AfriataExplorerTopBar';
import { AfriataCanvasVectorOverlays, AfriataStageScreenOverlays } from './AfriataCanvasOverlays';
import { AfriataExplorerDossierHost } from './AfriataExplorerDossierHost';
const AfriataExplorerLeftDock = lazyWithRetry(
  () => import('./AfriataExplorerLeftDock').then(m => ({ default: m.AfriataExplorerLeftDock })),
  'AfriataExplorerLeftDock'
);

export type { SelectedEntityData };
export { COUNTRY_TO_GEO_ID_MAP, getGeoCountryId };

interface AfriataExplorerProps {
  onSelectReport?: (reportId: string) => void;
  onNavigateToSlaveTrade?: () => void;
  onNavigateToMolecular?: () => void;
  onNavigateToFoundations?: () => void;
  onNavigateToLanguages?: (langId?: string) => void;
  initialEthnicGroupId?: string;
}



interface AfriataRawSvgHostProps {
  hostRef: React.RefObject<HTMLDivElement | null>;
  canvasBg: 'parchment' | 'white' | 'sepia';
  svgHtml: { __html: string };
  onSvgClick: (e: React.MouseEvent<HTMLDivElement>) => void;
}

const AfriataRawSvgHost: React.FC<AfriataRawSvgHostProps> = React.memo(({
  hostRef,
  canvasBg,
  svgHtml,
  onSvgClick,
}) => (
  <div
    ref={hostRef}
    data-canvas-bg={canvasBg}
    style={{
      width: `${VBW}px`,
      height: `${VBH}px`,
    }}
    className="afriata-explorer-canvas-bg relative select-none pointer-events-auto [&>svg]:w-full [&>svg]:h-full [&>svg]:block cursor-pointer transition-colors duration-200"
    dangerouslySetInnerHTML={svgHtml}
    onClick={onSvgClick}
  />
));

const CONTAINER_GROUP_IDS = new Set([
  'afriata-master-sovereign-svg',
  'LABELS',
  'TREE',
  'GEOGRAPHY',
  'TAST',
  'CRUCIBLE',
  'geo--Africa--un-geoscheme',
]);

export const AfriataExplorer: React.FC<AfriataExplorerProps> = ({
  onSelectReport,
  onNavigateToSlaveTrade,
  onNavigateToMolecular,
  onNavigateToFoundations,
  onNavigateToLanguages,
  initialEthnicGroupId
}) => {
  const wikiAtlasLoaded = useWikipediaAtlasLoaded();
  const geographyLoaded = useAfriataGeographyLoaded();
  useEthnicToCountryMapLoaded();
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const crucibleTimerRef = useRef<number | null>(null);

  // Accessible ARIA announcement for screen readers on camera refocus
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('Afriata sovereign ethnic tree loaded');

  // Shared Viewport, Zoom, Pan & Keyboard/Pinch/Inertia state via unified hook
  const {
    zoom,
    setZoom,
    fitScale,
    setFitScale,
    pos,
    setPos,
    isDragging,
    isDraggingState,
    dragStart,
    isPinching,
    getContainerRect,
    handleZoomDelta,
    panToCoordinates,
    fitToBounds,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  } = useFocalCanvasPanZoom(containerRef, {
    initialZoom: 1.0,
    minZoom: 0.64,
    maxZoom: 6.0,
    baseFitScale: 0.65,
    panStep: 48,
    wheelZoomInFactor: 1.12,
    wheelZoomOutFactor: 0.89,
  });

  // Custom SVG upload and dynamic fetch state
  const [customSvgAsset, setCustomSvgAsset] = useState<CspSafeSvgResult | null>(() => getCachedEthnicTreeSvg());
  const [isSvgLoading, setIsSvgLoading] = useState<boolean>(() => !getCachedEthnicTreeSvg());
  const [canvasBg, setCanvasBg] = useState<'parchment' | 'white' | 'sepia'>('parchment');

  // Dynamically fetch public master SVG once (shared across StrictMode mounts)
  useEffect(() => {
    const cached = getCachedEthnicTreeSvg();
    if (cached) {
      setCustomSvgAsset(prev => prev || cached);
      setIsSvgLoading(false);
      return;
    }

    let isMounted = true;
    const loadingTimer = setTimeout(() => {
      if (isMounted) setIsSvgLoading(false);
    }, 450);

    loadSharedEthnicTreeSvg()
      .then(svgResult => {
        if (isMounted && svgResult) {
          setCustomSvgAsset(svgResult);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsSvgLoading(false);
        }
      });

    return () => {
      isMounted = false;
      clearTimeout(loadingTimer);
    };
  }, []);

  // Active SVG markup & extracted CSS (mounted via Constructable Stylesheets for strict CSP)
  const { rawSvgToDisplay, svgCssText } = useMemo(() => {
    if (!customSvgAsset?.svgMarkup) {
      return { rawSvgToDisplay: '', svgCssText: '' };
    }
    let svg = customSvgAsset.svgMarkup;
    if (!svg.includes('id="afriata-master-sovereign-svg"')) {
      svg = svg.replace(/<svg(?=[\s>])/i, '<svg id="afriata-master-sovereign-svg"');
    }
    if (!svg.includes('data-author=')) {
      svg = svg.replace(/<svg(?=[\s>])/i, '<svg data-author="ZéLuis F. Correia" data-curator="Afriata" data-license="CC BY 4.0 (LICENSE-ASSETS)" data-copyright="© 2024-2026 ZéLuis F. Correia (Afriata). Licensed under CC BY 4.0." data-doi="10.6084/m9.figshare.34065711"');
    }
    return {
      rawSvgToDisplay: svg,
      svgCssText: customSvgAsset.cssText,
    };
  }, [customSvgAsset]);

  const svgHtml = useMemo(() => ({ __html: rawSvgToDisplay }), [rawSvgToDisplay]);
  useAdoptedCssStyleSheet(svgCssText);
  const svgCanvasHostRef = useRef<HTMLDivElement>(null);

  // Selection & Inspector state
  const [selectedEntity, setSelectedEntity] = useState<SelectedEntityData | null>(null);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedCountry, setSelectedCountry] = useState<string>('All');
  const [selectedLinguisticFamily, setSelectedLinguisticFamily] = useState<string>('All');
  const [activeTastLayer, setActiveTastLayer] = useState<'all' | 'first' | 'second' | 'third'>('all');
  
  // Top control bar dropdown states (Filters/Layers & TAST cohort basins)
  const [isLayersDropdownOpen, setIsLayersDropdownOpen] = useState<boolean>(false);
  const [isTastDropdownOpen, setIsTastDropdownOpen] = useState<boolean>(false);
  
  // Expandable bottom control bar state (user requested: only expand by clicking icon)
  const [isControlBarExpanded, setIsControlBarExpanded] = useState<boolean>(false);
  // Top bar expanded/collapsed title state
  const [isTopBarExpanded, setIsTopBarExpanded] = useState<boolean>(false);
  // Africa UN Geo Scheme continent visibility on geography layer
  const [showUnGeoScheme, setShowUnGeoScheme] = useState<boolean>(true);
  // Sovereign silhouette spotlight glow (dims tree and highlights country contour)
  const [silhouetteGlowEnabled, setSilhouetteGlowEnabled] = useState<boolean>(true);
  // Search dropdown open state
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState<boolean>(false);

  // Cultural Dossier Collapse States
  const [isDossierCollapsed, setIsDossierCollapsed] = useState<boolean>(false);
  const [isCountryDossierCollapsed, setIsCountryDossierCollapsed] = useState<boolean>(false);

  // Independent Country Geography Alignment Engine
  // Transforms the SVG geography polygon directly under the radial country/ethnic label upon zoom
  const [isTerritoryAlignmentEnabled, setIsTerritoryAlignmentEnabled] = useState<boolean>(true);
  const displacedGeoElementsRef = useRef<DisplacedGeoElement[]>([]);

  const resetTerritoryDisplacements = useCallback(() => {
    displacedGeoElementsRef.current = resetDisplacedTerritories(displacedGeoElementsRef.current);
  }, []);

  const alignCountryGeometryUnderLabel = useCallback((countryName: string) => {
    displacedGeoElementsRef.current = alignCountryGeometryToLabel({
      containerEl: containerRef.current,
      countryName,
      isEnabled: isTerritoryAlignmentEnabled,
      displacedElements: displacedGeoElementsRef.current,
    });
  }, [containerRef, isTerritoryAlignmentEnabled]);

  // Unified Floating Pill & Draggable Panel States (User requested: Unified Collapsed Pill default)
  const [isUnifiedPanelOpen, setIsUnifiedPanelOpen] = useState<boolean>(false);
  const [isUnifiedPanelMinimized, setIsUnifiedPanelMinimized] = useState<boolean>(false);
  
  // Molecular Anthropology & Migration Overlay State
  const [isMolecularOverlayOpen, setIsMolecularOverlayOpen] = useState<boolean>(false);
  const [selectedMolecularNode, setSelectedMolecularNode] = useState<MolecularDivergenceNode | null>(null);

  // Reactive Scoped CSS Layer Visibility Toggles
  const [layerVisibility, setLayerVisibility] = useState<{
    nodes: boolean;
    branches: boolean;
    crucibles: boolean;
    labels: boolean;
    tastCohorts: boolean;
  }>({
    nodes: true,
    branches: true,
    crucibles: true,
    labels: true,
    tastCohorts: true,
  });
  
  // Web Worker for asynchronous background ethnic search and indexation
  const [workerSearchResults, setWorkerSearchResults] = useState<AfriataWorkerSearchItem[] | null>(null);
  const ethnicWorkerRef = useRef<Worker | null>(null);

  // Transient Pinch-to-Zoom feedback badge state
  const [showPinchFeedback, setShowPinchFeedback] = useState<boolean>(false);
  const pinchFeedbackTimeoutRef = useRef<number | null>(null);
  
  const majorLinguisticFamilies = useMemo(() => getMajorLinguisticFamilies(), []);

  // Lazy-mount left dock only once first opened so initial chunk stays lean
  const [hasOpenedLeftDock, setHasOpenedLeftDock] = useState<boolean>(false);
  useEffect(() => {
    if (isUnifiedPanelOpen && !hasOpenedLeftDock) {
      setHasOpenedLeftDock(true);
    }
  }, [isUnifiedPanelOpen, hasOpenedLeftDock]);

  // Fit View: Full continental tree overview (hard minimum scale limit 64% enforced, centered)
  const fitView = useCallback(() => {
    resetTerritoryDisplacements();
    if (!containerRef.current) return;
    const { clientWidth, clientHeight } = containerRef.current;
    
    const optimalScale = Math.max(clientWidth, clientHeight) / 2800;
    const clampedScale = Math.min(Math.max(optimalScale, 0.45), 1.25);
    const minZoom = 0.64; // Enforced hard minimum scale limit of 64% (0.64)
    
    setFitScale(clampedScale);
    setZoom(minZoom);
    const nextScale = clampedScale * minZoom;
    setPos({
      x: clientWidth / 2 - CX * nextScale,
      y: clientHeight / 2 - CY * nextScale
    });
  }, [containerRef, setFitScale, setZoom, setPos, resetTerritoryDisplacements]);

  // Molecular Migration Overlay Toggle Handler
  // On Activate: Centers on view and toggles all layer filters (Lineage Nodes, Lineage Branches, Text labels, TAST layer) OFF
  // On Exit/Close: Resets view to initial Full Tree overview with all layers toggled back ON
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
  }, [panToCoordinates, resetTerritoryDisplacements, fitView]);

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
    // Focus coordinates: Cabo Verde ellipse node (cx="1188.4369" cy="2708.2075")
    const targetX = 1188.4369;
    const targetY = 2708.2075;
    const nextScale = clampedScale * targetZoom;
    setPos({
      x: clientWidth / 2 - targetX * nextScale,
      y: clientHeight / 2 - targetY * nextScale
    });
    setLiveAnnouncement('Framed West Africa conduit: Cabo Verde Maritime Crucible & Atlantic lineages');
    if (crucibleTimerRef.current !== null) {
      window.clearTimeout(crucibleTimerRef.current);
    }
    crucibleTimerRef.current = window.setTimeout(() => {
      crucibleTimerRef.current = null;
      alignCountryGeometryUnderLabel('Cabo Verde');
    }, 60);
  }, [containerRef, setFitScale, setZoom, setPos, resetTerritoryDisplacements, alignCountryGeometryUnderLabel]);

  useEffect(() => {
    return () => {
      if (crucibleTimerRef.current !== null) {
        window.clearTimeout(crucibleTimerRef.current);
        crucibleTimerRef.current = null;
      }
      if (pinchFeedbackTimeoutRef.current !== null) {
        window.clearTimeout(pinchFeedbackTimeoutRef.current);
        pinchFeedbackTimeoutRef.current = null;
      }
    };
  }, []);

  // Dedicated TAST Cohort cycling zoom function (Zooms 1st WCA -> 2nd Bights -> 3rd Upper Guinea -> All Overview)
  const cycleTastCohortZoom = useCallback(() => {
    resetTerritoryDisplacements();
    setActiveTastLayer(current => {
      if (current === 'all') {
        panToCoordinates(2011.6, 2397.0, 2.0);
        setLiveAnnouncement('Framed 1st Historical Cohort: West Central Africa (5.69M Captives)');
        return 'first';
      } else if (current === 'first') {
        panToCoordinates(2110.1, 2085.3, 2.0);
        setLiveAnnouncement('Framed 2nd Historical Cohort: Bights of Benin & Biafra (4.80M Captives)');
        return 'second';
      } else if (current === 'second') {
        panToCoordinates(2045.5, 1950.1, 2.0);
        setLiveAnnouncement('Framed 3rd Historical Cohort: Upper Guinea & Senegambia (2.02M Captives)');
        return 'third';
      } else {
        panToCoordinates(2000, 2000, 1.05);
        setLiveAnnouncement('Framed all Trans-Atlantic Slave Trade (TAST) historical cohorts');
        return 'all';
      }
    });
  }, [panToCoordinates, resetTerritoryDisplacements]);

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
    // Upper middle top region of the tree canopy
    const targetX = CX; // 2166.382
    const targetY = 1150; // Upper middle top region
    const nextScale = clampedScale * startZoom;
    setPos({
      x: clientWidth / 2 - targetX * nextScale,
      y: clientHeight / 2 - targetY * nextScale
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
  }, [fitView, resetTerritoryDisplacements]);

  // Initial load: start at upper canopy, and on resize re-center until user interacts, then preserve active pan/zoom
  const initialFramedRef = useRef(false);
  const hasUserInteractedRef = useRef(false);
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
  }, [setFitScale, startUpperTopView]);

  // Precision aggregate zoom transition to bring all country branches, nodes, labels, and contours clearly in view
  const zoomToCountryRegion = useCallback((countryName: string, entityFallbackCoords?: { x: number, y: number }) => {
    if (!containerRef.current || !countryName) return;
    
    // Resolve canonical country name if an ethnic or regional name was passed
    const authorCountry = getCanonicalCountryForEthnic(countryName);
    const canonicalCountry = authorCountry || countryName;

    const cleanSlug = normalizeCountrySlug(canonicalCountry);

    // 1. Center SVG Country Territory polygon under lineage label on zoom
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
  }, [fitToBounds, panToCoordinates, isDossierCollapsed, alignCountryGeometryUnderLabel]);

  // Combined search dataset enriched with Wikipedia African Atlas
  // Initialize Web Worker for background search off-main-thread
  useEffect(() => {
    try {
      ethnicWorkerRef.current = new Worker(
        new URL('../../workers/ethnicAtlasWorker.ts', import.meta.url),
        { type: 'module' }
      );

      ethnicWorkerRef.current.onmessage = (e: MessageEvent<WorkerSearchResponse>) => {
        if (e.data.type === 'SEARCH_AND_INDEX_RESULT') {
          const mapped = e.data.results.map(entry => {
            // Find coordinate conduit if already in tree or match from homeland string
            const matchedConduit = AFRIATA_COUNTRY_CONDUITS.find(c => 
              (entry.homeland && entry.homeland.toLowerCase().includes(c.name.toLowerCase())) ||
              c.ethnicGroups.some(g => g.name.toLowerCase() === entry.name.toLowerCase())
            );
            const eg = matchedConduit?.ethnicGroups.find(g => 
              g.name.toLowerCase() === entry.name.toLowerCase()
            );

            return {
              id: `worker-${entry.name.toLowerCase().replace(/\s+/g, '-')}`,
              name: entry.name,
              type: 'ethnic' as const,
              region: matchedConduit?.region || 'African Continent',
              country: matchedConduit?.name || entry.homeland || undefined,
              languages: entry.languages || undefined,
              x: eg?.nodeX,
              y: eg?.nodeY
            };
          });
          setWorkerSearchResults(mapped);
        }
      };
    } catch {
      // Fallback cleanly to main thread if worker environment is unavailable
      ethnicWorkerRef.current = null;
    }

    return () => {
      ethnicWorkerRef.current?.terminate();
      ethnicWorkerRef.current = null;
    };
  }, []);

  // Post search task to Web Worker when user types or filters change
  useEffect(() => {
    if (!searchQuery.trim()) {
      setWorkerSearchResults(null);
      return;
    }

    if (ethnicWorkerRef.current) {
      const req: WorkerSearchRequest = {
        type: 'SEARCH_AND_INDEX',
        query: searchQuery,
        region: selectedRegion,
        country: selectedCountry,
        linguisticFamily: selectedLinguisticFamily
      };
      ethnicWorkerRef.current.postMessage(req);
    }
  }, [searchQuery, selectedRegion, selectedCountry, selectedLinguisticFamily]);

  // Track active pinching to display floating feedback chip
  useEffect(() => {
    if (isPinching) {
      setShowPinchFeedback(true);
      if (pinchFeedbackTimeoutRef.current) {
        window.clearTimeout(pinchFeedbackTimeoutRef.current);
        pinchFeedbackTimeoutRef.current = null;
      }
    } else if (showPinchFeedback) {
      pinchFeedbackTimeoutRef.current = window.setTimeout(() => {
        setShowPinchFeedback(false);
      }, 900);
    }
    return () => {
      if (pinchFeedbackTimeoutRef.current) {
        window.clearTimeout(pinchFeedbackTimeoutRef.current);
      }
    };
  }, [isPinching, showPinchFeedback]);

  // Combined search dataset enriched with Wikipedia African Atlas & Historical Regions
  const searchIndex = useMemo(() => {
    void wikiAtlasLoaded;
    void geographyLoaded;
    return buildAfriataSearchIndex();
  }, [wikiAtlasLoaded, geographyLoaded]);

  const searchResults = useMemo(() => {
    return filterAfriataSearchResults({
      searchQuery,
      searchIndex,
      workerSearchResults,
    });
  }, [searchQuery, searchIndex, workerSearchResults]);

  // Deep-link into specific ethnic group when initialEthnicGroupId is provided
  const lastAppliedGroupRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!initialEthnicGroupId || !rawSvgToDisplay) return;
    if (lastAppliedGroupRef.current === initialEthnicGroupId) return;

    const rawTrimmed = decodeURIComponent(initialEthnicGroupId).trim();
    const norm = rawTrimmed.toLowerCase();
    const normSlug = norm.replace(/[^a-z0-9]+/g, '-');

    const matchedItem = searchIndex.find((item) => {
      if (item.type !== 'ethnic') return false;
      const itemNameLower = item.name.toLowerCase();
      const itemIdLower = item.id.toLowerCase();
      const itemSlug = itemNameLower.replace(/[^a-z0-9]+/g, '-');
      return (
        itemIdLower === norm ||
        itemIdLower.endsWith(`-${normSlug}`) ||
        itemNameLower === norm ||
        itemSlug === normSlug ||
        itemNameLower.includes(norm) ||
        norm.includes(itemNameLower)
      );
    });

    if (matchedItem) {
      lastAppliedGroupRef.current = initialEthnicGroupId;
      const resolved = resolveEntityFromSvgElementData(
        matchedItem.id,
        undefined,
        containerRef.current
      );
      const wiki = findWikipediaEntry(matchedItem.name);
      const entityData: SelectedEntityData = resolved || {
        id: matchedItem.id,
        name: matchedItem.name,
        type: 'ethnic',
        country: matchedItem.country || getCanonicalCountryForEthnic(matchedItem.name) || undefined,
        region: matchedItem.region,
        linguisticFamily: matchedItem.languages || wiki?.languages,
        description: wiki?.extract || `Documented African ethnolinguistic lineage: ${matchedItem.name}.`,
        coords: matchedItem.x && matchedItem.y ? { x: matchedItem.x, y: matchedItem.y, r: 16 } : undefined,
      };
      setSearchQuery(matchedItem.name);
      setSelectedEntity(entityData);
      if (entityData.country && entityData.country !== 'African Continent') {
        setSelectedCountry(entityData.country);
        zoomToCountryRegion(entityData.country, entityData.coords);
      } else if (entityData.coords && entityData.coords.x > 100 && entityData.coords.y > 100) {
        panToCoordinates(entityData.coords.x, entityData.coords.y, 2.0, {
          xOffset: isDossierCollapsed ? 0 : 380,
        });
      }
      setLiveAnnouncement(`Focused lineage ${matchedItem.name}`);
      return;
    }

    const wikiFallback = findWikipediaEntry(rawTrimmed);
    if (wikiFallback) {
      lastAppliedGroupRef.current = initialEthnicGroupId;
      const canonicalCountry = getCanonicalCountryForEthnic(wikiFallback.name);
      const conduit = AFRIATA_COUNTRY_CONDUITS.find(
        (c) => canonicalCountry && c.name.toLowerCase() === canonicalCountry.toLowerCase()
      );
      setSearchQuery(wikiFallback.name);
      setSelectedEntity({
        id: `wiki-${wikiFallback.name.toLowerCase().replace(/\s+/g, '-')}`,
        name: wikiFallback.name,
        type: 'ethnic',
        country: canonicalCountry || conduit?.name,
        region: conduit?.region || 'African Continent',
        linguisticFamily: wikiFallback.languages,
        description: wikiFallback.extract,
        coords: conduit ? { x: conduit.labelX, y: conduit.labelY, r: 16 } : undefined,
      });
      if (canonicalCountry) {
        setSelectedCountry(canonicalCountry);
        zoomToCountryRegion(canonicalCountry);
      }
      setLiveAnnouncement(`Focused lineage ${wikiFallback.name}`);
    }
  }, [initialEthnicGroupId, rawSvgToDisplay, searchIndex, zoomToCountryRegion, panToCoordinates, isDossierCollapsed]);

  // Linguistic Family Filtered Groups
  const linguisticFilteredGroups = useMemo(() => {
    if (selectedLinguisticFamily === 'All') return [];
    const q = selectedLinguisticFamily.toLowerCase();
    return searchIndex.filter(item => 
      item.type === 'ethnic' && item.languages && item.languages.toLowerCase().includes(q)
    );
  }, [selectedLinguisticFamily, searchIndex]);

  // Available countries filtered by selected region (supports UN GeoScheme & Historical regions: West Sahel, East Sahel, East Guinea)
  const availableCountries = useMemo(() => {
    if (selectedRegion === 'All') return AFRIATA_COUNTRY_CONDUITS;
    const mappedCountrySlugs = HISTORICAL_REGION_COUNTRY_MAP[selectedRegion];
    if (mappedCountrySlugs && mappedCountrySlugs.length > 0) {
      return AFRIATA_COUNTRY_CONDUITS.filter(c => mappedCountrySlugs.includes(c.id));
    }
    return AFRIATA_COUNTRY_CONDUITS.filter(c => c.region === selectedRegion);
  }, [selectedRegion]);

  // Lookup entity by raw SVG element id or name with Wikipedia Cultural Atlas resolution
  const resolveEntityFromSvgElement = useCallback((id: string, element?: SVGElement): SelectedEntityData | null => {
    return resolveEntityFromSvgElementData(id, element, containerRef.current);
  }, [wikiAtlasLoaded]);

  // Active sovereign country resolution for SVG contour spotlight & tree dimming
  const activeCountryName = useMemo(() => {
    if (selectedEntity?.country && selectedEntity.country !== 'African Continent') return selectedEntity.country;
    if (selectedEntity?.type === 'country') return selectedEntity.name;
    if (selectedCountry !== 'All') return selectedCountry;
    return null;
  }, [selectedEntity, selectedCountry]);

  const activeGeoCountryId = useMemo(() => {
    return getGeoCountryId(activeCountryName || undefined);
  }, [activeCountryName]);

  const activeCountrySlug = useMemo(() => {
    if (!activeCountryName) return null;
    return activeCountryName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }, [activeCountryName]);

  // Apply dynamic country silhouette & entity spotlight classes without inline <style> injection
  useEffect(() => {
    const host = svgCanvasHostRef.current;
    if (!host) return;

    const clearClasses = ['afriata-geo-active', 'afriata-tree-active', 'afriata-entity-active'];
    clearClasses.forEach((cls) => {
      host.querySelectorAll(`.${cls}`).forEach((el) => el.classList.remove(cls));
    });

    if (!silhouetteGlowEnabled || !activeGeoCountryId) {
      return;
    }

    const escapeCssValue = (val: string) =>
      typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
        ? CSS.escape(val)
        : val.replace(/[^a-zA-Z0-9_-]/g, '\\$&');

    const safeGeoCountryId = escapeCssValue(activeGeoCountryId);
    const geoEl = host.querySelector(`[id="${safeGeoCountryId}"]`);
    if (geoEl) {
      geoEl.classList.add('afriata-geo-active');
    }

    if (activeCountrySlug) {
      const safeCountrySlug = escapeCssValue(activeCountrySlug);
      try {
        host
          .querySelectorAll(
            `[id="TREE"] [id*="${safeCountrySlug}" i],` +
              `[id="LABELS"] [id*="${safeCountrySlug}" i],` +
              `[id*="branch--country--${safeCountrySlug}" i],` +
              `[id*="branches--country--${safeCountrySlug}" i],` +
              `[id*="label--country--${safeCountrySlug}" i]`
          )
          .forEach((el) => el.classList.add('afriata-tree-active'));
      } catch {
        // Ignore case-insensitive selector engine edge cases
      }
    }

    if (selectedEntity?.id) {
      const safeSelectedId = escapeCssValue(selectedEntity.id);
      const selectedEl = host.querySelector(`[id="${safeSelectedId}"]`);
      if (selectedEl) {
        selectedEl.classList.add('afriata-entity-active');
      }
    }
  }, [rawSvgToDisplay, silhouetteGlowEnabled, activeGeoCountryId, activeCountrySlug, selectedEntity?.id]);

  // Handle click on raw SVG elements directly with 100% fidelity & generous hit proximity
  const handleSvgClick = (e: React.MouseEvent) => {
    if (dragStart.current.moved) return;

    const target = e.target as SVGElement;
    if (!target || !containerRef.current) return;

    const entity = resolveSvgClickEntity({
      target,
      containerEl: containerRef.current,
      clientX: e.clientX,
      clientY: e.clientY,
      containerRect: getContainerRect(),
      pos,
      scale: fitScale * zoom,
      containerGroupIds: CONTAINER_GROUP_IDS,
      resolveEntityFromSvgElement,
    });

    if (entity) {
      // Open the rich editorial panel
      setSelectedEntity(entity);

      // Smooth zoom transition framing the entire country group (branches + country label + nodes + silhouette)
      if (entity.country && entity.country !== 'African Continent') {
        setSelectedCountry(entity.country);
        zoomToCountryRegion(entity.country, entity.coords);
      } else if (entity.type === 'country') {
        setSelectedCountry(entity.name);
        zoomToCountryRegion(entity.name, entity.coords);
      } else if (entity.coords && entity.coords.x > 100 && entity.coords.y > 100) {
        panToCoordinates(entity.coords.x, entity.coords.y, 2.0, { xOffset: isDossierCollapsed ? 0 : 380 });
      }
    }
  };

  const handleSvgClickRef = useRef<(e: React.MouseEvent<HTMLDivElement>) => void>(() => {});
  handleSvgClickRef.current = handleSvgClick;
  const stableOnSvgClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    handleSvgClickRef.current(e);
  }, []);

  // Upload custom SVG / HTML file
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { readUploadedTextFile } = await import('../../utils/fileUpload');
      const content = await readUploadedTextFile(file);
      if (!content) return;
      // If it's an HTML file, extract the <svg>...</svg> and sanitize active content
      if (/<svg(?=[\s>])/i.test(content)) {
        const match = content.match(/<svg[\s\S]*?<\/svg>/i);
        const extracted = extractCspSafeSvg(match ? match[0] : content);
        if (/<svg(?=[\s>])/i.test(extracted.svgMarkup)) {
          setCustomSvgAsset(extracted);
        }
      }
    } catch (err) {
      console.warn('Custom SVG upload failed:', err instanceof Error ? err.message : 'File upload error');
    }
  };

  const handleToggleDossierCollapse = useCallback(() => {
    setIsDossierCollapsed(prev => !prev);
  }, []);

  const handleSelectLinguisticFamily = useCallback((fam: string) => {
    setSelectedLinguisticFamily(fam);
    setIsUnifiedPanelOpen(true);
  }, []);

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden bg-parchment dark:bg-stone-950 text-stone-900 dark:text-stone-100 select-none font-sans transition-colors duration-300"
      id="afriata-explorer-root"
    >
      {/* Screen Reader Live Announcement Region */}
      <div
        role="status"
        aria-live="polite"
        className="sr-only"
      >
        {liveAnnouncement}
      </div>

      {/* 1. Integrated Master Header Control Bar (matching CurtainTopBar & IconographyView) */}
      <AfriataExplorerTopBar
        isUnifiedPanelOpen={isUnifiedPanelOpen}
        onToggleUnifiedPanel={() => {
          setIsUnifiedPanelOpen(prev => !prev);
          setIsUnifiedPanelMinimized(false);
        }}
        selectedRegion={selectedRegion}
        selectedCountry={selectedCountry}
        searchQuery={searchQuery}
        isLayersDropdownOpen={isLayersDropdownOpen}
        setIsLayersDropdownOpen={setIsLayersDropdownOpen}
        isTastDropdownOpen={isTastDropdownOpen}
        setIsTastDropdownOpen={setIsTastDropdownOpen}
        layerVisibility={layerVisibility}
        setLayerVisibility={setLayerVisibility}
        activeTastLayer={activeTastLayer}
        setActiveTastLayer={setActiveTastLayer}
        panToCoordinates={panToCoordinates}
        setLiveAnnouncement={setLiveAnnouncement}
        isMolecularOverlayOpen={isMolecularOverlayOpen}
        onToggleMolecularOverlay={handleToggleMolecularOverlay}
        canvasBg={canvasBg}
        setCanvasBg={setCanvasBg}
        zoom={zoom}
        onZoomDelta={(delta) => {
          hasUserInteractedRef.current = true;
          handleZoomDelta(delta);
        }}
        onFitView={() => {
          hasUserInteractedRef.current = true;
          fitView();
        }}
        onPanToCrucible={() => {
          hasUserInteractedRef.current = true;
          panToCrucible();
        }}
      />

      {/* =========================================================================
          2. INTERACTIVE CANVAS STAGE (PAN/ZOOM VIEWPORT + DOCKS + DOSSIERS)
          ========================================================================= */}
      <div
        ref={containerRef}
        data-canvas-bg={canvasBg}
        className="afriata-explorer-canvas-bg relative flex-1 w-full min-h-0 overflow-hidden select-none cursor-grab active:cursor-grabbing transition-colors duration-300 touch-none [contain:layout_paint]"
        onPointerDown={(e) => {
          hasUserInteractedRef.current = true;
          handlePointerDown(e);
        }}
        onWheel={() => {
          hasUserInteractedRef.current = true;
        }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Unified Search & Controls Panel (lazy-loaded on first open) */}
        {(isUnifiedPanelOpen || hasOpenedLeftDock) && (
          <Suspense fallback={null}>
            <AfriataExplorerLeftDock
              isUnifiedPanelOpen={isUnifiedPanelOpen}
              isUnifiedPanelMinimized={isUnifiedPanelMinimized}
              setIsUnifiedPanelOpen={setIsUnifiedPanelOpen}
              setIsUnifiedPanelMinimized={setIsUnifiedPanelMinimized}
              fileInputRef={fileInputRef}
              onFileUpload={handleFileUpload}
              showUnGeoScheme={showUnGeoScheme}
              setShowUnGeoScheme={setShowUnGeoScheme}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              isSearchDropdownOpen={isSearchDropdownOpen}
              setIsSearchDropdownOpen={setIsSearchDropdownOpen}
              searchResults={searchResults}
              selectedRegion={selectedRegion}
              setSelectedRegion={setSelectedRegion}
              selectedCountry={selectedCountry}
              setSelectedCountry={setSelectedCountry}
              availableCountries={availableCountries}
              selectedLinguisticFamily={selectedLinguisticFamily}
              setSelectedLinguisticFamily={setSelectedLinguisticFamily}
              majorLinguisticFamilies={majorLinguisticFamilies}
              linguisticFilteredGroups={linguisticFilteredGroups}
              activeTastLayer={activeTastLayer}
              setActiveTastLayer={setActiveTastLayer}
              silhouetteGlowEnabled={silhouetteGlowEnabled}
              setSilhouetteGlowEnabled={setSilhouetteGlowEnabled}
              isTerritoryAlignmentEnabled={isTerritoryAlignmentEnabled}
              setIsTerritoryAlignmentEnabled={setIsTerritoryAlignmentEnabled}
              selectedEntity={selectedEntity}
              setSelectedEntity={setSelectedEntity}
              zoomToCountryRegion={zoomToCountryRegion}
              panToCoordinates={panToCoordinates}
              fitView={fitView}
              handleClearFocus={handleClearFocus}
              resetTerritoryDisplacements={resetTerritoryDisplacements}
              alignCountryGeometryUnderLabel={alignCountryGeometryUnderLabel}
              onNavigateToLanguages={onNavigateToLanguages}
              onNavigateToMolecular={onNavigateToMolecular}
              onNavigateToFoundations={onNavigateToFoundations}
              onSelectReport={onSelectReport}
            />
          </Suspense>
        )}

        <div
          style={{
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${fitScale * zoom})`,
            transformOrigin: '0 0',
            transition: isDraggingState ? 'none' : 'transform 0.08s ease-out',
          }}
          className="absolute top-0 left-0 afriata-explorer-canvas origin-top-left will-change-transform"
          data-low-zoom={zoom < 0.8 ? 'true' : undefined}
          data-hide-nodes={!layerVisibility.nodes ? 'true' : undefined}
          data-hide-branches={!layerVisibility.branches ? 'true' : undefined}
          data-hide-crucibles={!layerVisibility.crucibles ? 'true' : undefined}
          data-hide-labels={!layerVisibility.labels ? 'true' : undefined}
          data-hide-tast={!layerVisibility.tastCohorts ? 'true' : undefined}
          data-molecular-open={isMolecularOverlayOpen ? 'true' : undefined}
          data-hide-un-geo={!showUnGeoScheme ? 'true' : undefined}
          data-geo-spotlight={silhouetteGlowEnabled && activeGeoCountryId ? 'true' : undefined}
        >
          {/* Raw Authentic SVG rendered directly with CSS extracted to Constructable Stylesheets */}
          <AfriataRawSvgHost
            hostRef={svgCanvasHostRef}
            canvasBg={canvasBg}
            svgHtml={svgHtml}
            onSvgClick={stableOnSvgClick}
          />

          <AfriataCanvasVectorOverlays
            selectedEntity={selectedEntity}
            isMolecularOverlayOpen={isMolecularOverlayOpen}
            selectedMolecularNode={selectedMolecularNode}
            onSelectMolecularNode={setSelectedMolecularNode}
            panToCoordinates={panToCoordinates}
          />
        </div>

        <AfriataStageScreenOverlays
          isMolecularOverlayOpen={isMolecularOverlayOpen}
          onToggleMolecularOverlay={handleToggleMolecularOverlay}
          selectedMolecularNode={selectedMolecularNode}
          onSelectMolecularNode={setSelectedMolecularNode}
          panToCoordinates={panToCoordinates}
          isSvgLoading={isSvgLoading}
          canvasBg={canvasBg}
          showPinchFeedback={showPinchFeedback}
          isPinching={isPinching}
          zoom={zoom}
        />

        {/* 3. Scholarly Dossier Inspector Drawer Host */}
        <AfriataExplorerDossierHost
          selectedEntity={selectedEntity}
          setSelectedEntity={setSelectedEntity}
          isDossierCollapsed={isDossierCollapsed}
          onToggleDossierCollapse={handleToggleDossierCollapse}
          isCountryDossierCollapsed={isCountryDossierCollapsed}
          setIsCountryDossierCollapsed={setIsCountryDossierCollapsed}
          handleClearFocus={handleClearFocus}
          zoomToCountryRegion={zoomToCountryRegion}
          panToCoordinates={panToCoordinates}
          onSelectLinguisticFamily={handleSelectLinguisticFamily}
          onNavigateToMolecular={onNavigateToMolecular}
          onNavigateToFoundations={onNavigateToFoundations}
          onNavigateToSlaveTrade={onNavigateToSlaveTrade}
          onSelectReport={onSelectReport}
          onNavigateToLanguages={onNavigateToLanguages}
        />
      </div>
    </div>
  );
};

export default AfriataExplorer;
