import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Upload,
  X,
  Search,
  Crosshair
} from 'lucide-react';
import { ETHNIC_NODES, EthnicNode, useEthnicTreeDataLoaded } from '../../data/ethnicTreeData';
import { ActualSvgInspectorDrawer, ActualSvgUploadModal } from './ActualSvgInspectorAndModal';
import { extractCspSafeSvg, CspSafeSvgResult } from '../../utils/sanitizeSvg';
import { useAdoptedCssStyleSheet } from '../../hooks/useAdoptedCssStyleSheet';
import { readUploadedTextFile } from '../../utils/fileUpload';
import {
  useTransformPanZoom,
  dispatchViewportKeyboardShortcut,
  isScrollablePanelTarget,
} from '../../hooks/usePanZoomViewport';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import { svgButtonProps } from '../../utils/a11y';

interface ActualSvgOverlayViewerProps {
  onSelectReport?: (reportId: string) => void;
  onNavigateToSlaveTrade?: () => void;
}

const escapeSvgXml = (raw: string): string =>
  raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function buildDefaultAuthenticSvg(ed: ReturnType<typeof useLocaleNamespace>): string {
  const tx = (k: string) => escapeSvgXml(ed(k));
  const volFmt = (pct: string) => escapeSvgXml(ed('et_svg.volume_fmt', { pct }) || `${pct} Volume`);
  return `
<svg id="authentic-ethnic-tree-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 2000" width="100%" height="100%">
  <defs>
    <radialGradient id="auth-grad-bg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#18181b" />
      <stop offset="60%" stop-color="#09090b" />
      <stop offset="100%" stop-color="#000000" />
    </radialGradient>
    <linearGradient id="auth-flow-bight" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F59E0B" />
      <stop offset="100%" stop-color="#D97706" />
    </linearGradient>
    <linearGradient id="auth-flow-westcentral" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#10B981" />
      <stop offset="100%" stop-color="#059669" />
    </linearGradient>
    <linearGradient id="auth-flow-capeverde" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B5CF6" />
      <stop offset="100%" stop-color="#6D28D9" />
    </linearGradient>
  </defs>

  <!-- Base Grid Rings -->
  <g id="grid-rings" stroke="#27272a" stroke-width="1.2" stroke-dasharray="4 8" fill="none">
    <circle cx="1000" cy="1000" r="280" opacity="0.3" />
    <circle cx="1000" cy="1000" r="460" opacity="0.35" />
    <circle cx="1000" cy="1000" r="650" opacity="0.4" />
    <circle cx="1000" cy="1000" r="880" opacity="0.5" />
  </g>

  <!-- Historical Embarkation Flow Trunks -->
  <g id="flow-trunks" stroke-linecap="round" fill="none" opacity="0.65">
    <path id="path-west-central" d="M1000,1000 Q1250,950 1480,1180" stroke="url(#auth-flow-westcentral)" stroke-width="6" />
    <path id="path-bight-biafra" d="M1000,1000 Q1180,1200 1340,1420" stroke="url(#auth-flow-bight)" stroke-width="8" />
    <path id="path-bight-benin" d="M1000,1000 Q920,1250 820,1520" stroke="url(#auth-flow-bight)" stroke-width="7" />
    <path id="path-gold-coast" d="M1000,1000 Q780,1180 580,1320" stroke="#EAB308" stroke-width="6" />
    <path id="path-windward-coast" d="M1000,1000 Q700,980 440,1080" stroke="#F97316" stroke-width="5" />
    <path id="path-sierra-leone" d="M1000,1000 Q680,820 420,840" stroke="#EF4444" stroke-width="5" />
    <path id="path-senegambia" d="M1000,1000 Q740,680 520,560" stroke="#EC4899" stroke-width="6" />
    <path id="path-cape-verde" d="M1000,1000 Q880,580 820,410" stroke="url(#auth-flow-capeverde)" stroke-width="6" />
    <path id="path-sudanic-chadic" d="M1000,1000 Q1120,620 1280,480" stroke="#06B6D4" stroke-width="4.5" />
    <path id="path-southeast-africa" d="M1000,1000 Q1350,780 1560,780" stroke="#3B82F6" stroke-width="5" />
  </g>

  <!-- Core Embarkation Regional Clusters -->
  <g id="core-clusters">
    <!-- West Central Africa -->
    <g id="cluster-west-central" data-cluster="west-central" transform="translate(1180, 920)">
      <circle r="72" fill="#065F46" fill-opacity="0.4" stroke="#10B981" stroke-width="3" />
      <text y="-6" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-weight="700" font-size="14">${tx('et_svg.cluster_wca')}</text>
      <text y="14" text-anchor="middle" fill="#A7F3D0" font-family="monospace" font-size="11">${volFmt('45.0%')}</text>
    </g>

    <!-- Bight of Benin & Biafra -->
    <g id="cluster-bights" data-cluster="bight-coastal" transform="translate(1080, 1160)">
      <circle r="84" fill="#78350F" fill-opacity="0.4" stroke="#F59E0B" stroke-width="3" />
      <text y="-8" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-weight="700" font-size="14">${tx('et_svg.cluster_bights')}</text>
      <text y="12" text-anchor="middle" fill="#FDE68A" font-family="monospace" font-size="11">${volFmt('32.6%')}</text>
    </g>

    <!-- Senegambia & Cabo Verde Crucible -->
    <g id="cluster-senegambia" data-cluster="creole-sudanic" transform="translate(820, 780)">
      <circle r="65" fill="#4C1D95" fill-opacity="0.4" stroke="#8B5CF6" stroke-width="3" />
      <text y="-6" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-weight="700" font-size="13">${tx('et_svg.cluster_creole')}</text>
      <text y="14" text-anchor="middle" fill="#DDD6FE" font-family="monospace" font-size="11">${volFmt('12.4%')}</text>
    </g>
  </g>

  <!-- Central Transatlantic Hub -->
  <circle id="center-hub" cx="1000" cy="1000" r="32" fill="#18181B" stroke="#F59E0B" stroke-width="3" />
  <circle cx="1000" cy="1000" r="10" fill="#F59E0B" />

  <!-- Peripheral Country Nodes -->
  <g id="country-perimeter-nodes" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="12" font-weight="600">
    <text x="1560" y="1190" fill="#34D399">${tx('et_svg.node_angola')}</text>
    <text x="1420" y="1460" fill="#FBBF24">${tx('et_svg.node_nigeria')}</text>
    <text x="760" y="1580" fill="#F59E0B">${tx('et_svg.node_benin')}</text>
    <text x="460" y="1360" fill="#FACC15">${tx('et_svg.node_ghana')}</text>
    <text x="320" y="1100" fill="#FB923C">${tx('et_svg.node_liberia')}</text>
    <text x="310" y="850" fill="#F87171">${tx('et_svg.node_sierra')}</text>
    <text x="410" y="550" fill="#F472B6">${tx('et_svg.node_senegambia')}</text>
    <text x="760" y="380" fill="#A78BFA">${tx('et_svg.node_caboverde')}</text>
    <text x="1310" y="460" fill="#38BDF8">${tx('et_svg.node_chad')}</text>
    <text x="1620" y="790" fill="#60A5FA">${tx('et_svg.node_mozambique')}</text>
  </g>
</svg>
`;
}

export const ActualSvgOverlayViewer: React.FC<ActualSvgOverlayViewerProps> = ({
  onNavigateToSlaveTrade
}) => {
  useEthnicTreeDataLoaded();
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');
  // SVG Content state (pre-extracted to CSSStyleSheet + CSP-clean SVG markup)
  const defaultSvgAsset = useMemo(
    () => extractCspSafeSvg(buildDefaultAuthenticSvg(ed)),
    [ed]
  );
  const [customSvgAsset, setCustomSvgAsset] = useState<CspSafeSvgResult | null>(null);
  const svgAsset = customSvgAsset ?? defaultSvgAsset;
  const setSvgAsset = setCustomSvgAsset;
  const [isCustomSvgLoaded, setIsCustomSvgLoaded] = useState<boolean>(false);
  const [svgFileName, setSvgFileName] = useState<string>('ethnic_tree_authentic_master.svg');

  // Layer Visibility Controls
  const [showBaseSvg, setShowBaseSvg] = useState<boolean>(true);
  const [showInteractiveOverlay, setShowInteractiveOverlay] = useState<boolean>(true);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);
  const [showCrosshairs] = useState<boolean>(true);
  const [enableElementInspection] = useState<boolean>(true);

  // Inspection & Hover State
  const [inspectedElement, setInspectedElement] = useState<{
    id: string;
    tagName: string;
    matchedNode?: EthnicNode;
    attributes: Record<string, string>;
  } | null>(null);

  const [hoverCoordinates, setHoverCoordinates] = useState<{
    screenX: number;
    screenY: number;
    svgX: number;
    svgY: number;
  } | null>(null);

  const [selectedHotspot, setSelectedHotspot] = useState<EthnicNode | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [pastedSvgText, setPastedSvgText] = useState<string>('');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const svgWrapperRef = useRef<HTMLDivElement>(null);
  const coordRafRef = useRef<number | null>(null);
  const pendingPointerRef = useRef<{ clientX: number; clientY: number } | null>(null);
  const pointerDownOriginRef = useRef<{ x: number; y: number } | null>(null);
  const didPanRef = useRef<boolean>(false);

  const {
    zoomLevel: scale,
    panOffset: position,
    isDragging,
    handleMouseDown: panMouseDown,
    handleMouseMove: panMouseMove,
    handleMouseUp: panMouseUp,
    zoomIn,
    zoomOut,
    panBy,
    reset: resetViewport,
  } = useTransformPanZoom(containerRef, {
    minZoom: 0.4,
    maxZoom: 5.0,
    initialZoom: 0.95,
    wheelStep: 0.12,
    zoomStep: 0.25,
    requireZoomToPan: false,
    zoomToCursor: true,
    shouldIgnoreWheel: (e) => isScrollablePanelTarget(e.target),
  });

  // Reset Camera
  const handleResetCamera = useCallback(() => {
    resetViewport();
    setSelectedHotspot(null);
    setInspectedElement(null);
  }, [resetViewport]);

  const safeSvgMarkup = svgAsset.svgMarkup;
  const svgCssText = svgAsset.cssText;

  const isCssReady = useAdoptedCssStyleSheet(showBaseSvg ? svgCssText : '');
  const isSvgReady = Boolean(safeSvgMarkup) && isCssReady;

  useEffect(() => {
    return () => {
      if (coordRafRef.current !== null) {
        cancelAnimationFrame(coordRafRef.current);
        coordRafRef.current = null;
      }
    };
  }, []);

  const handleStageMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest?.('input, textarea, select, button, a, .no-drag, [data-panel-scroll="true"]')) {
      return;
    }
    pointerDownOriginRef.current = { x: e.clientX, y: e.clientY };
    didPanRef.current = false;
    panMouseDown(e);
  }, [panMouseDown]);

  const handleStageMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (pointerDownOriginRef.current && isDragging) {
      const dist = Math.hypot(
        e.clientX - pointerDownOriginRef.current.x,
        e.clientY - pointerDownOriginRef.current.y
      );
      if (dist > 5) {
        didPanRef.current = true;
      }
    }
    panMouseMove(e);

    pendingPointerRef.current = { clientX: e.clientX, clientY: e.clientY };
    if (coordRafRef.current !== null) return;
    coordRafRef.current = requestAnimationFrame(() => {
      coordRafRef.current = null;
      const pt = pendingPointerRef.current;
      const container = containerRef.current;
      if (!pt || !container) return;
      const rect = container.getBoundingClientRect();
      const screenX = pt.clientX - rect.left;
      const screenY = pt.clientY - rect.top;
      const centerX = rect.width / 2 + position.x;
      const centerY = rect.height / 2 + position.y;
      const unitScale = Math.min(rect.width, rect.height) / 2000;
      if (unitScale > 0) {
        const svgX = Math.round(1000 + (screenX - centerX) / (scale * unitScale));
        const svgY = Math.round(1000 + (screenY - centerY) / (scale * unitScale));
        setHoverCoordinates({ screenX, screenY, svgX, svgY });
      }
    });
  }, [isDragging, panMouseMove, position.x, position.y, scale]);

  const handleStageMouseUp = useCallback(() => {
    pointerDownOriginRef.current = null;
    panMouseUp();
  }, [panMouseUp]);

  const handleStageKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    dispatchViewportKeyboardShortcut(e.nativeEvent, {
      containerRef,
      panStep: 48,
      onPan: panBy,
      onZoomIn: zoomIn,
      onZoomOut: zoomOut,
      onReset: handleResetCamera,
      onEscape: () => {
        setSelectedHotspot(null);
        setInspectedElement(null);
      },
    });
  }, [panBy, zoomIn, zoomOut, handleResetCamera]);

  // Non-destructive SVG Element click inspection
  const handleSvgContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didPanRef.current) {
      didPanRef.current = false;
      return;
    }
    if (!enableElementInspection) return;
    const target = e.target as HTMLElement | SVGElement;
    if (!target || target === containerRef.current || target === svgWrapperRef.current) return;

    // Detect closest meaningful SVG element
    const svgEl = target.closest('g, path, circle, rect, text') as SVGElement | null;
    if (svgEl) {
      const id = svgEl.getAttribute('id') || svgEl.getAttribute('data-id') || svgEl.tagName;
      const attributes: Record<string, string> = {};
      for (let i = 0; i < svgEl.attributes.length; i++) {
        const attr = svgEl.attributes[i];
        attributes[attr.name] = attr.value;
      }

      // Check if matches any known ethnic group or cluster
      const textContent = svgEl.textContent || '';
      const matchedNode = ETHNIC_NODES.find(n => 
        (id && id.toLowerCase().includes(n.name.toLowerCase())) || 
        textContent.toLowerCase().includes(n.name.toLowerCase()) ||
        (attributes['data-cluster'] && attributes['data-cluster'] === n.cluster)
      );

      setInspectedElement({
        id: id || 'unnamed-element',
        tagName: svgEl.tagName,
        matchedNode,
        attributes
      });
    }
  };

  // Custom SVG File Upload handler
  const handleFileUpload = async (file: File) => {
    setUploadError(null);
    try {
      const content = await readUploadedTextFile(file, {
        allowedExtensions: ['.svg'],
        allowedMimeTypes: ['image/svg+xml'],
        invalidTypeErrorMessage: ed('svg_ov.err_invalid_file'),
        maxSizeErrorMessage: ed('svg_ov.err_max_size'),
      });
      if (content && /<svg(?=[\s>])/i.test(content)) {
        const extracted: CspSafeSvgResult = extractCspSafeSvg(content);
        if (!/<svg(?=[\s>])/i.test(extracted.svgMarkup)) {
          setUploadError(ed('svg_ov.err_invalid_markup'));
          return;
        }
        setSvgAsset(extracted);
        setIsCustomSvgLoaded(true);
        setSvgFileName(file.name);
        setIsUploadModalOpen(false);
        setUploadError(null);
        handleResetCamera();
      } else {
        setUploadError(ed('svg_ov.err_invalid_markup'));
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : ed('svg_ov.err_read'));
    }
  };

  // Filtered search results
  const searchResults = searchQuery.trim()
    ? ETHNIC_NODES.filter(n => 
        n.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.country.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 6)
    : [];

  // Key Hotspots overlaid on the SVG coordinates (Non-destructive overlay layer)
  const representativeHotspots = [
    { id: 'yoruba', node: ETHNIC_NODES.find(n => n.name === 'Yoruba') || ETHNIC_NODES[0], x: 1340, y: 1420 },
    { id: 'akan', node: ETHNIC_NODES.find(n => n.name === 'Akan (Ashanti/Fante)') || ETHNIC_NODES[2], x: 580, y: 1320 },
    { id: 'bakongo', node: ETHNIC_NODES.find(n => n.name === 'Bakongo') || ETHNIC_NODES[1], x: 1480, y: 1180 },
    { id: 'wolof', node: ETHNIC_NODES.find(n => n.name === 'Wolof') || ETHNIC_NODES[4], x: 520, y: 560 },
    { id: 'cape-verde-creole', node: ETHNIC_NODES.find(n => n.country === 'Cabo Verde') || ETHNIC_NODES[3], x: 820, y: 410 },
    { id: 'fon', node: ETHNIC_NODES.find(n => n.name === 'Fon / Dahomey') || ETHNIC_NODES[5], x: 820, y: 1520 }
  ];

  return (
    <div className="relative w-full h-full bg-zinc-950 text-zinc-100 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl flex flex-col select-none">
      
      {/* Top HUD: Status Bar & Layer Switches */}
      <div className="absolute top-4 inset-x-4 z-30 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        
        {/* Left Badge: Actual SVG Status */}
        <div className="flex items-center gap-2 pointer-events-auto bg-zinc-900 dark:bg-zinc-950 border border-zinc-800 px-3.5 py-2 rounded-2xl shadow-xl">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-zinc-100">
                {isCustomSvgLoaded ? tOr('svg_overlay.custom_loaded', 'Custom SVG Loaded') : tOr('svg_overlay.actual_asset', 'Actual Vector SVG Asset')}
              </span>
              <span className="text-3xs font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded">
                {tOr('svg_overlay.unmodified_geometry', 'Unmodified Geometry')}
              </span>
            </div>
            <span className="text-3xs font-mono text-zinc-400 truncate max-w-[200px]">
              {svgFileName}
            </span>
          </div>
        </div>

        {/* Center: Search & Hotspot Jumper */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="relative">
            <div className="flex items-center gap-2 bg-zinc-900 dark:bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded-2xl shadow-xl focus-within:ring-2 focus-within:ring-amber-400 focus-within:border-amber-400">
              <Search className="w-3.5 h-3.5 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={tOr('svg_overlay.search_placeholder', 'Search lineage on SVG...')}
                aria-label={tOr('svg_overlay.search_placeholder', 'Search lineage on SVG...')}
                className="bg-transparent border-none outline-none text-xs text-zinc-200 placeholder-zinc-500 w-36 sm:w-48"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={ed('svg_ov.clear_search_aria')}
                  className="text-zinc-500 hover:text-zinc-300 p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Dropdown */}
            {searchQuery && searchResults.length > 0 && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-2 z-50">
                {searchResults.map(result => (
                  <button
                    key={result.id}
                    type="button"
                    onClick={() => {
                      setSelectedHotspot(result);
                      setSearchQuery('');
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-zinc-800 flex items-center justify-between text-zinc-200 hover:text-amber-400"
                  >
                    <span>{result.name}</span>
                    <span className="text-3xs text-zinc-500">{result.country}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right HUD: Layer Toggles & Upload Custom SVG */}
        <div className="flex items-center gap-2 pointer-events-auto">
          
          {/* Layer Controls Dropdown / Pills */}
          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 px-2 py-1 rounded-2xl shadow-xl">
            <button
              type="button"
              onClick={() => setShowBaseSvg(prev => !prev)}
              title={tOr('svg_overlay.tip_base', 'Toggle Untouched Base SVG Layer')}
              className={`px-2.5 py-1 text-2xs font-medium rounded-xl transition-colors cursor-pointer ${
                showBaseSvg ? 'bg-zinc-800 text-zinc-100 font-bold' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {tOr('svg_overlay.layer_base', 'SVG Base')}
            </button>
            <button
              type="button"
              onClick={() => setShowInteractiveOverlay(prev => !prev)}
              title={tOr('svg_overlay.tip_overlay', 'Toggle Non-Destructive Interactive Layer')}
              className={`px-2.5 py-1 text-2xs font-medium rounded-xl transition-colors cursor-pointer ${
                showInteractiveOverlay ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {tOr('svg_overlay.layer_overlay', 'Interactive Overlay')}
            </button>
            <button
              type="button"
              onClick={() => setShowHotspots(prev => !prev)}
              title={tOr('svg_overlay.tip_hotspots', 'Toggle Hotspots & Lineage Pins')}
              className={`px-2.5 py-1 text-2xs font-medium rounded-xl transition-colors cursor-pointer ${
                showHotspots ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {tOr('svg_overlay.layer_hotspots', 'Hotspots')}
            </button>
          </div>

          {/* Upload Custom SVG Button */}
          <button
            type="button"
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-2xl bg-amber-500 hover:bg-amber-600 text-black shadow-lg transition-all cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{tOr('svg_overlay.load_custom', 'Load Custom SVG')}</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Stage Container */}
      <div 
        ref={containerRef}
        tabIndex={0}
        role="region"
        aria-label={tOr('svg_overlay.canvas_aria', 'Authentic SVG overlay inspection canvas')}
        onMouseDown={handleStageMouseDown}
        onMouseMove={handleStageMouseMove}
        onMouseUp={handleStageMouseUp}
        onMouseLeave={handleStageMouseUp}
        onKeyDown={handleStageKeyDown}
        onClick={handleSvgContainerClick}
        className={`relative flex-1 w-full h-full overflow-hidden touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Hardware-Accelerated Pan/Zoom Camera Wrapper */}
        <div
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transition: isDragging ? 'none' : 'transform 0.1s ease-out'
          }}
          className="pointer-events-auto origin-center w-full h-full flex items-center justify-center"
        >
          {/* SVG Frame (2000x2000 viewBox coordinate envelope) */}
          <div 
            ref={svgWrapperRef}
            className="relative w-[1100px] h-[1100px] sm:w-[1300px] sm:h-[1300px] lg:w-[1600px] lg:h-[1600px] shrink-0"
          >
            
            {/* LAYER 1: The Authentic Untouched SVG (Zero Geometry Alteration) */}
            {showBaseSvg && (
              <div 
                className={`absolute inset-0 w-full h-full transition-opacity duration-500 ease-out ${
                  isSvgReady ? 'opacity-100' : 'opacity-0'
                }`}
                dangerouslySetInnerHTML={{ __html: safeSvgMarkup }}
              />
            )}

            {/* LAYER 2: Non-Destructive Interactive Overlay (Mounted Directly on Top) */}
            {showInteractiveOverlay && (
              <svg 
                viewBox="0 0 2000 2000" 
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
              >
                {/* Hotspot Pins and Demographic Badges */}
                {showHotspots && (
                  <g id="interactive-hotspots-overlay">
                    {representativeHotspots
                      .filter((h): h is { id: string; node: EthnicNode; x: number; y: number } => Boolean(h.node))
                      .map(({ id, node, x, y }) => {
                      const isSelected = selectedHotspot?.id === node.id;
                      return (
                        <g
                          key={id}
                          transform={`translate(${x}, ${y})`}
                          {...svgButtonProps(`${node.name} (${node.country})`, () => setSelectedHotspot(node), true)}
                          className="cursor-pointer pointer-events-auto group focus-visible:outline-none"
                        >
                          {/* Pulsing Target Radar */}
                          <circle
                            r="28"
                            fill={node.color}
                            opacity={isSelected ? 0.35 : 0.15}
                            className="motion-safe:animate-ping [animation-duration:3s] [transform-box:fill-box] origin-center"
                          />
                          <circle
                            r="14"
                            fill={node.color}
                            stroke="#FFFFFF"
                            strokeWidth="2.5"
                            className="drop-shadow-lg transition-transform duration-200 group-hover:scale-125 [transform-box:fill-box] origin-center"
                          />
                          {/* Pin Label Flag */}
                          <g transform="translate(18, -4)">
                            <rect
                              x="0"
                              y="-12"
                              width={node.name.length * 8 + 36}
                              height="24"
                              rx="8"
                              fill="#18181B"
                              fillOpacity="0.88"
                              stroke={isSelected ? '#F59E0B' : '#3F3F46'}
                              strokeWidth="1.2"
                            />
                            <text
                              x="10"
                              y="3"
                              fill="#F4F4F5"
                              fontSize="11"
                              fontWeight="bold"
                              fontFamily="system-ui, sans-serif"
                            >
                              {node.name}
                            </text>
                          </g>
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* Hover Inspector Crosshair Indicator */}
                {showCrosshairs && hoverCoordinates && (
                  <g id="crosshair-indicator" opacity="0.6">
                    <circle 
                      cx={hoverCoordinates.svgX} 
                      cy={hoverCoordinates.svgY} 
                      r="16" 
                      fill="none" 
                      stroke="#F59E0B" 
                      strokeWidth="1.5" 
                      strokeDasharray="3 3"
                    />
                  </g>
                )}
              </svg>
            )}

          </div>
        </div>

        {/* Bottom Left: Camera & Coordinate Inspector Floating Pill */}
        <div className="absolute bottom-4 left-4 z-30 flex items-center gap-2 pointer-events-auto bg-zinc-900 dark:bg-zinc-950 border border-zinc-800 px-3 py-2 rounded-2xl shadow-xl text-2xs font-mono text-zinc-400">
          <Crosshair className="w-3.5 h-3.5 text-amber-500" />
          <span>{tOr('svg_overlay.zoom_label', 'Zoom')}: {Math.round(scale * 100)}%</span>
          {hoverCoordinates && (
            <>
              <span className="text-zinc-600">•</span>
              <span>SVG: ({hoverCoordinates.svgX}, {hoverCoordinates.svgY})</span>
            </>
          )}
        </div>

        {/* Bottom Right: Camera Controls */}
        <div className="absolute bottom-4 right-4 z-30 flex items-center gap-1.5 pointer-events-auto bg-zinc-900 dark:bg-zinc-950 border border-zinc-800 p-1.5 rounded-2xl shadow-xl">
          <button
            type="button"
            onClick={zoomIn}
            title={`${tOr('map.zoom_in', 'Zoom In')} (+)`}
            aria-label={tOr('map.zoom_in', 'Zoom In')}
            className="p-2 rounded-xl text-zinc-300 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={zoomOut}
            title={`${tOr('map.zoom_out', 'Zoom Out')} (-)`}
            aria-label={tOr('map.zoom_out', 'Zoom Out')}
            className="p-2 rounded-xl text-zinc-300 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleResetCamera}
            title={tOr('svg_overlay.tip_reset', 'Reset Camera (0)')}
            aria-label={tOr('svg_overlay.reset_camera', 'Reset Camera')}
            className="p-2 rounded-xl text-zinc-300 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <ActualSvgInspectorDrawer
        selectedHotspot={selectedHotspot}
        inspectedElement={inspectedElement}
        onClose={() => {
          setSelectedHotspot(null);
          setInspectedElement(null);
        }}
        onNavigateToSlaveTrade={onNavigateToSlaveTrade}
      />

      <ActualSvgUploadModal
        isOpen={isUploadModalOpen}
        pastedSvgText={pastedSvgText}
        uploadError={uploadError}
        onPastedSvgTextChange={setPastedSvgText}
        onFileUpload={handleFileUpload}
        onResetDefault={() => {
          setCustomSvgAsset(null);
          setIsCustomSvgLoaded(false);
          setSvgFileName('ethnic_tree_authentic_master.svg');
          setUploadError(null);
          setIsUploadModalOpen(false);
          handleResetCamera();
        }}
        onApplyPasted={() => {
          const extracted = extractCspSafeSvg(pastedSvgText.trim());
          if (/<svg(?=[\s>])/i.test(extracted.svgMarkup)) {
            setSvgAsset(extracted);
            setIsCustomSvgLoaded(true);
            setSvgFileName('pasted_custom_tree.svg');
            setUploadError(null);
            setIsUploadModalOpen(false);
            handleResetCamera();
          } else {
            setUploadError(ed('svg_ov.err_pasted'));
          }
        }}
        onClose={() => {
          setUploadError(null);
          setIsUploadModalOpen(false);
        }}
      />

    </div>
  );
};

export default ActualSvgOverlayViewer;
