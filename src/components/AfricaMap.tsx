import React, { useState, useMemo, useRef, useEffect, useCallback, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { AnimatePresence } from 'motion/react';
import { atlas } from '../data/atlas-store';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { AfricanRegion } from '../data/types';
import {
  AFRICA_SVG_MAP,
  useAfricaSvgMapLoaded,
} from '../data/svgMaps';
import {
  AFRICA_FINAL_MAP,
} from '../data/africaFinalGeometry';
import {
  useAfriataGeographyLoaded,
} from '../data/afriataGeographyData';
import { useAfricaFinalMap } from '../utils/svgMapLoader';
import { atlasModalStore } from '../stores/useAtlasModalStore';
const CriticalMineralsInspector = lazyWithRetry(
  () => import('./cartography/CriticalMineralsMapLayer').then((m) => ({ default: m.CriticalMineralsInspector })),
  'CriticalMineralsInspector'
);
import {
  AKP_CHOROPLETH_METRICS,
  useAkpDatasetsLoaded,
} from '../data/akpDatasets';
import {
  REGIONAL_BLOCS_LIST,
  DEFAULT_MAP_ZOOM,
  DEFAULT_PAN_OFFSET,
  THEMATIC_DECK_ITEMS,
} from './africaMap/africaMapPresets';
import { AfricaMapHeaderToolbar } from './africaMap/AfricaMapHeaderToolbar';
import { useAfricaMapAnalytics } from './africaMap/useAfricaMapAnalytics';

const AfricaMapFloatingCards = lazyWithRetry(
  () => import('./africaMap/AfricaMapFloatingCards').then((m) => ({ default: m.AfricaMapFloatingCards })),
  'AfricaMapFloatingCards'
);
import {
  computeCountryZoomTransform,
  computeGeoCoordinatesFromPoint,
} from './africaMap/africaMapViewport';
import { useAfricaMapTooltip } from './africaMap/useAfricaMapTooltip';
import { useAfricaMapLayerState, type MapDisplayMode } from './africaMap/useAfricaMapLayerState';
import { AfricaMapSvgCanvas } from './africaMap/AfricaMapSvgCanvas';
import { useAfricaMapExport } from './africaMap/useAfricaMapExport';
import { useAfricaMapRegionAndAdmin1 } from './africaMap/useAfricaMapRegionAndAdmin1';
import { AfricaMapModals } from './africaMap/AfricaMapModals';
import { AfricaMapMobileChrome } from './africaMap/AfricaMapMobileChrome';
import { useAfricaMapFocusEffects } from './africaMap/useAfricaMapFocusEffects';
import { useFocalCanvasPanZoom } from '../hooks/usePanZoomViewport';
import { LiveOverridesBanner } from './common/LiveOverridesBanner';
import { useOptionalSavedEntities } from '../contexts/SavedEntitiesContext';

const CartographicIntelligenceDeckPanel = lazyWithRetry(() => import('./CartographicIntelligenceDeckPanel').then(m => ({ default: m.CartographicIntelligenceDeckPanel })), 'CartographicIntelligenceDeckPanel');

export interface AfricaMapProps {
  onSelectCountry?: (entityId: string) => void;
  onSelectEntity?: (entityId: string) => void;
  selectedEntityId?: string;
  selectedRegionFilter?: AfricanRegion | 'All';
  regionFilter?: AfricanRegion | 'All';
  onSelectRegionFilter?: (region: AfricanRegion | 'All') => void;
  isFullBleed?: boolean;
  mapMode?: MapDisplayMode;
  onMapModeChange?: (mode: MapDisplayMode) => void;
  activeMetric?: string;
  onActiveMetricChange?: (metric: string) => void;
  initialBivariateVars?: { varX: string; varY: string };
  onBivariateVarsChange?: (varX: string, varY: string) => void;
  initialCartographySource?: 'authentic_final' | 'schematic';
  onCartographySourceChange?: (source: 'authentic_final' | 'schematic') => void;
  initialBlocId?: string;
  onBlocChange?: (blocId: string) => void;
  initialYear?: number;
  onYearChange?: (year: number) => void;
  showUnescoSites?: boolean;
  onToggleUnescoSites?: () => void;
  onNavigateToHeritage?: (siteId: number) => void;
  onOpenCompare?: (entityId: string) => void;
  onOpenAnalyticsCorrelation?: (varX: string, varY: string) => void;
  focusCountryId?: string;
  initialAdmin1Name?: string;
  showCriticalMinerals?: boolean;
  onToggleCriticalMinerals?: () => void;
  initialAkpCategory?: string;
  onAkpCategoryChange?: (category: string) => void;
  onNavigateRoute?: (route: string) => void;
}

export type { MapDisplayMode };

export const CHOROPLETH_METRICS = AKP_CHOROPLETH_METRICS;
export { REGIONAL_BLOCS_LIST };

const NOOP = () => {};

export const AfricaMap: React.FC<AfricaMapProps> = ({
  onSelectCountry,
  onSelectEntity,
  selectedEntityId,
  selectedRegionFilter,
  regionFilter,
  onSelectRegionFilter,
  isFullBleed = false,
  mapMode: externalMapMode,
  onMapModeChange,
  activeMetric: externalMetric,
  onActiveMetricChange,
  initialBivariateVars,
  onBivariateVarsChange,
  initialCartographySource = 'authentic_final',
  onCartographySourceChange,
  initialBlocId,
  onBlocChange,
  initialYear,
  onYearChange,
  showUnescoSites: externalShowUnescoSites,
  onToggleUnescoSites,
  onNavigateToHeritage,
  onOpenCompare,
  onOpenAnalyticsCorrelation,
  focusCountryId,
  initialAdmin1Name,
  showCriticalMinerals: externalShowCriticalMinerals,
  onToggleCriticalMinerals,
  initialAkpCategory,
  onAkpCategoryChange,
  onNavigateRoute
}) => {
  const handleSelectCountry = onSelectCountry || onSelectEntity || NOOP;
  const activeRegionFilter = selectedRegionFilter || regionFilter || 'All';
  const handleRegionTabSelect = onSelectRegionFilter || NOOP;

  const { mapData: finalMapData } = useAfricaFinalMap();
  const svgMapLoaded = useAfricaSvgMapLoaded();
  const geographyLoaded = useAfriataGeographyLoaded();
  const akpDatasetsLoaded = useAkpDatasetsLoaded();
  const obsRevision = useAtlasObservationRevision();
  const liveDiffs = useMemo(() => atlas.getLiveObservationDiffs(), [obsRevision]);
  const extendedCatalogLoaded = useAtlasExtendedLoaded();

  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    cartographySource,
    isFinalMode,
    mapMode,
    activeMetric,
    setActiveMetric,
    setInternalMetric,
    selectedBlocId,
    setSelectedBlocId,
    blocMemberSet,
    selectedBivariatePresetId,
    setSelectedBivariatePresetId,
    customBivariateVars,
    setCustomBivariateVars,
    hoveredBivariateCell,
    setHoveredBivariateCell,
    lockedBivariateCell,
    setLockedBivariateCell,
    isolatedCountryId,
    setIsolatedCountryId,
    bivariateThresholds,
    setBivariateThresholds,
    choroplethYear,
    setChoroplethYear,
    isPlayingChoroplethTimeline,
    setIsPlayingChoroplethTimeline,
    showGraticuleAndCompass,
    setShowGraticuleAndCompass,
    showCartouche,
    setShowCartouche,
    showAdmin1Borders,
    setShowAdmin1Borders,
    showPowerPlants,
    setShowPowerPlants,
    showProtectedAreas,
    setShowProtectedAreas,
    showThematicOverlays,
    setShowThematicOverlays,
    showItcz,
    setShowItcz,
    showSolarTerminator,
    setShowSolarTerminator,
    geoCoordinatesHud,
    setGeoCoordinatesHud,
    activeAkpCategory,
    setActiveAkpCategory,
    layerVisibility,
    handleToggleLayer,
    handleSetAllLayers,
    isCatalogueModalOpen,
    setIsCatalogueModalOpen,
    hoveredThematicItem,
    setHoveredThematicItem,
    selectedThematicItem,
    setSelectedThematicItem,
    hoveredAkpNode,
    setHoveredAkpNode,
    showUnescoSites,
    handleToggleUnescoSites,
    unescoSites,
    selectedUnescoSite,
    setSelectedUnescoSite,
    hoveredUnescoSite,
    setHoveredUnescoSite,
    showCriticalMinerals,
    handleToggleCriticalMinerals,
    selectedMineralNode,
    setSelectedMineralNode,
    isAdmin1InspectorOpen,
    setIsAdmin1InspectorOpen,
    isUnifiedDeckOpen,
    setIsUnifiedDeckOpen,
    unifiedDeckTab,
    setUnifiedDeckTab,
    thematicActiveCount,
    atlasActiveCount,
    flowsPowerActiveCount,
    handleToggleUnifiedDeck,
    visibleRegions,
    setVisibleRegions,
    activeRegionHover,
    setActiveRegionHover,
    showSavedOnly,
    setShowSavedOnly,
    handleSelectMode,
  } = useAfricaMapLayerState({
    externalMapMode,
    onMapModeChange,
    externalMetric,
    onActiveMetricChange,
    initialBivariateVars,
    onBivariateVarsChange,
    initialCartographySource,
    onCartographySourceChange,
    initialBlocId,
    onBlocChange,
    initialYear,
    onYearChange,
    externalShowUnescoSites,
    onToggleUnescoSites,
    externalShowCriticalMinerals,
    onToggleCriticalMinerals,
    initialAkpCategory,
    onAkpCategoryChange,
  });

  const savedCtx = useOptionalSavedEntities();
  const savedCountrySet = useMemo(() => new Set(savedCtx.savedCountries), [savedCtx.savedCountries]);
  useEffect(() => {
    if (showSavedOnly && savedCountrySet.size === 0) {
      setShowSavedOnly(false);
    }
  }, [showSavedOnly, savedCountrySet.size, setShowSavedOnly]);

  const {
    isExporting,
    exportSuccess,
    isExportingSvg,
    exportSvgSuccess,
    isExportMenuOpen,
    setIsExportMenuOpen,
    exportMenuRef,
    handleDownloadPng,
    handleDownloadSvg,
  } = useAfricaMapExport({ svgRef, cartographySource, mapMode });

  // 2-Finger Touch HUD timer + rAF cursor cleanup
  const [showTouchHud, setShowTouchHud] = useState<boolean>(false);
  const touchHudTimerRef = useRef<number | null>(null);
  const cursorHudRafRef = useRef<number | null>(null);
  const pendingHudClientRef = useRef<{ x: number; y: number } | null>(null);
  const resetZoomRef = useRef<() => void>(() => {});

  const triggerTouchHud = useCallback((_message = 'Use 2 fingers to zoom & pan') => {
    setShowTouchHud(true);
    if (touchHudTimerRef.current !== null) window.clearTimeout(touchHudTimerRef.current);
    touchHudTimerRef.current = window.setTimeout(() => {
      touchHudTimerRef.current = null;
      setShowTouchHud(false);
    }, 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (touchHudTimerRef.current !== null) window.clearTimeout(touchHudTimerRef.current);
      if (cursorHudRafRef.current !== null) cancelAnimationFrame(cursorHudRafRef.current);
    };
  }, []);

  // Unified focal-cursor pan/zoom, touch, pinch, double-tap & keyboard engine
  const {
    zoom: zoomLevel,
    setZoom: setZoomLevel,
    pos: panOffset,
    setPos: setPanOffset,
    isDraggingState: isDragging,
    getContainerRect,
    handleMouseDown,
    handleMouseMove: handlePanMouseMove,
    handleMouseUp,
  } = useFocalCanvasPanZoom(containerRef, {
    initialZoom: DEFAULT_MAP_ZOOM,
    initialPos: DEFAULT_PAN_OFFSET,
    minZoom: 0.7,
    maxZoom: 4.2,
    panStep: 60,
    wheelZoomInFactor: 1.15,
    wheelZoomOutFactor: 0.87,
    keyboardZoomDelta: 0.25,
    doubleTapTriggerZoom: 2.0,
    doubleTapResetZoom: 1.0,
    doubleTapMaxZoom: 4.0,
    onPinchStart: () => triggerTouchHud('Use 2 fingers to zoom & pan'),
    onEscape: () => {
      setIsUnifiedDeckOpen(false);
      setIsAdmin1InspectorOpen(false);
      setIsExportMenuOpen(false);
    },
    onReset: () => resetZoomRef.current(),
  });

  const handleResetZoom = useCallback(() => {
    setZoomLevel(DEFAULT_MAP_ZOOM);
    setPanOffset(DEFAULT_PAN_OFFSET);
  }, [setPanOffset, setZoomLevel]);
  resetZoomRef.current = handleResetZoom;


  const {
    hoveredAdmin1,
    setHoveredAdmin1,
    admin1SearchQuery,
    setAdmin1SearchQuery,
    selectedAdmin1,
    setSelectedAdmin1,
    currentCountryAdmin1,
    filteredAdmin1List,
    handleToggleRegion,
    handleShowAllRegions,
    handleIsolateRegion,
    handleFocusRegion,
    resolveAdmin1Record,
  } = useAfricaMapRegionAndAdmin1({
    activeRegionFilter,
    handleRegionTabSelect,
    visibleRegions,
    setVisibleRegions,
    setZoomLevel,
    setPanOffset,
    selectedEntityId,
    geographyLoaded,
  });

  const {
    activeBivariateMeta,
    bivariateData,
    currentMetricDef,
    metricValues,
    continentalMean,
    modeledEntityIds,
    totalMappedCount,
    getCountryFill,
  } = useAfricaMapAnalytics({
    mapMode,
    cartographySource,
    activeMetric,
    choroplethYear,
    selectedBivariatePresetId,
    customBivariateVars,
    bivariateThresholds,
    hoveredBivariateCell,
    lockedBivariateCell,
    activeRegionHover,
    svgMapLoaded,
    akpDatasetsLoaded,
    extendedCatalogLoaded,
    obsRevision,
  });

  // Keyboard navigation & reset handled cleanly by useFocalCanvasPanZoom

  // Automated Smooth Centering and Zoom-to-Fit for Country & Admin-1 Subdivisions
  const zoomToCountry = useCallback((countryId: string) => {
    const finalCountry = AFRICA_FINAL_MAP[countryId];
    const svgCountry = AFRICA_SVG_MAP[countryId];
    const bbox = finalCountry?.bbox ?? svgCountry?.boundingBox;
    if (!bbox) return;
    const next = computeCountryZoomTransform(bbox);
    setZoomLevel(next.zoom);
    setPanOffset({ x: next.x, y: next.y });
  }, []);

  const {
    hoveredEntityId,
    setHoveredEntityId,
    activeTooltipEntityId,
    setActiveTooltipEntityId,
    setFixedTooltipCoords,
    cursorPos,
    setCursorPos,
    handleCountryHover,
    handleCountryLeave,
    handleCountryClick,
    handleTooltipMouseEnter,
    handleTooltipMouseLeave,
    handleDismissTooltip,
    getTooltipPosition,
  } = useAfricaMapTooltip({ containerRef, zoomToCountry });

  const { handleAdmin1Focus, handleAdmin1Click } = useAfricaMapFocusEffects({
    containerRef,
    focusCountryId,
    initialAdmin1Name,
    finalMapData,
    svgMapLoaded,
    geographyLoaded,
    showCriticalMinerals,
    mapMode,
    activeTooltipEntityId,
    zoomToCountry,
    setActiveTooltipEntityId,
    setHoveredEntityId,
    setShowAdmin1Borders,
    setSelectedAdmin1,
    setHoveredAdmin1,
    setSelectedMineralNode,
    setFixedTooltipCoords,
    resolveAdmin1Record,
  });

  // Target entity for tooltip: either pinned/active or hovered
  const displayEntityId = activeTooltipEntityId || hoveredEntityId;
  const isFloatingCardActive = Boolean(
    hoveredThematicItem ||
      selectedThematicItem ||
      hoveredAkpNode ||
      hoveredUnescoSite ||
      activeTooltipEntityId ||
      displayEntityId
  );
  const [hasFloatingCardsOpened, setHasFloatingCardsOpened] = useState(isFloatingCardActive);
  useEffect(() => {
    if (isFloatingCardActive && !hasFloatingCardsOpened) {
      setHasFloatingCardsOpened(true);
    }
  }, [isFloatingCardActive, hasFloatingCardsOpened]);
  const hoveredCountryData = displayEntityId
    ? (AFRICA_FINAL_MAP[displayEntityId] || AFRICA_SVG_MAP[displayEntityId])
    : null;
  const hoveredEntity = displayEntityId ? atlas.getEntity(displayEntityId) : null;

  const handleOpenColophonModal = useCallback(() => {
    atlasModalStore.openColophon();
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    handlePanMouseMove(e);
    pendingHudClientRef.current = { x: e.clientX, y: e.clientY };
    if (cursorHudRafRef.current === null) {
      cursorHudRafRef.current = requestAnimationFrame(() => {
        cursorHudRafRef.current = null;
        const client = pendingHudClientRef.current;
        const rect = getContainerRect();
        if (!client || !rect) return;
        const clientX = client.x - rect.left;
        const clientY = client.y - rect.top;
        setCursorPos({ x: clientX, y: clientY });
        setGeoCoordinatesHud(
          computeGeoCoordinatesFromPoint(clientX, clientY, rect.width, rect.height, panOffset, zoomLevel)
        );
      });
    }
  }, [getContainerRect, handlePanMouseMove, panOffset.x, panOffset.y, setCursorPos, zoomLevel]);

  return (
    <div
      className={
        isFullBleed
          ? "relative w-full flex-1 flex flex-col select-none bg-zinc-50 dark:bg-zinc-950 p-2 sm:p-4 space-y-3"
          : "relative w-full rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3 sm:p-4 shadow-2xl space-y-3"
      }
    >
      <AfricaMapHeaderToolbar
        isFinalMode={isFinalMode}
        mapMode={mapMode}
        onSelectMode={handleSelectMode}
        zoomLevel={zoomLevel}
        setZoomLevel={setZoomLevel}
        onResetZoom={handleResetZoom}
        geoCoordinatesHud={geoCoordinatesHud}
        exportMenuRef={exportMenuRef}
        isExportMenuOpen={isExportMenuOpen}
        setIsExportMenuOpen={setIsExportMenuOpen}
        isExporting={isExporting}
        isExportingSvg={isExportingSvg}
        exportSuccess={exportSuccess}
        exportSvgSuccess={exportSvgSuccess}
        onDownloadPng={() => handleDownloadPng()}
        onDownloadSvg={() => handleDownloadSvg()}
        isUnifiedDeckOpen={isUnifiedDeckOpen}
        unifiedDeckTab={unifiedDeckTab}
        onToggleUnifiedDeck={handleToggleUnifiedDeck}
        selectedBlocId={selectedBlocId}
        setSelectedBlocId={setSelectedBlocId}
        visibleRegions={visibleRegions}
        atlasActiveCount={atlasActiveCount}
        flowsPowerActiveCount={flowsPowerActiveCount}
        currentCountryAdmin1Length={currentCountryAdmin1.length}
        thematicActiveCount={thematicActiveCount}
        unescoSitesCount={unescoSites.length}
        onShowAllRegions={handleShowAllRegions}
        activeAkpCategory={activeAkpCategory}
        setActiveAkpCategory={setActiveAkpCategory}
        activeMetric={activeMetric}
        setActiveMetric={setActiveMetric}
        currentMetricDef={currentMetricDef}
        choroplethYear={choroplethYear}
        setChoroplethYear={setChoroplethYear}
        isPlayingChoroplethTimeline={isPlayingChoroplethTimeline}
        setIsPlayingChoroplethTimeline={setIsPlayingChoroplethTimeline}
        continentalMean={continentalMean}
        modeledEntityIdsSize={modeledEntityIds.size}
        totalMappedCount={totalMappedCount}
        selectedBivariatePresetId={selectedBivariatePresetId}
        setSelectedBivariatePresetId={setSelectedBivariatePresetId}
        customBivariateVars={customBivariateVars}
        setCustomBivariateVars={setCustomBivariateVars}
        hoveredBivariateCell={hoveredBivariateCell}
        setHoveredBivariateCell={setHoveredBivariateCell}
        lockedBivariateCell={lockedBivariateCell}
        setLockedBivariateCell={setLockedBivariateCell}
        bivariateData={bivariateData}
        bivariateThresholds={bivariateThresholds}
        setBivariateThresholds={setBivariateThresholds}
        onOpenAnalyticsCorrelation={onOpenAnalyticsCorrelation}
        liveOverrideCount={liveDiffs.length}
        savedCount={savedCountrySet.size}
        showSavedOnly={showSavedOnly}
        onToggleSavedOnly={() => setShowSavedOnly(prev => !prev)}
        onResetSavedOnly={() => setShowSavedOnly(false)}
      />

      <LiveOverridesBanner
        diffs={liveDiffs}
        onRevertDiffs={(diffs) => {
          for (const d of diffs) {
            atlas.revertLiveObservation(d.override.entityId, d.override.indicatorId, d.override.period);
          }
        }}
        onNavigateTab={onNavigateRoute}
        includeEntityInSummary
        className="mt-1"
      />

      {/* SVG Canvas Map Container */}
      <div
        ref={containerRef}
        className={
          isFullBleed
            ? "relative w-full flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs p-2 sm:p-4 min-h-[720px] aspect-[890/985]"
            : "relative w-full flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-inner p-1.5 aspect-[890/985] max-h-[85vh] min-h-[440px]"
        }
      >
        {/* Unified Sliding Cartographic Intelligence Deck (Lazy-loaded on demand) */}
        <AnimatePresence>
          {(isUnifiedDeckOpen || isAdmin1InspectorOpen) && (
            <Suspense fallback={null}>
              <CartographicIntelligenceDeckPanel
                isFinalMode={isFinalMode}
                unifiedDeckTab={unifiedDeckTab}
                setUnifiedDeckTab={setUnifiedDeckTab}
                setIsUnifiedDeckOpen={setIsUnifiedDeckOpen}
                setIsAdmin1InspectorOpen={setIsAdmin1InspectorOpen}
                visibleRegions={visibleRegions}
                setActiveRegionHover={setActiveRegionHover}
                handleShowAllRegions={handleShowAllRegions}
                handleResetZoom={handleResetZoom}
                handleIsolateRegion={handleIsolateRegion}
                handleFocusRegion={handleFocusRegion}
                handleToggleRegion={handleToggleRegion}
                selectedBlocId={selectedBlocId}
                setSelectedBlocId={setSelectedBlocId}
                regionalBlocs={REGIONAL_BLOCS_LIST}
                showUnescoSites={showUnescoSites}
                handleToggleUnescoSites={handleToggleUnescoSites}
                unescoSitesCount={unescoSites.length}
                showAdmin1Borders={showAdmin1Borders}
                setShowAdmin1Borders={setShowAdmin1Borders}
                showCriticalMinerals={showCriticalMinerals}
                handleToggleCriticalMinerals={handleToggleCriticalMinerals}
                showGraticuleAndCompass={showGraticuleAndCompass}
                setShowGraticuleAndCompass={setShowGraticuleAndCompass}
                showCartouche={showCartouche}
                setShowCartouche={setShowCartouche}
                showItcz={showItcz}
                setShowItcz={setShowItcz}
                showSolarTerminator={showSolarTerminator}
                setShowSolarTerminator={setShowSolarTerminator}
                setIsCatalogueModalOpen={setIsCatalogueModalOpen}
                onNavigateToHeritage={onNavigateToHeritage}
                showPowerPlants={showPowerPlants}
                setShowPowerPlants={setShowPowerPlants}
                showProtectedAreas={showProtectedAreas}
                setShowProtectedAreas={setShowProtectedAreas}
                showThematicOverlays={showThematicOverlays}
                setShowThematicOverlays={setShowThematicOverlays}
                admin1SearchQuery={admin1SearchQuery}
                setAdmin1SearchQuery={setAdmin1SearchQuery}
                selectedEntityId={selectedEntityId}
                filteredAdmin1List={filteredAdmin1List}
                selectedAdmin1={selectedAdmin1}
                hoveredAdmin1={hoveredAdmin1}
                setHoveredAdmin1={setHoveredAdmin1}
                setHoveredEntityId={setHoveredEntityId}
                handleAdmin1Focus={handleAdmin1Focus}
                handleSetAllLayers={handleSetAllLayers}
                thematicDeckItems={THEMATIC_DECK_ITEMS}
                layerVisibility={layerVisibility}
                handleToggleLayer={handleToggleLayer}
              />
            </Suspense>
          )}
        </AnimatePresence>

        <AfricaMapSvgCanvas
          svgRef={svgRef}
          mapMode={mapMode}
          panOffset={panOffset}
          zoomLevel={zoomLevel}
          isDragging={isDragging}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onDismissTooltip={handleDismissTooltip}
          finalMapData={finalMapData}
          selectedEntityId={selectedEntityId}
          activeTooltipEntityId={activeTooltipEntityId}
          hoveredEntityId={hoveredEntityId}
          hoveredAdmin1={hoveredAdmin1}
          selectedAdmin1={selectedAdmin1}
          cartographySource={cartographySource}
          showAdmin1Borders={showAdmin1Borders}
          showGraticuleAndCompass={showGraticuleAndCompass}
          showCartouche={showCartouche}
          activeMetricName={currentMetricDef?.label || activeMetric}
          showPowerPlants={showPowerPlants}
          showProtectedAreas={showProtectedAreas}
          showThematicOverlays={showThematicOverlays}
          showItcz={showItcz}
          showSolarTerminator={showSolarTerminator}
          activeAkpCategory={activeAkpCategory}
          layerVisibility={layerVisibility}
          hoveredThematicItem={hoveredThematicItem}
          onHoverThematicItem={setHoveredThematicItem}
          onClickThematicItem={setSelectedThematicItem}
          hoveredAkpNode={hoveredAkpNode}
          onHoverAkpNode={setHoveredAkpNode}
          showUnescoSites={showUnescoSites}
          unescoSites={unescoSites}
          selectedUnescoSite={selectedUnescoSite}
          hoveredUnescoSite={hoveredUnescoSite}
          onHoverUnescoSite={setHoveredUnescoSite}
          onSelectUnescoSite={setSelectedUnescoSite}
          visibleRegions={visibleRegions}
          activeRegionFilter={activeRegionFilter}
          activeBlocFilter={selectedBlocId}
          blocMemberSet={blocMemberSet}
          getCountryFill={getCountryFill}
          handleCountryHover={handleCountryHover}
          handleCountryLeave={handleCountryLeave}
          handleCountryClick={handleCountryClick}
          handleAdmin1Click={handleAdmin1Click}
          setHoveredAdmin1={setHoveredAdmin1}
          onOpenColophonModal={handleOpenColophonModal}
          isolatedCountryId={isolatedCountryId}
          showCriticalMinerals={showCriticalMinerals}
          selectedMineralNode={selectedMineralNode}
          onSelectMineral={setSelectedMineralNode}
          onSelectCountry={handleSelectCountry}
          savedCountrySet={savedCountrySet}
          showSavedOnly={showSavedOnly}
        />

        {/* Critical Energy Transition Minerals Inspector Panel */}
        <AnimatePresence>
          {showCriticalMinerals && selectedMineralNode && (
            <Suspense fallback={null}>
              <CriticalMineralsInspector
                activeNode={selectedMineralNode}
                onClose={() => setSelectedMineralNode(null)}
                onSelectCountry={handleSelectCountry}
                onOpenEconomyDossier={(iso3) => onNavigateRoute?.(`countries/${iso3}?tab=economy`)}
              />
            </Suspense>
          )}
        </AnimatePresence>

        {(hasFloatingCardsOpened || isFloatingCardActive) && (
          <Suspense fallback={null}>
            <AfricaMapFloatingCards
              containerRef={containerRef}
              cursorPos={cursorPos}
              hoveredThematicItem={hoveredThematicItem}
              selectedThematicItem={selectedThematicItem}
              setSelectedThematicItem={setSelectedThematicItem}
              hoveredAkpNode={hoveredAkpNode}
              hoveredUnescoSite={hoveredUnescoSite}
              selectedUnescoSite={selectedUnescoSite}
              activeTooltipEntityId={activeTooltipEntityId}
              setActiveTooltipEntityId={setActiveTooltipEntityId}
              setFixedTooltipCoords={setFixedTooltipCoords}
              displayEntityId={displayEntityId}
              hoveredCountryData={hoveredCountryData}
              hoveredEntity={hoveredEntity}
              hoveredAdmin1={hoveredAdmin1}
              selectedAdmin1={selectedAdmin1}
              getTooltipPosition={getTooltipPosition}
              handleTooltipMouseEnter={handleTooltipMouseEnter}
              handleTooltipMouseLeave={handleTooltipMouseLeave}
              mapMode={mapMode}
              metricValues={metricValues}
              currentMetricDef={currentMetricDef}
              choroplethYear={choroplethYear}
              modeledEntityIds={modeledEntityIds}
              bivariateData={bivariateData}
              activeBivariateMeta={activeBivariateMeta}
              isolatedCountryId={isolatedCountryId}
              setIsolatedCountryId={setIsolatedCountryId}
              zoomToCountry={zoomToCountry}
              setShowAdmin1Borders={setShowAdmin1Borders}
              handleSelectCountry={handleSelectCountry}
              onOpenCompare={onOpenCompare}
              onNavigateRoute={onNavigateRoute}
              onOpenAkpCatalogue={() => setIsCatalogueModalOpen(true)}
            />
          </Suspense>
        )}
      </div>

      <AfricaMapModals
        isCatalogueModalOpen={isCatalogueModalOpen}
        onCloseCatalogueModal={() => setIsCatalogueModalOpen(false)}
        activeMetric={activeMetric}
        onActiveMetricChange={onActiveMetricChange}
        setInternalMetric={setInternalMetric}
        onSelectMode={handleSelectMode}
        onNavigateRoute={onNavigateRoute}
        selectedUnescoSite={selectedUnescoSite}
        onCloseUnescoSite={() => setSelectedUnescoSite(null)}
        onSelectCountry={handleSelectCountry}
        onNavigateToHeritage={onNavigateToHeritage}
        mapMode={mapMode}
      />

      <AfricaMapMobileChrome
        showTouchHud={showTouchHud}
        zoomLevel={zoomLevel}
        panOffset={panOffset}
        onResetZoom={handleResetZoom}
      />
    </div>
  );
};

export default AfricaMap;
