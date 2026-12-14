import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  Search,
  Layers,
  ChevronDown,
  X,
  Dna,
  ZoomOut,
  ZoomIn,
  RotateCcw,
  Compass,
  Quote,
  Award,
} from 'lucide-react';
import { CX, CY } from '../../data/afriataMasterTreeData';
import { atlasModalStore } from '../../stores/useAtlasModalStore';

export interface AfriataExplorerLayerVisibility {
  nodes: boolean;
  branches: boolean;
  crucibles: boolean;
  labels: boolean;
  tastCohorts: boolean;
}

export interface AfriataExplorerTopBarProps {
  isUnifiedPanelOpen: boolean;
  onToggleUnifiedPanel: () => void;
  selectedRegion: string;
  selectedCountry: string;
  searchQuery: string;
  isLayersDropdownOpen: boolean;
  setIsLayersDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isTastDropdownOpen: boolean;
  setIsTastDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  layerVisibility: AfriataExplorerLayerVisibility;
  setLayerVisibility: React.Dispatch<React.SetStateAction<AfriataExplorerLayerVisibility>>;
  activeTastLayer: 'all' | 'first' | 'second' | 'third';
  setActiveTastLayer: React.Dispatch<React.SetStateAction<'all' | 'first' | 'second' | 'third'>>;
  panToCoordinates: (x: number, y: number, targetZoom?: number, options?: { xOffset?: number }) => void;
  setLiveAnnouncement: (msg: string) => void;
  isMolecularOverlayOpen: boolean;
  onToggleMolecularOverlay: () => void;
  canvasBg: 'parchment' | 'white' | 'sepia';
  setCanvasBg: React.Dispatch<React.SetStateAction<'parchment' | 'white' | 'sepia'>>;
  zoom: number;
  onZoomDelta: (factor: number) => void;
  onFitView: () => void;
  onPanToCrucible: () => void;
}

export const AfriataExplorerTopBar: React.FC<AfriataExplorerTopBarProps> = ({
  isUnifiedPanelOpen,
  onToggleUnifiedPanel,
  selectedRegion,
  selectedCountry,
  searchQuery,
  isLayersDropdownOpen,
  setIsLayersDropdownOpen,
  isTastDropdownOpen,
  setIsTastDropdownOpen,
  layerVisibility,
  setLayerVisibility,
  activeTastLayer,
  setActiveTastLayer,
  panToCoordinates,
  setLiveAnnouncement,
  isMolecularOverlayOpen,
  onToggleMolecularOverlay,
  canvasBg,
  setCanvasBg,
  zoom,
  onZoomDelta,
  onFitView,
  onPanToCrucible,
}) => {
  return (
    <div className="fixed top-[72px] sm:top-[76px] left-1/2 -translate-x-1/2 z-30 pointer-events-none flex justify-center w-max max-w-[calc(100vw-24px)] sm:max-w-[calc(100vw-48px)]">
      <m.div
        layout
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="pointer-events-auto flex items-center flex-wrap gap-1 sm:gap-1.5 p-1.5 rounded-2xl bg-parchment-cream dark:bg-parchment-dark border border-parchment-border dark:border-parchment-border-dark shadow-xl backdrop-blur-md text-xs no-drag select-none"
        id="afriata-master-top-control-bar"
      >
        {/* 1. Search & Focus Trigger Button */}
        <button
          type="button"
          onClick={onToggleUnifiedPanel}
          aria-expanded={isUnifiedPanelOpen}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer shadow-xs active:scale-95 text-xs ${
            isUnifiedPanelOpen
              ? 'bg-ochre-deep text-white shadow-xs'
              : 'bg-ochre/15 hover:bg-ochre/25 text-ochre-ink dark:text-amber-soft border border-ochre/40'
          }`}
          title={isUnifiedPanelOpen ? 'Close search panel' : 'Search Ethnic Groups, Lineages & Countries'}
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden xs:inline">Search &amp; Focus</span>
          {(selectedRegion !== 'All' || selectedCountry !== 'All' || searchQuery) && (
            <span className="w-1.5 h-1.5 rounded-full bg-ochre-deep motion-safe:animate-pulse" />
          )}
        </button>

        <div className="w-px h-4 bg-parchment-border dark:bg-parchment-border-dark shrink-0 mx-0.5" />

        {/* 2. Unified Filters / Layers Toggle Pill with Sleek Sliding Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsLayersDropdownOpen(prev => !prev);
              setIsTastDropdownOpen(false);
            }}
            aria-expanded={isLayersDropdownOpen}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer shadow-xs active:scale-95 text-xs border ${
              isLayersDropdownOpen
                ? 'bg-ochre-deep text-white border-ochre-deep shadow-xs'
                : 'bg-ochre/15 hover:bg-ochre/25 text-ochre-ink dark:text-amber-soft border-ochre/40'
            }`}
            title="Toggle Map Layers & Visibility (Nodes, Branches, Labels, TAST)"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Layers</span>
            <span className="w-1.5 h-1.5 rounded-full bg-ochre-deep" />
            <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isLayersDropdownOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>

          {/* Sleek Sliding Dropdown Panel */}
          <AnimatePresence>
            {isLayersDropdownOpen && (
              <m.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="absolute left-0 top-full mt-2 w-56 p-2 rounded-2xl bg-parchment-cream dark:bg-parchment-dark border border-parchment-border dark:border-parchment-border-dark shadow-2xl z-50 text-xs no-drag select-none"
                onWheel={(e) => e.stopPropagation()}
              >
                <div className="text-3xs uppercase font-mono font-bold tracking-wider text-bronze-dark dark:text-bronze-light px-2.5 py-1 flex items-center justify-between border-b border-parchment-border/60 dark:border-parchment-border-dark/60 mb-1">
                  <span>Active Layers</span>
                  <button
                    type="button"
                    onClick={() => setIsLayersDropdownOpen(false)}
                    aria-label="Close active layers dropdown"
                    className="text-bronze-dark dark:text-bronze-light hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-1">
                  {/* Lineage Nodes */}
                  <button
                    type="button"
                    onClick={() => setLayerVisibility(prev => ({ ...prev, nodes: !prev.nodes }))}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                      layerVisibility.nodes
                        ? 'bg-ochre/15 text-ochre-ink dark:text-amber-soft font-bold'
                        : 'text-bronze-dark dark:text-bronze-light hover:bg-black/5 dark:hover:bg-white/5 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${layerVisibility.nodes ? 'bg-ochre' : 'bg-stone-400'}`} />
                      <span>Lineage Nodes</span>
                    </div>
                    <span className="text-3xs font-mono">{layerVisibility.nodes ? 'ON' : 'OFF'}</span>
                  </button>

                  {/* Lineage Branches */}
                  <button
                    type="button"
                    onClick={() => setLayerVisibility(prev => ({ ...prev, branches: !prev.branches }))}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                      layerVisibility.branches
                        ? 'bg-ochre/15 text-ochre-ink dark:text-amber-soft font-bold'
                        : 'text-bronze-dark dark:text-bronze-light hover:bg-black/5 dark:hover:bg-white/5 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${layerVisibility.branches ? 'bg-ochre' : 'bg-stone-400'}`} />
                      <span>Lineage Branches</span>
                    </div>
                    <span className="text-3xs font-mono">{layerVisibility.branches ? 'ON' : 'OFF'}</span>
                  </button>

                  {/* Text Labels */}
                  <button
                    type="button"
                    onClick={() => setLayerVisibility(prev => ({ ...prev, labels: !prev.labels }))}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                      layerVisibility.labels
                        ? 'bg-ochre/15 text-ochre-ink dark:text-amber-soft font-bold'
                        : 'text-bronze-dark dark:text-bronze-light hover:bg-black/5 dark:hover:bg-white/5 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${layerVisibility.labels ? 'bg-ochre' : 'bg-stone-400'}`} />
                      <span>Text Labels</span>
                    </div>
                    <span className="text-3xs font-mono">{layerVisibility.labels ? 'ON' : 'OFF'}</span>
                  </button>

                  {/* TAST Layer */}
                  <button
                    type="button"
                    onClick={() => setLayerVisibility(prev => ({ ...prev, tastCohorts: !prev.tastCohorts }))}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                      layerVisibility.tastCohorts
                        ? 'bg-plum-archive/20 text-plum-ink dark:text-plum-light font-bold'
                        : 'text-bronze-dark dark:text-bronze-light hover:bg-black/5 dark:hover:bg-white/5 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${layerVisibility.tastCohorts ? 'bg-plum-archive' : 'bg-stone-400'}`} />
                      <span>TAST Layer</span>
                    </div>
                    <span className="text-3xs font-mono">{layerVisibility.tastCohorts ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        <div className="w-px h-4 bg-parchment-border dark:bg-parchment-border-dark shrink-0 mx-0.5" />

        {/* 3. TAST Zoom Dropdown with Cohort Selection, Centering & Dimming */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setIsTastDropdownOpen(prev => !prev);
              setIsLayersDropdownOpen(false);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 border ${
              activeTastLayer !== 'all' || isTastDropdownOpen
                ? 'bg-plum-archive text-white border-plum-archive shadow-plum-archive/25'
                : 'bg-plum-archive/15 hover:bg-plum-archive/25 text-plum-ink dark:text-plum-light border-plum-archive/40'
            }`}
            title="Select and zoom to specific TAST historical cohort basins"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">TAST Zoom:</span>
            <span className="uppercase font-mono text-3xs">
              {activeTastLayer === 'all' ? 'All Basins' : activeTastLayer === 'first' ? '1st WCA' : activeTastLayer === 'second' ? '2nd Bights' : '3rd U. Guinea'}
            </span>
            <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isTastDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {isTastDropdownOpen && (
              <m.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.96 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="absolute left-0 top-full mt-2 w-72 p-2 rounded-2xl bg-parchment-cream dark:bg-parchment-dark border border-parchment-border dark:border-parchment-border-dark shadow-2xl z-50 text-xs no-drag select-none"
                onWheel={(e) => e.stopPropagation()}
              >
                <div className="text-3xs uppercase font-mono font-bold tracking-wider text-bronze-dark dark:text-bronze-light px-2.5 py-1 flex items-center justify-between border-b border-parchment-border/60 dark:border-parchment-border-dark/60 mb-1">
                  <span>TAST Historical Basins</span>
                  <button
                    type="button"
                    onClick={() => setIsTastDropdownOpen(false)}
                    aria-label="Close TAST basins dropdown"
                    className="text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTastLayer('all');
                      panToCoordinates(CX, CY, 1.05);
                      setIsTastDropdownOpen(false);
                      setLiveAnnouncement('Framed full continental tree overview across all TAST basins');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                      activeTastLayer === 'all'
                        ? 'bg-plum-archive text-white font-bold'
                        : 'hover:bg-black/5 dark:hover:bg-white/5 text-ink-warm dark:text-ink-warm-light'
                    }`}
                  >
                    <div>
                      <div className="font-bold">All Basins &amp; Overview</div>
                      <div className={`text-3xs ${activeTastLayer === 'all' ? 'text-white/80' : 'text-bronze-dark dark:text-bronze-light'}`}>
                        12,521,354 Documented Captives
                      </div>
                    </div>
                    <span className="text-3xs font-mono uppercase">Full</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTastLayer('first');
                      panToCoordinates(2011.6, 2397.0, 2.3);
                      setIsTastDropdownOpen(false);
                      setLiveAnnouncement('Centered 1st Historical Cohort: West Central Africa (5.69M Captives)');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                      activeTastLayer === 'first'
                        ? 'bg-[#049B4D] text-white font-bold shadow-xs'
                        : 'hover:bg-black/5 dark:hover:bg-white/5 text-ink-warm dark:text-ink-warm-light'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#049B4D] shrink-0" />
                        <span>1st Cohort · West Central Africa</span>
                      </div>
                      <div className={`text-3xs pl-3.5 ${activeTastLayer === 'first' ? 'text-white/80' : 'text-bronze-dark dark:text-bronze-light'}`}>
                        5.69M Captives (45.4%) • Angola, Congo, Gabon
                      </div>
                    </div>
                    <span className="text-3xs font-mono">1501–1600</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTastLayer('second');
                      panToCoordinates(2110.1, 2085.3, 2.3);
                      setIsTastDropdownOpen(false);
                      setLiveAnnouncement('Centered 2nd Historical Cohort: Bights of Benin & Biafra (4.80M Captives)');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                      activeTastLayer === 'second'
                        ? 'bg-[#E06BA1] text-white font-bold shadow-xs'
                        : 'hover:bg-black/5 dark:hover:bg-white/5 text-ink-warm dark:text-ink-warm-light'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#E06BA1] shrink-0" />
                        <span>2nd Cohort · Bights of Benin &amp; Biafra</span>
                      </div>
                      <div className={`text-3xs pl-3.5 ${activeTastLayer === 'second' ? 'text-white/80' : 'text-bronze-dark dark:text-bronze-light'}`}>
                        4.80M Captives (38.3%) • Nigeria, Benin, Ghana
                      </div>
                    </div>
                    <span className="text-3xs font-mono">1601–1700</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveTastLayer('third');
                      panToCoordinates(2045.5, 1950.1, 2.3);
                      setIsTastDropdownOpen(false);
                      setLiveAnnouncement('Centered 3rd Historical Cohort: Upper Guinea & Senegambia (2.02M Captives)');
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                      activeTastLayer === 'third'
                        ? 'bg-[#8E5F10] text-white font-bold shadow-xs'
                        : 'hover:bg-black/5 dark:hover:bg-white/5 text-ink-warm dark:text-ink-warm-light'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#C68B29] shrink-0" />
                        <span>3rd Cohort · Upper Guinea &amp; Senegambia</span>
                      </div>
                      <div className={`text-3xs pl-3.5 ${activeTastLayer === 'third' ? 'text-white/80' : 'text-bronze-dark dark:text-bronze-light'}`}>
                        2.02M Captives (16.1%) • Senegambia, Windward
                      </div>
                    </div>
                    <span className="text-3xs font-mono">1701–1867</span>
                  </button>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        <div className="w-px h-4 bg-parchment-border dark:bg-parchment-border-dark shrink-0 mx-0.5" />

        {/* 4. Molecular Migration Overlay */}
        <button
          type="button"
          onClick={onToggleMolecularOverlay}
          aria-pressed={isMolecularOverlayOpen}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-3xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 border ${
            isMolecularOverlayOpen
              ? 'bg-ochre-deep text-white shadow-ochre-deep/30 border-ochre-deep'
              : 'bg-ochre/15 hover:bg-ochre/25 text-ochre-ink dark:text-amber-soft border-ochre/40'
          }`}
          title="Toggle Molecular Migration & Genetics Overlay"
        >
          <Dna className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden lg:inline">Molecular Migration</span>
          <span className={`w-1.5 h-1.5 rounded-full ${isMolecularOverlayOpen ? 'bg-white motion-safe:animate-ping' : 'bg-ochre-deep'}`} />
        </button>

        <div className="w-px h-4 bg-parchment-border dark:bg-parchment-border-dark shrink-0 mx-0.5" />

        {/* 5. Canvas Paper Selection */}
        <div className="hidden lg:flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-parchment-border dark:border-parchment-border-dark">
          {(['parchment', 'white', 'sepia'] as const).map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setCanvasBg(p)}
              aria-pressed={canvasBg === p}
              className={`px-1.5 py-0.5 rounded-lg text-4xs font-bold uppercase tracking-wider transition-all cursor-pointer capitalize ${
                canvasBg === p
                  ? 'bg-ochre-deep text-white shadow-xs'
                  : 'text-bronze-dark dark:text-bronze-light hover:text-ink-warm dark:hover:text-ink-warm-light'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="hidden lg:block w-px h-4 bg-parchment-border dark:bg-parchment-border-dark shrink-0 mx-0.5" />

        {/* 6. Zoom & Camera Actions */}
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => onZoomDelta(0.82)}
            aria-label="Zoom out of Ethnic Tree"
            className="w-6 h-6 rounded-lg flex items-center justify-center text-bronze-deep dark:text-sepia-light hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Zoom out"
          >
            <ZoomOut className="w-3 h-3" aria-hidden="true" />
          </button>
          <span className="text-3xs font-mono font-bold text-bronze-dark dark:text-bronze-light min-w-[2.2rem] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onZoomDelta(1.22)}
            aria-label="Zoom in to Ethnic Tree"
            className="w-6 h-6 rounded-lg flex items-center justify-center text-bronze-deep dark:text-sepia-light hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="Zoom in"
          >
            <ZoomIn className="w-3 h-3" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={onFitView}
          className="hidden xl:flex px-2 py-1 rounded-xl text-3xs font-medium items-center gap-1 bg-black/5 dark:bg-white/5 hover:bg-black/10 text-bronze-deep dark:text-sepia-light border border-parchment-border dark:border-parchment-border-dark transition-colors cursor-pointer"
          title="Reset zoom to full tree"
        >
          <RotateCcw className="w-3 h-3 text-bronze-dark" />
          <span>Full Tree</span>
        </button>

        <button
          type="button"
          onClick={onPanToCrucible}
          className="flex px-2.5 py-1 rounded-xl text-3xs font-bold items-center gap-1 bg-ochre/15 hover:bg-ochre/25 text-ochre-ink dark:text-amber-soft border border-ochre/35 transition-all cursor-pointer shadow-xs active:scale-95"
          title="Crucible View: Zoom directly to Cabo Verde maritime crucible nexus"
        >
          <Compass className="w-3.5 h-3.5 text-ochre" />
          <span>Crucible</span>
        </button>

        <button
          type="button"
          onClick={() =>
            atlasModalStore.openAcademicExport({
              title: 'Afriata Sovereign Ethnic Tree of Life',
              sourceContext: 'Afriata Sovereign Lineage Vector Atlas & Harvard / Wikipedia Anthropological Corpus',
              citationMetadata: {
                authors: ['ZéLuis F. Correia', 'Afriata Cartographic Observatory'],
                year: 2026,
                datasetName: 'Pan-African Ethno-Linguistic Continuum and Conduit Lineages',
                url: typeof window !== 'undefined' ? window.location.href : 'https://zeluis.github.io/Africa-Digital-Atlas/#ethnic-tree',
                doi: '10.6084/m9.figshare.34065711',
                version: '2026.2',
              },
              svgContainerId: 'afriata-master-sovereign-svg',
            })
          }
          className="flex px-2 py-1 rounded-xl text-3xs font-bold items-center gap-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 transition-colors cursor-pointer shadow-xs active:scale-95"
          title="Cite this Research Platform (DOI: 10.6084/m9.figshare.34065711)"
        >
          <Quote className="w-3 h-3 text-ochre" />
          <span>Cite (DOI)</span>
        </button>

        <button
          type="button"
          onClick={() => atlasModalStore.openColophon()}
          className="hidden 2xl:flex px-2 py-1 rounded-xl text-3xs font-medium items-center gap-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 transition-colors cursor-pointer"
          title="Open Cartographic Colophon"
        >
          <Award className="w-3 h-3 text-ochre" />
          <span>Colophon</span>
        </button>

        <div className="w-px h-4 bg-parchment-border dark:bg-parchment-border-dark shrink-0 mx-0.5" />
        <div className="flex items-center gap-1 px-1 text-3xs text-bronze-dark dark:text-bronze-light font-medium shrink-0">
          <span className="font-serif font-bold text-ink-warm dark:text-ink-warm-light">Afriata</span>
        </div>
      </m.div>
    </div>
  );
};

export default AfriataExplorerTopBar;
