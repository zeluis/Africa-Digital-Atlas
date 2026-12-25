import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { AfricanRegion } from '../../data/types';
import { ALL_AFRICAN_REGIONS } from '../../utils/countryClassification';
import { readStorageJson } from '../../utils/storageCache';
import { BivariateThresholds } from '../../data/bivariateConstants';
import {
  type AnyThematicItem,
  type LayerVisibilityState,
  DEFAULT_LAYER_VISIBILITY,
} from '../thematic/thematicOverlayTypes';
import { UnescoSiteMetadata } from '../../data/slaveTradeIllustrations';
import { INITIAL_UNESCO_HERITAGE_SITES, ensureUnescoHeritageSitesLoaded } from '../../data/unescoHeritageRegistry';
import { triggerHaptic } from '../../utils/mobileHaptics';
import type { SpatialMineralNode } from '../../data/spatialMineralNodes';
import {
  AkpCategory,
  AkpInfrastructurePoint,
  AkpProtectedArea,
} from '../../data/akpDatasets';
import { REGIONAL_BLOCS_LIST } from './africaMapPresets';

export type MapDisplayMode = 'authentic_palette' | 'un_geoscheme' | 'choropleth' | 'bivariate' | 'antique_parchment';

const VALID_AKP_CATS: ReadonlySet<string> = new Set([
  'all',
  'energy_infra',
  'environment',
  'agriculture',
  'demographics',
  'economic',
]);

export interface UseAfricaMapLayerStateParams {
  externalMapMode?: MapDisplayMode;
  onMapModeChange?: (mode: MapDisplayMode) => void;
  externalMetric?: string;
  onActiveMetricChange?: (metric: string) => void;
  initialBivariateVars?: { varX: string; varY: string };
  onBivariateVarsChange?: (varX: string, varY: string) => void;
  initialCartographySource: 'authentic_final' | 'schematic';
  onCartographySourceChange?: (source: 'authentic_final' | 'schematic') => void;
  initialBlocId?: string;
  onBlocChange?: (blocId: string) => void;
  initialYear?: number;
  onYearChange?: (year: number) => void;
  externalShowUnescoSites?: boolean;
  onToggleUnescoSites?: () => void;
  externalShowCriticalMinerals?: boolean;
  onToggleCriticalMinerals?: () => void;
  initialAkpCategory?: string;
  onAkpCategoryChange?: (category: string) => void;
}

export function useAfricaMapLayerState({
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
}: UseAfricaMapLayerStateParams) {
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
  const setActiveMetric = useCallback((newMetric: string) => {
    setInternalMetric(newMetric);
    onActiveMetricChange?.(newMetric);
  }, [onActiveMetricChange]);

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
    pY2: 66,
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
      [key]: !prev[key],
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
      areaAuras: enabled,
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
    showCriticalMinerals,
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

  // Region visibility & saved-country filter state
  const [visibleRegions, setVisibleRegions] = useState<Set<AfricanRegion>>(
    () => new Set<AfricanRegion>(ALL_AFRICAN_REGIONS)
  );
  const [activeRegionHover, setActiveRegionHover] = useState<AfricanRegion | null>(null);
  const [showSavedOnly, setShowSavedOnly] = useState<boolean>(false);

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

  return {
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
  };
}
