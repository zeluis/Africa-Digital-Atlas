import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  Castle,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Search,
  PanelRightOpen,
} from 'lucide-react';
import { AtlasSelect } from '../common/AtlasSelect';
import type { AfricanEmbarkationPort } from '../../data/slaveVoyagesPorts';
import { COASTAL_REGIONS_META } from './africanPortsConfig';

export interface PortsFloatingLegendDeckProps {
  isFilmstripOpen: boolean;
  onOpenFilmstrip: () => void;
  filteredCount: number;
  isLegendOpen: boolean;
  onToggleLegend: () => void;
  hoveredRegion: string | null;
  onHoverRegion: (region: string | null) => void;
  selectedRegion: string;
  onSelectRegion: (region: string) => void;
  selectedPower: string;
  onChangePower: (power: string) => void;
  selectedCentury: string;
  onChangeCentury: (century: string) => void;
  searchQuery: string;
  onChangeSearchQuery: (query: string) => void;
  isMetadataOpen: boolean;
  activePort: AfricanEmbarkationPort | null;
  onOpenDossier: (port: AfricanEmbarkationPort) => void;
  ed: (key: string, params?: Record<string, string | number>) => string;
}

export const PortsFloatingLegendDeck: React.FC<PortsFloatingLegendDeckProps> = ({
  isFilmstripOpen,
  onOpenFilmstrip,
  filteredCount,
  isLegendOpen,
  onToggleLegend,
  hoveredRegion,
  onHoverRegion,
  selectedRegion,
  onSelectRegion,
  selectedPower,
  onChangePower,
  selectedCentury,
  onChangeCentury,
  searchQuery,
  onChangeSearchQuery,
  isMetadataOpen,
  activePort,
  onOpenDossier,
  ed,
}) => {
  return (
    <div className="absolute top-5 left-0 right-0 z-20 pointer-events-none px-3.5 sm:px-5 flex flex-wrap items-start justify-between gap-3">
      <div className="flex flex-wrap items-start gap-2.5 pointer-events-none">
        {/* Floating Trigger to Re-Open Port Tray when collapsed */}
        {!isFilmstripOpen && (
          <button
            type="button"
            onClick={onOpenFilmstrip}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-300/80 dark:border-stone-700 shadow-md text-xs font-mono font-bold text-amber-900 dark:text-amber-300 hover:scale-102 transition-all cursor-pointer pointer-events-auto"
            title={ed('ports_map.open_tray_title')}
          >
            <Castle className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
            <span>{ed('ports_map.ports_count_fmt', { count: filteredCount })}</span>
            <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          </button>
        )}

        {/* Floating Collapsible Legend Deck */}
        <div className="flex flex-col gap-2 pointer-events-none max-w-[calc(100%-2rem)] sm:max-w-md">
          {/* Primary Headline Deck */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-300/80 dark:border-stone-700 shadow-md pointer-events-auto text-xs">
            <div className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
              <span className="font-serif font-bold text-stone-900 dark:text-stone-100">{ed('ports_map.corridors_8')}</span>
            </div>
            <span className="text-stone-300 dark:text-stone-700">·</span>
            <span className="text-emerald-800 dark:text-emerald-300 font-mono font-bold text-2xs">
              {ed('ports_map.captives_12m')}
            </span>
            <button
              type="button"
              onClick={onToggleLegend}
              className="p-0.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 transition-colors ml-0.5 cursor-pointer"
              title={isLegendOpen ? ed('ports_map.collapse_legend') : ed('ports_map.expand_legend')}
              aria-label={isLegendOpen ? ed('ports_map.collapse_legend') : ed('ports_map.expand_legend')}
            >
              {isLegendOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5 text-stone-400" />}
            </button>
          </div>

          {/* Expandable 8-Corridor Regional Palette Legend with Hover Highlights */}
          <AnimatePresence>
            {isLegendOpen && (
              <m.div
                initial={{ opacity: 0, y: -4, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -4, height: 0 }}
                transition={{ duration: 0.18 }}
                className="p-3 rounded-2xl bg-white dark:bg-stone-900 border border-stone-300/90 dark:border-stone-700 shadow-xl pointer-events-auto overflow-y-auto max-h-[calc(100vh-260px)] scrollbar-thin text-xs space-y-2"
              >
                <div className="flex items-center justify-between text-3xs font-mono font-bold uppercase tracking-wider text-stone-500">
                  <span>{ed('ports_map.coastal_corridors')}</span>
                  <span className="text-amber-700 dark:text-amber-400">{ed('ports_map.hover_highlight')}</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {COASTAL_REGIONS_META.map(reg => (
                    <button
                      type="button"
                      key={reg.name}
                      onMouseEnter={() => onHoverRegion(reg.name)}
                      onMouseLeave={() => onHoverRegion(null)}
                      onClick={() => {
                        onSelectRegion(selectedRegion === reg.name ? 'All' : reg.name);
                      }}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left border transition-all cursor-pointer ${
                        hoveredRegion === reg.name || selectedRegion === reg.name
                          ? 'bg-amber-500/10 dark:bg-amber-500/15 border-amber-500/40 shadow-xs'
                          : 'bg-stone-50/70 dark:bg-stone-950/70 border-stone-200/80 dark:border-stone-800/80 hover:bg-stone-100 dark:hover:bg-stone-800'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 shrink-0" aria-hidden="true">
                          <circle cx="5" cy="5" r="5" fill={reg.color} />
                        </svg>
                        <span className="truncate text-2xs font-medium text-stone-800 dark:text-stone-200">{reg.name}</span>
                      </div>
                      <span className="text-3xs font-mono text-stone-400 ml-1 shrink-0">{reg.count}</span>
                    </button>
                  ))}
                </div>

                {/* Filter Selectors Deck inside Legend */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-stone-200 dark:border-stone-800">
                  <AtlasSelect
                    aria-label={ed('ports_map.filter_flag_aria')}
                    value={selectedPower}
                    onChange={(e) => onChangePower(e.target.value)}
                    accent="amber"
                    size="xs"
                    className="font-medium"
                  >
                    <option value="All">{ed('ports_map.all_flags')}</option>
                    <option value="Portugal">{ed('ports_map.flag_pt')}</option>
                    <option value="Great Britain">{ed('ports_map.flag_gb')}</option>
                    <option value="France">{ed('ports_map.flag_fr')}</option>
                    <option value="Netherlands">{ed('ports_map.flag_nl')}</option>
                    <option value="Denmark">{ed('ports_map.flag_dk')}</option>
                    <option value="Brandenburg/Prussia">{ed('ports_map.flag_prussia')}</option>
                  </AtlasSelect>

                  <AtlasSelect
                    aria-label={ed('ports_map.filter_century_aria')}
                    value={selectedCentury}
                    onChange={(e) => onChangeCentury(e.target.value)}
                    accent="amber"
                    size="xs"
                    className="font-medium"
                  >
                    <option value="All">{ed('ports_map.all_centuries')}</option>
                    <option value="16th">{ed('ports_map.century_fmt', { c: ed('ports_tb.century_16th') })}</option>
                    <option value="17th">{ed('ports_map.century_fmt', { c: ed('ports_tb.century_17th') })}</option>
                    <option value="18th">{ed('ports_map.century_fmt', { c: ed('ports_tb.century_18th') })}</option>
                    <option value="19th">{ed('ports_map.century_fmt', { c: ed('ports_tb.century_19th') })}</option>
                  </AtlasSelect>

                  <div className="relative flex items-center ml-auto">
                    <Search className="w-3 h-3 text-stone-400 absolute left-2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => onChangeSearchQuery(e.target.value)}
                      placeholder={ed('ports_map.search_ph')}
                      aria-label={ed('ports_map.search_ph')}
                      className="pl-6 pr-2 py-1 text-2xs bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-amber-500 w-28 focus:w-36 transition-all"
                    />
                  </div>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Floating Trigger to Re-Open Dossier Drawer when collapsed (sticky on scroll) */}
      {!isMetadataOpen && activePort && (
        <button
          type="button"
          onClick={() => onOpenDossier(activePort)}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-white dark:bg-stone-900 border border-amber-500/30 shadow-md text-xs font-mono font-bold text-amber-900 dark:text-amber-300 hover:scale-102 transition-all cursor-pointer pointer-events-auto shrink-0"
          title={ed('ports_map.open_dossier_title')}
        >
          <Castle className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
          <span>{ed('ports_map.dossier_prefix_fmt', { name: activePort.name.split(' (')[0] })}</span>
          <PanelRightOpen className="w-4 h-4 ml-0.5 text-amber-700 dark:text-amber-400" />
        </button>
      )}
    </div>
  );
};

export default PortsFloatingLegendDeck;
