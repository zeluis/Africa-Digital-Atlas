import React, { useState, useMemo, useRef, useEffect, useCallback, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { m, AnimatePresence } from 'motion/react';
import { atlas } from '../data/atlas-store';
import { useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { AfricanRegion, AfriataAdmin1 } from '../data/types';
import {
  AFRICA_SVG_MAP,
  useAfricaSvgMapLoaded,
} from '../data/svgMaps';
import {
  AFRICA_FINAL_MAP,
  AFRICA_FINAL_VIEWBOX,
} from '../data/africaFinalGeometry';
import { readStorageJson } from '../utils/storageCache';
import { RotateCcw, Compass } from 'lucide-react';
import {
  getAdmin1ForCountry,
  searchAdmin1Subdivisions,
  ALL_ADMIN1_SUBDIVISIONS,
  useAfriataGeographyLoaded,
} from '../data/afriataGeographyData';
import { AfricaMapFinalLayer } from './AfricaMapFinalLayer';
import { useAfricaFinalMap } from '../utils/svgMapLoader';
import { BivariateThresholds } from '../data/bivariateConstants';
import { atlasModalStore } from '../stores/useAtlasModalStore';
import {
  AnyThematicItem,
  LayerVisibilityState,
  DEFAULT_LAYER_VISIBILITY,
} from './ThematicOverlaysLayer';
import { UnescoSiteMetadata } from '../data/slaveTradeIllustrations';
import { INITIAL_UNESCO_HERITAGE_SITES, ensureUnescoHeritageSitesLoaded } from '../data/unescoHeritageRegistry';
import { triggerHaptic } from '../utils/mobileHaptics';
import {
  CriticalMineralsMapLayer,
  CriticalMineralsInspector,
  SpatialMineralNode,
  SPATIAL_MINERAL_NODES,
} from './cartography/CriticalMineralsMapLayer';
import {
  AKP_CHOROPLETH_METRICS,
  AkpCategory,
  AkpInfrastructurePoint,
  AkpProtectedArea,
  useAkpDatasetsLoaded,
} from '../data/akpDatasets';
import {
  REGIONAL_BLOCS_LIST,
  DEFAULT_MAP_ZOOM,
  DEFAULT_PAN_OFFSET,
  REGIONAL_ZOOM_PRESETS,
  THEMATIC_DECK_ITEMS,
} from './africaMap/africaMapPresets';
import { exportAfricaMapPng, exportAfricaMapSvg } from './africaMap/africaMapExport';
import { AfricaMapHeaderToolbar } from './africaMap/AfricaMapHeaderToolbar';
import { AfricaMapFloatingCards } from './africaMap/AfricaMapFloatingCards';
import { useAfricaMapAnalytics } from './africaMap/useAfricaMapAnalytics';
import { useFocalCanvasPanZoom } from '../hooks/usePanZoomViewport';
import { LiveOverridesBanner } from './common/LiveOverridesBanner';

const AkpCatalogueModal = lazyWithRetry(() => import('./AkpCatalogueModal').then(m => ({ default: m.AkpCatalogueModal })), 'AkpCatalogueModal');
const CartographicIntelligenceDeckPanel = lazyWithRetry(() => import('./CartographicIntelligenceDeckPanel').then(m => ({ default: m.CartographicIntelligenceDeckPanel })), 'CartographicIntelligenceDeckPanel');
const UnescoSiteDetailModal = lazyWithRetry(() => import('./cartography/UnescoSiteDetailModal').then(m => ({ default: m.UnescoSiteDetailModal })), 'UnescoSiteDetailModal');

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

export type MapDisplayMode = 'authentic_palette' | 'un_geoscheme' | 'choropleth' | 'bivariate' | 'antique_parchment';

export const CHOROPLETH_METRICS = AKP_CHOROPLETH_METRICS;
export { REGIONAL_BLOCS_LIST };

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
  const handleSelectCountry = onSelectCountry || onSelectEntity || (() => {});
  const activeRegionFilter = selectedRegionFilter || regionFilter || 'All';
  const handleRegionTabSelect = onSelectRegionFilter || (() => {});

  const { mapData: finalMapData } = useAfricaFinalMap();
  const svgMapLoaded = useAfricaSvgMapLoaded();
  const geographyLoaded = useAfriataGeographyLoaded();
  const akpDatasetsLoaded = useAkpDatasetsLoaded();
  const obsRevision = useAtlasObservationRevision();
  const liveDiffs = useMemo(() => atlas.getLiveObservationDiffs(), [obsRevision]);
  const [extendedCatalogLoaded, setExtendedCatalogLoaded] = useState<boolean>(() => atlas.isExtendedCatalogLoaded());

  useEffect(() => {
    if (atlas.isExtendedCatalogLoaded()) {
      setExtendedCatalogLoaded(true);
      return;
    }
    return atlas.subscribeExtendedCatalog(() => {
      setExtendedCatalogLoaded(atlas.isExtendedCatalogLoaded());
    });
  }, []);

  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Cartography Vector Engine selection: default from prop
  const [cartographySource, setCartographySourceState] = useState<'authentic_final' | 'schematic'>(initialCartographySource);
  const setCartographySource = useCallback((source: 'authentic_final' | 'schematic') => {
    setCartographySourceState(source);
    onCartographySourceChange?.(source);
  }, [onCartographySourceChange]);

  useEffect(() => {
    if (initialCartographySource) {
      setCartographySourceState(initialCartographySource);
    }
  }, [initialCartographySource]);

  const isFinalMode = cartographySource === 'authentic_final';

  // Mode defaults to 'authentic_palette' in final mode or 'un_geoscheme' in schematic mode
  const [internalMapMode, setInternalMapMode] = useState<MapDisplayMode>(
    externalMapMode || (initialCartographySource === 'authentic_final' ? 'authentic_palette' : 'un_geoscheme')
  );
  const mapMode = externalMapMode !== undefined ? externalMapMode : internalMapMode;
  const setMapMode = useCallback((newMode: MapDisplayMode) => {
    setInternalMapMode(newMode);
    onMapModeChange?.(newMode);
  }, [onMapModeChange]);

  const [internalMetric, setInternalMetric] = useState<string>('NY.GDP.MKTP.CD');
  const activeMetric = externalMetric !== undefined ? externalMetric : internalMetric;
  const setActiveMetric = (newMetric: string) => {
    setInternalMetric(newMetric);
    onActiveMetricChange?.(newMetric);
  };

  // Regional Blocs filter
  const [selectedBlocId, setSelectedBlocIdState] = useState<string>(initialBlocId || 'ALL');
  const selectedBlocIdRef = useRef(selectedBlocId);
  selectedBlocIdRef.current = selectedBlocId;
  const setSelectedBlocId: React.Dispatch<React.SetStateAction<string>> = useCallback((updater) => {
    const next = typeof updater === 'function' ? updater(selectedBlocIdRef.current) : updater;
    selectedBlocIdRef.current = next;
    setSelectedBlocIdState(next);
    onBlocChange?.(next);
  }, [onBlocChange]);

  useEffect(() => {
    setSelectedBlocIdState(initialBlocId || 'ALL');
  }, [initialBlocId]);

  const blocMemberSet = useMemo(() => {
    if (selectedBlocId === 'ALL') return null;
    const blocDef = REGIONAL_BLOCS_LIST.find(b => b.id === selectedBlocId);
    return blocDef && blocDef.members ? new Set(blocDef.members) : null;
  }, [selectedBlocId]);

  // Bivariate 2D Choropleth State & Multi-Indicator Cross-Analysis
  const [selectedBivariatePresetId, setSelectedBivariatePresetId] = useState<string>('gdp_vs_renewables');
  const [customBivariateVars, setCustomBivariateVarsState] = useState<{ varX: string; varY: string } | null>(
    initialBivariateVars || null
  );

  useEffect(() => {
    if (initialBivariateVars?.varX && initialBivariateVars?.varY) {
      setCustomBivariateVarsState(initialBivariateVars);
    }
  }, [initialBivariateVars?.varX, initialBivariateVars?.varY]);

  const setCustomBivariateVars: React.Dispatch<React.SetStateAction<{ varX: string; varY: string } | null>> = useCallback(
    (updater) => {
      setCustomBivariateVarsState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        if (next?.varX && next?.varY) {
          onBivariateVarsChange?.(next.varX, next.varY);
        }
        return next;
      });
    },
    [onBivariateVarsChange]
  );

  const [hoveredBivariateCell, setHoveredBivariateCell] = useState<{ x: number; y: number } | null>(null);
  const [lockedBivariateCell, setLockedBivariateCell] = useState<{ x: number; y: number } | null>(null);
  const [isolatedCountryId, setIsolatedCountryId] = useState<string | null>(null);
  const [bivariateThresholds, setBivariateThresholds] = useState<BivariateThresholds>({
    pX1: 33,
    pX2: 66,
    pY1: 33,
    pY2: 66
  });

  // Time-Series Horizon Scrubbing State (1990 - 2024)
  const [choroplethYear, setChoroplethYearState] = useState<number>(initialYear ?? 2024);
  const choroplethYearRef = useRef(choroplethYear);
  choroplethYearRef.current = choroplethYear;
  const setChoroplethYear: React.Dispatch<React.SetStateAction<number>> = useCallback((updater) => {
    const next = typeof updater === 'function' ? updater(choroplethYearRef.current) : updater;
    choroplethYearRef.current = next;
    setChoroplethYearState(next);
    onYearChange?.(next);
  }, [onYearChange]);

  useEffect(() => {
    setChoroplethYearState(initialYear ?? 2024);
  }, [initialYear]);

  const [isPlayingChoroplethTimeline, setIsPlayingChoroplethTimeline] = useState<boolean>(false);



  // Overlays toggle state (Graticule lines & Compass Rose, AKP Infrastructure & Biospheres)
  const [showGraticuleAndCompass, setShowGraticuleAndCompass] = useState<boolean>(true);
  const [showCartouche, setShowCartouche] = useState<boolean>(true);
  const [showAdmin1Borders, setShowAdmin1Borders] = useState<boolean>(true);
  const [showPowerPlants, setShowPowerPlants] = useState<boolean>(false);
  const [showProtectedAreas, setShowProtectedAreas] = useState<boolean>(false);
  const [showThematicOverlays, setShowThematicOverlays] = useState<boolean>(true);
  const [showItcz, setShowItcz] = useState<boolean>(false);
  const [showSolarTerminator, setShowSolarTerminator] = useState<boolean>(false);
  const [geoCoordinatesHud, setGeoCoordinatesHud] = useState<{ lat: string; lon: string } | null>(null);
  const VALID_AKP_CATS: ReadonlySet<string> = new Set(['all', 'energy_infra', 'environment', 'agriculture', 'demographics', 'economic']);
  const [activeAkpCategory, setActiveAkpCategoryState] = useState<AkpCategory>(
    initialAkpCategory && VALID_AKP_CATS.has(initialAkpCategory)
      ? (initialAkpCategory as AkpCategory)
      : 'all'
  );
  const setActiveAkpCategory: React.Dispatch<React.SetStateAction<AkpCategory>> = useCallback((updater) => {
    setActiveAkpCategoryState(prev => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      onAkpCategoryChange?.(next);
      return next;
    });
  }, [onAkpCategoryChange]);

  useEffect(() => {
    if (initialAkpCategory && VALID_AKP_CATS.has(initialAkpCategory)) {
      setActiveAkpCategoryState(initialAkpCategory as AkpCategory);
    }
  }, [initialAkpCategory]);
  const [layerVisibility, setLayerVisibility] = useState<LayerVisibilityState>(DEFAULT_LAYER_VISIBILITY);
  const [isCatalogueModalOpen, setIsCatalogueModalOpen] = useState<boolean>(false);
  const [hoveredThematicItem, setHoveredThematicItem] = useState<AnyThematicItem | null>(null);
  const [selectedThematicItem, setSelectedThematicItem] = useState<AnyThematicItem | null>(null);
  const [hoveredAkpNode, setHoveredAkpNode] = useState<AkpInfrastructurePoint | AkpProtectedArea | null>(null);

  // UNESCO Heritage Layer State (Togglable layer from JSON data)
  const [internalShowUnescoSites, setInternalShowUnescoSites] = useState<boolean>(true);
  const showUnescoSites = externalShowUnescoSites !== undefined ? externalShowUnescoSites : internalShowUnescoSites;
  const handleToggleUnescoSites = onToggleUnescoSites || (() => setInternalShowUnescoSites(prev => !prev));

  const [unescoSites, setUnescoSites] = useState<UnescoSiteMetadata[]>(() => {
    const parsed = readStorageJson<UnescoSiteMetadata[] | null>(
      'afriata_unesco_xml_sites_v1',
      null,
      { legacyKey: 'africalia_unesco_xml_sites_v1' }
    );
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return INITIAL_UNESCO_HERITAGE_SITES;
  });

  useEffect(() => {
    if (!showUnescoSites || unescoSites.length > 0) return;
    let cancelled = false;
    ensureUnescoHeritageSitesLoaded().then(loaded => {
      if (!cancelled && loaded.length > 0) {
        setUnescoSites(prev => (prev.length === 0 ? [...loaded] : prev));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [showUnescoSites, unescoSites.length]);
  const [selectedUnescoSite, setSelectedUnescoSite] = useState<UnescoSiteMetadata | null>(null);
  const [hoveredUnescoSite, setHoveredUnescoSite] = useState<UnescoSiteMetadata | null>(null);

  // Critical Energy Transition Minerals Layer State
  const [internalShowCriticalMinerals, setInternalShowCriticalMinerals] = useState<boolean>(false);
  const showCriticalMinerals = externalShowCriticalMinerals !== undefined ? externalShowCriticalMinerals : internalShowCriticalMinerals;
  const handleToggleCriticalMinerals = onToggleCriticalMinerals || (() => setInternalShowCriticalMinerals(prev => !prev));
  const [selectedMineralNode, setSelectedMineralNode] = useState<SpatialMineralNode | null>(null);

  const handleToggleLayer = (key: keyof LayerVisibilityState) => {
    setLayerVisibility(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleSetAllLayers = (enabled: boolean) => {
    setLayerVisibility({
      subseaCables: enabled,
      landingStations: enabled,
      conflictBeacons: enabled,
      hospitals: enabled,
      schools: enabled,
      culturalHeritage: enabled,
      naturalSanctuaries: enabled,
      powerCorridors: enabled,
      growthNodes: enabled,
      areaAuras: enabled
    });
  };

  const [isAdmin1InspectorOpen, setIsAdmin1InspectorOpen] = useState<boolean>(false);
  const [isUnifiedDeckOpen, setIsUnifiedDeckOpen] = useState<boolean>(false);
  const [unifiedDeckTab, setUnifiedDeckTab] = useState<'both' | 'regions' | 'atlas' | 'flows' | 'inspector' | 'deck'>('regions');

  const thematicActiveCount = useMemo(() => {
    return (
      Object.values(layerVisibility).filter(Boolean).length +
      (showPowerPlants ? 1 : 0) +
      (showProtectedAreas ? 1 : 0)
    );
  }, [layerVisibility, showPowerPlants, showProtectedAreas]);

  const atlasActiveCount = useMemo(() => {
    return (
      (showUnescoSites ? 1 : 0) +
      (showAdmin1Borders ? 1 : 0) +
      (showCartouche ? 1 : 0) +
      (showGraticuleAndCompass ? 1 : 0) +
      (showItcz ? 1 : 0) +
      (showSolarTerminator ? 1 : 0) +
      (showCriticalMinerals ? 1 : 0)
    );
  }, [
    showUnescoSites,
    showAdmin1Borders,
    showCartouche,
    showGraticuleAndCompass,
    showItcz,
    showSolarTerminator,
    showCriticalMinerals
  ]);

  const flowsPowerActiveCount = useMemo(() => {
    return (
      (showPowerPlants ? 1 : 0) +
      (showProtectedAreas ? 1 : 0) +
      (showThematicOverlays ? 1 : 0)
    );
  }, [showPowerPlants, showProtectedAreas, showThematicOverlays]);

  const handleToggleUnifiedDeck = (tab: 'regions' | 'atlas' | 'flows' | 'inspector' | 'deck') => {
    triggerHaptic('light');
    if (isUnifiedDeckOpen) {
      if (unifiedDeckTab === tab) {
        setIsUnifiedDeckOpen(false);
        setIsAdmin1InspectorOpen(false);
      } else {
        setUnifiedDeckTab(tab);
        setIsAdmin1InspectorOpen(tab === 'inspector');
      }
    } else {
      setUnifiedDeckTab(tab);
      setIsAdmin1InspectorOpen(tab === 'inspector');
      setIsUnifiedDeckOpen(true);
    }
  };

  const [hoveredEntityId, setHoveredEntityId] = useState<string | null>(null);
  const [hoveredAdmin1, setHoveredAdmin1] = useState<{ id: string; name: string; countryId: string } | null>(null);
  const [activeRegionHover, setActiveRegionHover] = useState<AfricanRegion | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);
  const [isExportingSvg, setIsExportingSvg] = useState<boolean>(false);
  const [exportSvgSuccess, setExportSvgSuccess] = useState<boolean>(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState<boolean>(false);
  const [exportBg] = useState<'white' | 'dark' | 'transparent'>('white');
  const [exportIncludeWatermark] = useState<boolean>(true);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  // Close export menu on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
    }
    if (isExportMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isExportMenuOpen]);

  // Region visibility state for interactive legend
  const [visibleRegions, setVisibleRegions] = useState<Set<AfricanRegion>>(
    new Set<AfricanRegion>([
      'Northern Africa',
      'Western Africa',
      'Central Africa',
      'Eastern Africa',
      'Southern Africa'
    ])
  );

  // 2-Finger Touch HUD & Export notification timers + unmount cleanup
  const [showTouchHud, setShowTouchHud] = useState<boolean>(false);
  const touchHudTimerRef = useRef<number | null>(null);
  const exportSuccessTimerRef = useRef<number | null>(null);
  const exportSvgSuccessTimerRef = useRef<number | null>(null);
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
      if (exportSuccessTimerRef.current !== null) window.clearTimeout(exportSuccessTimerRef.current);
      if (exportSvgSuccessTimerRef.current !== null) window.clearTimeout(exportSvgSuccessTimerRef.current);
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

  const handleSelectMode = (mode: 'authentic' | 'choropleth' | 'schematic' | 'bivariate' | 'antique') => {
    if (mode === 'authentic') {
      setCartographySource('authentic_final');
      setMapMode('authentic_palette');
    } else if (mode === 'antique') {
      setCartographySource('authentic_final');
      setMapMode('antique_parchment');
    } else if (mode === 'choropleth') {
      setCartographySource('authentic_final');
      setMapMode('choropleth');
    } else if (mode === 'schematic') {
      setCartographySource('schematic');
      setMapMode('un_geoscheme');
    } else if (mode === 'bivariate') {
      setCartographySource('authentic_final');
      setMapMode('bivariate');
    }
  };

  const handleToggleCartography = (source: 'authentic_final' | 'schematic') => {
    setCartographySource(source);
    setZoomLevel(DEFAULT_MAP_ZOOM);
    setPanOffset(DEFAULT_PAN_OFFSET);
    if (source === 'schematic' && mapMode === 'authentic_palette') {
      setMapMode('un_geoscheme');
    } else if (source === 'authentic_final' && mapMode === 'un_geoscheme') {
      setMapMode('authentic_palette');
    }
  };

  // Admin-1 Subdivisions State & Query
  const [admin1SearchQuery, setAdmin1SearchQuery] = useState<string>('');
  const [selectedAdmin1, setSelectedAdmin1] = useState<AfriataAdmin1 | null>(null);

  // Available Admin-1 subdivisions for the currently selected country
  const currentCountryAdmin1 = useMemo(() => {
    if (!selectedEntityId) return [];
    return getAdmin1ForCountry(selectedEntityId);
  }, [selectedEntityId, geographyLoaded]);

  // Filtered Admin-1 list based on search query or selected country
  const filteredAdmin1List = useMemo(() => {
    if (admin1SearchQuery.trim()) {
      return searchAdmin1Subdivisions(admin1SearchQuery.trim());
    }
    if (currentCountryAdmin1.length > 0) {
      return currentCountryAdmin1;
    }
    return ALL_ADMIN1_SUBDIVISIONS.slice(0, 80);
  }, [admin1SearchQuery, currentCountryAdmin1, geographyLoaded]);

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

  // Visibility toggle handlers
  const handleToggleRegion = (region: AfricanRegion) => {
    setVisibleRegions(prev => {
      const next = new Set(prev);
      if (next.has(region)) {
        if (next.size > 1) {
          next.delete(region);
        }
      } else {
        next.add(region);
      }
      return next;
    });
  };

  const handleShowAllRegions = () => {
    setVisibleRegions(new Set<AfricanRegion>([
      'Northern Africa',
      'Western Africa',
      'Central Africa',
      'Eastern Africa',
      'Southern Africa'
    ]));
    handleRegionTabSelect('All');
  };

  const handleHideAllRegions = () => {
    setVisibleRegions(new Set<AfricanRegion>());
  };

  // Automated Smooth Bounding-Box Zoom-to-Fit for SVGs (5796x5867 coordinate space)
  const fitToElement = useCallback((element: SVGGraphicsElement | null, options: { padding?: number; maxZoom?: number; minZoom?: number } = {}) => {
    if (!element || !svgRef.current) return;
    const { padding = 200, maxZoom = 3.5, minZoom = 0.9 } = options;

    try {
      const bbox = element.getBBox();
      if (bbox.width === 0 || bbox.height === 0) return;

      const svgViewBox = { width: 5796, height: 5867, cx: 2898, cy: 2933 };

      const elemCenterX = bbox.x + bbox.width / 2;
      const elemCenterY = bbox.y + bbox.height / 2;

      const scaleX = (svgViewBox.width - padding * 2) / bbox.width;
      const scaleY = (svgViewBox.height - padding * 2) / bbox.height;
      const targetZoom = Math.max(minZoom, Math.min(maxZoom, Math.min(scaleX, scaleY) * 0.85));

      const offsetX = (svgViewBox.cx - elemCenterX) * (targetZoom / 2.5);
      const offsetY = (svgViewBox.cy - elemCenterY) * (targetZoom / 2.5);

      setZoomLevel(targetZoom);
      setPanOffset({ x: offsetX, y: offsetY });
    } catch (e) {
      console.warn('Could not compute SVG bounding box for zoom', e);
    }
  }, []);


  // Synchronize zoom and regional centering when region selector changes from props or external events
  useEffect(() => {
    if (activeRegionFilter && activeRegionFilter !== 'All') {
      const region = activeRegionFilter as AfricanRegion;
      const preset = REGIONAL_ZOOM_PRESETS[region];
      if (preset) {
        setZoomLevel(preset.zoom);
        setPanOffset({ x: preset.x, y: preset.y });
      }
      setVisibleRegions(new Set<AfricanRegion>([region]));
    } else if (activeRegionFilter === 'All') {
      setVisibleRegions(new Set<AfricanRegion>([
        'Northern Africa',
        'Western Africa',
        'Central Africa',
        'Eastern Africa',
        'Southern Africa'
      ]));
    }
  }, [activeRegionFilter]);

  const handleIsolateRegion = (region: AfricanRegion) => {
    setVisibleRegions(new Set<AfricanRegion>([region]));
    handleRegionTabSelect(region);
    const preset = REGIONAL_ZOOM_PRESETS[region];
    if (preset) {
      setZoomLevel(preset.zoom);
      setPanOffset({ x: preset.x, y: preset.y });
    }
  };

  const handleFocusRegion = (region: AfricanRegion) => {
    const preset = REGIONAL_ZOOM_PRESETS[region];
    if (preset) {
      setZoomLevel(preset.zoom);
      setPanOffset({ x: preset.x, y: preset.y });
    }
    if (!visibleRegions.has(region)) {
      handleToggleRegion(region);
    }
  };

  // Keyboard navigation & reset handled cleanly by useFocalCanvasPanZoom

  // Automated Smooth Centering and Zoom-to-Fit for Country & Admin-1 Subdivisions
  const zoomToCountry = useCallback((countryId: string) => {
    const finalCountry = AFRICA_FINAL_MAP[countryId];
    const svgCountry = AFRICA_SVG_MAP[countryId];
    const bbox = finalCountry?.bbox ?? svgCountry?.boundingBox;
    if (!bbox) return;

    const svgViewBox = { width: 5796, height: 5867, cx: 2898, cy: 2933 };
    const boxWidth = Math.max(120, bbox.maxX - bbox.minX);
    const boxHeight = Math.max(120, bbox.maxY - bbox.minY);
    const elemCenterX = (bbox.minX + bbox.maxX) / 2;
    const elemCenterY = (bbox.minY + bbox.maxY) / 2;

    const padding = 220;
    const scaleX = (svgViewBox.width - padding * 2) / boxWidth;
    const scaleY = (svgViewBox.height - padding * 2) / boxHeight;
    const targetZoom = Math.max(1.3, Math.min(4.2, Math.min(scaleX, scaleY) * 0.78));

    const offsetX = (svgViewBox.cx - elemCenterX) * targetZoom;
    const offsetY = (svgViewBox.cy - elemCenterY) * targetZoom;

    setZoomLevel(targetZoom);
    setPanOffset({ x: offsetX, y: offsetY });
  }, []);



  const [activeTooltipEntityId, setActiveTooltipEntityId] = useState<string | null>(null);
  const [fixedTooltipCoords, setFixedTooltipCoords] = useState<{ x: number; y: number } | null>(null);
  const isInteractingWithTooltipRef = useRef<boolean>(false);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!focusCountryId && !initialAdmin1Name) return;
    const targetIso = focusCountryId?.toUpperCase();
    if (targetIso && (AFRICA_FINAL_MAP[targetIso] || AFRICA_SVG_MAP[targetIso])) {
      zoomToCountry(targetIso);
      setActiveTooltipEntityId(targetIso);
      setHoveredEntityId(targetIso);
    }
    if (initialAdmin1Name) {
      setShowAdmin1Borders(true);
      const qLower = initialAdmin1Name.trim().toLowerCase();
      const match = ALL_ADMIN1_SUBDIVISIONS.find(
        (a) => (!targetIso || a.iso3 === targetIso) && a.name.toLowerCase() === qLower
      );
      if (match) {
        setSelectedAdmin1(match);
        setHoveredAdmin1({ id: match.id, name: match.name, countryId: match.iso3 || targetIso || '' });
      }
    }
  }, [focusCountryId, initialAdmin1Name, finalMapData, svgMapLoaded, geographyLoaded, zoomToCountry]);

  useEffect(() => {
    if (!showCriticalMinerals || !focusCountryId) return;
    const targetIso = focusCountryId.toUpperCase();
    const mineralMatch = SPATIAL_MINERAL_NODES.find((node) => node.countryCode === targetIso);
    if (mineralMatch) {
      setSelectedMineralNode(mineralMatch);
    }
  }, [focusCountryId, showCriticalMinerals]);

  useEffect(() => {
    if (mapMode === 'choropleth' || mapMode === 'bivariate' || Boolean(activeTooltipEntityId)) {
      void atlas.ensureExtendedCatalogLoaded();
    }
  }, [mapMode, activeTooltipEntityId]);

  // Target entity for tooltip: either pinned/active or hovered
  const displayEntityId = activeTooltipEntityId || hoveredEntityId;
  const hoveredCountryData = displayEntityId 
    ? (AFRICA_FINAL_MAP[displayEntityId] || AFRICA_SVG_MAP[displayEntityId]) 
    : null;
  const hoveredEntity = displayEntityId ? atlas.getEntity(displayEntityId) : null;

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  const resolveEventTooltipCoords = useCallback((e?: React.SyntheticEvent): { x: number; y: number } | null => {
    if (!containerRef.current) return null;
    const rect = containerRef.current.getBoundingClientRect();
    if (e && 'clientX' in e && typeof (e as React.MouseEvent).clientX === 'number') {
      const me = e as React.MouseEvent;
      if (!Number.isNaN(me.clientX) && !Number.isNaN(me.clientY) && (me.clientX !== 0 || me.clientY !== 0)) {
        return { x: me.clientX - rect.left, y: me.clientY - rect.top };
      }
    }
    const targetEl =
      e?.currentTarget instanceof Element
        ? e.currentTarget
        : e?.target instanceof Element
          ? e.target
          : null;
    if (targetEl) {
      const targetRect = targetEl.getBoundingClientRect();
      if (targetRect.width > 0 || targetRect.height > 0) {
        return {
          x: targetRect.left + targetRect.width / 2 - rect.left,
          y: targetRect.top + targetRect.height / 2 - rect.top,
        };
      }
    }
    return {
      x: Math.round(rect.width / 2),
      y: Math.round(rect.height / 2),
    };
  }, []);

  const handleCountryHover = useCallback((countryId: string, e?: React.SyntheticEvent) => {
    if (activeTooltipEntityId || isInteractingWithTooltipRef.current) {
      return;
    }
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setHoveredEntityId(countryId);
    const coords = resolveEventTooltipCoords(e);
    if (coords) {
      setCursorPos(coords);
    }
  }, [activeTooltipEntityId, resolveEventTooltipCoords]);

  const handleCountryLeave = useCallback(() => {
    if (activeTooltipEntityId || isInteractingWithTooltipRef.current) {
      return;
    }
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = setTimeout(() => {
      if (!isInteractingWithTooltipRef.current && !activeTooltipEntityId) {
        setHoveredEntityId(null);
      }
    }, 600);
  }, [activeTooltipEntityId]);

  const handleCountryClick = useCallback((countryId: string, e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    triggerHaptic('selection');
    const coords = resolveEventTooltipCoords(e);
    if (coords) {
      setFixedTooltipCoords(coords);
    }
    setActiveTooltipEntityId(countryId);
    setHoveredEntityId(countryId);
    zoomToCountry(countryId);
  }, [resolveEventTooltipCoords, zoomToCountry]);

  const handleAdmin1Focus = (admin1: AfriataAdmin1) => {
    setSelectedAdmin1(admin1);
    if (admin1.iso3) {
      zoomToCountry(admin1.iso3);
      setActiveTooltipEntityId(admin1.iso3);
      setHoveredEntityId(admin1.iso3);
      setHoveredAdmin1({ id: admin1.id, name: admin1.name, countryId: admin1.iso3 });
    }
  };

  const handleAdmin1Click = useCallback((sub: { id: string; name: string; countryId: string }, e: React.MouseEvent) => {
    e.stopPropagation();
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setFixedTooltipCoords({ x, y });
    }
    const matchingAdmin1 = ALL_ADMIN1_SUBDIVISIONS.find(a => a.id === sub.id || (a.name.toLowerCase() === sub.name.toLowerCase() && a.iso3 === sub.countryId)) || {
      id: sub.id,
      name: sub.name,
      level: 'admin1',
      parent: sub.countryId,
      iso3: sub.countryId,
      countryName: AFRICA_FINAL_MAP[sub.countryId]?.name || sub.countryId,
      regionName: AFRICA_FINAL_MAP[sub.countryId]?.unRegion || 'Western Africa',
      admin1Code: sub.id
    };
    setSelectedAdmin1(matchingAdmin1 as AfriataAdmin1);
    setHoveredAdmin1({ id: sub.id, name: sub.name, countryId: sub.countryId });
    setActiveTooltipEntityId(sub.countryId);
    setHoveredEntityId(sub.countryId);
    zoomToCountry(sub.countryId);
  }, [zoomToCountry]);

  const handleOpenColophonModal = useCallback(() => {
    atlasModalStore.openColophon();
  }, []);

  const handleTooltipMouseEnter = () => {
    isInteractingWithTooltipRef.current = true;
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  };

  const handleTooltipMouseLeave = () => {
    isInteractingWithTooltipRef.current = false;
    if (activeTooltipEntityId) return;
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = setTimeout(() => {
      if (!isInteractingWithTooltipRef.current && !activeTooltipEntityId) {
        setHoveredEntityId(null);
      }
    }, 400);
  };

  const handleDismissTooltip = (e: React.MouseEvent) => {
    e.stopPropagation();
    isInteractingWithTooltipRef.current = false;
    setActiveTooltipEntityId(null);
    setFixedTooltipCoords(null);
    setHoveredEntityId(null);
  };

  const getTooltipPosition = () => {
    const pos = fixedTooltipCoords || cursorPos;
    if (!containerRef.current) return { left: pos.x + 14, top: pos.y - 24 };

    const cWidth = containerRef.current.clientWidth;
    const cHeight = containerRef.current.clientHeight;
    const tooltipWidth = 320;
    const tooltipHeight = 220;

    let left = pos.x + 14;
    if (left + tooltipWidth > cWidth - 12) {
      left = pos.x - tooltipWidth - 14;
    }
    left = Math.max(12, Math.min(left, cWidth - tooltipWidth - 12));

    let top = pos.y - 24;
    if (top + tooltipHeight > cHeight - 12) {
      top = cHeight - tooltipHeight - 12;
    }
    top = Math.max(12, top);

    return { left, top };
  };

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

        const svgW = rect.width;
        const svgH = rect.height;
        if (svgW > 0 && svgH > 0) {
          const scaleX = 5796 / svgW;
          const scaleY = 5867 / svgH;
          const svgX = clientX * scaleX;
          const svgY = clientY * scaleY;

          const mapX = (svgX - panOffset.x - 2898) / zoomLevel + 2898;
          const mapY = (svgY - panOffset.y - 2933) / zoomLevel + 2933;

          const latDeg = (3280 - mapY) / 69.6;
          const lonDeg = (mapX - 1500) / 65.0;

          if (latDeg >= -42 && latDeg <= 42 && lonDeg >= -28 && lonDeg <= 60) {
            const latStr = `${Math.abs(latDeg).toFixed(2)}°${latDeg >= 0 ? 'N' : 'S'}`;
            const lonStr = `${Math.abs(lonDeg).toFixed(2)}°${lonDeg >= 0 ? 'E' : 'W'}`;
            setGeoCoordinatesHud({ lat: latStr, lon: lonStr });
          } else {
            setGeoCoordinatesHud(null);
          }
        }
      });
    }
  }, [getContainerRect, handlePanMouseMove, panOffset.x, panOffset.y, zoomLevel]);

  // High-Resolution PNG Export Handler
  const handleDownloadPng = async (customBg?: 'white' | 'dark' | 'transparent') => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    setIsExporting(true);
    try {
      await exportAfricaMapPng(svgEl, {
        bgChoice: customBg || exportBg,
        cartographySource,
        includeWatermark: exportIncludeWatermark,
        mapMode,
      });
      setExportSuccess(true);
      if (exportSuccessTimerRef.current !== null) window.clearTimeout(exportSuccessTimerRef.current);
      exportSuccessTimerRef.current = window.setTimeout(() => {
        exportSuccessTimerRef.current = null;
        setExportSuccess(false);
      }, 3000);
    } catch (err) {
      console.error('Failed to export map PNG', err);
    } finally {
      setIsExporting(false);
    }
  };

  // High-Precision Scalable SVG Export Handler
  const handleDownloadSvg = async (customOptions?: {
    bg?: 'white' | 'dark' | 'transparent';
    includeWatermark?: boolean;
  }) => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    setIsExportingSvg(true);
    try {
      exportAfricaMapSvg(svgEl, {
        bgChoice: customOptions?.bg || exportBg,
        withWatermark:
          customOptions?.includeWatermark !== undefined
            ? customOptions.includeWatermark
            : exportIncludeWatermark,
        mapMode,
      });
      setExportSvgSuccess(true);
      if (exportSvgSuccessTimerRef.current !== null) window.clearTimeout(exportSvgSuccessTimerRef.current);
      exportSvgSuccessTimerRef.current = window.setTimeout(() => {
        exportSvgSuccessTimerRef.current = null;
        setExportSvgSuccess(false);
      }, 3000);
    } catch (err) {
      console.error('Failed to export map SVG', err);
    } finally {
      setIsExportingSvg(false);
    }
  };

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
          data-doi="10.6084/m9.figshare.34065711"
          role="region"
          aria-label="Interactive Map of the African Continent"
          className="w-full h-full cursor-grab active:cursor-grabbing select-none block touch-none"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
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
            onClick={handleDismissTooltip}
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
                activeMetricName={currentMetricDef?.label || activeMetric}
                showPowerPlants={showPowerPlants}
                showProtectedAreas={showProtectedAreas}
                showThematicOverlays={showThematicOverlays}
                showItcz={showItcz}
                showSolarTerminator={showSolarTerminator}
                activeThematicTheme={activeAkpCategory}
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
              />

              {showCriticalMinerals && (
                <CriticalMineralsMapLayer
                  activeMineralId={selectedMineralNode?.id}
                  onSelectMineral={(node) => setSelectedMineralNode(node)}
                  onSelectCountry={handleSelectCountry}
                />
              )}
          </g>
        </svg>

        {/* Critical Energy Transition Minerals Inspector Panel */}
        <AnimatePresence>
          {showCriticalMinerals && selectedMineralNode && (
            <CriticalMineralsInspector
              activeNode={selectedMineralNode}
              onClose={() => setSelectedMineralNode(null)}
              onSelectCountry={handleSelectCountry}
              onOpenEconomyDossier={(iso3) => onNavigateRoute?.(`countries/${iso3}?tab=economy`)}
            />
          )}
        </AnimatePresence>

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
      </div>

      <Suspense fallback={null}>
        {/* European Commission AKP 241-Dataset Catalogue Browser Modal */}
        {isCatalogueModalOpen && (
          <AkpCatalogueModal
            isOpen={isCatalogueModalOpen}
            onClose={() => setIsCatalogueModalOpen(false)}
            onSelectMetric={(metricId: string) => {
              if (onActiveMetricChange) {
                onActiveMetricChange(metricId);
              } else {
                setInternalMetric(metricId);
              }
              handleSelectMode('choropleth');
            }}
            onNavigateRoute={onNavigateRoute}
            currentChoroplethMetricId={activeMetric}
          />
        )}

        {/* UNESCO World Heritage Site Detail Modal */}
        {selectedUnescoSite && (
          <UnescoSiteDetailModal
            site={selectedUnescoSite}
            onClose={() => setSelectedUnescoSite(null)}
            onSelectCountry={handleSelectCountry}
            onNavigateToHeritage={onNavigateToHeritage}
          />
        )}

        {/* Accessible 2-Finger Touch HUD cue */}
        <AnimatePresence>
          {showTouchHud && (
            <m.div
              initial={{ opacity: 0, y: -12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 py-2 rounded-full bg-zinc-900/90 dark:bg-zinc-100/90 text-white dark:text-zinc-900 text-xs font-mono font-bold shadow-2xl backdrop-blur-md flex items-center gap-2 border border-zinc-700/50 dark:border-zinc-300/50"
              role="status"
              aria-live="polite"
            >
              <Compass className="w-4 h-4 text-amber-400 dark:text-amber-600 animate-spin" />
              <span>Use 2 fingers to zoom &amp; pan</span>
            </m.div>
          )}
        </AnimatePresence>

        {/* Thumb-friendly Floating 1-Tap "Recenter / Reset View" Button pinned above mobile bottom nav */}
        <div className="fixed bottom-20 right-4 z-30 lg:hidden">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('medium');
              handleResetZoom();
            }}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-2xl shadow-xl backdrop-blur-md transition-all active-tactile cursor-pointer ${
              zoomLevel !== DEFAULT_MAP_ZOOM || panOffset.x !== 0 || panOffset.y !== 0
                ? 'bg-amber-700 hover:bg-amber-800 text-white border border-amber-600/80 shadow-amber-600/25'
                : 'bg-white/95 dark:bg-zinc-900/95 text-zinc-700 dark:text-zinc-200 border border-zinc-200/90 dark:border-zinc-800/90'
            }`}
            title="Recenter and reset map view (100%)"
            aria-label="Recenter / Reset Map View"
          >
            <RotateCcw className={`w-4 h-4 ${zoomLevel !== DEFAULT_MAP_ZOOM || panOffset.x !== 0 || panOffset.y !== 0 ? 'text-white' : 'text-zinc-500 dark:text-zinc-400'}`} />
            <span className="text-xs font-mono font-bold tracking-tight">Recenter</span>
            {zoomLevel !== DEFAULT_MAP_ZOOM && (
              <span className="text-3xs font-mono px-1.5 py-0.5 rounded-md bg-black/25 text-white font-bold">
                {Math.round(zoomLevel * 100)}%
              </span>
            )}
          </button>
        </div>
      </Suspense>
    </div>
  );
};

export default AfricaMap;
