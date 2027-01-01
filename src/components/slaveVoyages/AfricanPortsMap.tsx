/**
 * AfricanPortsMap.tsx
 * Interactive Cartographic Visualizer of African Embarkation Ports, Forts, and Coastal Enclaves
 * Architected in the vein of ArchivalImageViewer.tsx:
 * - Full-height & full-width museum matte viewport with smooth pan (drag) & wheel/touch zoom
 * - Tightly calibrated initial framing ({ x: 300, y: 1480, w: 4550, h: 3000 }) cropping empty north/south regions
 * - Integrated header toolbar with zoom controls, fullscreen, high-contrast, reset, and previous/next stepper
 * - Bottom toggleable port filmstrip / carousel tray with smooth auto-scroll to active port and dedicated toggle handle
 * - Collapsible 3-tab rich metadata dossier drawer perfectly aligned (w-5/12 xl:w-1/3) matching ArchivalImageViewer
 * - Integrated 47 Ports & +12M Captives interactive deck with 8-corridor hover highlights
 * - Corner Archival Radar Mini-Map positioned dynamically to prevent overlay collisions
 * - 47 coastal embarkation ports bound to exact coastal vector geometry with seaward leader lines & badges
 */

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { SplitViewerShell } from '../common/SplitViewerShell';
import {
  AfricanPortInspectorDrawer,
  AfricanPortTabType,
  AfricanPortCitationStyle,
} from './AfricanPortInspectorDrawer';
import { PortsFloatingLegendDeck } from './PortsFloatingLegendDeck';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { escapeBibtexValue } from '../../utils/citationFormatter';
import { useFullscreenContainer } from '../../hooks/useFullscreenContainer';
import { useSvgViewBoxPanZoom, dispatchViewportKeyboardShortcut } from '../../hooks/usePanZoomViewport';
import { useAnimationActive } from '../../hooks/useAnimationActive';
import {
  AFRICAN_EMBARKATION_PORTS,
  AfricanEmbarkationPort,
  projectPortToSvg,
  useSlaveVoyagesPortsLoaded
} from '../../data/slaveVoyagesPorts';
import { AfricaVectorContinent, COUNTRY_TO_EMBARKATION_ZONE } from '../common/AfricaVectorContinent';
import { resolveModernCountryIso3 } from '../../data/atlasCrossLinks';
import {
  BEACON_MICRO_OFFSETS,
  ZERO_COLLISION_LABEL_OFFSETS,
  getRegionColor,
} from './africanPortsConfig';
import { PortsMapToolbar } from './PortsMapToolbar';
import { PortsTimelineFilmstrip } from './PortsTimelineFilmstrip';
import { PortsMapOceanVectors } from './PortsMapOceanVectors';
import { PortsMapBeaconLayer } from './PortsMapBeaconLayer';
import { useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';

interface AfricanPortsMapProps {
  onSelectPort?: (port: AfricanEmbarkationPort) => void;
  onClose?: () => void;
  onSwitchToFlowMap?: () => void;
  onSelectCountry?: (entityId: string) => void;
  onNavigateTab?: (tab: string) => void;
  initialPortId?: string;
  mode?: 'embedded' | 'fullscreen' | 'modal';
}

type TabType = AfricanPortTabType;
type CitationStyle = AfricanPortCitationStyle;

/**
 * 111% Zoom Framing of the Full African Continent:
 * Displays the complete continent across all regions (Senegambia to Southeast Africa & Indian Ocean),
 * perfectly framed at 111% zoom with full continental height and ocean breathing room.
 * Canonical coordinate space: 5,796 × 5,867.
 */
export const CONTINENTAL_111_VIEWBOX = { x: 287, y: 290, w: 5222, h: 5286 };
export const BASE_CONTINENTAL_WIDTH = 5796;

export const AfricanPortsMap: React.FC<AfricanPortsMapProps> = ({
  onSelectPort,
  onClose,
  onSwitchToFlowMap,
  onSelectCountry,
  onNavigateTab,
  initialPortId,
  mode = 'embedded'
}) => {
  const ed = useLocaleNamespace('editorial');
  const fmtNum = useFormatNumber();
  // Hide global app footer while AfricanPortsMap is mounted
  useEffect(() => {
    document.body.classList.add('hide-app-footer');
    return () => {
      document.body.classList.remove('hide-app-footer');
    };
  }, []);

  // Filtering & Active Port
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedPower, setSelectedPower] = useState<string>('All');
  const [selectedCentury, setSelectedCentury] = useState<string>('All');
  const [yearRange, setYearRange] = useState<[number, number]>([1514, 1866]);
  const [showOceanVectors, setShowOceanVectors] = useState<boolean>(true);
  const [isTimelinePlaying, setIsTimelinePlaying] = useState<boolean>(false);
  const portsLoaded = useSlaveVoyagesPortsLoaded();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activePort, setActivePort] = useState<AfricanEmbarkationPort | null>(() => AFRICAN_EMBARKATION_PORTS[0] || null);
  const [hoveredPortId, setHoveredPortId] = useState<string | null>(null);

  useEffect(() => {
    if (portsLoaded && !activePort && AFRICAN_EMBARKATION_PORTS.length > 0) {
      setActivePort(AFRICAN_EMBARKATION_PORTS[0]);
    }
  }, [portsLoaded, activePort]);

  // Region & Country Hover Highlighting (collapsed by default on initial view)
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  const [isLegendOpen, setIsLegendOpen] = useState<boolean>(false);

  // Viewport & Pan/Zoom Engine (in SVG coordinate space - 111% full continental view default)
  const [isHighContrast, setIsHighContrast] = useState<boolean>(false);

  // Layout Drawers (collapsed by default on initial view)
  const [isMetadataOpen, setIsMetadataOpen] = useState<boolean>(false);
  const [isFilmstripOpen, setIsFilmstripOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<TabType>('dossier');

  // Citation generator state
  const [activeCitationStyle, setActiveCitationStyle] = useState<CitationStyle>('chicago');
  const { copied: hasCopiedCitation, copyToClipboard } = useCopyToClipboard();

  // DOM Refs
  const rootRef = useRef<HTMLDivElement>(null);
  const svgContainerRef = useRef<HTMLDivElement>(null);
  const filmstripRef = useRef<HTMLDivElement>(null);
  const lastAppliedInitialPortRef = useRef<string | undefined>(undefined);

  const {
    viewBox: currentViewBox,
    setIsZoomedIn,
    isDragging,
    animateViewBoxTo,
    resetViewBox,
    stepZoom: handleStepZoom,
    panByFraction,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  } = useSvgViewBoxPanZoom(svgContainerRef, {
    initialViewBox: CONTINENTAL_111_VIEWBOX,
    minWidth: 600,
    maxWidth: 6500,
    minHeight: 500,
    maxHeight: 6600,
    wheelMinWidth: 500,
    wheelMaxWidth: 5200,
    wheelMinHeight: 400,
    wheelMaxHeight: 4200,
    wheelZoomInFactor: 0.85,
    wheelZoomOutFactor: 1.18,
    zoomedInThresholdRatio: 0.85,
  });

  // Auto-play timeline animation effect with smooth, silky frame-throttled time progression
  const currentEndYearRef = useRef<number>(yearRange[1]);
  currentEndYearRef.current = yearRange[1];

  const { isDocumentHidden } = useAnimationActive(svgContainerRef, { enabled: isTimelinePlaying });

  useEffect(() => {
    if (!isTimelinePlaying || isDocumentHidden) return;

    let rafId = 0;
    let lastTime = performance.now();
    // If starting at the historical terminus (1866), loop back to beginning (1514)
    let currentYearFloat = currentEndYearRef.current >= 1866 ? 1514 : currentEndYearRef.current;
    if (currentEndYearRef.current >= 1866) {
      setYearRange([1514, 1514]);
    }

    // 16 historical years per second for smooth, readable chronological progression
    const yearsPerSecond = 16;
    let lastDispatchedYear = Math.round(currentYearFloat);

    const tick = (now: number) => {
      rafId = 0;
      const deltaSec = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      currentYearFloat += yearsPerSecond * deltaSec;

      if (currentYearFloat >= 1866) {
        setYearRange([1514, 1866]);
        setIsTimelinePlaying(false);
        return;
      }

      const nextYearInt = Math.round(currentYearFloat);
      if (nextYearInt !== lastDispatchedYear) {
        lastDispatchedYear = nextYearInt;
        setYearRange(prev => [prev[0], nextYearInt]);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isTimelinePlaying, isDocumentHidden]);

  // Filtered port list
  const filteredPorts = useMemo(() => {
    return AFRICAN_EMBARKATION_PORTS.filter(port => {
      const matchRegion = selectedRegion === 'All' || port.region === selectedRegion;
      const matchPower = selectedPower === 'All' || port.europeanPowers.some((p) => p === selectedPower);
      const matchCentury = selectedCentury === 'All' || port.activeCentury.some((c) => c === selectedCentury);

      // Historical year range filter (1514–1866)
      const portCenturyStarts: number[] = [];
      const portCenturyEnds: number[] = [];
      if (port.activeCentury.includes('16th')) { portCenturyStarts.push(1514); portCenturyEnds.push(1600); }
      if (port.activeCentury.includes('17th')) { portCenturyStarts.push(1601); portCenturyEnds.push(1700); }
      if (port.activeCentury.includes('18th')) { portCenturyStarts.push(1701); portCenturyEnds.push(1800); }
      if (port.activeCentury.includes('19th')) { portCenturyStarts.push(1801); portCenturyEnds.push(1866); }
      const minYear = portCenturyStarts.length ? Math.min(...portCenturyStarts) : 1514;
      const maxYear = portCenturyEnds.length ? Math.max(...portCenturyEnds) : 1866;
      const matchYear = maxYear >= yearRange[0] && minYear <= yearRange[1];

      const matchSearch = !searchQuery.trim() || 
        port.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        port.countryModern.toLowerCase().includes(searchQuery.toLowerCase()) ||
        port.historicalAliases.some(a => a.toLowerCase().includes(searchQuery.toLowerCase())) ||
        port.primaryEthnicGroups.some(e => e.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchRegion && matchPower && matchCentury && matchYear && matchSearch;
    });
  }, [selectedRegion, selectedPower, selectedCentury, yearRange, searchQuery, portsLoaded]);

  // Active port index in filtered list
  const currentIndex = useMemo(() => {
    return filteredPorts.findIndex(p => p.id === activePort?.id);
  }, [filteredPorts, activePort]);

  // Determine active highlighted corridor (from hovered port, hovered region badge, or hovered country)
  const activeHoverRegion = useMemo(() => {
    if (hoveredRegion) return hoveredRegion;
    if (hoveredPortId) {
      const port = AFRICAN_EMBARKATION_PORTS.find(p => p.id === hoveredPortId);
      return port ? port.region : null;
    }
    return null;
  }, [hoveredRegion, hoveredPortId]);

  // Dynamic Country Palette mapper: applies vibrant hover and active glowing color effects to regions
  const getCustomCountryColor = useCallback((iso3: string): string => {
    const zone = COUNTRY_TO_EMBARKATION_ZONE[iso3];
    const selectedPortIso3 = activePort?.countryModern
      ? resolveModernCountryIso3(activePort.countryModern)
      : undefined;
    const isSelectedPortCountry = Boolean(selectedPortIso3 && selectedPortIso3 === iso3);

    if (!zone) {
      return isHighContrast ? '#e0d7c7' : '#ece4d5';
    }

    const zoneColor = getRegionColor(zone);
    const isHovered = activeHoverRegion === zone || hoveredCountry === iso3;
    const isZoneActive = selectedRegion !== 'All' ? selectedRegion === zone : activePort?.region === zone;

    if (isHovered) {
      return `${zoneColor}60`; // Luminous vibrant highlight on region hover!
    }
    if (isSelectedPortCountry) {
      return `${zoneColor}42`; // Rich focus on active port's country!
    }
    if (isZoneActive) {
      return `${zoneColor}2c`; // Active region tint
    }
    return `${zoneColor}14`; // Subtle coastal tint showing embarkation presence
  }, [activeHoverRegion, hoveredCountry, selectedRegion, activePort, isHighContrast]);

  // Zoom & Center on Port on Click (opens full archival dossier, centers focused port & label plaque)
  const handlePortClick = useCallback((port: AfricanEmbarkationPort) => {
    setActivePort(port);
    setIsMetadataOpen(true);
    onSelectPort?.(port);

    const raw = projectPortToSvg(port.coordinates.lat, port.coordinates.lng, port.id);
    const micro = BEACON_MICRO_OFFSETS[port.id] || { x: 0, y: 0 };
    const beaconX = raw.x + micro.x;
    const beaconY = raw.y + micro.y;

    const labelConfig = ZERO_COLLISION_LABEL_OFFSETS[port.id] || {
      offsetX: beaconX > 3500 ? 160 : -160,
      offsetY: 0
    };

    // Calculate center between beacon and its label plaque so both are beautifully framed in view
    const centerX = beaconX + labelConfig.offsetX * 0.45;
    const centerY = beaconY + (labelConfig.offsetY ? labelConfig.offsetY * 0.45 : 0);

    const targetW = 1250;
    const targetH = 1100;
    const target = {
      x: Math.round(centerX - targetW / 2),
      y: Math.round(centerY - targetH / 2),
      w: targetW,
      h: targetH
    };

    setIsZoomedIn(true);
    animateViewBoxTo(target, 500);
  }, [onSelectPort, animateViewBoxTo]);

  // Focus and open dossier when deep-linked via initialPortId
  useEffect(() => {
    if (!initialPortId || !portsLoaded || AFRICAN_EMBARKATION_PORTS.length === 0) return;
    if (lastAppliedInitialPortRef.current === initialPortId) return;
    const norm = initialPortId.trim().toLowerCase();
    const matched = AFRICAN_EMBARKATION_PORTS.find(
      (p) => p.id.toLowerCase() === norm || p.name.toLowerCase() === norm
    );
    if (matched) {
      lastAppliedInitialPortRef.current = initialPortId;
      handlePortClick(matched);
    }
  }, [initialPortId, portsLoaded, handlePortClick]);

  // Close the dossier drawer and reset zoom and corridors (as requested)
  const handleCloseDossier = useCallback(() => {
    setIsMetadataOpen(false);
    setSelectedRegion('All');
    setHoveredRegion(null);
    setHoveredPortId(null);
    setIsZoomedIn(false);
    animateViewBoxTo(CONTINENTAL_111_VIEWBOX, 500);
  }, [animateViewBoxTo, setIsZoomedIn]);

  // Stepper to Previous / Next Port
  const handlePrevPort = useCallback(() => {
    if (filteredPorts.length === 0) return;
    const prevIdx = (currentIndex - 1 + filteredPorts.length) % filteredPorts.length;
    handlePortClick(filteredPorts[prevIdx]);
  }, [currentIndex, filteredPorts, handlePortClick]);

  const handleNextPort = useCallback(() => {
    if (filteredPorts.length === 0) return;
    const nextIdx = (currentIndex + 1) % filteredPorts.length;
    handlePortClick(filteredPorts[nextIdx]);
  }, [currentIndex, filteredPorts, handlePortClick]);

  // Reset to 111% full continental overview
  const handleResetZoom = useCallback(() => {
    resetViewBox(500);
  }, [resetViewBox]);

  // Calculate nearby ports when activePort is selected
  const nearbyPorts = useMemo(() => {
    if (!activePort) return [];
    const activeCoords = projectPortToSvg(activePort.coordinates.lat, activePort.coordinates.lng, activePort.id);

    return filteredPorts
      .filter(p => p.id !== activePort.id)
      .map(p => {
        const coords = projectPortToSvg(p.coordinates.lat, p.coordinates.lng, p.id);
        const dist = Math.hypot(coords.x - activeCoords.x, coords.y - activeCoords.y);
        return { port: p, coords, dist };
      })
      .filter(item => item.dist <= 950)
      .sort((a, b) => a.dist - b.dist);
  }, [activePort, filteredPorts]);

  // Auto-scroll active card in filmstrip tray into view
  useEffect(() => {
    if (!activePort || !filmstripRef.current || !isFilmstripOpen) return;
    const timer = setTimeout(() => {
      const cardEl = filmstripRef.current?.querySelector(`[data-port-id="${activePort.id}"]`);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [activePort, isFilmstripOpen]);

  const { isFullscreen, toggleFullscreen } = useFullscreenContainer({
    targetRef: rootRef,
  });

  // Keyboard Navigation: Esc, +, -, 0, f, Alt+Left, Alt+Right, Arrow pan
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      dispatchViewportKeyboardShortcut(e, {
        containerRef: rootRef,
        onEscape: () => {
          if (isMetadataOpen) handleCloseDossier();
          else if (onClose) onClose();
        },
        onZoomIn: () => handleStepZoom(0.8),
        onZoomOut: () => handleStepZoom(1.25),
        onReset: handleResetZoom,
        onToggleFullscreen: toggleFullscreen,
        onPrev: handlePrevPort,
        onNext: handleNextPort,
        onPan: (dx, dy) => panByFraction(dx, dy, 0.12, [-500, 5500], [0, 4800]),
      });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, handleStepZoom, handleResetZoom, toggleFullscreen, handlePrevPort, handleNextPort, isMetadataOpen, handleCloseDossier, panByFraction]);

  // Academic Citation Generator for active port
  const generateCitation = useCallback((style: CitationStyle): string => {
    if (!activePort) return '';
    const name = activePort.name;
    const country = activePort.countryModern;
    const region = activePort.region;
    const embarkations = fmtNum(activePort.estimatedEmbarkations);
    const accessDate = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const url = 'https://www.slavevoyages.org/voyage/database';

    switch (style) {
      case 'chicago':
        return `SlaveVoyages Consortium. "${name} (${country})." African Embarkation Enclaves Corpus, ${region}. Estimated Transatlantic Embarkations: ${embarkations}. Accessed ${accessDate}. ${url}.`;
      case 'apa':
        return `SlaveVoyages Consortium (2026). ${name} [Historical Embarkation Enclave, ${region}, modern ${country}]. Trans-Atlantic Slave Trade Database. Retrieved ${accessDate}, from ${url}`;
      case 'harvard':
        return `SlaveVoyages Consortium (2026) '${name} (${country})', African Coastal Embarkation Registry, ${region}. Available at: ${url} (Accessed: ${accessDate}).`;
      case 'bibtex':
        return `@misc{SlaveVoyages_${activePort.id.replace(/[^a-zA-Z0-9_]/g, '_')},
  author = {{SlaveVoyages Consortium}},
  title = {${escapeBibtexValue(`${name} (${country})`)}},
  year = {2026},
  howpublished = {${escapeBibtexValue(`African Embarkation Enclaves Corpus, ${region}`)}},
  note = {${escapeBibtexValue(`Typology: ${activePort.fortOrType}, Embarkations: ${embarkations}`)}},
  url = {${escapeBibtexValue(url)}}
}`;
      default:
        return '';
    }
  }, [activePort]);

  const copyCitation = async () => {
    const text = generateCitation(activeCitationStyle);
    if (!text) return;
    await copyToClipboard(text, 'citation', ed('ports_map.copied_cite'));
  };

  // Zoom percentage relative to 200% base corridor framing
  const zoomPercent = Math.round((BASE_CONTINENTAL_WIDTH / currentViewBox.w) * 100);

  return (
    <section
      ref={rootRef}
      aria-label={ed('ports_map.aria_label')}
      className={`archival-viewer-root bg-parchment dark:bg-stone-950 text-stone-900 dark:text-stone-100 border border-stone-200/90 dark:border-stone-800 rounded-3xl w-full shadow-2xl relative text-left overflow-hidden flex flex-col transition-all duration-300 select-none ${
        mode === 'fullscreen' || isFullscreen ? 'fixed inset-0 z-50 rounded-none border-none h-[100dvh]' : 'h-[calc(100dvh-68px)] max-h-[calc(100dvh-68px)] min-h-[600px] flex-1'
      }`}
    >
      {/* 1. Top Docked Map Canvas Toolbar (Integrated Radar & Timeline) */}
      <PortsMapToolbar
        activePort={activePort}
        currentIndex={currentIndex}
        filteredCount={filteredPorts.length}
        onClose={onClose}
        onSwitchToFlowMap={onSwitchToFlowMap}
        onPrevPort={handlePrevPort}
        onNextPort={handleNextPort}
        zoomPercent={zoomPercent}
        onZoomIn={() => handleStepZoom(0.8)}
        onZoomOut={() => handleStepZoom(1.25)}
        onResetZoom={handleResetZoom}
        isHighContrast={isHighContrast}
        onToggleHighContrast={() => setIsHighContrast((v) => !v)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        isFilmstripOpen={isFilmstripOpen}
        onToggleFilmstrip={() => setIsFilmstripOpen((v) => !v)}
        isMetadataOpen={isMetadataOpen}
        onCloseDossier={handleCloseDossier}
        onOpenDossier={() => {
          if (activePort) {
            handlePortClick(activePort);
          } else {
            setIsMetadataOpen(true);
          }
        }}
        currentViewBox={currentViewBox}
        isTimelinePlaying={isTimelinePlaying}
        onToggleTimelinePlaying={() => setIsTimelinePlaying((v) => !v)}
        yearRange={yearRange}
        onChangeYearRange={(nextRange) => {
          setIsTimelinePlaying(false);
          setYearRange(nextRange);
        }}
        showOceanVectors={showOceanVectors}
        onToggleOceanVectors={() => setShowOceanVectors((v) => !v)}
        isLegendOpen={isLegendOpen}
        onToggleLegend={() => setIsLegendOpen((v) => !v)}
      />

      {/* 2. Main Split Body: Left Port Tray + Canvas Viewport + Right Metadata Drawer */}
      <SplitViewerShell
        isInspectorOpen={isMetadataOpen}
        hasOpenLeftRail={isFilmstripOpen}
        inspectorAriaLabel={ed('ports_map.inspector_aria')}
        className="lg:flex-row w-full rounded-b-3xl"
        leftRail={
          <PortsTimelineFilmstrip
            isOpen={isFilmstripOpen}
            onClose={() => setIsFilmstripOpen(false)}
            filteredPorts={filteredPorts}
            activePort={activePort}
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
            selectedRegion={selectedRegion}
            onChangeSelectedRegion={setSelectedRegion}
            onSelectPort={handlePortClick}
            onHoverRegion={setHoveredRegion}
            filmstripRef={filmstripRef}
          />
        }
        canvas={
          <>
          {/* Archival Matting Background Pattern */}
          <div
            className="absolute inset-0 opacity-[0.035] dark:opacity-[0.06] pointer-events-none archival-dot-matting"
          />

          <PortsFloatingLegendDeck
            isFilmstripOpen={isFilmstripOpen}
            onOpenFilmstrip={() => setIsFilmstripOpen(true)}
            filteredCount={filteredPorts.length}
            isLegendOpen={isLegendOpen}
            onToggleLegend={() => setIsLegendOpen(!isLegendOpen)}
            hoveredRegion={hoveredRegion}
            onHoverRegion={setHoveredRegion}
            selectedRegion={selectedRegion}
            onSelectRegion={setSelectedRegion}
            selectedPower={selectedPower}
            onChangePower={setSelectedPower}
            selectedCentury={selectedCentury}
            onChangeCentury={setSelectedCentury}
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
            isMetadataOpen={isMetadataOpen}
            activePort={activePort}
            onOpenDossier={handlePortClick}
            ed={ed}
          />

          {/* Interactive Zoomable & Grabbable SVG Canvas */}
          <div
            ref={svgContainerRef}
            className={`w-full flex-1 min-h-0 flex items-center justify-center relative overflow-hidden touch-none overscroll-contain select-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            } ${isHighContrast ? 'contrast-125 saturate-150' : ''}`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <svg
              viewBox={`${currentViewBox.x} ${currentViewBox.y} ${currentViewBox.w} ${currentViewBox.h}`}
              className="w-full h-full block object-contain select-none transition-[filter] duration-200 drop-shadow-sm pointer-events-auto svg-crisp-geometry"
            >
              <defs>
                <pattern id="parchment-grid-5k" width="200" height="200" patternUnits="userSpaceOnUse">
                  <path d="M 200 0 L 0 0 0 200" fill="none" stroke="rgba(168, 162, 158, 0.14)" strokeWidth="0.8" />
                </pattern>
                <radialGradient id="ocean-radial-5k" cx="50%" cy="50%" r="65%">
                  <stop offset="0%" stopColor="#f7f3ea" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#e8dfd2" stopOpacity="0.6" />
                </radialGradient>
              </defs>

              {/* Ocean & Graticule Canvas */}
              <rect x="-2000" y="-2000" width="10000" height="10000" fill="url(#ocean-radial-5k)" />
              <rect x="-2000" y="-2000" width="10000" height="10000" fill="url(#parchment-grid-5k)" />

              {/* Scaled Hairline Graticule Lines (Equator, Prime Meridian, Tropics) */}
              <line x1="-2000" y1="3280" x2="8000" y2="3280" stroke="#059669" strokeWidth="1.8" strokeDasharray="20 14" opacity="0.6" />
              <g transform="translate(4800, 3254)">
                <rect x="0" y="-20" width="280" height="40" rx="6" fill="#ecfdf5" stroke="#059669" strokeWidth="1.2" opacity="0.95" />
                <text x="140" y="6" textAnchor="middle" fill="#047857" fontSize="18" fontFamily="monospace" fontWeight="900">
                  {ed('ports_map.graticule_equator', '☀️ EQUATOR 0°')}
                </text>
              </g>

              <line x1="1500" y1="-2000" x2="1500" y2="8000" stroke="#0284c7" strokeWidth="1.6" strokeDasharray="18 12" opacity="0.5" />
              <g transform="translate(1500, 520)">
                <rect x="-130" y="-20" width="260" height="40" rx="6" fill="#ffffff" stroke="#0284c7" strokeWidth="1.2" opacity="0.95" />
                <text x="0" y="6" textAnchor="middle" fill="#0369a1" fontSize="18" fontFamily="monospace" fontWeight="900">
                  {ed('ports_map.graticule_prime_meridian', '0° PRIME MERIDIAN')}
                </text>
              </g>

              {/* Authentic Vector Continental Africa Base Map with Region Hover Highlights */}
              <AfricaVectorContinent
                mode="countries"
                theme="parchment"
                getCountryColor={getCustomCountryColor}
                onCountryHover={(iso3) => {
                  setHoveredCountry(iso3);
                  if (iso3 && COUNTRY_TO_EMBARKATION_ZONE[iso3]) {
                    setHoveredRegion(COUNTRY_TO_EMBARKATION_ZONE[iso3]);
                  } else {
                    setHoveredRegion(null);
                  }
                }}
                onRegionHover={(reg) => setHoveredRegion(reg)}
              />

              <PortsMapOceanVectors showOceanVectors={showOceanVectors} />

              <PortsMapBeaconLayer
                filteredPorts={filteredPorts}
                activePort={activePort}
                hoveredPortId={hoveredPortId}
                onSelectPort={handlePortClick}
                onHoverPort={(portId, region) => {
                  setHoveredPortId(portId);
                  setHoveredRegion(region);
                }}
              />
            </svg>
          </div>
          </>
        }
        inspector={
          <AfricanPortInspectorDrawer
            activePort={activePort}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onCloseDossier={handleCloseDossier}
            onSelectCountry={onSelectCountry}
            onNavigateTab={onNavigateTab}
            activeCitationStyle={activeCitationStyle}
            onCitationStyleChange={setActiveCitationStyle}
            generateCitation={generateCitation}
            hasCopiedCitation={hasCopiedCitation}
            onCopyCitation={copyCitation}
            nearbyPorts={nearbyPorts}
            onSelectPort={handlePortClick}
            onHoverRegion={setHoveredRegion}
            getRegionColor={getRegionColor}
          />
        }
      />
    </section>
  );
};

export default AfricanPortsMap;
