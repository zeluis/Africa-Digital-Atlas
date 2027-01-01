import React from 'react';
import { Dna, Layers, RotateCcw, Search, X } from 'lucide-react';
import type { EthnicNode } from '../../data/ethnicTreeData';
import type { useLocaleNamespace, useTOr } from '../../i18n/LanguageContext';

export interface EthnicTreeLayerVisibility {
  nodes: boolean;
  branches: boolean;
  labels: boolean;
  tastCohorts: boolean;
}

export interface EthnicTreeHudBarProps {
  ethnicNodeCount: number;
  ed: ReturnType<typeof useLocaleNamespace>;
  tOr: ReturnType<typeof useTOr>;
  isLayersDropdownOpen: boolean;
  onToggleLayersDropdown: () => void;
  layerVisibility: EthnicTreeLayerVisibility;
  onToggleLayer: (key: keyof EthnicTreeLayerVisibility) => void;
  isMolecularOverlayOpen: boolean;
  onToggleMolecularOverlay: () => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  isSearchOpen: boolean;
  onSetSearchOpen: (open: boolean) => void;
  searchResults: EthnicNode[];
  onSelectSearchResult: (node: EthnicNode) => void;
  onResetCamera: () => void;
}

export const EthnicTreeHudBar: React.FC<EthnicTreeHudBarProps> = ({
  ethnicNodeCount,
  ed,
  tOr,
  isLayersDropdownOpen,
  onToggleLayersDropdown,
  layerVisibility,
  onToggleLayer,
  isMolecularOverlayOpen,
  onToggleMolecularOverlay,
  searchQuery,
  onSearchQueryChange,
  isSearchOpen,
  onSetSearchOpen,
  searchResults,
  onSelectSearchResult,
  onResetCamera,
}) => {
  return (
    <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
      <div className="flex items-center gap-3 bg-zinc-900 dark:bg-zinc-950 border border-zinc-800 px-4 py-2 rounded-2xl shadow-xl pointer-events-auto">
        <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <Layers className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-xs font-bold text-white tracking-wide">
            AFRIATA <span className="text-amber-400 font-serif font-normal italic">{ed('ethnic_tree.canvas_subtitle')}</span>
          </h2>
          <p className="text-3xs text-zinc-400 flex items-center gap-1.5">
            <span>{ed('ethnic_tree.canvas_transatlantic')}</span>
            <span className="w-1 h-1 rounded-full bg-zinc-600" />
            <span className="text-emerald-400 font-mono">{ed('ethnic_tree.canvas_stats').replace('{count}', String(ethnicNodeCount))}</span>
          </p>
        </div>
      </div>

      {/* Controls, Layer Filters, Molecular Toggle & Search Bar */}
      <div className="flex items-center gap-2 pointer-events-auto">
        {/* Layer Filter Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={onToggleLayersDropdown}
            className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-zinc-900 dark:bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 text-xs text-zinc-300 hover:text-white transition-all shadow-xl cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">{ed('ethnic_tree.canvas_layers', 'Layers')}</span>
          </button>

          {isLayersDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 bg-zinc-900/98 dark:bg-zinc-950/98 border border-zinc-800 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1">
              <div className="text-3xs uppercase font-mono tracking-wider text-zinc-500 px-2.5 py-1">
                {ed('ethnic_tree.canvas_layer_filters')}
              </div>
              {/* Lineage Nodes */}
              <button
                type="button"
                onClick={() => onToggleLayer('nodes')}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all cursor-pointer text-xs ${
                  layerVisibility.nodes
                    ? 'bg-amber-500/15 text-amber-400 font-bold'
                    : 'text-zinc-500 hover:bg-zinc-800/60'
                }`}
              >
                <span>{ed('ethnic_tree.canvas_nodes')}</span>
                <span className="text-3xs font-mono">{layerVisibility.nodes ? tOr('common.on_caps', 'ON') : tOr('common.off_caps', 'OFF')}</span>
              </button>
              {/* Lineage Branches */}
              <button
                type="button"
                onClick={() => onToggleLayer('branches')}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all cursor-pointer text-xs ${
                  layerVisibility.branches
                    ? 'bg-amber-500/15 text-amber-400 font-bold'
                    : 'text-zinc-500 hover:bg-zinc-800/60'
                }`}
              >
                <span>{ed('ethnic_tree.canvas_branches')}</span>
                <span className="text-3xs font-mono">{layerVisibility.branches ? tOr('common.on_caps', 'ON') : tOr('common.off_caps', 'OFF')}</span>
              </button>
              {/* Text Labels */}
              <button
                type="button"
                onClick={() => onToggleLayer('labels')}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all cursor-pointer text-xs ${
                  layerVisibility.labels
                    ? 'bg-amber-500/15 text-amber-400 font-bold'
                    : 'text-zinc-500 hover:bg-zinc-800/60'
                }`}
              >
                <span>{ed('ethnic_tree.canvas_labels')}</span>
                <span className="text-3xs font-mono">{layerVisibility.labels ? tOr('common.on_caps', 'ON') : tOr('common.off_caps', 'OFF')}</span>
              </button>
              {/* TAST Layer */}
              <button
                type="button"
                onClick={() => onToggleLayer('tastCohorts')}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl transition-all cursor-pointer text-xs ${
                  layerVisibility.tastCohorts
                    ? 'bg-emerald-500/15 text-emerald-400 font-bold'
                    : 'text-zinc-500 hover:bg-zinc-800/60'
                }`}
              >
                <span>{ed('ethnic_tree.canvas_tast')}</span>
                <span className="text-3xs font-mono">{layerVisibility.tastCohorts ? tOr('common.on_caps', 'ON') : tOr('common.off_caps', 'OFF')}</span>
              </button>
            </div>
          )}
        </div>

        {/* Molecular Migration Toggle Button */}
        <button
          type="button"
          onClick={onToggleMolecularOverlay}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer shadow-xl border ${
            isMolecularOverlayOpen
              ? 'bg-ochre text-white shadow-ochre/30 border-ochre'
              : 'bg-zinc-900 dark:bg-zinc-950 hover:bg-zinc-800 text-zinc-300 hover:text-white border-zinc-800'
          }`}
          title={ed('ethnic_tree.canvas_mol_title')}
        >
          <Dna className="w-3.5 h-3.5 text-ochre" />
          <span className="hidden sm:inline">{ed('ethnic_tree.canvas_mol_label')}</span>
          <span className={`w-1.5 h-1.5 rounded-full ${isMolecularOverlayOpen ? 'bg-white motion-safe:animate-ping' : 'bg-ochre'}`} />
        </button>

        {/* Search Bar */}
        <div className="relative">
          <div className="flex items-center gap-2 bg-zinc-900 dark:bg-zinc-950 border border-zinc-800 px-3 py-2 rounded-2xl shadow-xl focus-within:ring-2 focus-within:ring-amber-400 focus-within:border-amber-400">
            <Search className="w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => {
                onSearchQueryChange(e.target.value);
                onSetSearchOpen(true);
              }}
              onFocus={() => onSetSearchOpen(true)}
              placeholder={ed('ethnic_tree.canvas_search_ph')}
              aria-label={ed('ethnic_tree.canvas_search_ph')}
              className="bg-transparent border-none outline-none text-xs text-zinc-200 placeholder-zinc-500 w-36 sm:w-48"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchQueryChange('')}
                aria-label={ed('cartography.clear_search')}
                className="text-zinc-500 hover:text-zinc-300 p-0.5"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Dropdown with Sleek Scrollbar & Bottom Fade */}
          {isSearchOpen && searchResults.length > 0 && (
            <div className="absolute right-0 top-full mt-2 w-72 bg-zinc-900/98 dark:bg-zinc-950/98 border border-zinc-800 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150 relative overflow-hidden">
              <div className="text-3xs uppercase font-mono tracking-wider text-zinc-500 px-2.5 py-1">
                {ed('ethnic_tree.canvas_matching')}
              </div>
              <div className="max-h-56 overflow-y-auto stable-gutter sleek-scrollbar-amber pr-1 pb-4">
                {searchResults.map(result => (
                  <button
                    key={result.id}
                    type="button"
                    onClick={() => {
                      onSelectSearchResult(result);
                      onSetSearchOpen(false);
                      onSearchQueryChange('');
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-zinc-800/80 transition-colors flex items-center justify-between group cursor-pointer"
                  >
                    <div>
                      <div className="font-bold text-zinc-200 group-hover:text-amber-400">
                        {result.name}
                      </div>
                      <div className="text-3xs text-zinc-400">
                        {result.country} • {result.region}
                      </div>
                    </div>
                    <svg width="10" height="10" viewBox="0 0 10 10" className="shrink-0" aria-hidden="true">
                      <circle cx="5" cy="5" r="5" fill={result.color} />
                    </svg>
                  </button>
                ))}
              </div>
              <div
                className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-zinc-900 dark:from-zinc-950 to-transparent pointer-events-none z-10"
                aria-hidden="true"
              />
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onResetCamera}
          className="p-2.5 rounded-2xl bg-zinc-900 dark:bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 hover:text-white transition-all shadow-xl cursor-pointer"
          title={tOr('map.reset_view', 'Reset View')}
          aria-label={tOr('map.reset_view', 'Reset View')}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default EthnicTreeHudBar;
