import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import { Castle, ChevronDown, PanelLeftClose, Search } from 'lucide-react';
import { AtlasSelect } from '../common/AtlasSelect';
import {
  AFRICAN_EMBARKATION_PORTS,
  AfricanEmbarkationPort,
} from '../../data/slaveVoyagesPorts';
import { COASTAL_REGIONS_META, getRegionColor } from './africanPortsConfig';
import { useLocaleNamespace } from '../../i18n/LanguageContext';

export interface PortsTimelineFilmstripProps {
  isOpen: boolean;
  onClose: () => void;
  filteredPorts: AfricanEmbarkationPort[];
  activePort: AfricanEmbarkationPort | null;
  searchQuery: string;
  onChangeSearchQuery: (q: string) => void;
  selectedRegion: string;
  onChangeSelectedRegion: (region: string) => void;
  onSelectPort: (port: AfricanEmbarkationPort) => void;
  onHoverRegion: (region: string | null) => void;
  filmstripRef: React.RefObject<HTMLDivElement | null>;
}

export const PortsTimelineFilmstrip: React.FC<PortsTimelineFilmstripProps> = ({
  isOpen,
  onClose,
  filteredPorts,
  activePort,
  searchQuery,
  onChangeSearchQuery,
  selectedRegion,
  onChangeSelectedRegion,
  onSelectPort,
  onHoverRegion,
  filmstripRef,
}) => {
  const ed = useLocaleNamespace('editorial');
  return (
    <AnimatePresence>
      {isOpen && (
        <m.aside
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 320, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          transition={{ duration: 0.22, ease: 'easeInOut' }}
          aria-label={ed('ports_fs.aria_label')}
          className="h-full min-h-0 max-h-full w-80 max-w-[85vw] bg-parchment-muted/98 dark:bg-stone-900/98 backdrop-blur-md border-r border-stone-200/90 dark:border-stone-800 flex flex-col shrink-0 z-30 overflow-hidden shadow-xl"
        >
          {/* Tray Header */}
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-stone-200/90 dark:border-stone-800 bg-[#EFE8DC]/80 dark:bg-stone-950/70 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-lg bg-amber-900/10 dark:bg-amber-400/10 flex items-center justify-center text-amber-800 dark:text-amber-400">
                <Castle className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-serif font-bold text-stone-900 dark:text-stone-100 truncate">
                  {ed('ports_fs.heading')}
                </h3>
                <p className="text-3xs font-mono text-stone-500">
                  {ed('ports_fs.listed_summary', { count: filteredPorts.length, total: AFRICAN_EMBARKATION_PORTS.length })}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 transition-colors cursor-pointer"
              title={ed('ports_fs.collapse_tray')}
              aria-label={ed('ports_fs.collapse_tray')}
            >
              <PanelLeftClose className="w-4 h-4 text-amber-800 dark:text-amber-400" aria-hidden="true" />
            </button>
          </div>

          {/* Quick Search & Filter Controls */}
          <div className="p-2.5 border-b border-stone-200/80 dark:border-stone-800 space-y-2 shrink-0 bg-stone-50/50 dark:bg-stone-950/50">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onChangeSearchQuery(e.target.value)}
                placeholder={ed('ports_fs.search_ph')}
                aria-label={ed('ports_fs.search_aria')}
                className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 rounded-xl border border-stone-200 dark:border-stone-700 outline-none focus:ring-1 focus:ring-amber-600"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <AtlasSelect
                aria-label={ed('ports_fs.filter_corridor_aria')}
                value={selectedRegion}
                onChange={(e) => onChangeSelectedRegion(e.target.value)}
                accent="amber"
                size="xs"
                className="flex-1 font-medium"
              >
                <option value="All">{ed('ports_fs.all_corridors')}</option>
                {COASTAL_REGIONS_META.map((reg) => (
                  <option key={reg.name} value={reg.name}>
                    {reg.name}
                  </option>
                ))}
              </AtlasSelect>
              {selectedRegion !== 'All' && (
                <button
                  type="button"
                  onClick={() => onChangeSelectedRegion('All')}
                  className="text-3xs font-mono px-1.5 py-1 text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  {ed('ports_fs.clear')}
                </button>
              )}
            </div>
          </div>

          {/* Vertical Scrollable Port Cards List */}
          <div
            ref={filmstripRef}
            tabIndex={0}
            role="region"
            aria-label={ed('ports_fs.list_aria')}
            className="flex-1 min-h-0 overflow-y-auto p-2 space-y-1.5 sleek-scrollbar scrollbar-thin scrollbar-thumb-stone-400 dark:scrollbar-thumb-stone-600 scrollbar-track-stone-200/40 dark:scrollbar-track-stone-950/40 overscroll-contain focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500"
          >
            {filteredPorts.map((port) => {
              const isSelected = activePort?.id === port.id;
              const regionColor = getRegionColor(port.region);
              return (
                <button
                  key={port.id}
                  type="button"
                  data-port-id={port.id}
                  onClick={() => onSelectPort(port)}
                  onMouseEnter={() => onHoverRegion(port.region)}
                  onMouseLeave={() => onHoverRegion(null)}
                  className={`w-full group flex items-start gap-2.5 p-2 rounded-xl text-left border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white dark:bg-stone-800 border-amber-600 shadow-sm ring-1 ring-amber-500/30'
                      : 'bg-white/70 dark:bg-stone-900/60 border-stone-200/80 dark:border-stone-800/80 hover:border-amber-400 hover:bg-white dark:hover:bg-stone-800'
                  }`}
                >
                  <div className="relative w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-white font-bold text-xs shadow-xs mt-0.5 overflow-hidden">
                    <svg viewBox="0 0 28 28" className="absolute inset-0 w-full h-full" aria-hidden="true">
                      <rect width="28" height="28" rx="6" fill={regionColor} />
                    </svg>
                    <Castle className="w-3.5 h-3.5 relative z-10" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-serif font-bold text-stone-900 dark:text-stone-100 truncate">
                        {port.name.split(' (')[0]}
                      </span>
                      <span className="text-3xs font-mono font-bold text-amber-700 dark:text-amber-400 shrink-0">
                        {(port.estimatedEmbarkations / 1_000_000).toFixed(2)}M
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-3xs text-stone-500 dark:text-stone-400 font-mono mt-0.5">
                      <span className="truncate">{port.countryModern}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{port.fortOrType}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Filmstrip Footer */}
          <div className="px-3 py-1.5 border-t border-stone-200/80 dark:border-stone-800/80 bg-[#EFE8DC]/60 dark:bg-stone-950/60 flex items-center justify-between text-3xs font-mono text-stone-500 shrink-0">
            <span>{ed('ports_fs.ports_listed', { count: filteredPorts.length })}</span>
            <span className="flex items-center gap-1 text-amber-800 dark:text-amber-400">
              <span>{ed('ports_fs.scroll_more')}</span>
              <ChevronDown className="w-3 h-3" aria-hidden="true" />
            </span>
          </div>
        </m.aside>
      )}
    </AnimatePresence>
  );
};

export default PortsTimelineFilmstrip;
