import React, { useState, useEffect, useRef, useCallback, useMemo, Suspense } from 'react';
import './ethnicTreeCanvas.css';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import type { MolecularDivergenceNode } from './MolecularMigrationOverlay';
import {
  VBW,
  VBH,
  AFRIATA_COUNTRY_CONDUITS,
} from '../../data/afriataMasterTreeData';
import { getMajorLinguisticFamilies } from '../../services/wikipediaService';
import { findWikipediaEntry, useWikipediaAtlasLoaded } from '../../data/wikipediaEthnicAtlas';
import { useAfriataGeographyLoaded } from '../../data/afriataGeographyData';
import { useFocalCanvasPanZoom } from '../../hooks/usePanZoomViewport';
import { getCanonicalCountryForEthnic, useEthnicToCountryMapLoaded } from '../../data/ethnicToCountryMap';
import {
  SelectedEntityData,
  COUNTRY_TO_GEO_ID_MAP,
  getGeoCountryId,
  useAfriataExplorerMapsLoaded,
} from './afriataExplorerMaps';
import {
  DisplacedGeoElement,
  resetDisplacedTerritories,
  alignCountryGeometryToLabel,
} from './afriataTerritoryAlignment';
import { resolveEntityFromSvgElementData } from './afriataExplorerResolver';
import { resolveSvgClickEntity } from './afriataSvgClick';
import { useAfriataEthnicSearch } from './useAfriataEthnicSearch';
import { useAfriataSvgAssets } from './useAfriataSvgAssets';
import { useAfriataCameraControls } from './useAfriataCameraControls';
import { AfriataExplorerTopBar } from './AfriataExplorerTopBar';
import { AfriataCanvasVectorOverlays, AfriataStageScreenOverlays } from './AfriataCanvasOverlays';
import { AfriataExplorerDossierHost } from './AfriataExplorerDossierHost';
import { useLocaleNamespace } from '../../i18n/LanguageContext';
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
  initialPanelOpen?: boolean;
  initialMolecularOpen?: boolean;
  initialTastLayer?: 'all' | 'first' | 'second' | 'third';
  onPanelOpenChange?: (open: boolean) => void;
  onMolecularOpenChange?: (open: boolean) => void;
  onTastLayerChange?: (layer: 'all' | 'first' | 'second' | 'third') => void;
}



interface AfriataRawSvgHostProps {
  hostRef: React.RefObject<HTMLDivElement | null>;
  canvasBg: 'parchment' | 'white' | 'sepia';
  svgHtml: { __html: string };
  isSvgReady: boolean;
  onSvgClick: (e: React.MouseEvent<HTMLDivElement>) => void;
}

const AfriataRawSvgHost: React.FC<AfriataRawSvgHostProps> = React.memo(({
  hostRef,
  canvasBg,
  svgHtml,
  isSvgReady,
  onSvgClick,
}) => (
  <div
    ref={hostRef}
    data-canvas-bg={canvasBg}
    style={{
      width: `${VBW}px`,
      height: `${VBH}px`,
    }}
    className={`afriata-explorer-canvas-bg relative select-none pointer-events-auto [&>svg]:w-full [&>svg]:h-full [&>svg]:block cursor-pointer transition-[opacity,background-color] duration-500 ease-out ${
      isSvgReady ? 'opacity-100' : 'opacity-0'
    }`}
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
  initialEthnicGroupId,
  initialPanelOpen,
  initialMolecularOpen,
  initialTastLayer,
  onPanelOpenChange,
  onMolecularOpenChange,
  onTastLayerChange,
}) => {
  const e = useLocaleNamespace('editorial');
  const wikiAtlasLoaded = useWikipediaAtlasLoaded();
  const geographyLoaded = useAfriataGeographyLoaded();
  const explorerMapsLoaded = useAfriataExplorerMapsLoaded();
  useEthnicToCountryMapLoaded();
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Accessible ARIA announcement for screen readers on camera refocus
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>(() => e('ethnic_tree.aria_loaded'));

  // Shared Viewport, Zoom, Pan & Keyboard/Pinch/Inertia state via unified hook
  const {
    zoom,
    setZoom,
    fitScale,
    setFitScale,
    pos,
    setPos,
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

  const [canvasBg, setCanvasBg] = useState<'parchment' | 'white' | 'sepia'>('parchment');

  // Selection & Inspector state
  const [selectedEntity, setSelectedEntity] = useState<SelectedEntityData | null>(null);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedCountry, setSelectedCountry] = useState<string>('All');
  const [selectedLinguisticFamily, setSelectedLinguisticFamily] = useState<string>('All');
  const [activeTastLayer, setActiveTastLayer] = useState<'all' | 'first' | 'second' | 'third'>(
    () => initialTastLayer ?? 'all'
  );
  
  // Top control bar dropdown states (Filters/Layers & TAST cohort basins)
  const [isLayersDropdownOpen, setIsLayersDropdownOpen] = useState<boolean>(false);
  const [isTastDropdownOpen, setIsTastDropdownOpen] = useState<boolean>(false);
  
  // Africa UN Geo Scheme continent visibility on geography layer
  const [showUnGeoScheme, setShowUnGeoScheme] = useState<boolean>(true);
  // Sovereign silhouette spotlight glow (dims tree and highlights country contour)
  const [silhouetteGlowEnabled, setSilhouetteGlowEnabled] = useState<boolean>(true);
  // Search dropdown open state
  const [isSearchDropdownOpen, setIsSearchDropdownOpen] = useState<boolean>(false);

  // Active sovereign country resolution for SVG contour spotlight & tree dimming
  const activeCountryName = useMemo(() => {
    if (selectedEntity?.country && selectedEntity.country !== 'African Continent') return selectedEntity.country;
    if (selectedEntity?.type === 'country') return selectedEntity.name;
    if (selectedCountry !== 'All') return selectedCountry;
    return null;
  }, [selectedEntity, selectedCountry]);

  const activeGeoCountryId = useMemo(() => {
    void explorerMapsLoaded;
    return getGeoCountryId(activeCountryName || undefined);
  }, [activeCountryName, explorerMapsLoaded]);

  const activeCountrySlug = useMemo(() => {
    if (!activeCountryName) return null;
    return activeCountryName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }, [activeCountryName]);

  const {
    svgCanvasHostRef,
    rawSvgToDisplay,
    svgHtml,
    isSvgLoading,
    isSvgReady,
    handleFileUpload,
  } = useAfriataSvgAssets({
    silhouetteGlowEnabled,
    activeGeoCountryId,
    activeCountrySlug,
    selectedEntityId: selectedEntity?.id,
  });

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
  const [isUnifiedPanelOpen, setIsUnifiedPanelOpen] = useState<boolean>(() => Boolean(initialPanelOpen));
  const [isUnifiedPanelMinimized, setIsUnifiedPanelMinimized] = useState<boolean>(false);
  
  // Molecular Anthropology & Migration Overlay State
  const [isMolecularOverlayOpen, setIsMolecularOverlayOpen] = useState<boolean>(() => Boolean(initialMolecularOpen));
  const [selectedMolecularNode, setSelectedMolecularNode] = useState<MolecularDivergenceNode | null>(null);

  // Sync external URL changes (back/forward) into local explorer state
  const mountedSyncRef = useRef(false);
  useEffect(() => {
    const nextOpen = Boolean(initialPanelOpen);
    setIsUnifiedPanelOpen((prev) => (prev === nextOpen ? prev : nextOpen));
  }, [initialPanelOpen]);
  useEffect(() => {
    const nextMol = Boolean(initialMolecularOpen);
    setIsMolecularOverlayOpen((prev) => (prev === nextMol ? prev : nextMol));
  }, [initialMolecularOpen]);
  useEffect(() => {
    const nextTast = initialTastLayer ?? 'all';
    setActiveTastLayer((prev) => (prev === nextTast ? prev : nextTast));
  }, [initialTastLayer]);

  useEffect(() => {
    if (!mountedSyncRef.current) {
      mountedSyncRef.current = true;
      return;
    }
    onPanelOpenChange?.(isUnifiedPanelOpen);
    onMolecularOpenChange?.(isMolecularOverlayOpen);
    onTastLayerChange?.(activeTastLayer);
  }, [
    isUnifiedPanelOpen,
    isMolecularOverlayOpen,
    activeTastLayer,
    onPanelOpenChange,
    onMolecularOpenChange,
    onTastLayerChange,
  ]);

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

  const {
    hasUserInteractedRef,
    fitView,
    handleToggleMolecularOverlay,
    panToCrucible,
    handleClearFocus,
    zoomToCountryRegion,
  } = useAfriataCameraControls({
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
  });

  useEffect(() => {
    return () => {
      if (pinchFeedbackTimeoutRef.current !== null) {
        window.clearTimeout(pinchFeedbackTimeoutRef.current);
        pinchFeedbackTimeoutRef.current = null;
      }
    };
  }, []);

  const {
    searchIndex,
    searchResults,
    linguisticFilteredGroups,
    availableCountries,
  } = useAfriataEthnicSearch({
    searchQuery,
    selectedRegion,
    selectedCountry,
    selectedLinguisticFamily,
    wikiAtlasLoaded,
    geographyLoaded,
    explorerMapsLoaded,
  });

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
        description: wiki?.extract || e('ethnic_tree.lineage_fallback_desc').replace('{name}', matchedItem.name),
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
      setLiveAnnouncement(e('ethnic_tree.aria_focused_lineage').replace('{name}', matchedItem.name));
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
      setLiveAnnouncement(e('ethnic_tree.aria_focused_lineage').replace('{name}', wikiFallback.name));
    }
  }, [initialEthnicGroupId, rawSvgToDisplay, searchIndex, zoomToCountryRegion, panToCoordinates, isDossierCollapsed, e]);

  // Lookup entity by raw SVG element id or name with Wikipedia Cultural Atlas resolution
  const resolveEntityFromSvgElement = useCallback((id: string, element?: SVGElement): SelectedEntityData | null => {
    return resolveEntityFromSvgElementData(id, element, containerRef.current);
  }, [wikiAtlasLoaded]);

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
            isSvgReady={isSvgReady}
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
