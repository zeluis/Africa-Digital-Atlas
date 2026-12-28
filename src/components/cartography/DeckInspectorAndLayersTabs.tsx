import React from 'react';
import {
  Check,
  Database,
  EyeOff,
  Layers,
  Maximize2,
  Search,
  X,
} from 'lucide-react';
import { AfriataAdmin1 } from '../../data/types';
import { AFRICA_FINAL_MAP } from '../../data/africaFinalGeometry';
import { CountryFlag } from '../CountryFlag';
import type { LayerVisibilityState } from '../thematic/thematicOverlayTypes';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import type { ThematicDeckItemOption } from '../CartographicIntelligenceDeckPanel';

export interface DeckInspectorTabProps {
  admin1SearchQuery: string;
  setAdmin1SearchQuery: (query: string) => void;
  selectedEntityId?: string;
  filteredAdmin1List: AfriataAdmin1[];
  selectedAdmin1: AfriataAdmin1 | null;
  hoveredAdmin1: { id: string; name: string; countryId: string } | null;
  setHoveredAdmin1: (adm: { id: string; name: string; countryId: string } | null) => void;
  setHoveredEntityId: (id: string | null) => void;
  handleAdmin1Focus: (adm: AfriataAdmin1) => void;
}

export const DeckInspectorTab: React.FC<DeckInspectorTabProps> = ({
  admin1SearchQuery,
  setAdmin1SearchQuery,
  selectedEntityId,
  filteredAdmin1List,
  selectedAdmin1,
  hoveredAdmin1,
  setHoveredAdmin1,
  setHoveredEntityId,
  handleAdmin1Focus,
}) => {
  const tOr = useTOr();
  return (
  <div
    role="tabpanel"
    id="deck-panel-inspector"
    aria-labelledby="deck-tab-inspector"
    className="flex flex-col min-w-0"
  >
    <div className="p-2.5 sm:p-3 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/40 dark:bg-zinc-950/40">
      <div className="relative flex items-center mb-1.5">
        <Search className="absolute left-2.5 w-3.5 h-3.5 text-zinc-400" />
        <input
          type="text"
          placeholder={tOr('map.search_admin1', 'Search state, province, or region...')}
          aria-label={tOr('map.search_admin1', 'Search state, province, or region...')}
          value={admin1SearchQuery}
          onChange={(e) => setAdmin1SearchQuery(e.target.value)}
          className="w-full pl-8 pr-7 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/90 dark:bg-zinc-900/90 text-xs font-medium text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
        />
        {admin1SearchQuery && (
          <button
            type="button"
            onClick={() => setAdmin1SearchQuery('')}
            aria-label={tOr('search.clear_aria', 'Clear search query')}
            className="absolute right-2 p-0.5 rounded text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40 cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
      <div className="flex items-center justify-between text-2xs text-zinc-500 dark:text-zinc-400 px-1">
        <span className="truncate mr-2">
          {selectedEntityId ? (AFRICA_FINAL_MAP[selectedEntityId]?.name || selectedEntityId) : tOr('map.all_territories', 'All African Territories')}
        </span>
        <span className="font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
          {filteredAdmin1List.length} {filteredAdmin1List.length === 1 ? tOr('map.subdivision_singular', 'subdivision') : tOr('map.subdivisions_plural', 'subdivisions')}
        </span>
      </div>
    </div>

    <div className="overflow-y-auto p-2 space-y-1.5 max-h-[50vh]">
      {filteredAdmin1List.length === 0 ? (
        <div className="p-6 text-center text-xs text-zinc-500 dark:text-zinc-400 font-medium">
          {tOr('map.no_subdivisions', 'No subdivisions match')} &ldquo;{admin1SearchQuery}&rdquo;.
        </div>
      ) : (
        filteredAdmin1List.map((adm) => {
          const isAdmSelected = selectedAdmin1?.id === adm.id;
          const isAdmHovered = hoveredAdmin1?.id === adm.id;
          return (
            <div
              key={adm.id}
              role="button"
              tabIndex={0}
              aria-pressed={isAdmSelected}
              onMouseEnter={() => {
                setHoveredAdmin1({ id: adm.id, name: adm.name, countryId: adm.iso3 || '' });
                setHoveredEntityId(adm.iso3 || null);
              }}
              onMouseLeave={() => {
                setHoveredAdmin1(null);
              }}
              onClick={() => handleAdmin1Focus(adm)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleAdmin1Focus(adm);
                }
              }}
              className={`flex items-center justify-between p-2 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isAdmSelected
                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-950 dark:text-emerald-100 shadow-xs'
                  : isAdmHovered
                  ? 'bg-zinc-100/90 dark:bg-zinc-900/90 border-emerald-500/40 text-zinc-900 dark:text-zinc-100'
                  : 'bg-white/60 dark:bg-zinc-900/40 border-zinc-200/60 dark:border-zinc-800/60 text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <CountryFlag entityId={adm.iso3 || ''} size="xs" />
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate leading-tight">{adm.name}</p>
                  <p className="text-3xs text-zinc-400 dark:text-zinc-500 truncate">
                    {adm.countryName} ({adm.iso3})
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 font-bold">
                  {adm.admin1Code || adm.id}
                </span>
                <div className={`p-1 rounded-lg ${isAdmSelected ? 'bg-emerald-600 text-white' : 'text-zinc-400'}`}>
                  <Maximize2 className="w-3 h-3" />
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  </div>
  );
};

const LAYER_COLOR_CLASS: Record<string, string> = {
  '#0284c7': 'bg-sky-500/10 border-sky-500/25 text-sky-600 dark:text-sky-400',
  '#ef4444': 'bg-red-500/10 border-red-500/25 text-red-500 dark:text-red-400',
  '#0891b2': 'bg-cyan-600/10 border-cyan-600/25 text-cyan-600 dark:text-cyan-400',
  '#d97706': 'bg-amber-600/10 border-amber-600/25 text-amber-600 dark:text-amber-400',
  '#ca8a04': 'bg-yellow-600/10 border-yellow-600/25 text-yellow-600 dark:text-yellow-400',
  '#059669': 'bg-emerald-600/10 border-emerald-600/25 text-emerald-600 dark:text-emerald-400',
  '#7c3aed': 'bg-violet-600/10 border-violet-600/25 text-violet-600 dark:text-violet-400',
};

export interface DeckLayersTabProps {
  handleSetAllLayers: (enabled: boolean) => void;
  setShowPowerPlants: React.Dispatch<React.SetStateAction<boolean>>;
  setShowProtectedAreas: React.Dispatch<React.SetStateAction<boolean>>;
  thematicDeckItems: ThematicDeckItemOption[];
  layerVisibility: LayerVisibilityState;
  handleToggleLayer: (key: keyof LayerVisibilityState) => void;
  setIsCatalogueModalOpen: (open: boolean) => void;
  onCloseDeck: () => void;
}

export const DeckLayersTab: React.FC<DeckLayersTabProps> = ({
  handleSetAllLayers,
  setShowPowerPlants,
  setShowProtectedAreas,
  thematicDeckItems,
  layerVisibility,
  handleToggleLayer,
  setIsCatalogueModalOpen,
  onCloseDeck,
}) => {
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');
  return (
  <div
    role="tabpanel"
    id="deck-panel-deck"
    aria-labelledby="deck-tab-deck"
    className="flex flex-col min-w-0 p-3 sm:p-4 bg-zinc-50/50 dark:bg-zinc-900/30"
  >
    <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-zinc-200 dark:border-zinc-800">
      <div className="flex items-center gap-2">
        <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
          {tOr('map.overlays_heading', 'Cartographic Overlays')}
        </h4>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            handleSetAllLayers(true);
            setShowPowerPlants(true);
            setShowProtectedAreas(true);
          }}
          className="text-3xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-900 dark:hover:text-emerald-300 underline cursor-pointer"
        >
          {tOr('map.all_on', 'All On')}
        </button>
        <span className="text-zinc-300 dark:text-zinc-700">|</span>
        <button
          type="button"
          onClick={() => {
            handleSetAllLayers(false);
            setShowPowerPlants(false);
            setShowProtectedAreas(false);
          }}
          className="text-3xs font-mono font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 underline cursor-pointer"
        >
          {tOr('map.all_off', 'All Off')}
        </button>
      </div>
    </div>

    <div className="space-y-1.5 overflow-y-auto max-h-[50vh] pr-0.5">
      {thematicDeckItems.map((item) => {
        const active = Boolean(layerVisibility[item.key]);
        const Icon = item.icon;
        return (
          <div
            key={item.key}
            role="button"
            tabIndex={0}
            aria-pressed={active}
            onClick={() => handleToggleLayer(item.key)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleToggleLayer(item.key);
              }
            }}
            className={`flex items-center justify-between p-2 sm:p-2.5 rounded-xl border transition-all cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
              active
                ? 'bg-cyan-50/70 dark:bg-cyan-950/30 border-cyan-500/40 text-zinc-900 dark:text-zinc-100 shadow-xs'
                : 'bg-white/60 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800/80 opacity-70 hover:opacity-100 text-zinc-700 dark:text-zinc-300'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                  LAYER_COLOR_CLASS[item.color] || 'bg-zinc-500/10 border-zinc-500/25 text-zinc-600 dark:text-zinc-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-zinc-900 dark:text-zinc-100 truncate flex items-center gap-1.5">
                  {item.labelKey ? ed(item.labelKey, item.label) : item.label}
                  <span className="text-3xs font-mono font-bold px-1.5 py-0.2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                    {item.count}
                  </span>
                </div>
                <div className="text-3xs text-zinc-500 dark:text-zinc-400 truncate">
                  {item.badgeKey ? ed(item.badgeKey, item.badge) : item.badge}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 ml-2">
              {active ? (
                <div className="w-5 h-5 rounded-full bg-cyan-600 text-white flex items-center justify-center shadow-xs">
                  <Check className="w-3 h-3" />
                </div>
              ) : (
                <div className="w-5 h-5 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 flex items-center justify-center">
                  <EyeOff className="w-3 h-3" />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>

    <div className="mt-3 pt-2.5 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-2xs text-zinc-500 dark:text-zinc-400">
      <button
        type="button"
        onClick={() => setIsCatalogueModalOpen(true)}
        className="text-3xs font-bold text-cyan-700 dark:text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
      >
        <Database className="w-3 h-3" />
        <span>{tOr('map.akp_registry_modal', 'AKP Registry Modal')}</span>
      </button>
      <button
        type="button"
        onClick={onCloseDeck}
        className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-3xs font-bold cursor-pointer"
      >
        {tOr('map.done', 'Done')}
      </button>
    </div>
  </div>
  );
};

export const DeckInspectorAndLayersTabs = { DeckInspectorTab, DeckLayersTab };
export default DeckInspectorAndLayersTabs;
