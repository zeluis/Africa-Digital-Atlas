import React from 'react';
import { m } from 'motion/react';
import { AtlasTabList } from './common/AtlasTabList';
import {
  SlidersHorizontal,
  Globe,
  Landmark,
  Zap,
  MapPin,
  Layers,
  Columns,
  X,
  Trees,
  Activity,
} from 'lucide-react';
import { AfricanRegion, AfriataAdmin1 } from '../data/types';
import type { LayerVisibilityState } from './thematic/thematicOverlayTypes';
import { triggerHaptic } from '../utils/mobileHaptics';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';
import { DeckRegionsTab, DeckAtlasTab } from './cartography/DeckRegionsAndAtlasTabs';
import { DeckInspectorTab, DeckLayersTab } from './cartography/DeckInspectorAndLayersTabs';

export type UnifiedDeckTab = 'both' | 'regions' | 'atlas' | 'flows' | 'inspector' | 'deck';

export interface RegionalBlocOption {
  id: string;
  name: string;
  shortName: string;
  count: number;
  members?: string[];
}

export interface ThematicDeckItemOption {
  key: keyof LayerVisibilityState;
  label: string;
  labelKey?: string;
  badge: string;
  badgeKey?: string;
  count: number;
  color: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

export interface CartographicIntelligenceDeckPanelProps {
  isFinalMode: boolean;
  unifiedDeckTab: UnifiedDeckTab;
  setUnifiedDeckTab: React.Dispatch<React.SetStateAction<UnifiedDeckTab>>;
  setIsUnifiedDeckOpen: (open: boolean) => void;
  setIsAdmin1InspectorOpen: (open: boolean) => void;
  visibleRegions: Set<AfricanRegion>;
  setActiveRegionHover: (region: AfricanRegion | null) => void;
  handleShowAllRegions: () => void;
  handleResetZoom: () => void;
  handleIsolateRegion: (region: AfricanRegion) => void;
  handleFocusRegion: (region: AfricanRegion) => void;
  handleToggleRegion: (region: AfricanRegion) => void;
  selectedBlocId: string;
  setSelectedBlocId: (id: string) => void;
  regionalBlocs: RegionalBlocOption[];
  showUnescoSites: boolean;
  handleToggleUnescoSites: () => void;
  unescoSitesCount: number;
  showAdmin1Borders: boolean;
  setShowAdmin1Borders: React.Dispatch<React.SetStateAction<boolean>>;
  showCriticalMinerals: boolean;
  handleToggleCriticalMinerals: () => void;
  showGraticuleAndCompass: boolean;
  setShowGraticuleAndCompass: React.Dispatch<React.SetStateAction<boolean>>;
  showCartouche: boolean;
  setShowCartouche: React.Dispatch<React.SetStateAction<boolean>>;
  showItcz: boolean;
  setShowItcz: React.Dispatch<React.SetStateAction<boolean>>;
  showSolarTerminator: boolean;
  setShowSolarTerminator: React.Dispatch<React.SetStateAction<boolean>>;
  setIsCatalogueModalOpen: (open: boolean) => void;
  onNavigateToHeritage?: (siteId: number) => void;
  showPowerPlants: boolean;
  setShowPowerPlants: React.Dispatch<React.SetStateAction<boolean>>;
  showProtectedAreas: boolean;
  setShowProtectedAreas: React.Dispatch<React.SetStateAction<boolean>>;
  showThematicOverlays: boolean;
  setShowThematicOverlays: React.Dispatch<React.SetStateAction<boolean>>;
  admin1SearchQuery: string;
  setAdmin1SearchQuery: (query: string) => void;
  selectedEntityId?: string;
  filteredAdmin1List: AfriataAdmin1[];
  selectedAdmin1: AfriataAdmin1 | null;
  hoveredAdmin1: { id: string; name: string; countryId: string } | null;
  setHoveredAdmin1: (adm: { id: string; name: string; countryId: string } | null) => void;
  setHoveredEntityId: (id: string | null) => void;
  handleAdmin1Focus: (adm: AfriataAdmin1) => void;
  handleSetAllLayers: (enabled: boolean) => void;
  thematicDeckItems: ThematicDeckItemOption[];
  layerVisibility: LayerVisibilityState;
  handleToggleLayer: (key: keyof LayerVisibilityState) => void;
}

export const CartographicIntelligenceDeckPanel: React.FC<CartographicIntelligenceDeckPanelProps> = ({
  isFinalMode,
  unifiedDeckTab,
  setUnifiedDeckTab,
  setIsUnifiedDeckOpen,
  setIsAdmin1InspectorOpen,
  visibleRegions,
  setActiveRegionHover,
  handleShowAllRegions,
  handleResetZoom,
  handleIsolateRegion,
  handleFocusRegion,
  handleToggleRegion,
  selectedBlocId,
  setSelectedBlocId,
  regionalBlocs,
  showUnescoSites,
  handleToggleUnescoSites,
  unescoSitesCount,
  showAdmin1Borders,
  setShowAdmin1Borders,
  showCriticalMinerals,
  handleToggleCriticalMinerals,
  showGraticuleAndCompass,
  setShowGraticuleAndCompass,
  showCartouche,
  setShowCartouche,
  showItcz,
  setShowItcz,
  showSolarTerminator,
  setShowSolarTerminator,
  setIsCatalogueModalOpen,
  onNavigateToHeritage,
  showPowerPlants,
  setShowPowerPlants,
  showProtectedAreas,
  setShowProtectedAreas,
  showThematicOverlays,
  setShowThematicOverlays,
  admin1SearchQuery,
  setAdmin1SearchQuery,
  selectedEntityId,
  filteredAdmin1List,
  selectedAdmin1,
  hoveredAdmin1,
  setHoveredAdmin1,
  setHoveredEntityId,
  handleAdmin1Focus,
  handleSetAllLayers,
  thematicDeckItems,
  layerVisibility,
  handleToggleLayer,
}) => {
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`deck_panel.${k}`);

  return (
    <m.aside
      id="unified-cartographic-deck-panel"
      aria-label={tOr('map.deck_title', 'Cartographic Intelligence Deck')}
      initial={{ opacity: 0, y: -12, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.985, transition: { duration: 0.14, ease: [0.4, 0, 1, 1] } }}
      transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.5 }}
      className={`fixed inset-x-2 bottom-20 z-40 max-h-[60vh] md:inset-x-auto md:bottom-auto md:absolute md:top-3 md:right-3 sm:md:right-4 md:max-h-[85vh] w-auto ${
        unifiedDeckTab === 'both'
          ? 'md:w-[760px] lg:w-[960px]'
          : 'md:w-[560px] lg:w-[680px]'
      } max-w-[calc(100vw-16px)] md:max-w-[calc(100vw-32px)] rounded-3xl bg-white/98 dark:bg-zinc-950/98 border border-zinc-200/90 dark:border-zinc-800/90 shadow-2xl overflow-hidden flex flex-col`}
    >
      {/* Deck Header with WAI-ARIA Tablist & Close Control */}
      <div className="flex flex-wrap items-center justify-between px-3.5 sm:px-4 py-2.5 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-900/60 gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 shrink-0">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-extrabold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 font-serif tracking-tight truncate">
              {tOr('map.deck_title', 'Cartographic Intelligence Deck')}
            </h3>
            <p className="text-3xs text-zinc-500 dark:text-zinc-400 font-mono truncate">
              {tOr('map.deck_subtitle', 'Regions, Overlays, Admin-1 Topology & Citations')}
            </p>
          </div>
        </div>

        {/* Section Tabs & Close */}
        <div className="flex items-center gap-1.5 shrink-0 max-w-full overflow-x-auto scrollbar-none">
          <AtlasTabList
            ariaLabel={e('sections_aria')}
            value={unifiedDeckTab}
            onChange={(nextTab) => {
              setUnifiedDeckTab(nextTab);
              setIsUnifiedDeckOpen(true);
              if (nextTab === 'inspector') {
                setIsAdmin1InspectorOpen(true);
              } else if (nextTab !== 'both') {
                setIsAdmin1InspectorOpen(false);
              }
            }}
            className="flex items-center bg-zinc-200/70 dark:bg-zinc-800/80 p-0.5 rounded-xl border border-zinc-300/60 dark:border-zinc-700/60 gap-0.5"
            items={[
              {
                id: 'regions' as const,
                tabId: 'deck-tab-regions',
                controlsId: 'deck-panel-regions',
                icon: <Globe className="w-3 h-3 text-emerald-500" />,
                label: tOr('nav.regions', 'Regions'),
              },
              {
                id: 'atlas' as const,
                tabId: 'deck-tab-atlas',
                controlsId: 'deck-panel-atlas',
                icon: <Landmark className="w-3 h-3 text-amber-500" />,
                label: tOr('map.deck_tab_atlas', 'Atlas'),
              },
              ...(isFinalMode
                ? [
                    {
                      id: 'flows' as const,
                      tabId: 'deck-tab-flows',
                      controlsId: 'deck-panel-flows',
                      icon: <Zap className="w-3 h-3 text-teal-500" />,
                      label: tOr('map.deck_power_flows', 'Power & Flows'),
                    },
                    {
                      id: 'inspector' as const,
                      tabId: 'deck-tab-inspector',
                      controlsId: 'deck-panel-inspector',
                      icon: <MapPin className="w-3 h-3 text-emerald-500" />,
                      label: tOr('map.deck_inspector', 'Inspector'),
                    },
                    {
                      id: 'deck' as const,
                      tabId: 'deck-tab-deck',
                      controlsId: 'deck-panel-deck',
                      icon: <Layers className="w-3 h-3 text-cyan-500" />,
                      label: tOr('map.deck_tab_layers', 'Layers'),
                    },
                    {
                      id: 'both' as const,
                      tabId: 'deck-tab-both',
                      controlsId: 'deck-panel-both',
                      icon: <Columns className="w-3 h-3 text-amber-500" />,
                      label: tOr('map.deck_tab_split', 'Split'),
                      title: tOr('map.deck_split_title', '2-Column Split View (Inspector & Layers)'),
                    },
                  ]
                : []),
            ]}
            getTabClassName={(item, isActive) => {
              const activeText =
                item.id === 'regions'
                  ? 'text-zinc-900 dark:text-emerald-300'
                  : item.id === 'atlas'
                    ? 'text-amber-800 dark:text-amber-300'
                    : item.id === 'flows'
                      ? 'text-teal-700 dark:text-teal-300'
                      : item.id === 'inspector'
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : item.id === 'deck'
                          ? 'text-cyan-700 dark:text-cyan-300'
                          : 'text-zinc-900 dark:text-zinc-100';
              return `${item.id === 'both' ? 'hidden md:flex' : 'flex'} items-center gap-1 px-2 py-1 rounded-lg text-2xs font-bold transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                isActive
                  ? `bg-white dark:bg-zinc-900 ${activeText} shadow-xs`
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`;
            }}
          />

          <button
            type="button"
            onClick={() => {
              setIsUnifiedDeckOpen(false);
              setIsAdmin1InspectorOpen(false);
            }}
            className="p-1.5 rounded-xl hover:bg-zinc-200/70 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer shrink-0"
            title={tOr('map.close_deck', 'Close Deck')}
            aria-label={tOr('map.close_deck_aria', 'Close Cartographic Intelligence Deck')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Panel Content */}
      <div
        className={`overflow-y-auto flex-1 ${
          unifiedDeckTab === 'both'
            ? 'grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-200/80 dark:divide-zinc-800/80'
            : 'flex flex-col'
        }`}
      >
        {/* TAB: REGIONS & BLOCS */}
        {unifiedDeckTab === 'regions' && (
          <DeckRegionsTab
            visibleRegions={visibleRegions}
            setActiveRegionHover={setActiveRegionHover}
            handleShowAllRegions={handleShowAllRegions}
            handleResetZoom={handleResetZoom}
            handleIsolateRegion={handleIsolateRegion}
            handleFocusRegion={handleFocusRegion}
            handleToggleRegion={handleToggleRegion}
            selectedBlocId={selectedBlocId}
            setSelectedBlocId={setSelectedBlocId}
            regionalBlocs={regionalBlocs}
          />
        )}

        {/* TAB: ATLAS, HERITAGE, CARTOGRAPHY & CITATION */}
        {unifiedDeckTab === 'atlas' && (
          <DeckAtlasTab
            isFinalMode={isFinalMode}
            showUnescoSites={showUnescoSites}
            handleToggleUnescoSites={handleToggleUnescoSites}
            unescoSitesCount={unescoSitesCount}
            showAdmin1Borders={showAdmin1Borders}
            setShowAdmin1Borders={setShowAdmin1Borders}
            showCriticalMinerals={showCriticalMinerals}
            handleToggleCriticalMinerals={handleToggleCriticalMinerals}
            showGraticuleAndCompass={showGraticuleAndCompass}
            setShowGraticuleAndCompass={setShowGraticuleAndCompass}
            showCartouche={showCartouche}
            setShowCartouche={setShowCartouche}
            showItcz={showItcz}
            setShowItcz={setShowItcz}
            showSolarTerminator={showSolarTerminator}
            setShowSolarTerminator={setShowSolarTerminator}
            setIsCatalogueModalOpen={setIsCatalogueModalOpen}
            onNavigateToHeritage={onNavigateToHeritage}
          />
        )}

        {/* TAB: CLEAN POWER, RESERVES & CONTINENTAL FLOWS */}
        {unifiedDeckTab === 'flows' && isFinalMode && (
          <div
            role="tabpanel"
            id="deck-panel-flows"
            aria-labelledby="deck-tab-flows"
            className="p-4 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                  {tOr('map.flows_heading', 'Clean Power, Reserves & Continental Flows')}
                </h4>
                <p className="text-2xs text-zinc-500 dark:text-zinc-400">
                  {tOr('map.flows_subtitle', 'Toggle EC AKP energy infrastructure, biosphere sanctuaries, and animated trade arteries.')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUnifiedDeckTab('deck')}
                className="text-2xs font-mono font-semibold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer shrink-0"
              >
                {tOr('map.nine_layer_deck', '9-Layer Deck →')}
              </button>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setShowPowerPlants(prev => !prev);
                }}
                className={`w-full flex items-center justify-between p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  showPowerPlants
                    ? 'bg-amber-500/12 border-amber-500/40 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold">{tOr('map.power_plants_title', 'Clean Power & Hydroelectric Dams')}</div>
                    <div className="text-2xs text-zinc-500 dark:text-zinc-400 truncate">
                      {tOr('map.power_plants_sub', 'European Commission AKP renewable stations, solar complexes & major dams')}
                    </div>
                  </div>
                </div>
                <span className={`text-2xs font-mono font-bold ml-3 shrink-0 ${
                  showPowerPlants ? 'text-amber-700 dark:text-amber-400' : 'text-zinc-400'
                }`}>
                  {showPowerPlants ? tOr('map.on_label', 'ON') : tOr('map.off_label', 'OFF')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setShowProtectedAreas(prev => !prev);
                }}
                className={`w-full flex items-center justify-between p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  showProtectedAreas
                    ? 'bg-emerald-500/12 border-emerald-500/40 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <Trees className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold">{tOr('map.biosphere_title', 'Protected Biosphere Reserves')}</div>
                    <div className="text-2xs text-zinc-500 dark:text-zinc-400 truncate">
                      {tOr('map.biosphere_sub', 'BIOPAMA ecological sanctuaries, national parks & conservation corridors')}
                    </div>
                  </div>
                </div>
                <span className={`text-2xs font-mono font-bold ml-3 shrink-0 ${
                  showProtectedAreas ? 'text-emerald-700 dark:text-emerald-400' : 'text-zinc-400'
                }`}>
                  {showProtectedAreas ? tOr('map.on_label', 'ON') : tOr('map.off_label', 'OFF')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setShowThematicOverlays(prev => !prev);
                }}
                className={`w-full flex items-center justify-between p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                  showThematicOverlays
                    ? 'bg-cyan-500/12 border-cyan-500/40 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
                    <Activity className="w-4 h-4 text-cyan-500" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold">{tOr('map.continental_flows_title', 'Animated Continental Flows & Corridors')}</div>
                    <div className="text-2xs text-zinc-500 dark:text-zinc-400 truncate">
                      {tOr('map.continental_flows_sub', 'Subsea fiber optics, power pool interconnects & metropolitan pulse nodes')}
                    </div>
                  </div>
                </div>
                <span className={`text-2xs font-mono font-bold ml-3 shrink-0 ${
                  showThematicOverlays ? 'text-cyan-700 dark:text-cyan-400' : 'text-zinc-400'
                }`}>
                  {showThematicOverlays ? tOr('map.on_label', 'ON') : tOr('map.off_label', 'OFF')}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Column 1: Admin-1 Subdivisions Inspector */}
        {(unifiedDeckTab === 'both' || unifiedDeckTab === 'inspector') && (
          <DeckInspectorTab
            admin1SearchQuery={admin1SearchQuery}
            setAdmin1SearchQuery={setAdmin1SearchQuery}
            selectedEntityId={selectedEntityId}
            filteredAdmin1List={filteredAdmin1List}
            selectedAdmin1={selectedAdmin1}
            hoveredAdmin1={hoveredAdmin1}
            setHoveredAdmin1={setHoveredAdmin1}
            setHoveredEntityId={setHoveredEntityId}
            handleAdmin1Focus={handleAdmin1Focus}
          />
        )}

        {/* Column 2: Thematic Layer Deck */}
        {(unifiedDeckTab === 'both' || unifiedDeckTab === 'deck') && (
          <DeckLayersTab
            handleSetAllLayers={handleSetAllLayers}
            setShowPowerPlants={setShowPowerPlants}
            setShowProtectedAreas={setShowProtectedAreas}
            thematicDeckItems={thematicDeckItems}
            layerVisibility={layerVisibility}
            handleToggleLayer={handleToggleLayer}
            setIsCatalogueModalOpen={setIsCatalogueModalOpen}
            onCloseDeck={() => {
              setIsUnifiedDeckOpen(false);
              setIsAdmin1InspectorOpen(false);
            }}
          />
        )}
      </div>
    </m.aside>
  );
};

export default CartographicIntelligenceDeckPanel;
