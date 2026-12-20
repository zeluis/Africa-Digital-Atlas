import React, { useRef } from 'react';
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
import { useDismissibleLayer } from '../../hooks/useDismissibleLayer';
import { useOptionalTranslation } from '../../i18n/LanguageContext';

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
  const layersDropdownRef = useRef<HTMLDivElement>(null);
  const tastDropdownRef = useRef<HTMLDivElement>(null);
  const i18n = useOptionalTranslation();
  const tOr = (key: string, fallback: string) => {
    if (!i18n || i18n.language === 'en') return fallback;
    const translated = i18n.t(key);
    return translated === key ? fallback : translated;
  };

  useDismissibleLayer({
    isOpen: isLayersDropdownOpen,
    onDismiss: () => setIsLayersDropdownOpen(false),
    refs: [layersDropdownRef],
  });

  useDismissibleLayer({
    isOpen: isTastDropdownOpen,
    onDismiss: () => setIsTastDropdownOpen(false),
    refs: [tastDropdownRef],
  });

  return (
    <header
      id="afriata-master-top-control-bar"
      className="w-full shrink-0 border-b border-stone-200/90 dark:border-stone-800/90 bg-parchment/98 dark:bg-stone-950/98 backdrop-blur-md px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 z-30 shadow-xs no-drag select-none"
    >
      {/* Left: View Title & Archival Scale Metadata (matching CurtainTopBar & IconographyView) */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="p-1.5 rounded-xl bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/15 dark:border-amber-400/20 text-amber-900 dark:text-amber-400 shrink-0 hidden sm:flex">
          <Compass className="w-4 h-4" aria-hidden="true" />
        </div>
        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 min-w-0">
          <h2 className="font-serif font-bold text-xs sm:text-sm md:text-base text-stone-900 dark:text-stone-100 whitespace-nowrap">
            {tOr('ethnic_tree.bar_title', 'Sovereign Ethnic Tree')}
          </h2>
          <span className="text-stone-400 hidden sm:inline" aria-hidden="true">·</span>
          <span className="font-mono text-3xs font-bold text-amber-900 dark:text-amber-300 hidden md:inline whitespace-nowrap">
            {tOr('ethnic_tree.bar_meta', '54 African Nations · 12.52M TAST Cohorts')}
          </span>
        </div>
      </div>

      {/* Right: Unified Controls Cluster */}
      <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 shrink-0 text-xs">
        {/* Primary Filters & Layer Controls Tray */}
        <div className="flex items-center gap-1 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-stone-200/90 dark:border-stone-800/90">
          {/* 1. Search & Focus Trigger */}
          <button
            type="button"
            onClick={onToggleUnifiedPanel}
            aria-expanded={isUnifiedPanelOpen}
            className={`px-2.5 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
              isUnifiedPanelOpen
                ? 'bg-amber-700 text-white border-amber-700 shadow-2xs'
                : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-900 dark:text-amber-200 border-amber-500/35'
            }`}
            title={isUnifiedPanelOpen ? tOr('ethnic_tree.tip_search_close', 'Close search panel') : tOr('ethnic_tree.tip_search_open', 'Search Ethnic Groups, Lineages & Countries')}
          >
            <Search className="w-3 h-3" aria-hidden="true" />
            <span className="hidden xs:inline">{tOr('ethnic_tree.search_focus', 'Search & Focus')}</span>
            {(selectedRegion !== 'All' || selectedCountry !== 'All' || searchQuery) && (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600 dark:bg-amber-400 motion-safe:animate-pulse" />
            )}
          </button>

          {/* 2. Active Layers Dropdown */}
          <div className="relative" ref={layersDropdownRef}>
            <button
              type="button"
              onClick={() => {
                setIsLayersDropdownOpen(prev => !prev);
                setIsTastDropdownOpen(false);
              }}
              aria-expanded={isLayersDropdownOpen}
              className={`px-2.5 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                isLayersDropdownOpen
                  ? 'bg-amber-700 text-white border-amber-700 shadow-2xs'
                  : 'bg-transparent text-stone-700 dark:text-stone-300 border-transparent hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              title={tOr('ethnic_tree.tip_layers', 'Toggle Map Layers & Visibility (Nodes, Branches, Labels, TAST)')}
            >
              <Layers className="w-3 h-3 text-amber-700 dark:text-amber-400" aria-hidden="true" />
              <span>{tOr('map.deck_tab_layers', 'Layers')}</span>
              <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isLayersDropdownOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>

            <AnimatePresence>
              {isLayersDropdownOpen && (
                <m.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="absolute left-0 top-full mt-2 w-56 p-2 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xl z-50 text-xs no-drag select-none"
                  onWheel={(e) => e.stopPropagation()}
                >
                  <div className="text-3xs uppercase font-mono font-bold tracking-wider text-stone-600 dark:text-stone-400 px-2.5 py-1 flex items-center justify-between border-b border-stone-200/80 dark:border-stone-800 mb-1">
                    <span>{tOr('ethnic_tree.active_layers', 'Active Layers')}</span>
                    <button
                      type="button"
                      onClick={() => setIsLayersDropdownOpen(false)}
                      aria-label={tOr('ethnic_tree.aria_close_layers', 'Close active layers dropdown')}
                      className="text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setLayerVisibility(prev => ({ ...prev, nodes: !prev.nodes }))}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                        layerVisibility.nodes
                          ? 'bg-amber-500/15 text-amber-900 dark:text-amber-200 font-bold'
                          : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 opacity-70'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${layerVisibility.nodes ? 'bg-amber-600' : 'bg-stone-400'}`} />
                        <span>{tOr('ethnic_tree.layer_nodes', 'Lineage Nodes')}</span>
                      </div>
                      <span className="text-3xs font-mono">{layerVisibility.nodes ? tOr('ethnic_tree.toggle_on', 'ON') : tOr('ethnic_tree.toggle_off', 'OFF')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLayerVisibility(prev => ({ ...prev, branches: !prev.branches }))}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                        layerVisibility.branches
                          ? 'bg-amber-500/15 text-amber-900 dark:text-amber-200 font-bold'
                          : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 opacity-70'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${layerVisibility.branches ? 'bg-amber-600' : 'bg-stone-400'}`} />
                        <span>{tOr('ethnic_tree.layer_branches', 'Lineage Branches')}</span>
                      </div>
                      <span className="text-3xs font-mono">{layerVisibility.branches ? tOr('ethnic_tree.toggle_on', 'ON') : tOr('ethnic_tree.toggle_off', 'OFF')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLayerVisibility(prev => ({ ...prev, labels: !prev.labels }))}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                        layerVisibility.labels
                          ? 'bg-amber-500/15 text-amber-900 dark:text-amber-200 font-bold'
                          : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 opacity-70'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${layerVisibility.labels ? 'bg-amber-600' : 'bg-stone-400'}`} />
                        <span>{tOr('ethnic_tree.layer_labels', 'Text Labels')}</span>
                      </div>
                      <span className="text-3xs font-mono">{layerVisibility.labels ? tOr('ethnic_tree.toggle_on', 'ON') : tOr('ethnic_tree.toggle_off', 'OFF')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLayerVisibility(prev => ({ ...prev, tastCohorts: !prev.tastCohorts }))}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                        layerVisibility.tastCohorts
                          ? 'bg-purple-500/15 text-purple-900 dark:text-purple-200 font-bold'
                          : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 opacity-70'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${layerVisibility.tastCohorts ? 'bg-purple-600' : 'bg-stone-400'}`} />
                        <span>{tOr('ethnic_tree.layer_tast', 'TAST Layer')}</span>
                      </div>
                      <span className="text-3xs font-mono">{layerVisibility.tastCohorts ? tOr('ethnic_tree.toggle_on', 'ON') : tOr('ethnic_tree.toggle_off', 'OFF')}</span>
                    </button>
                  </div>
                </m.div>
              )}
            </AnimatePresence>
          </div>

          {/* 3. TAST Historical Cohort Basins Dropdown */}
          <div className="relative" ref={tastDropdownRef}>
            <button
              type="button"
              onClick={() => {
                setIsTastDropdownOpen(prev => !prev);
                setIsLayersDropdownOpen(false);
              }}
              aria-expanded={isTastDropdownOpen}
              className={`px-2.5 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1 transition-all cursor-pointer border ${
                activeTastLayer !== 'all' || isTastDropdownOpen
                  ? 'bg-purple-700 text-white border-purple-700 shadow-2xs'
                  : 'bg-purple-500/15 hover:bg-purple-500/25 text-purple-900 dark:text-purple-200 border-purple-500/35'
              }`}
              title={tOr('ethnic_tree.tip_tast', 'Select and zoom to specific TAST historical cohort basins')}
            >
              <Layers className="w-3 h-3" aria-hidden="true" />
              <span className="hidden xs:inline">TAST:</span>
              <span className="uppercase">
                {activeTastLayer === 'all'
                  ? tOr('ethnic_tree.tast_all_short', 'All Basins')
                  : activeTastLayer === 'first'
                    ? tOr('ethnic_tree.tast_1st_short', '1st WCA')
                    : activeTastLayer === 'second'
                      ? tOr('ethnic_tree.tast_2nd_short', '2nd Bights')
                      : tOr('ethnic_tree.tast_3rd_short', '3rd U. Guinea')}
              </span>
              <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isTastDropdownOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>

            <AnimatePresence>
              {isTastDropdownOpen && (
                <m.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: 'easeOut' }}
                  className="absolute left-0 top-full mt-2 w-72 p-2 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xl z-50 text-xs no-drag select-none"
                  onWheel={(e) => e.stopPropagation()}
                >
                  <div className="text-3xs uppercase font-mono font-bold tracking-wider text-stone-600 dark:text-stone-400 px-2.5 py-1 flex items-center justify-between border-b border-stone-200/80 dark:border-stone-800 mb-1">
                    <span>{tOr('ethnic_tree.tast_menu_title', 'TAST Historical Basins')}</span>
                    <button
                      type="button"
                      onClick={() => setIsTastDropdownOpen(false)}
                      aria-label={tOr('ethnic_tree.aria_close_tast', 'Close TAST basins dropdown')}
                      className="text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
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
                          ? 'bg-purple-700 text-white font-bold'
                          : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-900 dark:text-stone-100'
                      }`}
                    >
                      <div>
                        <div className="font-bold">{tOr('ethnic_tree.tast_all_title', 'All Basins & Overview')}</div>
                        <div className={`text-3xs ${activeTastLayer === 'all' ? 'text-white/85' : 'text-stone-600 dark:text-stone-400'}`}>
                          {tOr('ethnic_tree.tast_all_sub', '12,521,354 Documented Captives')}
                        </div>
                      </div>
                      <span className="text-3xs font-mono uppercase">{tOr('ethnic_tree.tast_full', 'Full')}</span>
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
                          ? 'bg-[#04783B] text-white font-bold shadow-xs'
                          : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-900 dark:text-stone-100'
                      }`}
                    >
                      <div>
                        <div className="font-bold flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#049B4D] shrink-0" />
                          <span>{tOr('ethnic_tree.tast_1st_title', '1st Cohort · West Central Africa')}</span>
                        </div>
                        <div className={`text-3xs pl-3.5 ${activeTastLayer === 'first' ? 'text-white/85' : 'text-stone-600 dark:text-stone-400'}`}>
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
                          ? 'bg-[#B0346D] text-white font-bold shadow-xs'
                          : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-900 dark:text-stone-100'
                      }`}
                    >
                      <div>
                        <div className="font-bold flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#E06BA1] shrink-0" />
                          <span>{tOr('ethnic_tree.tast_2nd_title', '2nd Cohort · Bights of Benin & Biafra')}</span>
                        </div>
                        <div className={`text-3xs pl-3.5 ${activeTastLayer === 'second' ? 'text-white/85' : 'text-stone-600 dark:text-stone-400'}`}>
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
                          : 'hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-900 dark:text-stone-100'
                      }`}
                    >
                      <div>
                        <div className="font-bold flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#C68B29] shrink-0" />
                          <span>{tOr('ethnic_tree.tast_3rd_title', '3rd Cohort · Upper Guinea & Senegambia')}</span>
                        </div>
                        <div className={`text-3xs pl-3.5 ${activeTastLayer === 'third' ? 'text-white/85' : 'text-stone-600 dark:text-stone-400'}`}>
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

          {/* 4. Molecular Migration Overlay */}
          <button
            type="button"
            onClick={onToggleMolecularOverlay}
            aria-pressed={isMolecularOverlayOpen}
            className={`px-2.5 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
              isMolecularOverlayOpen
                ? 'bg-amber-700 text-white border-amber-700 shadow-2xs'
                : 'bg-transparent text-stone-700 dark:text-stone-300 border-transparent hover:bg-black/5 dark:hover:bg-white/10'
            }`}
            title={tOr('ethnic_tree.tip_molecular', 'Toggle Molecular Migration & Genetics Overlay')}
          >
            <Dna className={`w-3 h-3 ${isMolecularOverlayOpen ? 'text-white' : 'text-amber-700 dark:text-amber-400'}`} aria-hidden="true" />
            <span className="hidden lg:inline">{tOr('ethnic_tree.molecular', 'Molecular')}</span>
          </button>
        </div>

        {/* 5. Canvas Paper Selection */}
        <div className="hidden xl:flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-stone-200/90 dark:border-stone-800/90">
          {(['parchment', 'white', 'sepia'] as const).map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setCanvasBg(p)}
              aria-pressed={canvasBg === p}
              className={`px-2 py-1 rounded-lg text-4xs font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                canvasBg === p
                  ? 'bg-amber-700 text-white shadow-2xs'
                  : 'text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100'
              }`}
            >
              {tOr(`ethnic_tree.bg_${p}`, p)}
            </button>
          ))}
        </div>

        {/* 6. Zoom Controls Tray */}
        <div className="flex items-center gap-0.5 p-0.5 rounded-xl bg-black/5 dark:bg-white/5 border border-stone-200/90 dark:border-stone-800/90">
          <button
            type="button"
            onClick={() => onZoomDelta(0.82)}
            aria-label={tOr('map.zoom_out', 'Zoom Out')}
            className="w-6 h-6 rounded-lg flex items-center justify-center text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title={tOr('map.zoom_out', 'Zoom Out')}
          >
            <ZoomOut className="w-3 h-3" aria-hidden="true" />
          </button>
          <span className="text-3xs font-mono font-bold text-stone-800 dark:text-stone-200 min-w-[2.4rem] text-center font-tabular">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => onZoomDelta(1.22)}
            aria-label={tOr('map.zoom_in', 'Zoom In')}
            className="w-6 h-6 rounded-lg flex items-center justify-center text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title={tOr('map.zoom_in', 'Zoom In')}
          >
            <ZoomIn className="w-3 h-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onFitView}
            className="px-2 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1 text-stone-700 dark:text-stone-300 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title={tOr('ethnic_tree.tip_reset', 'Reset zoom to full tree')}
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span className="hidden lg:inline">{tOr('ethnic_tree.full_tree', 'Full Tree')}</span>
          </button>
        </div>

        {/* 7. Quick Focus & Citation Actions */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPanToCrucible}
            className="px-2.5 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1 bg-amber-500/15 hover:bg-amber-500/25 text-amber-900 dark:text-amber-200 border border-amber-500/35 transition-all cursor-pointer"
            title={tOr('ethnic_tree.tip_crucible', 'Crucible View: Zoom directly to Cabo Verde maritime crucible nexus')}
          >
            <Compass className="w-3 h-3 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <span>{tOr('ethnic_tree.crucible', 'Crucible')}</span>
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
            className="px-2.5 py-1 rounded-lg text-3xs font-mono font-bold flex items-center gap-1 border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
            title={tOr('nav.cite_doi_title', 'Cite this Research Platform (DOI: 10.6084/m9.figshare.34065711)')}
          >
            <Quote className="w-3 h-3 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <span>{tOr('ethnic_tree.cite_doi', 'Cite (DOI)')}</span>
          </button>

          <button
            type="button"
            onClick={() => atlasModalStore.openColophon()}
            className="hidden 2xl:flex px-2.5 py-1 rounded-lg text-3xs font-mono font-bold items-center gap-1 border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
            title={tOr('nav.colophon_title', 'Cartographic Colophon & Imprint')}
          >
            <Award className="w-3 h-3 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <span>{tOr('quality.colophon', 'Colophon')}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default AfriataExplorerTopBar;
