import React, { useState, useRef, useMemo, useCallback, Suspense } from 'react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { ATLAS_DOI } from '../../data/platformMetadata';
import {
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { EthnicTreeInfoCards } from './EthnicTreeInfoCards';
import { EthnicTreeCountryBranches } from './EthnicTreeCountryBranches';
import { EthnicTreeHudBar, type EthnicTreeLayerVisibility } from './EthnicTreeHudBar';
import { 
  ETHNIC_NODES, 
  COUNTRY_BRANCHES, 
  CORE_CLUSTERS, 
  EthnicNode, 
  CoreClusterNode,
  useEthnicTreeDataLoaded
} from '../../data/ethnicTreeData';
import type { MolecularDivergenceNode } from './MolecularMigrationOverlay';
const loadMolecularMigrationOverlay = () => import('./MolecularMigrationOverlay');
const MolecularMigrationDrawer = lazyWithRetry(
  () => loadMolecularMigrationOverlay().then(m => ({ default: m.MolecularMigrationDrawer })),
  'MolecularMigrationDrawer'
);
const MolecularMigrationCanvasLayer = lazyWithRetry(
  () => loadMolecularMigrationOverlay().then(m => ({ default: m.MolecularMigrationCanvasLayer })),
  'MolecularMigrationCanvasLayer'
);
import { VBW } from '../../data/afriataMasterTreeData';
import {
  useTransformPanZoom,
  dispatchViewportKeyboardShortcut,
  isScrollablePanelTarget,
} from '../../hooks/usePanZoomViewport';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import { svgButtonProps } from '../../utils/a11y';

interface EthnicTreeCanvasProps {
  onSelectReport?: (reportId: string) => void;
  onNavigateToSlaveTrade?: () => void;
  onNavigateToMolecular?: () => void;
}

export const EthnicTreeCanvas: React.FC<EthnicTreeCanvasProps> = ({
  onSelectReport,
  onNavigateToSlaveTrade
}) => {
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');
  const ethnicTreeLoaded = useEthnicTreeDataLoaded();
  // SVG Canvas dimensions (viewBox 0 0 2000 2000, center at 1000, 1000)
  const SVG_SIZE = 2000;
  const CENTER_X = 1000;
  const CENTER_Y = 1000;
  const RADIUS_OUTER = 880;
  const RADIUS_COUNTRY = 640;

  const containerRef = useRef<HTMLDivElement>(null);
  const {
    zoomLevel: scale,
    setZoomLevel: setScale,
    panOffset: position,
    setPanOffset: setPosition,
    isDragging,
    handleMouseDown: panMouseDown,
    handleMouseMove,
    handleMouseUp,
    zoomIn,
    zoomOut,
    panBy,
    reset: resetViewport,
  } = useTransformPanZoom(containerRef, {
    minZoom: 0.45,
    maxZoom: 4.5,
    initialZoom: 0.92,
    wheelStep: 0.12,
    zoomStep: 0.25,
    requireZoomToPan: false,
    zoomToCursor: true,
    shouldIgnoreWheel: (e) => isScrollablePanelTarget(e.target),
  });

  // Selection and Hover states
  const [selectedNode, setSelectedNode] = useState<EthnicNode | null>(null);
  const [selectedCluster, setSelectedCluster] = useState<CoreClusterNode | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [activeCountryFilter, setActiveCountryFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isLayersDropdownOpen, setIsLayersDropdownOpen] = useState<boolean>(false);

  // Layer Visibility Filters (Lineage Nodes, Lineage Branches, Text labels, TAST layer)
  const [layerVisibility, setLayerVisibility] = useState<EthnicTreeLayerVisibility>({
    nodes: true,
    branches: true,
    labels: true,
    tastCohorts: true,
  });

  // Molecular Migration Overlay State
  const [isMolecularOverlayOpen, setIsMolecularOverlayOpen] = useState<boolean>(false);
  const [selectedMolecularNode, setSelectedMolecularNode] = useState<MolecularDivergenceNode | null>(null);

  // Toggle Molecular Migration with camera centering and auto layer disabling on open,
  // and reset to initial Full Tree view with all layers toggled ON when exiting/closing
  const handleToggleMolecularOverlay = useCallback(() => {
    setIsMolecularOverlayOpen(prev => {
      const next = !prev;
      resetViewport();
      setSelectedNode(null);
      setSelectedCluster(null);
      setActiveCountryFilter(null);
      if (next) {
        setLayerVisibility({
          nodes: false,
          branches: false,
          labels: false,
          tastCohorts: false,
        });
      } else {
        setSelectedMolecularNode(null);
        setLayerVisibility({
          nodes: true,
          branches: true,
          labels: true,
          tastCohorts: true,
        });
      }
      return next;
    });
  }, [resetViewport]);

  // Reset Camera View
  const handleResetCamera = useCallback(() => {
    resetViewport();
    setSelectedNode(null);
    setSelectedCluster(null);
    setActiveCountryFilter(null);
  }, [resetViewport]);

  const handleCanvasMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest?.('input, textarea, select, button, a, .no-drag, [data-panel-scroll="true"], aside, dialog')) {
      return;
    }
    panMouseDown(e);
  }, [panMouseDown]);

  const handleViewportKeyDown = useCallback((e: React.KeyboardEvent<HTMLDivElement>) => {
    dispatchViewportKeyboardShortcut(e.nativeEvent, {
      containerRef,
      panStep: 48,
      onPan: panBy,
      onZoomIn: zoomIn,
      onZoomOut: zoomOut,
      onReset: handleResetCamera,
      onEscape: () => {
        setSelectedNode(null);
        setSelectedCluster(null);
        setIsLayersDropdownOpen(false);
        setIsSearchOpen(false);
      },
    });
  }, [panBy, zoomIn, zoomOut, handleResetCamera]);

  // Focus camera on a specific node or country
  const focusOnNode = (node: EthnicNode) => {
    setSelectedNode(node);
    setSelectedCluster(null);
    const angleRad = (node.branchAngle * Math.PI) / 180;
    const targetX = CENTER_X + RADIUS_OUTER * node.radialDistance * Math.cos(angleRad);
    const targetY = CENTER_Y + RADIUS_OUTER * node.radialDistance * Math.sin(angleRad);
    
    // Smooth camera shift towards target
    const targetScale = 1.8;
    setScale(targetScale);
    setPosition({
      x: (CENTER_X - targetX) * (targetScale * 0.4),
      y: (CENTER_Y - targetY) * (targetScale * 0.4)
    });
  };

  // Filtered search results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return ETHNIC_NODES.filter(
      n => n.name.toLowerCase().includes(q) || 
           n.country.toLowerCase().includes(q) ||
           n.region.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [searchQuery, ethnicTreeLoaded]);

  return (
    <div 
      className={`relative w-full h-full min-h-[750px] lg:min-h-[850px] bg-[#0c0d0e] dark:bg-[#070809] select-none overflow-hidden rounded-3xl border border-zinc-800/80 shadow-2xl touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label={ed('ethnic_tree.canvas_aria')}
      onMouseDown={handleCanvasMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onKeyDown={handleViewportKeyDown}
      id="ethnic-tree-canvas-viewport"
    >
      {/* HUD Top-Bar Overlay */}
      <EthnicTreeHudBar
        ethnicNodeCount={ETHNIC_NODES.length}
        ed={ed}
        tOr={tOr}
        isLayersDropdownOpen={isLayersDropdownOpen}
        onToggleLayersDropdown={() => setIsLayersDropdownOpen(prev => !prev)}
        layerVisibility={layerVisibility}
        onToggleLayer={(key) => setLayerVisibility(prev => ({ ...prev, [key]: !prev[key] }))}
        isMolecularOverlayOpen={isMolecularOverlayOpen}
        onToggleMolecularOverlay={handleToggleMolecularOverlay}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        isSearchOpen={isSearchOpen}
        onSetSearchOpen={setIsSearchOpen}
        searchResults={searchResults}
        onSelectSearchResult={focusOnNode}
        onResetCamera={handleResetCamera}
      />

      {/* Floating Zoom Controls (Bottom Left) */}
      <div className="absolute bottom-6 left-6 z-20 flex flex-col gap-1.5 bg-zinc-900 dark:bg-zinc-950 border border-zinc-800 p-1.5 rounded-2xl shadow-2xl">
        <button
          type="button"
          onClick={zoomIn}
          className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors cursor-pointer"
          title={`${tOr('map.zoom_in', 'Zoom In')} (+)`}
          aria-label={tOr('map.zoom_in', 'Zoom In')}
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <div className="h-px bg-zinc-800 mx-1" />
        <button
          type="button"
          onClick={zoomOut}
          className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors cursor-pointer"
          title={`${tOr('map.zoom_out', 'Zoom Out')} (-)`}
          aria-label={tOr('map.zoom_out', 'Zoom Out')}
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <div className="h-px bg-zinc-800 mx-1" />
        <button
          type="button"
          onClick={handleResetCamera}
          className="p-2 rounded-xl hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors cursor-pointer text-2xs font-mono font-bold"
          title={ed('ethnic_tree.canvas_fit_title')}
          aria-label={ed('ethnic_tree.canvas_fit_aria')}
        >
          ⊙
        </button>
      </div>

      {/* SVG Canvas Workspace */}
      <svg
        className="w-full h-full origin-center"
        viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
        data-author="ZéLuis F. Correia"
        data-curator="Afriata"
        data-license="CC BY 4.0 (LICENSE-ASSETS)"
        data-copyright="© 2024-2026 ZéLuis F. Correia (Afriata). Licensed under CC BY 4.0."
        data-doi={ATLAS_DOI}
        style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
          transition: isDragging ? 'none' : 'transform 0.15s ease-out'
        }}
      >
        {/* 
          ============================================================================
          AFRIATA CARTOGRAPHIC OBSERVATORY — VECTOR TOPOLOGY ARCHITECTURE
          Author & Cartographer: ZéLuis F. Correia
          License: CC BY 4.0 (LICENSE-ASSETS) • Code: MIT (LICENSE-CODE)
          Coordinate Space: 2000 x 2000 Sovereign Ethnic Radial Topology
          DOI: 10.6084/m9.figshare.34065711 • Open Science Archive
          ============================================================================
        */}
        <defs>
          {/* Gradients for Embarkation Core Clusters */}
          <radialGradient id="grad-bight-biafra" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#59453D" stopOpacity="0.95" />
            <stop offset="70%" stopColor="#795D38" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#2A1B18" stopOpacity="0.4" />
          </radialGradient>

          <radialGradient id="grad-west-central" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#795D38" stopOpacity="0.95" />
            <stop offset="70%" stopColor="#A4723A" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#3E2723" stopOpacity="0.4" />
          </radialGradient>

          <radialGradient id="grad-cape-verde" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C68C4E" stopOpacity="0.95" />
            <stop offset="60%" stopColor="#A4723A" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#4E342E" stopOpacity="0.3" />
          </radialGradient>

          {/* Filter for glowing active focus ring */}
          <filter id="focus-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 1. Subtle Radial Concentric Background Grid Rings */}
        <circle cx={CENTER_X} cy={CENTER_Y} r={RADIUS_OUTER} fill="none" stroke="#27272a" strokeWidth="1" strokeDasharray="3 6" opacity="0.4" />
        <circle cx={CENTER_X} cy={CENTER_Y} r={RADIUS_COUNTRY} fill="none" stroke="#27272a" strokeWidth="1" strokeDasharray="4 8" opacity="0.3" />
        <circle cx={CENTER_X} cy={CENTER_Y} r={380} fill="none" stroke="#27272a" strokeWidth="1" strokeDasharray="2 6" opacity="0.25" />

        {/* 2. Core Embarkation Clusters (Center Node Clouds) */}
        {layerVisibility.tastCohorts && (
          <g id="core-clusters-group" opacity={isMolecularOverlayOpen ? 0.2 : 1}>
            {CORE_CLUSTERS.map(cluster => {
              const isSelected = selectedCluster?.id === cluster.id;
              return (
                <g 
                  key={cluster.id}
                  {...(!isMolecularOverlayOpen
                    ? svgButtonProps(
                        cluster.label,
                        () => {
                          setSelectedCluster(cluster);
                          setSelectedNode(null);
                        },
                        true
                      )
                    : {})}
                  className={`${isMolecularOverlayOpen ? 'pointer-events-none' : 'cursor-pointer group'}`}
                >
                  {/* Outer halo */}
                  <circle
                    cx={cluster.x}
                    cy={cluster.y}
                    r={cluster.radius + 14}
                    fill={cluster.color}
                    opacity={isSelected ? 0.35 : 0.12}
                    className="transition-all duration-300 group-hover:opacity-30"
                  />
                  {/* Main cluster circle */}
                  <circle
                    cx={cluster.x}
                    cy={cluster.y}
                    r={cluster.radius}
                    fill={`url(#${cluster.id === 'cluster-cape-verde-anchor' ? 'grad-cape-verde' : cluster.id === 'cluster-west-central-angola' ? 'grad-west-central' : 'grad-bight-biafra'})`}
                    stroke={isSelected ? '#FBBF24' : cluster.color}
                    strokeWidth={isSelected ? 3.5 : 2}
                    className="transition-all duration-300 drop-shadow-lg"
                  />
                  {/* Cluster label */}
                  <text
                    x={cluster.x}
                    y={cluster.y + 4}
                    textAnchor="middle"
                    fill="#F4F4F5"
                    fontSize="13"
                    fontWeight="bold"
                    fontFamily="system-ui, -apple-system, sans-serif"
                    pointerEvents="none"
                    className="drop-shadow"
                  >
                    {cluster.label.split(' ')[0]}
                  </text>
                  <text
                    x={cluster.x}
                    y={cluster.y + 20}
                    textAnchor="middle"
                    fill="#A1A1AA"
                    fontSize="10"
                    fontFamily="monospace"
                    pointerEvents="none"
                  >
                    {ed('ethnic_tree.canvas_cluster_vol').replace('{pct}', String(cluster.percentage))}
                  </text>
                </g>
              );
            })}
          </g>
        )}

        {/* 3. Radial Country Filaments & Branch Trunks */}
        {layerVisibility.branches && (
          <EthnicTreeCountryBranches
            branches={Object.values(COUNTRY_BRANCHES)}
            centerX={CENTER_X}
            centerY={CENTER_Y}
            radiusCountry={RADIUS_COUNTRY}
            isMolecularOverlayOpen={isMolecularOverlayOpen}
            selectedNode={selectedNode}
            activeCountryFilter={activeCountryFilter}
            showNodes={layerVisibility.nodes}
            showLabels={layerVisibility.labels}
            onToggleCountryFilter={(branchName) =>
              setActiveCountryFilter((prev) => (prev === branchName ? null : branchName))
            }
          />
        )}

        {/* 4. Terminal Ethnic Lineage Nodes (Perimeter) */}
        {(layerVisibility.nodes || layerVisibility.branches || layerVisibility.labels) && (
          <g id="ethnic-nodes-group" opacity={isMolecularOverlayOpen ? 0.2 : 1}>
            {ETHNIC_NODES.map(node => {
              const angleRad = (node.branchAngle * Math.PI) / 180;
              const nodeR = RADIUS_OUTER * node.radialDistance;
              const x = CENTER_X + nodeR * Math.cos(angleRad);
              const y = CENTER_Y + nodeR * Math.sin(angleRad);

              // Intermediate branch point
              const branch = COUNTRY_BRANCHES[node.country.replace(/\s+/g, '')] || Object.values(COUNTRY_BRANCHES).find(b => b.name === node.country);
              const countryMeanAngle = branch ? branch.meanAngle : node.branchAngle;
              const countryAngleRad = (countryMeanAngle * Math.PI) / 180;
              const cx = CENTER_X + RADIUS_COUNTRY * Math.cos(countryAngleRad);
              const cy = CENTER_Y + RADIUS_COUNTRY * Math.sin(countryAngleRad);

              const isSelected = selectedNode?.id === node.id;
              const isHovered = hoveredNodeId === node.id;
              const isCountryActive = selectedNode?.country === node.country || activeCountryFilter === node.country;
              const isDimmed = selectedNode && !isSelected && !isCountryActive;

              // Radius scales proportionally with representation percentage
              const circleRadius = isSelected ? 16 : isHovered ? 12 : Math.max(5.5, Math.min(14, node.percentage * 1.15));

              // Rotation for outer label
              const isFlipped = node.branchAngle > 90 && node.branchAngle < 270;
              const labelAngle = isFlipped ? node.branchAngle + 180 : node.branchAngle;

              return (
                <g 
                  key={node.id}
                  {...(!isMolecularOverlayOpen
                    ? svgButtonProps(`${node.name} (${node.country})`, () => focusOnNode(node), true)
                    : {})}
                  onMouseEnter={() => !isMolecularOverlayOpen && setHoveredNodeId(node.id)}
                  onMouseLeave={() => !isMolecularOverlayOpen && setHoveredNodeId(null)}
                  className={`${isMolecularOverlayOpen ? 'pointer-events-none' : 'cursor-pointer group'}`}
                  opacity={isDimmed ? 0.2 : 1}
                >
                  {/* Thin tendril linking country to ethnic node */}
                  {layerVisibility.branches && (
                    <path
                      d={`M ${cx} ${cy} Q ${(cx + x) / 2} ${(cy + y) / 2} ${x} ${y}`}
                      fill="none"
                      stroke={node.color}
                      strokeWidth={isSelected ? 2.5 : 1}
                      strokeOpacity={isSelected ? 0.95 : 0.4}
                      strokeDasharray={isSelected ? undefined : '2 3'}
                      className="transition-all duration-300"
                    />
                  )}

                  {/* Node Focus Halo */}
                  {layerVisibility.nodes && isSelected && (
                    <circle
                      cx={x}
                      cy={y}
                      r={circleRadius + 9}
                      fill="none"
                      stroke="#FBBF24"
                      strokeWidth="2.5"
                      strokeDasharray="4 4"
                      className="motion-safe:animate-spin [animation-duration:14s] [transform-box:fill-box] origin-center"
                    />
                  )}

                  {/* Main Node Circle */}
                  {layerVisibility.nodes && (
                    <circle
                      cx={x}
                      cy={y}
                      r={circleRadius}
                      fill={isSelected ? '#F59E0B' : node.color}
                      stroke="#18181b"
                      strokeWidth={isSelected ? 3 : 1.5}
                      className="transition-all duration-200 drop-shadow-md group-hover:scale-125 [transform-box:fill-box] origin-center"
                    />
                  )}

                  {/* Outer Label text */}
                  {layerVisibility.labels && (
                    <g transform={`translate(${x}, ${y}) rotate(${labelAngle})`}>
                      <text
                        x={isFlipped ? -(circleRadius + 8) : (circleRadius + 8)}
                        y={3.5}
                        textAnchor={isFlipped ? 'end' : 'start'}
                        fill={isSelected ? '#F59E0B' : isHovered ? '#FFFFFF' : '#D4D4D8'}
                        fontSize={isSelected ? '13' : '10.5'}
                        fontWeight={isSelected ? 'bold' : '500'}
                        fontFamily="system-ui, -apple-system, sans-serif"
                        className="select-none tracking-tight drop-shadow transition-colors"
                      >
                        {node.name}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        )}

        {/* 5. Molecular Migration Overlay scaled to SVG dimensions */}
        {isMolecularOverlayOpen && (
          <g transform={`scale(${2000 / VBW})`} className="pointer-events-auto">
            <Suspense fallback={null}>
              <MolecularMigrationCanvasLayer
                isVisible={isMolecularOverlayOpen}
                selectedNode={selectedMolecularNode}
                onSelectNode={setSelectedMolecularNode}
                zoomToCoords={(x, y) => {
                  const scaledX = (x * 2000) / VBW;
                  const scaledY = (y * 2000) / VBW;
                  setScale(1.6);
                  setPosition({
                    x: (CENTER_X - scaledX) * 0.6,
                    y: (CENTER_Y - scaledY) * 0.6
                  });
                }}
              />
            </Suspense>
          </g>
        )}
      </svg>

      {/* Screen-Space Molecular Migration Drawer */}
      {isMolecularOverlayOpen && (
        <Suspense fallback={null}>
          <MolecularMigrationDrawer
            isVisible={isMolecularOverlayOpen}
            onToggle={handleToggleMolecularOverlay}
            selectedNode={selectedMolecularNode}
            onSelectNode={setSelectedMolecularNode}
            zoomToCoords={(x, y) => {
              const scaledX = (x * 2000) / VBW;
              const scaledY = (y * 2000) / VBW;
              setScale(1.6);
              setPosition({
                x: (CENTER_X - scaledX) * 0.6,
                y: (CENTER_Y - scaledY) * 0.6
              });
            }}
          />
        </Suspense>
      )}

      <EthnicTreeInfoCards
        selectedNode={selectedNode}
        selectedCluster={selectedCluster}
        onCloseNode={() => setSelectedNode(null)}
        onCloseCluster={() => setSelectedCluster(null)}
        onSelectReport={onSelectReport}
        onNavigateToSlaveTrade={onNavigateToSlaveTrade}
      />
    </div>
  );
};

export default EthnicTreeCanvas;
