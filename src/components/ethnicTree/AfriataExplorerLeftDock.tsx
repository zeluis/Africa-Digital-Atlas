import React, { useEffect, useRef } from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  GripHorizontal,
  Compass,
  Upload,
  Minimize2,
  Maximize2,
  X,
  Globe,
  Search,
  Languages,
  RotateCcw,
  ChevronRight,
  Sparkles,
  Dna,
  Landmark,
} from 'lucide-react';
import { AtlasSelect } from '../common/AtlasSelect';
import { AFRIATA_COUNTRY_CONDUITS, AfriataCountryConduit } from '../../data/afriataMasterTreeData';
import { AFRIATA_REGIONS } from '../../data/afriataSourceData';
import { HISTORICAL_REGION_COUNTRY_MAP, SelectedEntityData } from './afriataExplorerMaps';

export interface SearchIndexEntry {
  id: string;
  name: string;
  type: 'country' | 'ethnic' | 'region' | 'admin1';
  region: string;
  country?: string;
  languages?: string;
  x?: number;
  y?: number;
}

export interface AfriataExplorerLeftDockProps {
  isUnifiedPanelOpen: boolean;
  isUnifiedPanelMinimized: boolean;
  setIsUnifiedPanelOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setIsUnifiedPanelMinimized: React.Dispatch<React.SetStateAction<boolean>>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  showUnGeoScheme: boolean;
  setShowUnGeoScheme: React.Dispatch<React.SetStateAction<boolean>>;
  searchQuery: string;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  isSearchDropdownOpen: boolean;
  setIsSearchDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  searchResults: SearchIndexEntry[];
  selectedRegion: string;
  setSelectedRegion: React.Dispatch<React.SetStateAction<string>>;
  selectedCountry: string;
  setSelectedCountry: React.Dispatch<React.SetStateAction<string>>;
  availableCountries: AfriataCountryConduit[];
  selectedLinguisticFamily: string;
  setSelectedLinguisticFamily: React.Dispatch<React.SetStateAction<string>>;
  majorLinguisticFamilies: string[];
  linguisticFilteredGroups: SearchIndexEntry[];
  activeTastLayer: 'all' | 'first' | 'second' | 'third';
  setActiveTastLayer: React.Dispatch<React.SetStateAction<'all' | 'first' | 'second' | 'third'>>;
  silhouetteGlowEnabled: boolean;
  setSilhouetteGlowEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  isTerritoryAlignmentEnabled: boolean;
  setIsTerritoryAlignmentEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  selectedEntity: SelectedEntityData | null;
  setSelectedEntity: React.Dispatch<React.SetStateAction<SelectedEntityData | null>>;
  zoomToCountryRegion: (countryName: string, fallback?: { x: number; y: number }) => void;
  panToCoordinates: (x: number, y: number, zoom?: number, options?: { xOffset?: number }) => void;
  fitView: () => void;
  handleClearFocus: () => void;
  resetTerritoryDisplacements: () => void;
  alignCountryGeometryUnderLabel: (countryName: string) => void;
  onNavigateToLanguages?: () => void;
  onNavigateToMolecular?: () => void;
  onNavigateToFoundations?: () => void;
  onSelectReport?: (reportId: string) => void;
}

export const AfriataExplorerLeftDock: React.FC<AfriataExplorerLeftDockProps> = ({
  isUnifiedPanelOpen,
  isUnifiedPanelMinimized,
  setIsUnifiedPanelOpen,
  setIsUnifiedPanelMinimized,
  fileInputRef,
  onFileUpload,
  showUnGeoScheme,
  setShowUnGeoScheme,
  searchQuery,
  setSearchQuery,
  isSearchDropdownOpen,
  setIsSearchDropdownOpen,
  searchResults,
  selectedRegion,
  setSelectedRegion,
  selectedCountry,
  setSelectedCountry,
  availableCountries,
  selectedLinguisticFamily,
  setSelectedLinguisticFamily,
  majorLinguisticFamilies,
  linguisticFilteredGroups,
  activeTastLayer,
  setActiveTastLayer,
  silhouetteGlowEnabled,
  setSilhouetteGlowEnabled,
  isTerritoryAlignmentEnabled,
  setIsTerritoryAlignmentEnabled,
  selectedEntity,
  setSelectedEntity,
  zoomToCountryRegion,
  panToCoordinates,
  fitView,
  handleClearFocus,
  resetTerritoryDisplacements,
  alignCountryGeometryUnderLabel,
  onNavigateToLanguages,
  onNavigateToMolecular,
  onNavigateToFoundations,
  onSelectReport,
}) => {
  const alignTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (alignTimerRef.current !== null) {
        window.clearTimeout(alignTimerRef.current);
      }
    };
  }, []);

  return (
    <AnimatePresence>
      {isUnifiedPanelOpen && (
        <m.div
          key="unified-geography-search-dock"
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -8 }}
          transition={{ type: 'spring', damping: 27, stiffness: 330 }}
          className={`fixed top-[132px] sm:top-[136px] left-1/2 -translate-x-1/2 z-40 rounded-3xl bg-parchment-cream dark:bg-parchment-dark border border-parchment-border dark:border-parchment-border-dark shadow-[0_16px_50px_rgba(75,55,35,0.18)] dark:shadow-[0_16px_50px_rgba(0,0,0,0.6)] overflow-hidden transition-all duration-200 ${
            isUnifiedPanelMinimized
              ? 'w-auto max-w-xs p-3 flex items-center gap-3'
              : 'w-80 sm:w-88 max-h-[calc(100vh-140px)] flex flex-col'
          }`}
          id="unified-geography-search-dock"
        >
          {isUnifiedPanelMinimized ? (
            <div className="flex items-center justify-between w-full gap-3 select-none">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-ochre-deep motion-safe:animate-pulse shrink-0" />
                <div className="text-xs font-serif font-bold text-ink-warm dark:text-ink-warm-light">
                  Afriata
                </div>
                <span className="text-3xs text-bronze-dark dark:text-bronze-light">· SVG Info</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsUnifiedPanelMinimized(false)}
                  aria-label="Maximize search and focus panel"
                  className="p-1.5 rounded-lg text-bronze-dark dark:text-bronze-light hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  title="Maximize panel"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-ochre-ink dark:text-amber-soft" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsUnifiedPanelOpen(false)}
                  aria-label="Close search and focus panel"
                  className="p-1.5 rounded-lg text-bronze-dark dark:text-bronze-light hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  title="Close panel"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-4 py-3 border-b border-parchment-border dark:border-parchment-border-dark cursor-grab active:cursor-grabbing select-none">
                <div className="flex items-center gap-2">
                  <GripHorizontal className="w-4 h-4 text-[#8C7C70] opacity-70" aria-hidden="true" />
                  <div className="w-7 h-7 rounded-xl bg-ochre/15 border border-ochre/40 text-ochre-ink dark:text-amber-soft grid place-items-center shrink-0">
                    <Compass className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-xs font-bold text-ink-warm dark:text-ink-warm-light leading-tight">Focus &amp; Tree Search</h2>
                    <p className="text-3xs text-bronze-dark dark:text-bronze-light">Sovereign Genealogical Navigator</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 no-drag">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".svg,image/svg+xml,.html,text/html"
                    className="hidden"
                    aria-label="Upload custom SVG or HTML file"
                    onChange={onFileUpload}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Upload custom SVG or HTML file"
                    className="p-1.5 rounded-lg text-bronze-dark dark:text-bronze-light hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    title="Upload custom SVG or HTML file"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsUnifiedPanelMinimized(true)}
                    aria-label="Minimize search panel to pill"
                    className="p-1.5 rounded-lg text-bronze-dark dark:text-bronze-light hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    title="Minimize panel to pill"
                  >
                    <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsUnifiedPanelOpen(false)}
                    aria-label="Close search panel"
                    className="p-1.5 rounded-lg text-bronze-dark dark:text-bronze-light hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    title="Close panel"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="px-4 py-2 bg-black/[0.02] dark:bg-white/[0.02] border-b border-parchment-border/70 dark:border-parchment-border-dark/70 flex items-center justify-between gap-2 text-3xs">
                <p className="text-bronze-dark dark:text-bronze-light font-medium truncate">
                  Afriata Vector Tree · Raw SVG (100% fidelity)
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowUnGeoScheme(prev => !prev);
                  }}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold transition-all cursor-pointer shrink-0 ${
                    showUnGeoScheme
                      ? 'bg-ochre/15 text-ochre-ink dark:text-amber-soft border border-ochre/35 hover:bg-ochre/25'
                      : 'bg-black/5 dark:bg-white/5 text-bronze-dark dark:text-bronze-light border border-parchment-border dark:border-parchment-border-dark'
                  }`}
                  title={showUnGeoScheme ? 'Hide Africa UN Geo Scheme continent layer' : 'Show Africa UN Geo Scheme continent layer'}
                >
                  <Globe className="w-3 h-3 text-ochre" />
                  <span>UN Geo: {showUnGeoScheme ? 'On' : 'Off'}</span>
                </button>
              </div>

              <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col no-drag">
                <div className="p-3.5 space-y-3 overflow-y-auto stable-gutter sleek-scrollbar-amber flex-1 pb-10">
                  <div className="relative">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-parchment-border dark:border-parchment-border-dark text-xs">
                      <Search className="w-3.5 h-3.5 text-[#8C7C70] shrink-0" />
                      <input
                        type="text"
                        value={searchQuery}
                        onFocus={() => setIsSearchDropdownOpen(true)}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setIsSearchDropdownOpen(true);
                        }}
                        placeholder="Search nation, ethnic node, region..."
                        aria-label="Search nations, ethnic lineages, or regions"
                        className="w-full bg-transparent outline-none text-ink-warm dark:text-ink-warm-light placeholder-[#8C7C70] text-xs"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setIsSearchDropdownOpen(false);
                          }}
                          aria-label="Clear search query"
                          className="p-0.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-bronze-dark dark:text-bronze-light cursor-pointer"
                          title="Clear search"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    {isSearchDropdownOpen && searchResults.length > 0 && (
                      <div className="relative mt-1.5 rounded-xl bg-parchment-cream dark:bg-parchment-dark border border-parchment-border dark:border-parchment-border-dark shadow-lg overflow-hidden">
                        <div className="max-h-44 overflow-y-auto stable-gutter sleek-scrollbar-amber divide-y divide-parchment-border/50 dark:divide-parchment-border-dark/50 pb-3">
                          {searchResults.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                if (item.type === 'country') {
                                  setSelectedCountry(item.name);
                                  const conduit = AFRIATA_COUNTRY_CONDUITS.find(c => c.name === item.name);
                                  if (conduit) {
                                    setSelectedRegion(conduit.region);
                                    setSelectedEntity({
                                      id: conduit.id,
                                      name: conduit.name,
                                      type: 'country',
                                      country: conduit.name,
                                      region: conduit.region,
                                      tastVolumeShare: conduit.tastVolumeShare,
                                      color: conduit.color,
                                      coords: { x: conduit.labelX, y: conduit.labelY, r: 16 }
                                    });
                                  }
                                  zoomToCountryRegion(item.name, item.x && item.y ? { x: item.x, y: item.y } : undefined);
                                } else if (item.type === 'ethnic') {
                                  if (item.country) {
                                    setSelectedCountry(item.country);
                                    zoomToCountryRegion(item.country, item.x && item.y ? { x: item.x, y: item.y } : undefined);
                                  } else if (item.x && item.y) {
                                    panToCoordinates(item.x, item.y, 2.4, { xOffset: 380 });
                                  }
                                  setSelectedEntity({
                                    id: item.id,
                                    name: item.name,
                                    type: 'ethnic',
                                    country: item.country,
                                    region: item.region,
                                    coords: item.x && item.y ? { x: item.x, y: item.y, r: 12 } : undefined
                                  });
                                } else if (item.type === 'admin1') {
                                  if (item.country) {
                                    setSelectedCountry(item.country);
                                    zoomToCountryRegion(item.country, item.x && item.y ? { x: item.x, y: item.y } : undefined);
                                  } else if (item.x && item.y) {
                                    panToCoordinates(item.x, item.y, 2.4, { xOffset: 380 });
                                  }
                                  setSelectedEntity({
                                    id: item.id,
                                    name: item.name,
                                    type: 'quant',
                                    country: item.country,
                                    region: item.region,
                                    description: `First-level administrative subdivision (Admin-1) of ${item.country || 'Africa'}.`,
                                    coords: item.x && item.y ? { x: item.x, y: item.y, r: 14 } : undefined
                                  });
                                } else {
                                  setSelectedRegion(item.name);
                                }
                                setSearchQuery(item.name);
                                setIsSearchDropdownOpen(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs hover:bg-ochre/10 transition-colors flex items-center justify-between cursor-pointer"
                            >
                              <div className="truncate pr-2">
                                <p className="font-semibold text-ink-warm dark:text-ink-warm-light truncate">{item.name}</p>
                                <p className="text-3xs text-bronze-dark dark:text-bronze-light">
                                  {item.type === 'ethnic' ? `${item.country} • ${item.region}` : item.region}
                                </p>
                              </div>
                              <span className="text-4xs px-1.5 py-0.5 rounded uppercase font-bold text-ochre-ink dark:text-amber-soft bg-ochre/10 shrink-0">
                                {item.type}
                              </span>
                            </button>
                          ))}
                        </div>
                        <div
                          className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-parchment-cream dark:from-parchment-dark to-transparent pointer-events-none z-10"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                  </div>

                  {/* Region Filter Selector */}
                  <div className="space-y-1">
                    <label className="text-3xs uppercase font-bold tracking-wider text-bronze-dark dark:text-bronze-light">
                      UN Geoscheme Region
                    </label>
                    <AtlasSelect
                      aria-label="Filter lineages by UN Geoscheme region"
                      value={selectedRegion}
                      onChange={(e) => {
                        const reg = e.target.value;
                        setSelectedRegion(reg);
                        setSelectedCountry('All');
                        if (reg !== 'All') {
                          const historicalCountryIds = HISTORICAL_REGION_COUNTRY_MAP[reg];
                          if (historicalCountryIds && historicalCountryIds.length > 0) {
                            const firstHistConduit = AFRIATA_COUNTRY_CONDUITS.find(c => historicalCountryIds.includes(c.id));
                            if (firstHistConduit) {
                              panToCoordinates(firstHistConduit.labelX, firstHistConduit.labelY, 1.6);
                            }
                          } else {
                            const firstConduit = AFRIATA_COUNTRY_CONDUITS.find(c => c.region === reg);
                            if (firstConduit) {
                              panToCoordinates(firstConduit.labelX, firstConduit.labelY, 1.6);
                            }
                          }
                        } else {
                          fitView();
                        }
                      }}
                      accent="amber"
                      size="sm"
                      className="w-full font-medium"
                    >
                      <option value="All">All Sovereign Regions</option>
                      {AFRIATA_REGIONS.map(r => (
                        <option key={r.value} value={r.label}>{r.label}</option>
                      ))}
                    </AtlasSelect>
                  </div>

                  {/* Country Conduit Selector */}
                  <div className="space-y-1">
                    <label className="text-3xs uppercase font-bold tracking-wider text-bronze-dark dark:text-bronze-light">
                      Nation / Conduit ({availableCountries.length})
                    </label>
                    <AtlasSelect
                      aria-label="Select sovereign nation conduit"
                      value={selectedCountry}
                      onChange={(e) => {
                        const countryName = e.target.value;
                        setSelectedCountry(countryName);
                        if (countryName !== 'All') {
                          const conduit = AFRIATA_COUNTRY_CONDUITS.find(c => c.name === countryName);
                          if (conduit) {
                            setSelectedRegion(conduit.region);
                            setSelectedEntity({
                              id: conduit.id,
                              name: conduit.name,
                              type: 'country',
                              country: conduit.name,
                              region: conduit.region,
                              tastVolumeShare: conduit.tastVolumeShare,
                              color: conduit.color,
                              coords: { x: conduit.labelX, y: conduit.labelY, r: 16 }
                            });
                            zoomToCountryRegion(countryName, { x: conduit.labelX, y: conduit.labelY });
                          }
                        }
                      }}
                      accent="amber"
                      size="sm"
                      className="w-full font-medium"
                    >
                      <option value="All">All Sovereign Nations</option>
                      {availableCountries.map(c => (
                        <option key={c.id} value={c.name}>{c.name} ({c.region})</option>
                      ))}
                    </AtlasSelect>
                  </div>

                  {/* Linguistic Phylum Selector */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-3xs uppercase font-bold tracking-wider text-bronze-dark dark:text-bronze-light flex items-center gap-1">
                        <Languages className="w-3 h-3 text-ochre" />
                        <span>Linguistic Phylum (Wikipedia)</span>
                      </label>
                      {selectedLinguisticFamily !== 'All' && (
                        <button
                          type="button"
                          onClick={() => setSelectedLinguisticFamily('All')}
                          className="text-3xs text-ochre-ink dark:text-amber-soft hover:underline cursor-pointer"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                    <AtlasSelect
                      aria-label="Filter lineages by linguistic phylum"
                      value={selectedLinguisticFamily}
                      onChange={(e) => {
                        setSelectedLinguisticFamily(e.target.value);
                      }}
                      accent="amber"
                      size="sm"
                      className="w-full font-medium"
                    >
                      {majorLinguisticFamilies.map(fam => (
                        <option key={fam} value={fam}>{fam}</option>
                      ))}
                    </AtlasSelect>
                  </div>

                  {/* Quick List for Selected Linguistic Phylum */}
                  {selectedLinguisticFamily !== 'All' && linguisticFilteredGroups.length > 0 && (
                    <div className="p-2.5 rounded-2xl bg-ochre/10 border border-ochre/25 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-3xs font-bold uppercase tracking-wider text-ochre-ink dark:text-amber-soft">
                          {selectedLinguisticFamily} Lineages ({linguisticFilteredGroups.length})
                        </span>
                        <span className="text-4xs text-bronze-dark dark:text-bronze-light">Tap to inspect</span>
                      </div>
                      <div className="relative overflow-hidden">
                        <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto stable-gutter sleek-scrollbar-amber pr-1 pb-3">
                          {linguisticFilteredGroups.slice(0, 15).map(item => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                if (item.x && item.y) {
                                  panToCoordinates(item.x, item.y, 2.5);
                                }
                                setSelectedEntity({
                                  id: item.id,
                                  name: item.name,
                                  type: 'ethnic',
                                  country: item.country,
                                  region: item.region,
                                  coords: item.x && item.y ? { x: item.x, y: item.y, r: 12 } : undefined
                                });
                              }}
                              className="px-2 py-0.5 rounded-full text-3xs bg-white dark:bg-ink-warm border border-ochre/30 hover:border-ochre text-ink-warm dark:text-ink-warm-light hover:text-ochre-ink dark:hover:text-amber-soft transition-colors cursor-pointer"
                            >
                              {item.name}
                            </button>
                          ))}
                        </div>
                        <div
                          className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-parchment-cream dark:from-parchment-dark to-transparent pointer-events-none z-10"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  )}

                  {/* Actions: Clear & Reset Buttons */}
                  <div
                    id="dock-footer-actions-container"
                    className="pt-2.5 border-t border-parchment-border dark:border-parchment-border-dark flex flex-col gap-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <button
                        id="dock-reset-view-btn"
                        type="button"
                        onClick={fitView}
                        className="flex-1 px-3 py-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer bg-[#FA8C58]/15 hover:bg-[#FA8C58]/25 text-ochre-ink dark:text-amber-soft border border-[#FA8C58]/40 shadow-xs hover:shadow-sm active:scale-95"
                        title="Reset zoom and center on origin"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-ochre" />
                        <span>Reset View</span>
                      </button>

                      <button
                        id="dock-clear-filters-btn"
                        type="button"
                        onClick={handleClearFocus}
                        className="flex-1 px-3 py-2 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer bg-[#C44536]/15 hover:bg-[#C44536]/25 text-[#9C2F22] dark:text-[#F89D93] border border-[#C44536]/40 shadow-xs hover:shadow-sm active:scale-95"
                        title="Clear all region and search filters"
                      >
                        <X className="w-3.5 h-3.5 text-[#BF4342]" />
                        <span>Clear Filters</span>
                      </button>
                    </div>

                    {onNavigateToLanguages && (
                      <button
                        id="dock-languages-page-link"
                        type="button"
                        onClick={onNavigateToLanguages}
                        className="w-full p-2.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-ochre/10 to-amber-500/10 hover:from-emerald-500/20 hover:via-ochre/20 hover:to-amber-500/20 border border-emerald-500/30 dark:border-emerald-500/40 text-ink-warm dark:text-ink-warm-light transition-all duration-200 cursor-pointer flex items-center justify-between group/dockLang shadow-xs hover:shadow-md active:scale-[0.99]"
                        title="Explore 2,000+ living languages across 6 major African linguistic phyla"
                      >
                        <div className="flex items-center gap-2.5 text-left">
                          <div className="w-7 h-7 rounded-xl bg-emerald-500/15 dark:bg-emerald-500/25 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover/dockLang:scale-110 transition-transform">
                            <Languages className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-2xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                              <span>African Languages Atlas</span>
                              <span className="text-3xs text-emerald-700 dark:text-emerald-400 font-mono font-semibold">
                                · 6 Phyla
                              </span>
                            </div>
                            <div className="text-3xs text-bronze-dark dark:text-bronze-light">
                              Explore 2,000+ living tongues &amp; soundscapes
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 group-hover/dockLang:translate-x-1 transition-transform" />
                      </button>
                    )}
                  </div>

                  {/* Focused Historical Cohorts & Research Links */}
                  <div className="pt-3 border-t border-parchment-border dark:border-parchment-border-dark space-y-3">
                    <div className="space-y-1.5">
                      <span className="text-3xs font-bold uppercase tracking-wider font-mono text-bronze-dark dark:text-bronze-light block">
                        TAST Historical Cohorts
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveTastLayer('all')}
                          className={`px-2 py-1 rounded-xl text-3xs font-semibold transition-all cursor-pointer text-center ${
                            activeTastLayer === 'all'
                              ? 'bg-plum-archive text-white shadow-xs'
                              : 'bg-plum-archive/15 hover:bg-plum-archive/25 text-plum-ink dark:text-plum-light border border-plum-archive/30'
                          }`}
                        >
                          All Cohorts
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTastLayer('first');
                            panToCoordinates(2011.6, 2397.0, 2.0);
                          }}
                          className={`px-2 py-1 rounded-xl text-3xs font-semibold transition-all cursor-pointer text-center truncate ${
                            activeTastLayer === 'first'
                              ? 'bg-[#4F7942] text-white shadow-xs'
                              : 'bg-[#4F7942]/15 hover:bg-[#4F7942]/25 text-[#3D6132] dark:text-[#B0DB9C] border border-[#4F7942]/30'
                          }`}
                          title="1st Cohort (1501-1600): 5.69M Captives (West Central Africa)"
                        >
                          1st: 5.69M (WCA)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTastLayer('second');
                            panToCoordinates(2110.1, 2085.3, 2.0);
                          }}
                          className={`px-2 py-1 rounded-xl text-3xs font-semibold transition-all cursor-pointer text-center truncate ${
                            activeTastLayer === 'second'
                              ? 'bg-[#A8491C] text-white shadow-xs'
                              : 'bg-[#D87040]/15 hover:bg-[#D87040]/25 text-ochre-ink dark:text-[#FFB594] border border-[#D87040]/30'
                          }`}
                          title="2nd Cohort (1601-1700): 4.80M Captives (Bights of Benin & Biafra)"
                        >
                          2nd: 4.80M (Bights)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTastLayer('third');
                            panToCoordinates(2045.5, 1950.1, 2.0);
                          }}
                          className={`px-2 py-1 rounded-xl text-3xs font-semibold transition-all cursor-pointer text-center truncate ${
                            activeTastLayer === 'third'
                              ? 'bg-[#8E5F10] text-white shadow-xs'
                              : 'bg-[#C68B29]/15 hover:bg-[#C68B29]/25 text-[#7A500B] dark:text-[#FCE19B] border border-[#C68B29]/30'
                          }`}
                          title="3rd Cohort (1701-1867): 2.02M Captives (Upper Guinea & Senegambia)"
                        >
                          3rd: 2.02M (Upper Guinea)
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-ochre" />
                        <span className="text-3xs font-medium text-ink-warm dark:text-ink-warm-light">
                          Silhouette Spotlight (Dims Tree)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSilhouetteGlowEnabled(prev => !prev)}
                        aria-pressed={silhouetteGlowEnabled}
                        className={`px-2 py-0.5 rounded-full text-4xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          silhouetteGlowEnabled
                            ? 'bg-ochre-deep text-white shadow-xs'
                            : 'bg-black/10 dark:bg-white/10 text-bronze-dark dark:text-bronze-light'
                        }`}
                      >
                        {silhouetteGlowEnabled ? 'Active' : 'Off'}
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5 text-ochre-ink dark:text-amber-soft" aria-hidden="true" />
                        <div>
                          <span className="block text-3xs font-medium text-ink-warm dark:text-ink-warm-light">
                            Align Territory Under Tree
                          </span>
                          <span className="block text-[8px] text-bronze-dark dark:text-bronze-light">
                            Centers country polygon under lineage label on zoom
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !isTerritoryAlignmentEnabled;
                          setIsTerritoryAlignmentEnabled(next);
                          if (alignTimerRef.current !== null) {
                            window.clearTimeout(alignTimerRef.current);
                            alignTimerRef.current = null;
                          }
                          if (!next) {
                            resetTerritoryDisplacements();
                          } else if (selectedEntity?.country || (selectedEntity && selectedEntity.type === 'country')) {
                            const countryToAlign = selectedEntity.country || selectedEntity.name;
                            alignTimerRef.current = window.setTimeout(() => {
                              alignTimerRef.current = null;
                              alignCountryGeometryUnderLabel(countryToAlign);
                            }, 50);
                          }
                        }}
                        aria-pressed={isTerritoryAlignmentEnabled}
                        className={`px-2 py-0.5 rounded-full text-4xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          isTerritoryAlignmentEnabled
                            ? 'bg-ochre-deep text-white shadow-xs'
                            : 'bg-black/10 dark:bg-white/10 text-bronze-dark dark:text-bronze-light'
                        }`}
                      >
                        {isTerritoryAlignmentEnabled ? 'Active' : 'Off'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (onNavigateToMolecular) onNavigateToMolecular();
                          else if (onSelectReport) onSelectReport('molecular-legacies');
                        }}
                        className="p-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-left transition-all cursor-pointer flex items-center justify-between group/mono active:scale-98"
                        title="Open Molecular & Genetic Ancestry Report"
                      >
                        <div className="min-w-0 pr-1">
                          <span className="block text-3xs font-bold text-indigo-900 dark:text-indigo-200 group-hover/mono:text-indigo-600 truncate">
                            Molecular Report
                          </span>
                          <span className="block text-[8px] text-bronze-dark dark:text-bronze-mid truncate">
                            Genetics &amp; Diaspora
                          </span>
                        </div>
                        <Dna className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 group-hover/mono:translate-x-0.5 transition-transform" />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (onNavigateToFoundations) onNavigateToFoundations();
                          else if (onSelectReport) onSelectReport('african-development-foundations');
                        }}
                        className="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-left transition-all cursor-pointer flex items-center justify-between group/found active:scale-98"
                        title="Open African Development Master Foundations Report"
                      >
                        <div className="min-w-0 pr-1">
                          <span className="block text-3xs font-bold text-emerald-900 dark:text-emerald-200 group-hover/found:text-emerald-600 truncate">
                            Foundations Report
                          </span>
                          <span className="block text-[8px] text-bronze-dark dark:text-bronze-mid truncate">
                            Colonial Roots
                          </span>
                        </div>
                        <Landmark className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 group-hover/found:translate-x-0.5 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
                <div
                  className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-parchment-cream dark:from-parchment-dark to-transparent pointer-events-none z-10"
                  aria-hidden="true"
                />
              </div>
            </>
          )}
        </m.div>
      )}
    </AnimatePresence>
  );
};

export default AfriataExplorerLeftDock;
