import React, { useState, useEffect, useRef, useCallback, useMemo, Suspense } from 'react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { m, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';
import type { MolecularDivergenceNode } from './MolecularMigrationOverlay';
const MolecularMigrationDrawer = lazyWithRetry(
  () => import('./MolecularMigrationOverlay').then(m => ({ default: m.MolecularMigrationDrawer })),
  'MolecularMigrationDrawer'
);
const MolecularMigrationCanvasLayer = lazyWithRetry(
  () => import('./MolecularMigrationOverlay').then(m => ({ default: m.MolecularMigrationCanvasLayer })),
  'MolecularMigrationCanvasLayer'
);
import { sanitizeSvgMarkup } from '../../utils/sanitizeSvg';
import {
  VBW,
  VBH,
  CX,
  CY,
  AFRIATA_COUNTRY_CONDUITS,
} from '../../data/afriataMasterTreeData';
import { AFRIATA_REGIONS } from '../../data/afriataSourceData';
const WikipediaEthnicDossier = lazyWithRetry(
  () => import('./WikipediaEthnicDossier').then(m => ({ default: m.WikipediaEthnicDossier })),
  'WikipediaEthnicDossier'
);
import { getMajorLinguisticFamilies } from '../../services/wikipediaService';
import { findWikipediaEntry, WIKIPEDIA_TABLE_ENTRIES, useWikipediaAtlasLoaded } from '../../data/wikipediaEthnicAtlas';
import { ALL_ADMIN1_SUBDIVISIONS, useAfriataGeographyLoaded } from '../../data/afriataGeographyData';
import { RadialTreeSkeleton } from './RadialTreeSkeleton';
import { useCanvasViewport } from '../../hooks/useCanvasViewport';
import { getCanonicalCountryForEthnic } from '../../data/ethnicToCountryMap';
import { readUploadedTextFile } from '../../utils/fileUpload';
import type { WorkerSearchRequest, WorkerSearchResponse } from '../../workers/ethnicAtlasWorker';
import {
  SelectedEntityData,
  COUNTRY_TO_GEO_ID_MAP,
  getGeoCountryId,
  HISTORICAL_REGION_COUNTRY_MAP,
  getCachedEthnicTreeSvgText,
  loadSharedEthnicTreeSvg,
} from './afriataExplorerMaps';
import { resolveEntityFromSvgElementData } from './afriataExplorerResolver';
import { AfriataExplorerTopBar } from './AfriataExplorerTopBar';
import { AfriataExplorerLeftDock } from './AfriataExplorerLeftDock';
import { AfriataCountryDossierDrawer } from './AfriataCountryDossierDrawer';

export type { SelectedEntityData };
export { COUNTRY_TO_GEO_ID_MAP, getGeoCountryId };

interface AfriataExplorerProps {
  onSelectReport?: (reportId: string) => void;
  onNavigateToSlaveTrade?: () => void;
  onNavigateToMolecular?: () => void;
  onNavigateToFoundations?: () => void;
  onNavigateToLanguages?: () => void;
  initialEthnicGroupId?: string;
}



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
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Accessible ARIA announcement for screen readers on camera refocus
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('Afriata sovereign ethnic tree loaded');

  // Shared Viewport, Zoom, Pan & Keyboard/Pinch/Inertia state via custom hook
  const {
    zoom,
    setZoom,
    fitScale,
    setFitScale,
    pos,
    setPos,
    isDragging,
    dragStart,
    isPinching,
    handleZoomDelta,
    panToCoordinates,
    fitToBounds,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleWheel
  } = useCanvasViewport(containerRef, {
    initialZoom: 1.0,
    minZoom: 0.64,
    maxZoom: 6.0,
    baseFitScale: 0.65
  });

  // Custom SVG upload and dynamic fetch state
  const [customSvgMarkup, setCustomSvgMarkup] = useState<string | null>(() => getCachedEthnicTreeSvgText());
  const [isSvgLoading, setIsSvgLoading] = useState<boolean>(() => !getCachedEthnicTreeSvgText());
  const [canvasBg, setCanvasBg] = useState<'parchment' | 'white' | 'sepia'>('parchment');

  // Dynamically fetch public master SVG once (shared across StrictMode mounts)
  useEffect(() => {
    const cached = getCachedEthnicTreeSvgText();
    if (cached) {
      setCustomSvgMarkup(prev => prev || cached);
      setIsSvgLoading(false);
      return;
    }

    let isMounted = true;
    const loadingTimer = setTimeout(() => {
      if (isMounted) setIsSvgLoading(false);
    }, 450);

    loadSharedEthnicTreeSvg()
      .then(svgText => {
        if (isMounted && svgText) {
          setCustomSvgMarkup(svgText);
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

  // Active raw SVG markup displayed in DOM with guaranteed sanitization, ID, and provenance metadata
  const rawSvgToDisplay = useMemo(() => {
    let svg = customSvgMarkup ? sanitizeSvgMarkup(customSvgMarkup, { preserveStyleElement: true }) : '';
    if (svg) {
      if (!svg.includes('id="afriata-master-sovereign-svg"')) {
        svg = svg.replace(/<svg(?=[\s>])/i, '<svg id="afriata-master-sovereign-svg"');
      }
      if (!svg.includes('data-author=')) {
        svg = svg.replace(/<svg(?=[\s>])/i, '<svg data-author="ZéLuis F. Correia" data-curator="Afriata" data-license="CC BY 4.0 (LICENSE-ASSETS)" data-copyright="© 2024-2026 ZéLuis F. Correia (Afriata). Licensed under CC BY 4.0." data-doi="10.6084/m9.figshare.34065711"');
      }
      if (!svg.includes('AFRIATA CARTOGRAPHIC OBSERVATORY')) {
        const comment = `<!--
  ============================================================================
  AFRIATA CARTOGRAPHIC OBSERVATORY — VECTOR TOPOLOGY ARCHITECTURE
  Author & Cartographer: ZéLuis F. Correia
  License: CC BY 4.0 (LICENSE-ASSETS) • Code: MIT (LICENSE-CODE)
  Coordinate Space: 2000 x 2000 Sovereign Ethnic Radial Topology
  DOI: 10.6084/m9.figshare.34065711 • Open Science Archive
  ============================================================================
-->\n`;
        svg = comment + svg;
      }
    }
    return svg;
  }, [customSvgMarkup]);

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
  const displacedGeoElementsRef = useRef<Array<{ element: SVGGraphicsElement; originalTransform: string; originalFilter: string }>>([]);

  const resetTerritoryDisplacements = useCallback(() => {
    if (displacedGeoElementsRef.current.length > 0) {
      displacedGeoElementsRef.current.forEach(({ element, originalTransform, originalFilter }) => {
        element.style.transition = 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.3s ease';
        if (originalTransform) {
          element.setAttribute('transform', originalTransform);
          element.style.transform = originalTransform;
        } else {
          element.removeAttribute('transform');
          element.style.transform = '';
        }
        element.style.filter = originalFilter || '';
        element.removeAttribute('data-displaced-territory');
      });
      displacedGeoElementsRef.current = [];
    }
  }, []);

  const alignCountryGeometryUnderLabel = useCallback((countryName: string) => {
    if (!containerRef.current || !isTerritoryAlignmentEnabled || !countryName) return;

    resetTerritoryDisplacements();

    const cleanSlug = countryName.toLowerCase()
      .replace(/^the\s+/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+$/, '');

    const conduit = AFRIATA_COUNTRY_CONDUITS.find(c => 
      c.name.toLowerCase() === countryName.toLowerCase() || 
      c.id.toLowerCase() === cleanSlug ||
      c.countryCode.toLowerCase() === cleanSlug ||
      (cleanSlug === 'cape-verde' && c.name.toLowerCase().includes('verde')) ||
      (cleanSlug === 'cabo-verde' && c.name.toLowerCase().includes('verde')) ||
      (cleanSlug === 'ivory-coast' && c.id === 'ivory-coast') ||
      (cleanSlug === 'cote-d-ivoire' && c.id === 'ivory-coast') ||
      (cleanSlug === 'dr-congo' && c.id === 'dr-congo') ||
      (cleanSlug === 'drc' && c.id === 'dr-congo') ||
      (cleanSlug === 'republic-of-the-congo' && c.id === 'republic-of-the-congo') ||
      (cleanSlug === 'congo' && c.id === 'republic-of-the-congo')
    );

    if (!conduit) return;

    // Direct curated lookup of the country polygon group in #geo--Africa--un-geoscheme
    const targetGeoId = getGeoCountryId(countryName) || getGeoCountryId(conduit.name);
    
    let targetEl: SVGGraphicsElement | null = null;
    if (targetGeoId) {
      targetEl = containerRef.current.querySelector<SVGGraphicsElement>(`#${targetGeoId}`);
    }
    if (!targetEl) {
      const slugVariants = [
        cleanSlug,
        cleanSlug === 'cabo-verde' ? 'cape-verde' : '',
        cleanSlug === 'cape-verde' ? 'cabo-verde' : '',
        cleanSlug === 'cote-d-ivoire' ? 'ivory-coast' : '',
        cleanSlug === 'ivory-coast' ? 'cote-d-ivoire' : '',
        cleanSlug === 'dr-congo' ? 'democratic-republic-of-the-congo' : '',
        cleanSlug === 'republic-of-the-congo' ? 'congo' : ''
      ].filter(Boolean);

      for (const v of slugVariants) {
        targetEl = containerRef.current.querySelector<SVGGraphicsElement>(`#geo--Africa--un-geoscheme g[id*="${v}" i]`) ||
                   containerRef.current.querySelector<SVGGraphicsElement>(`g[id*="geo--country--${v}" i]`);
        if (targetEl) break;
      }
    }

    if (!targetEl || typeof targetEl.getBBox !== 'function') return;

    try {
      const bbox = targetEl.getBBox();
      if (bbox && bbox.width > 5 && bbox.height > 5) {
        const geoCenterX = bbox.x + bbox.width / 2;
        const geoCenterY = bbox.y + bbox.height / 2;

        const deltaX = Math.round(conduit.labelX - geoCenterX);
        const deltaY = Math.round(conduit.labelY - geoCenterY);

        displacedGeoElementsRef.current.push({
          element: targetEl,
          originalTransform: targetEl.getAttribute('transform') || targetEl.style.transform || '',
          originalFilter: targetEl.style.filter || ''
        });

        targetEl.style.transition = 'transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1), filter 0.4s ease';
        targetEl.setAttribute('transform', `translate(${deltaX} ${deltaY})`);
        targetEl.style.filter = 'drop-shadow(0 0 16px rgba(230,126,72,0.65))';
        targetEl.setAttribute('data-displaced-territory', 'true');
      }
    } catch {
      // ignore getBBox calculation errors
    }
  }, [containerRef, isTerritoryAlignmentEnabled, resetTerritoryDisplacements]);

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
  const [workerSearchResults, setWorkerSearchResults] = useState<{ id: string; name: string; type: 'ethnic' | 'country'; region: string; country?: string; languages?: string; x?: number; y?: number }[] | null>(null);
  const ethnicWorkerRef = useRef<Worker | null>(null);

  // Transient Pinch-to-Zoom feedback badge state
  const [showPinchFeedback, setShowPinchFeedback] = useState<boolean>(false);
  const pinchFeedbackTimeoutRef = useRef<number | null>(null);
  
  const majorLinguisticFamilies = useMemo(() => getMajorLinguisticFamilies(), []);

  // Single Left Dock Collapse State (never stacks with other panels)
  const [isLeftDockOpen, setIsLeftDockOpen] = useState<boolean>(true);
  const [methodologyModalOpen, setMethodologyModalOpen] = useState<boolean>(false);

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
    setTimeout(() => alignCountryGeometryUnderLabel('Cabo Verde'), 60);
  }, [containerRef, setFitScale, setZoom, setPos, resetTerritoryDisplacements, alignCountryGeometryUnderLabel]);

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

  // Initial load: Start at the upper middle top region of the tree
  const initialFramedRef = useRef(false);
  useEffect(() => {
    if (!initialFramedRef.current) {
      startUpperTopView();
      initialFramedRef.current = true;
    }
    const handleResize = () => startUpperTopView();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [startUpperTopView]);

  // Precision aggregate zoom transition to bring all country branches, nodes, labels, and contours clearly in view
  const zoomToCountryRegion = useCallback((countryName: string, entityFallbackCoords?: { x: number, y: number }) => {
    if (!containerRef.current || !countryName) return;
    
    // Resolve canonical country name if an ethnic or regional name was passed
    const authorCountry = getCanonicalCountryForEthnic(countryName);
    const canonicalCountry = authorCountry || countryName;

    const cleanSlug = canonicalCountry.toLowerCase()
      .replace(/^the\s+/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/-+$/, '');

    // 1. Center SVG Country Territory polygon under lineage label on zoom
    alignCountryGeometryUnderLabel(canonicalCountry);

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let foundPoints = 0;

    // 2. Gather all conduit geometric coordinates from AFRIATA_COUNTRY_CONDUITS
    const conduit = AFRIATA_COUNTRY_CONDUITS.find(c => 
      c.name.toLowerCase() === canonicalCountry.toLowerCase() || 
      c.id.toLowerCase() === cleanSlug ||
      c.countryCode.toLowerCase() === cleanSlug ||
      (cleanSlug === 'cape-verde' && c.name.toLowerCase().includes('verde')) ||
      (cleanSlug === 'cabo-verde' && c.name.toLowerCase().includes('verde')) ||
      (cleanSlug === 'ivory-coast' && c.id === 'ivory-coast') ||
      (cleanSlug === 'cote-d-ivoire' && c.id === 'ivory-coast') ||
      (cleanSlug === 'dr-congo' && c.id === 'dr-congo') ||
      (cleanSlug === 'drc' && c.id === 'dr-congo') ||
      (cleanSlug === 'republic-of-the-congo' && c.id === 'republic-of-the-congo') ||
      (cleanSlug === 'congo' && c.id === 'republic-of-the-congo')
    );

    if (conduit) {
      // Include country label
      minX = Math.min(minX, conduit.labelX - 100);
      maxX = Math.max(maxX, conduit.labelX + 100);
      minY = Math.min(minY, conduit.labelY - 50);
      maxY = Math.max(maxY, conduit.labelY + 50);

      // Include trunk start and end
      minX = Math.min(minX, conduit.trunkEndX - 40, conduit.trunkStartX - 40);
      maxX = Math.max(maxX, conduit.trunkEndX + 40, conduit.trunkStartX + 40);
      minY = Math.min(minY, conduit.trunkEndY - 40, conduit.trunkStartY - 40);
      maxY = Math.max(maxY, conduit.trunkEndY + 40, conduit.trunkStartY + 40);

      // Include all ethnic group coordinates
      if (conduit.ethnicGroups && conduit.ethnicGroups.length > 0) {
        conduit.ethnicGroups.forEach(eg => {
          minX = Math.min(minX, eg.nodeX - 70);
          maxX = Math.max(maxX, eg.nodeX + 70);
          minY = Math.min(minY, eg.nodeY - 40);
          maxY = Math.max(maxY, eg.nodeY + 40);
        });
      }
      foundPoints += 1;
    }

    // 3. Include entity fallback coordinates if valid in root SVG coordinates
    if (entityFallbackCoords && entityFallbackCoords.x > 100 && entityFallbackCoords.y > 100) {
      minX = Math.min(minX, entityFallbackCoords.x - 70);
      maxX = Math.max(maxX, entityFallbackCoords.x + 70);
      minY = Math.min(minY, entityFallbackCoords.y - 40);
      maxY = Math.max(maxY, entityFallbackCoords.y + 40);
      foundPoints += 1;
    }

    // 4. Include the country's actual geographic silhouette from #geo--Africa--un-geoscheme
    if (containerRef.current) {
      const geoId = getGeoCountryId(canonicalCountry);
      if (geoId) {
        const geoEl = containerRef.current.querySelector<SVGGraphicsElement>(`#${geoId}`);
        if (geoEl && typeof geoEl.getBBox === 'function') {
          try {
            const b = geoEl.getBBox();
            if (b && b.width > 2 && b.height > 2 && b.width < 3800 && b.height < 3800) {
              let dx = 0;
              let dy = 0;
              const transformAttr = geoEl.getAttribute('transform');
              if (transformAttr) {
                const transMatch = transformAttr.match(/translate\(\s*([-\d.]+)[,\s]+([-\d.]+)\s*\)/i);
                if (transMatch) {
                  dx = parseFloat(transMatch[1]) || 0;
                  dy = parseFloat(transMatch[2]) || 0;
                }
              }
              const gX = b.x + dx;
              const gY = b.y + dy;
              minX = Math.min(minX, gX);
              minY = Math.min(minY, gY);
              maxX = Math.max(maxX, gX + b.width);
              maxY = Math.max(maxY, gY + b.height);
              foundPoints += 1;
            }
          } catch {
            // ignore getBBox error
          }
        }
      }

      // 5. Query branch and node elements in the SVG DOM belonging to this country
      const slugVariants = [
        cleanSlug,
        cleanSlug === 'cabo-verde' ? 'cape-verde' : '',
        cleanSlug === 'cape-verde' ? 'cabo-verde' : '',
        cleanSlug === 'cote-d-ivoire' ? 'ivory-coast' : '',
        cleanSlug === 'ivory-coast' ? 'cote-d-ivoire' : '',
        cleanSlug === 'dr-congo' ? 'drc' : '',
        cleanSlug === 'republic-of-the-congo' ? 'rc' : '',
        cleanSlug === 'equatorial-guinea' ? 'guine-eq' : '',
        cleanSlug === 'guinea-bissau' ? 'guine-bissau' : '',
        cleanSlug === 'guinea' ? 'guinea-conacry' : '',
        cleanSlug === 'south-sudan' ? 'nubia--south-sudan' : ''
      ].filter(Boolean);

      const branchSelectors = slugVariants.flatMap(v => [
        `[id*="branch--ethnic--"][id*="${v}"]`,
        `[id*="branch--country--${v}"]`,
        `[id*="--country--${v}"]`,
        `[id="branches--country--${v}"]`,
        `[id="nodes--ethnic--country--${v}"]`
      ]).join(',');

      try {
        const elements = containerRef.current.querySelectorAll(branchSelectors);
        elements.forEach(node => {
          const svgEl = node as SVGGraphicsElement;
          if (typeof svgEl.getBBox === 'function') {
            const b = svgEl.getBBox();
            if (b && b.x > 100 && b.y > 100 && b.width > 2 && b.height > 2 && b.width < 3500 && b.height < 3500) {
              minX = Math.min(minX, b.x);
              minY = Math.min(minY, b.y);
              maxX = Math.max(maxX, b.x + b.width);
              maxY = Math.max(maxY, b.y + b.height);
              foundPoints += 1;
            }
          }
        });
      } catch {
        // querySelector error fallback
      }
    }

    const drawerOffset = isDossierCollapsed ? 0 : 380;
    if (foundPoints > 0 && isFinite(minX) && isFinite(minY) && isFinite(maxX) && isFinite(maxY) && (maxX - minX) > 20) {
      fitToBounds({ minX, minY, maxX, maxY }, { padding: 90, maxZoom: 2.6, minZoom: 0.85, drawerWidth: drawerOffset });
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
  }, [fitToBounds, panToCoordinates, isDossierCollapsed]);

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
    const list: { 
      id: string; 
      name: string; 
      type: 'country' | 'ethnic' | 'region' | 'admin1'; 
      region: string; 
      country?: string; 
      languages?: string;
      x?: number; 
      y?: number 
    }[] = [];
    
    // Regions
    AFRIATA_REGIONS.forEach(r => {
      list.push({ id: `region-${r.value}`, name: r.label, type: 'region', region: r.label });
    });

    // Countries & Ethnic Groups from Conduits
    AFRIATA_COUNTRY_CONDUITS.forEach(c => {
      list.push({
        id: c.id,
        name: c.name,
        type: 'country',
        region: c.region,
        x: c.labelX,
        y: c.labelY
      });
      c.ethnicGroups.forEach(eg => {
        const wiki = findWikipediaEntry(eg.name);
        list.push({
          id: `${c.id}-${eg.name.toLowerCase().replace(/\s+/g, '-')}`,
          name: eg.name,
          type: 'ethnic',
          region: c.region,
          country: c.name,
          languages: wiki?.languages,
          x: eg.nodeX,
          y: eg.nodeY
        });
      });
    });

    // Additional entries from Wikipedia Master Table
    WIKIPEDIA_TABLE_ENTRIES.forEach(w => {
      const alreadyExists = list.some(item => item.name.toLowerCase() === w.name.toLowerCase());
      if (!alreadyExists) {
        list.push({
          id: `wiki-${w.name.toLowerCase().replace(/\s+/g, '-')}`,
          name: w.name,
          type: 'ethnic',
          region: 'African Continent',
          country: w.homeland ? w.homeland.split('(')[0].trim() : undefined,
          languages: w.languages
        });
      }
    });

    // UN M49 Level 1 Administrative Subdivisions (Admin-1)
    ALL_ADMIN1_SUBDIVISIONS.forEach(adm => {
      const conduit = AFRIATA_COUNTRY_CONDUITS.find(c =>
        (adm.iso3 && c.id.toLowerCase() === adm.iso3.toLowerCase()) ||
        (adm.countryName && c.name.toLowerCase() === adm.countryName.toLowerCase())
      );
      list.push({
        id: adm.id,
        name: `${adm.name} (${adm.admin1Code})`,
        type: 'admin1',
        region: adm.regionName || 'UN Geoscheme',
        country: adm.countryName,
        x: conduit?.labelX,
        y: conduit?.labelY
      });
    });

    return list;
  }, [wikiAtlasLoaded, geographyLoaded]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    // If worker results are populated, prioritize enriched worker results
    if (workerSearchResults && workerSearchResults.length > 0) {
      return workerSearchResults.slice(0, 10);
    }

    const q = searchQuery.toLowerCase();
    return searchIndex.filter(item => {
      if (item.name.toLowerCase().includes(q) || item.region.toLowerCase().includes(q)) return true;
      if (item.country && item.country.toLowerCase().includes(q)) return true;
      if (item.languages && item.languages.toLowerCase().includes(q)) return true;
      
      // Match historical region names if applicable
      for (const [histRegion, countryIds] of Object.entries(HISTORICAL_REGION_COUNTRY_MAP)) {
        if (histRegion.toLowerCase().includes(q)) {
          const conduit = AFRIATA_COUNTRY_CONDUITS.find(c => 
            (item.type === 'country' && c.name.toLowerCase() === item.name.toLowerCase() && countryIds.includes(c.id)) ||
            (item.type === 'ethnic' && c.name.toLowerCase() === item.country?.toLowerCase() && countryIds.includes(c.id))
          );
          if (conduit) return true;
        }
      }
      return false;
    }).slice(0, 10);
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

  const paperColor = canvasBg === 'white' ? '#FFFFFF' : canvasBg === 'sepia' ? '#F4EDE2' : '#FAF7F2';

  // Handle click on raw SVG elements directly with 100% fidelity & generous hit proximity
  const handleSvgClick = (e: React.MouseEvent) => {
    if (dragStart.current.moved) return;

    const target = e.target as SVGElement;
    if (!target || !containerRef.current) return;

    // 1. Direct SVG element identification
    let identified = target.closest('[id]') as SVGElement | null;
    if (!identified && (target.tagName.toLowerCase() === 'text' || target.tagName.toLowerCase() === 'tspan')) {
      identified = target;
    }

    let entity: SelectedEntityData | null = null;
    if (identified) {
      entity = resolveEntityFromSvgElement(identified.id || '', identified);
    }

    // 2. Generous proximity fallback if direct element was background or missed thin glyph outline
    if (!entity) {
      const rect = containerRef.current.getBoundingClientRect();
      const clickClientX = e.clientX - rect.left;
      const clickClientY = e.clientY - rect.top;
      const currentScale = fitScale * zoom;
      const svgX = (clickClientX - pos.x) / currentScale;
      const svgY = (clickClientY - pos.y) / currentScale;

      // Check proximity to country conduits (label and trunk endpoints)
      let closestConduit: typeof AFRIATA_COUNTRY_CONDUITS[0] | null = null;
      let minConduitDist = 140; // 140px generous SVG space hit radius
      for (const c of AFRIATA_COUNTRY_CONDUITS) {
        const distLabel = Math.hypot(svgX - c.labelX, svgY - c.labelY);
        const distTrunkEnd = Math.hypot(svgX - c.trunkEndX, svgY - c.trunkEndY);
        const d = Math.min(distLabel, distTrunkEnd);
        if (d < minConduitDist) {
          minConduitDist = d;
          closestConduit = c;
        }
      }

      // Check proximity to ethnic nodes
      let closestEthnicGroup: { name: string; conduit: typeof AFRIATA_COUNTRY_CONDUITS[0]; x: number; y: number } | null = null;
      let minEthnicDist = 80; // 80px generous SVG space hit radius
      for (const c of AFRIATA_COUNTRY_CONDUITS) {
        for (const eg of c.ethnicGroups) {
          const d = Math.hypot(svgX - eg.nodeX, svgY - eg.nodeY);
          if (d < minEthnicDist) {
            minEthnicDist = d;
            closestEthnicGroup = { name: eg.name, conduit: c, x: eg.nodeX, y: eg.nodeY };
          }
        }
      }

      if (closestEthnicGroup) {
        const wiki = findWikipediaEntry(closestEthnicGroup.name);
        entity = {
          id: `node--ethnic--${closestEthnicGroup.name.toLowerCase().replace(/\s+/g, '-')}`,
          name: closestEthnicGroup.name,
          type: 'ethnic',
          country: closestEthnicGroup.conduit.name,
          region: closestEthnicGroup.conduit.region,
          tastVolumeShare: closestEthnicGroup.conduit.tastVolumeShare,
          linguisticFamily: wiki?.languages,
          description: wiki?.extract || `Documented historical ethnic lineage for ${closestEthnicGroup.name}.`,
          coords: { x: closestEthnicGroup.x, y: closestEthnicGroup.y, r: 14 }
        };
      } else if (closestConduit) {
        entity = {
          id: `country--${closestConduit.id}`,
          name: closestConduit.name,
          type: 'country',
          country: closestConduit.name,
          region: closestConduit.region,
          tastVolumeShare: closestConduit.tastVolumeShare,
          color: closestConduit.color,
          description: `Sovereign conduit for ${closestConduit.name} carrying documented ethnic lineages.`,
          coords: { x: closestConduit.labelX, y: closestConduit.labelY, r: 18 }
        };
      }
    }

    if (entity) {
      // If entity doesn't have coordinates, calculate them in true root SVG coordinate space
      if (!entity.coords && identified && containerRef.current) {
        const svgRoot = containerRef.current.querySelector('svg');
        if (svgRoot && typeof (identified as SVGGraphicsElement).getScreenCTM === 'function' && typeof (identified as SVGGraphicsElement).getBBox === 'function') {
          try {
            const ctm = (identified as SVGGraphicsElement).getScreenCTM();
            const rootCtm = svgRoot.getScreenCTM();
            if (ctm && rootCtm) {
              const bbox = (identified as SVGGraphicsElement).getBBox();
              const p = svgRoot.createSVGPoint();
              p.x = bbox.x + bbox.width / 2;
              p.y = bbox.y + bbox.height / 2;
              const rootPoint = p.matrixTransform(rootCtm.inverse().multiply(ctm));
              if (rootPoint.x > 100 && rootPoint.y > 100 && rootPoint.x < 4250 && rootPoint.y < 4250) {
                entity.coords = {
                  x: rootPoint.x,
                  y: rootPoint.y,
                  r: Math.max(bbox.width, bbox.height) / 2 + 10
                };
              }
            }
          } catch {
            // ignore if inside container
          }
        }
      }

      // If coordinates still missing, fallback to conduit label coordinates
      if (!entity.coords && entity.country) {
        const cond = AFRIATA_COUNTRY_CONDUITS.find(c => c.name.toLowerCase() === entity.country?.toLowerCase());
        if (cond) {
          entity.coords = { x: cond.labelX, y: cond.labelY, r: 16 };
        }
      }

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

  // Upload custom SVG / HTML file
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const content = await readUploadedTextFile(file);
      if (!content) return;
      // If it's an HTML file, extract the <svg>...</svg> and sanitize active content
      if (/<svg(?=[\s>])/i.test(content)) {
        const match = content.match(/<svg[\s\S]*?<\/svg>/i);
        const cleanSvg = sanitizeSvgMarkup(match ? match[0] : content);
        if (/<svg(?=[\s>])/i.test(cleanSvg)) {
          setCustomSvgMarkup(cleanSvg);
        }
      }
    } catch (err) {
      console.warn('Custom SVG upload failed:', err instanceof Error ? err.message : 'File upload error');
    }
  };

  return (
    <div 
      ref={containerRef}
      style={{ backgroundColor: paperColor }}
      className="relative w-full h-full overflow-hidden text-[#2B241E] dark:text-[#F5EFE6] select-none cursor-grab active:cursor-grabbing font-sans transition-colors duration-300"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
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

      {/* 1. Unified Fixed Master Header Control Bar */}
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
        onZoomDelta={handleZoomDelta}
        onFitView={fitView}
        onPanToCrucible={panToCrucible}
      />

      {/* 2. Unified Draggable & Minimizable Afriata Search & Controls Panel */}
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

      {/* =========================================================================
          3. RAW AUTHENTIC SVG CANVAS WITH FULL 100% FIDELITY & ZOOM/PAN
          ========================================================================= */}
      <div 
        className="absolute inset-0 w-full h-full overflow-hidden transition-colors duration-300"
        style={{ touchAction: 'none', backgroundColor: paperColor, contain: 'layout paint' }}
      >
        <div
          style={{
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${fitScale * zoom})`,
            transformOrigin: '0 0',
            willChange: 'transform',
            transition: isDragging.current ? 'none' : 'transform 0.08s ease-out'
          }}
          className="relative inline-block"
        >
          {/* SVG Global Interactive Styles */}
          <style>{`
            #afriata-master-sovereign-svg text,
            #afriata-master-sovereign-svg tspan,
            #afriata-master-sovereign-svg [id^="label--"],
            #afriata-master-sovereign-svg [id^="node--"],
            #afriata-master-sovereign-svg [id^="nodes--"],
            #afriata-master-sovereign-svg [id^="branch--"],
            #afriata-master-sovereign-svg [id^="branches--"],
            #afriata-master-sovereign-svg [id^="assoc--"],
            #afriata-master-sovereign-svg [id^="geo--country--"],
            #afriata-master-sovereign-svg ellipse,
            #afriata-master-sovereign-svg circle {
              cursor: pointer !important;
              pointer-events: auto !important;
            }
            #afriata-master-sovereign-svg [id^="label--country--"] path {
              cursor: pointer !important;
              pointer-events: auto !important;
              stroke: transparent !important;
              stroke-width: 16px !important;
              paint-order: stroke fill !important;
            }
            #afriata-master-sovereign-svg text {
              cursor: pointer !important;
              pointer-events: auto !important;
              stroke: transparent !important;
              stroke-width: 12px !important;
              paint-order: stroke fill !important;
            }
            #afriata-master-sovereign-svg ellipse,
            #afriata-master-sovereign-svg circle {
              cursor: pointer !important;
              pointer-events: auto !important;
              stroke: transparent !important;
              stroke-width: 10px !important;
              paint-order: stroke fill !important;
            }
            #afriata-master-sovereign-svg [id^="label--country--"]:hover,
            #afriata-master-sovereign-svg [id^="branch--country--"]:hover,
            #afriata-master-sovereign-svg [id^="node--country--"]:hover {
              filter: drop-shadow(0 0 12px rgba(230,126,72,0.95)) drop-shadow(0 0 24px rgba(230,126,72,0.6));
            }
            #afriata-master-sovereign-svg [id^="label--ethnic--"]:hover text,
            #afriata-master-sovereign-svg [id^="assoc--ethnic--"]:hover text,
            #afriata-master-sovereign-svg text:hover {
              fill: #E67E48 !important;
              filter: drop-shadow(0 0 8px rgba(230,126,72,0.85));
            }
            #afriata-master-sovereign-svg *:focus-visible {
              outline: 2.5px dashed #E67E48 !important;
              outline-offset: 4px !important;
            }
            #node--geo--country--cabo-verde,
            #CABO-VERDE {
              cursor: pointer;
              transition: all 0.3s ease;
            }
            #node--geo--country--cabo-verde:hover,
            #CABO-VERDE:hover {
              filter: drop-shadow(0 0 16px rgba(230,126,72,0.95)) drop-shadow(0 0 28px rgba(230,126,72,0.5));
            }
            #assoc--ethnic--country--cabo-verde text {
              cursor: pointer;
              transition: fill 0.2s ease, font-weight 0.2s ease, filter 0.2s ease;
            }
            #assoc--ethnic--country--cabo-verde text:hover {
              fill: #E67E48 !important;
              font-weight: 700;
              filter: drop-shadow(0 0 6px rgba(230,126,72,0.75));
            }

            /* Dynamic Level of Detail (LOD): At low zoom levels (<0.8x), declutter fine sub-branch text labels */
            ${zoom < 0.8 ? `
              #afriata-master-sovereign-svg [id^="label--ethnic--"],
              #afriata-master-sovereign-svg [id^="assoc--ethnic--"] text {
                opacity: 0 !important;
                visibility: hidden !important;
                pointer-events: none !important;
                transition: opacity 0.2s ease-out;
              }
            ` : `
              #afriata-master-sovereign-svg [id^="label--ethnic--"],
              #afriata-master-sovereign-svg [id^="assoc--ethnic--"] text {
                opacity: 1;
                transition: opacity 0.25s ease-in;
              }
            `}

            /* Reactive Scoped CSS Layer Visibility Toggles */
            ${!layerVisibility.nodes ? `
              #afriata-master-sovereign-svg [id^="node--"],
              #afriata-master-sovereign-svg [id^="origin--"],
              #afriata-master-sovereign-svg ellipse,
              #afriata-master-sovereign-svg circle:not(.reticle) {
                display: none !important;
              }
            ` : ''}

            ${!layerVisibility.branches ? `
              #afriata-master-sovereign-svg [id^="branch--"],
              #afriata-master-sovereign-svg [id^="branches--"],
              #afriata-master-sovereign-svg [id^="trunk--"],
              #afriata-master-sovereign-svg path.branch,
              #afriata-master-sovereign-svg path.trunk,
              #afriata-master-sovereign-svg [id*="STEM" i],
              #afriata-master-sovereign-svg [id*="CONDUIT" i] {
                display: none !important;
              }
            ` : ''}

            ${!layerVisibility.crucibles ? `
              #afriata-master-sovereign-svg #assoc--ethnic--country--cabo-verde,
              #afriata-master-sovereign-svg #CABO-VERDE,
              #afriata-master-sovereign-svg [id*="cabo-verde" i],
              #afriata-master-sovereign-svg [id*="crucible" i] {
                opacity: 0.12 !important;
                pointer-events: none !important;
              }
            ` : ''}

            ${!layerVisibility.labels ? `
              #afriata-master-sovereign-svg [id^="label--"],
              #afriata-master-sovereign-svg [id^="assoc--"] text,
              #afriata-master-sovereign-svg text {
                display: none !important;
              }
            ` : ''}

            ${!layerVisibility.tastCohorts ? `
              #afriata-master-sovereign-svg [id*="TAST" i],
              #afriata-master-sovereign-svg [id*="cohort" i],
              #afriata-master-sovereign-svg [id*="slave-trade" i] {
                display: none !important;
              }
            ` : ''}

            /* Molecular Migration Mode Active: Subordinate underlying SVG pointer events to prevent selection conflicts */
            ${isMolecularOverlayOpen ? `
              #afriata-master-sovereign-svg * {
                pointer-events: none !important;
              }
            ` : ''}
          `}</style>

          {/* Africa UN Geo Scheme Visibility Toggle Rule */}
          {!showUnGeoScheme && (
            <style>{`
              #GEOGRAPHY,
              #geo--Africa--un-geoscheme,
              [id^="geo--region--"],
              [id^="geo--country--"] {
                display: none !important;
                opacity: 0 !important;
                visibility: hidden !important;
                pointer-events: none !important;
              }
            `}</style>
          )}

          {/* Dynamic SVG Country Silhouette Spotlight and Continent Deep Dimming */}
          {silhouetteGlowEnabled && activeGeoCountryId && (() => {
            const escapeCssValue = (val: string) =>
              typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
                ? CSS.escape(val)
                : val.replace(/[^a-zA-Z0-9_-]/g, '\\$&');
            const safeGeoCountryId = escapeCssValue(activeGeoCountryId);
            const safeCountrySlug = activeCountrySlug ? escapeCssValue(activeCountrySlug) : '';
            const safeSelectedEntityId = selectedEntity?.id ? escapeCssValue(selectedEntity.id) : '';
            return (
              <style>{`
                #geo--Africa--un-geoscheme {
                  opacity: 0.12 !important;
                  filter: grayscale(90%) contrast(85%) !important;
                  transition: opacity 0.4s ease-in-out, filter 0.4s ease-in-out;
                }
                [id="${safeGeoCountryId}"] {
                  opacity: 1 !important;
                  fill: #E67E48 !important;
                  stroke: #FFFFFF !important;
                  stroke-width: 4.5px !important;
                  stroke-linejoin: round !important;
                  stroke-linecap: round !important;
                  filter: drop-shadow(0 0 16px #E67E48) drop-shadow(0 0 32px rgba(230,126,72,0.85)) !important;
                  transition: all 0.4s ease-in-out;
                }
                ${safeCountrySlug ? `
                [id="TREE"] [id*="${safeCountrySlug}" i],
                [id="LABELS"] [id*="${safeCountrySlug}" i],
                [id*="branch--country--${safeCountrySlug}" i],
                [id*="branches--country--${safeCountrySlug}" i],
                [id*="label--country--${safeCountrySlug}" i] {
                  opacity: 1 !important;
                  filter: drop-shadow(0 0 8px rgba(230,126,72,0.75)) !important;
                  transition: all 0.3s ease-in-out;
                }
                ` : ''}
                ${safeSelectedEntityId ? `
                [id="${safeSelectedEntityId}"] {
                  opacity: 1 !important;
                  filter: drop-shadow(0 0 14px #E67E48) !important;
                  transition: all 0.3s ease-in-out;
                }
                ` : ''}
              `}</style>
            );
          })()}

          {/* Raw Authentic SVG rendered directly with 100% fidelity */}
          <div 
            style={{ 
              width: `${VBW}px`, 
              height: `${VBH}px`,
              backgroundColor: paperColor
            }}
            className="relative select-none pointer-events-auto [&>svg]:w-full [&>svg]:h-full [&>svg]:block cursor-pointer transition-colors duration-200"
            dangerouslySetInnerHTML={{ __html: rawSvgToDisplay }}
            onClick={handleSvgClick}
          />

          {/* Interactivity Overlay Layer (Reticle & Highlight Rings) */}
          {selectedEntity?.coords && (
            <svg 
              style={{ width: `${VBW}px`, height: `${VBH}px` }}
              className="absolute inset-0 pointer-events-none"
              viewBox={`0 0 ${VBW} ${VBH}`}
            >
              <g transform={`translate(${selectedEntity.coords.x}, ${selectedEntity.coords.y})`}>
                {/* Pulsating Fruit-Tonal Target Reticle */}
                <circle 
                  cx={0} 
                  cy={0} 
                  r={selectedEntity.coords.r + 10} 
                  fill="none" 
                  stroke="#E67E48" 
                  strokeWidth="3.5" 
                  className="motion-safe:animate-pulse"
                />
                <circle 
                  cx={0} 
                  cy={0} 
                  r={selectedEntity.coords.r + 20} 
                  fill="none" 
                  stroke="#E67E48" 
                  strokeWidth="1.5" 
                  strokeDasharray="6 4"
                />
              </g>
            </svg>
          )}

          {/* Molecular Anthropology & Genetic Migration Canvas Vector Layer (Scaled in lockstep with VBW x VBH coordinate space) */}
          {isMolecularOverlayOpen && (
            <svg 
              style={{ width: `${VBW}px`, height: `${VBH}px`, pointerEvents: 'auto' }}
              className="absolute inset-0 pointer-events-auto z-50 overflow-visible"
              viewBox={`0 0 ${VBW} ${VBH}`}
            >
              <Suspense fallback={null}>
                <MolecularMigrationCanvasLayer
                  isVisible={isMolecularOverlayOpen}
                  selectedNode={selectedMolecularNode}
                  onSelectNode={setSelectedMolecularNode}
                  zoomToCoords={(x, y) => panToCoordinates(x, y, 2.2, { xOffset: 0 })}
                />
              </Suspense>
            </svg>
          )}
        </div>

        {/* Floating Screen-Space Migration Drawer & Information Card */}
        {isMolecularOverlayOpen && (
          <Suspense fallback={null}>
            <MolecularMigrationDrawer
              isVisible={isMolecularOverlayOpen}
              onToggle={handleToggleMolecularOverlay}
              selectedNode={selectedMolecularNode}
              onSelectNode={setSelectedMolecularNode}
              zoomToCoords={(x, y) => panToCoordinates(x, y, 2.2, { xOffset: 0 })}
            />
          </Suspense>
        )}

        {/* Radial Tree Geometry Skeleton Indicator Overlay on Initial Master Render */}
        <AnimatePresence>
          {isSvgLoading && (
            <m.div
              key="radial-tree-canvas-skeleton"
              initial={{ opacity: 1 }}
              exit={{ 
                opacity: 0, 
                transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] } 
              }}
              className="absolute inset-0 z-40 w-full h-full pointer-events-none"
            >
              <RadialTreeSkeleton canvasBg={canvasBg} />
            </m.div>
          )}
        </AnimatePresence>

        {/* Floating Pinch-to-Zoom Visual Feedback Chip */}
        <AnimatePresence>
          {(showPinchFeedback || isPinching) && (
            <m.div
              initial={{ opacity: 0, scale: 0.85, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -8, transition: { duration: 0.3 } }}
              transition={{ type: 'spring', damping: 20, stiffness: 350 }}
              className="absolute top-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
            >
              <div className="px-4 py-2 rounded-full bg-[#1E1B18]/90 text-amber-200 border border-amber-500/40 shadow-2xl backdrop-blur-md flex items-center gap-2 text-xs font-mono font-bold tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '3s' }} />
                <span>Zoom Scale:</span>
                <span className="text-white text-sm font-black">{Math.round(zoom * 100)}%</span>
                {zoom < 0.8 && (
                  <span className="text-[10px] text-amber-400/80 uppercase font-sans font-normal ml-1">
                    (Overview LOD)
                  </span>
                )}
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>

      {/* =========================================================================
          3. SCHOLARLY DOSSIER INSPECTOR DRAWER (Slim Smooth Cozy Scrollbar)
          ========================================================================= */}
      <AnimatePresence mode="wait">
        {selectedEntity && selectedEntity.type === 'ethnic' && (() => {
          const cleanCountry = selectedEntity.country && selectedEntity.country !== 'African Continent' && selectedEntity.country !== 'Historical African Homeland'
            ? selectedEntity.country
            : undefined;

          const baseName = selectedEntity.name
            .replace(/\s+[NCESW]$/i, '')
            .replace(/[-_][ncesw]$/i, '')
            .replace(/\s+\d+$/, '')
            .trim();

          let conduit = AFRIATA_COUNTRY_CONDUITS.find(c =>
            (cleanCountry && (
              c.name.toLowerCase() === cleanCountry.toLowerCase() ||
              c.id.toLowerCase() === cleanCountry.toLowerCase().replace(/\s+/g, '-')
            )) ||
            c.ethnicGroups.some(eg => 
              eg.name.toLowerCase() === selectedEntity.name.toLowerCase() ||
              eg.name.toLowerCase() === baseName.toLowerCase() ||
              baseName.toLowerCase().includes(eg.name.toLowerCase()) ||
              eg.name.toLowerCase().includes(baseName.toLowerCase())
            )
          );

          if (!conduit && cleanCountry) {
            conduit = AFRIATA_COUNTRY_CONDUITS.find(c =>
              c.name.toLowerCase().includes(cleanCountry.toLowerCase()) ||
              cleanCountry.toLowerCase().includes(c.name.toLowerCase())
            );
          }

          const siblingEthnicGroups = conduit 
            ? conduit.ethnicGroups 
            : [{ name: selectedEntity.name, nodeX: selectedEntity.coords?.x || 0, nodeY: selectedEntity.coords?.y || 0 }];
          
          let currentEthnicIndex = siblingEthnicGroups.findIndex(
            eg => eg.name.toLowerCase() === selectedEntity.name.toLowerCase() ||
                  eg.name.toLowerCase() === baseName.toLowerCase() ||
                  baseName.toLowerCase().includes(eg.name.toLowerCase()) ||
                  eg.name.toLowerCase().includes(baseName.toLowerCase())
          );
          if (currentEthnicIndex < 0) currentEthnicIndex = 0;

          return (
            <Suspense fallback={null}>
              <WikipediaEthnicDossier
                key={`ethnic-${selectedEntity.name}`}
                ethnicName={selectedEntity.name}
                countryName={conduit?.name || selectedEntity.country}
                regionName={conduit?.region || selectedEntity.region}
                tastVolumeShare={conduit?.tastVolumeShare || selectedEntity.tastVolumeShare}
                siblingEthnicGroups={siblingEthnicGroups}
                currentEthnicIndex={currentEthnicIndex}
                isCollapsed={isDossierCollapsed}
                onToggleCollapse={() => setIsDossierCollapsed(prev => !prev)}
                onSelectEthnicIndex={(newIndex) => {
                  if (conduit && conduit.ethnicGroups[newIndex]) {
                    const eg = conduit.ethnicGroups[newIndex];
                    const wiki = findWikipediaEntry(eg.name);
                    const newEntity: SelectedEntityData = {
                      id: `${conduit.id}-${eg.name.toLowerCase().replace(/\s+/g, '-')}`,
                      name: eg.name,
                      type: 'ethnic',
                      country: conduit.name,
                      region: conduit.region,
                      tastVolumeShare: conduit.tastVolumeShare,
                      linguisticFamily: wiki?.languages,
                      description: wiki?.extract || `Documented historical ethnic lineage for ${eg.name}.`,
                      coords: { x: eg.nodeX, y: eg.nodeY, r: 14 }
                    };
                    setSelectedEntity(newEntity);
                    zoomToCountryRegion(conduit.name, { x: eg.nodeX, y: eg.nodeY });
                  }
                }}
                cohortLabel={
                  selectedEntity.tastVolumeShare !== undefined
                    ? selectedEntity.tastVolumeShare > 40
                      ? '1st Cohort · West Central Africa'
                      : selectedEntity.tastVolumeShare > 15
                      ? '2nd Cohort · Bights of Benin & Biafra'
                      : '3rd Cohort · Gold Coast & Senegambia'
                    : undefined
                }
                cohortColor={selectedEntity.color}
                onClose={handleClearFocus}
                onFocusCoordinates={
                  selectedEntity.coords
                    ? () => panToCoordinates(selectedEntity.coords!.x, selectedEntity.coords!.y, 2.4)
                    : undefined
                }
                onSelectLinguisticFamily={(fam) => {
                  setSelectedLinguisticFamily(fam);
                  setIsLeftDockOpen(true);
                }}
                onNavigateToMolecular={onNavigateToMolecular}
                onNavigateToFoundations={onNavigateToFoundations}
                onNavigateToSlaveTrade={onNavigateToSlaveTrade}
                onSelectReport={onSelectReport}
                onNavigateToLanguages={onNavigateToLanguages}
              />
            </Suspense>
          );
        })()}

        {selectedEntity && selectedEntity.type !== 'ethnic' && (
          <AfriataCountryDossierDrawer
            selectedEntity={selectedEntity}
            isCountryDossierCollapsed={isCountryDossierCollapsed}
            setIsCountryDossierCollapsed={setIsCountryDossierCollapsed}
            setSelectedEntity={setSelectedEntity}
            handleClearFocus={handleClearFocus}
            zoomToCountryRegion={zoomToCountryRegion}
            onNavigateToMolecular={onNavigateToMolecular}
            onNavigateToFoundations={onNavigateToFoundations}
            onNavigateToSlaveTrade={onNavigateToSlaveTrade}
            onSelectReport={onSelectReport}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AfriataExplorer;
