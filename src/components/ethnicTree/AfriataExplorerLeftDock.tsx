import React from 'react';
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
} from 'lucide-react';
import { AtlasSelect } from '../common/AtlasSelect';
import { AFRIATA_COUNTRY_CONDUITS, AfriataCountryConduit } from '../../data/afriataMasterTreeData';
import { AFRIATA_REGIONS } from '../../data/afriataSourceData';
import { HISTORICAL_REGION_COUNTRY_MAP, SelectedEntityData } from './afriataExplorerMaps';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import { ExplorerDockCohortsPanel } from './ExplorerDockCohortsPanel';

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
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const ed = (k: string, f?: string) => _er(`ethnic_tree.${k}`, f);

  return (
    <AnimatePresence>
      {isUnifiedPanelOpen && (
        <m.div
          key="unified-geography-search-dock"
          initial={{ opacity: 0, scale: 0.95, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -8 }}
          transition={{ type: 'spring', damping: 27, stiffness: 330 }}
          className={`absolute top-3.5 left-3.5 z-40 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-2xl overflow-hidden transition-all duration-200 ${
            isUnifiedPanelMinimized
              ? 'w-auto max-w-xs p-2.5 flex items-center gap-3'
              : 'w-80 sm:w-88 max-w-[calc(100vw-28px)] max-h-[calc(100%-28px)] flex flex-col'
          }`}
          id="unified-geography-search-dock"
        >
          {isUnifiedPanelMinimized ? (
            <div className="flex items-center justify-between w-full gap-3 select-none">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-amber-600 motion-safe:animate-pulse shrink-0" />
                <div className="text-xs font-serif font-bold text-stone-900 dark:text-stone-100">
                  Afriata
                </div>
                <span className="text-3xs font-mono text-stone-600 dark:text-stone-400">· {ed('dock_svg_tag')}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsUnifiedPanelMinimized(false)}
                  aria-label={ed('dock_max_aria')}
                  className="p-1.5 rounded-lg text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                  title={ed('dock_max_title')}
                >
                  <Maximize2 className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsUnifiedPanelOpen(false)}
                  aria-label={ed('dock_close_aria')}
                  className="p-1.5 rounded-lg text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                  title={ed('dock_close_title')}
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 dark:border-stone-800 bg-parchment/80 dark:bg-stone-950/80 select-none shrink-0">
                <div className="flex items-center gap-2">
                  <GripHorizontal className="w-4 h-4 text-stone-400 opacity-70" aria-hidden="true" />
                  <div className="w-7 h-7 rounded-xl bg-amber-900/10 dark:bg-amber-400/10 border border-amber-900/15 dark:border-amber-400/20 text-amber-800 dark:text-amber-400 grid place-items-center shrink-0">
                    <Compass className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-xs font-serif font-bold text-stone-900 dark:text-stone-100 leading-tight">{ed('dock_title')}</h2>
                    <p className="text-3xs font-mono text-stone-600 dark:text-stone-400">{ed('dock_subtitle')}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1 no-drag">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept=".svg,image/svg+xml,.html,text/html"
                    className="hidden"
                    aria-label={ed('dock_upload_aria')}
                    onChange={onFileUpload}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label={ed('dock_upload_aria')}
                    className="p-1.5 rounded-lg text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                    title={ed('dock_upload_aria')}
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsUnifiedPanelMinimized(true)}
                    aria-label={ed('dock_min_aria')}
                    className="p-1.5 rounded-lg text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                    title={ed('dock_min_title')}
                  >
                    <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsUnifiedPanelOpen(false)}
                    aria-label={ed('dock_close_aria')}
                    className="p-1.5 rounded-lg text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                    title={ed('dock_close_title')}
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="px-4 py-2 bg-stone-50 dark:bg-stone-800/50 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-2 text-3xs shrink-0">
                <p className="text-stone-600 dark:text-stone-400 font-mono font-medium truncate">
                  {ed('dock_fidelity')}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowUnGeoScheme(prev => !prev);
                  }}
                  className={`flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-mono font-bold transition-all cursor-pointer shrink-0 border ${
                    showUnGeoScheme
                      ? 'bg-amber-700 text-white border-amber-700 shadow-2xs'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700'
                  }`}
                  title={showUnGeoScheme ? ed('dock_un_geo_hide') : ed('dock_un_geo_show')}
                >
                  <Globe className="w-3 h-3" aria-hidden="true" />
                  <span>{ed('dock_un_geo_label').replace('{state}', showUnGeoScheme ? tOr('map.on_label', 'On') : tOr('map.off_label', 'Off'))}</span>
                </button>
              </div>

              <div className="relative flex-1 min-h-0 overflow-hidden flex flex-col no-drag">
                <div className="p-3.5 space-y-3 overflow-y-auto stable-gutter sleek-scrollbar-amber flex-1 pb-10">
                  <div className="relative">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700 text-xs focus-within:ring-2 focus-within:ring-amber-500 focus-within:border-amber-500">
                      <Search className="w-3.5 h-3.5 text-stone-500 shrink-0" aria-hidden="true" />
                      <input
                        type="text"
                        value={searchQuery}
                        onFocus={() => setIsSearchDropdownOpen(true)}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setIsSearchDropdownOpen(true);
                        }}
                        placeholder={ed('dock_search_ph')}
                        aria-label={ed('dock_search_aria')}
                        className="w-full bg-transparent outline-none text-stone-900 dark:text-stone-100 placeholder-stone-500 text-xs"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setIsSearchDropdownOpen(false);
                          }}
                          aria-label={ed('dock_clear_search_aria')}
                          className="p-0.5 rounded-full hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-600 dark:text-stone-400 cursor-pointer"
                          title={_er('cartography.clear_search')}
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {isSearchDropdownOpen && searchResults.length > 0 && (
                      <div className="relative mt-1.5 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 shadow-lg overflow-hidden">
                        <div className="max-h-44 overflow-y-auto stable-gutter sleek-scrollbar-amber divide-y divide-stone-200/70 dark:divide-stone-800 pb-3">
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
                                    description: ed('dock_admin1_desc').replace('{country}', item.country || 'Africa'),
                                    coords: item.x && item.y ? { x: item.x, y: item.y, r: 14 } : undefined
                                  });
                                } else {
                                  setSelectedRegion(item.name);
                                }
                                setSearchQuery(item.name);
                                setIsSearchDropdownOpen(false);
                              }}
                              className="w-full text-left px-3 py-2 text-xs hover:bg-amber-50 dark:hover:bg-stone-800 transition-colors flex items-center justify-between cursor-pointer"
                            >
                              <div className="truncate pr-2">
                                <p className="font-semibold text-stone-900 dark:text-stone-100 truncate">{item.name}</p>
                                <p className="text-3xs font-mono text-stone-600 dark:text-stone-400">
                                  {item.type === 'ethnic' ? `${item.country} • ${item.region}` : item.region}
                                </p>
                              </div>
                              <span className="text-4xs px-1.5 py-0.5 rounded uppercase font-mono font-bold text-amber-800 dark:text-amber-300 bg-amber-500/10 shrink-0">
                                {item.type}
                              </span>
                            </button>
                          ))}
                        </div>
                        <div
                          className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-white dark:from-stone-900 to-transparent pointer-events-none z-10"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                  </div>

                  {/* Region Filter Selector */}
                  <div className="space-y-1">
                    <label className="text-3xs uppercase font-mono font-bold tracking-wider text-stone-600 dark:text-stone-400">
                      {ed('dock_region_label')}
                    </label>
                    <AtlasSelect
                      aria-label={ed('dock_region_aria')}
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
                      <option value="All">{ed('dock_all_regions')}</option>
                      {AFRIATA_REGIONS.map(r => (
                        <option key={r.value} value={r.label}>{r.label}</option>
                      ))}
                    </AtlasSelect>
                  </div>

                  {/* Country Conduit Selector */}
                  <div className="space-y-1">
                    <label className="text-3xs uppercase font-mono font-bold tracking-wider text-stone-600 dark:text-stone-400">
                      {ed('dock_nation_label').replace('{count}', String(availableCountries.length))}
                    </label>
                    <AtlasSelect
                      aria-label={ed('dock_nation_aria')}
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
                      <option value="All">{ed('dock_all_nations')}</option>
                      {availableCountries.map(c => (
                        <option key={c.id} value={c.name}>{c.name} ({c.region})</option>
                      ))}
                    </AtlasSelect>
                  </div>

                  {/* Linguistic Phylum Selector */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-3xs uppercase font-mono font-bold tracking-wider text-stone-600 dark:text-stone-400 flex items-center gap-1">
                        <Languages className="w-3 h-3 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                        <span>{ed('dock_phylum_label')}</span>
                      </label>
                      {selectedLinguisticFamily !== 'All' && (
                        <button
                          type="button"
                          onClick={() => setSelectedLinguisticFamily('All')}
                          className="text-3xs font-mono font-bold text-amber-800 dark:text-amber-300 hover:underline cursor-pointer"
                        >
                          {tOr('cartography.tip_reset', 'Reset')}
                        </button>
                      )}
                    </div>
                    <AtlasSelect
                      aria-label={ed('dock_phylum_aria')}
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
                    <div className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-3xs font-mono font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                          {ed('dock_phylum_lineages').replace('{family}', selectedLinguisticFamily).replace('{count}', String(linguisticFilteredGroups.length))}
                        </span>
                        <span className="text-4xs text-stone-600 dark:text-stone-400">{ed('dock_tap_inspect')}</span>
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
                              className="px-2 py-0.5 rounded-lg text-3xs font-mono bg-stone-100 hover:bg-amber-100/80 dark:bg-stone-800 dark:hover:bg-amber-950/50 border border-stone-200 dark:border-stone-700 hover:border-amber-400/50 text-stone-800 dark:text-stone-200 hover:text-amber-900 dark:hover:text-amber-300 transition-colors cursor-pointer"
                            >
                              {item.name}
                            </button>
                          ))}
                        </div>
                        <div
                          className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-white dark:from-stone-900 to-transparent pointer-events-none z-10"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  )}

                  {/* Actions: Clear & Reset Buttons */}
                  <div
                    id="dock-footer-actions-container"
                    className="pt-2.5 border-t border-stone-200 dark:border-stone-800 flex flex-col gap-2.5"
                  >
                    <div className="flex items-center gap-2">
                      <button
                        id="dock-reset-view-btn"
                        type="button"
                        onClick={fitView}
                        className="flex-1 px-3 py-2 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer bg-amber-700 hover:bg-amber-800 text-white shadow-2xs active:scale-95"
                        title={ed('dock_reset_title')}
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{tOr('map.reset_view', 'Reset View')}</span>
                      </button>

                      <button
                        id="dock-clear-filters-btn"
                        type="button"
                        onClick={handleClearFocus}
                        className="flex-1 px-3 py-2 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 shadow-2xs active:scale-95"
                        title={ed('dock_clear_title')}
                      >
                        <X className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                        <span>{ed('dock_clear_filters', 'Clear Filters')}</span>
                      </button>
                    </div>

                    {onNavigateToLanguages && (
                      <button
                        id="dock-languages-page-link"
                        type="button"
                        onClick={onNavigateToLanguages}
                        className="w-full p-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/30 dark:border-emerald-500/40 text-stone-900 dark:text-stone-100 transition-all duration-200 cursor-pointer flex items-center justify-between group/dockLang shadow-2xs active:scale-[0.99]"
                        title={ed('dock_lang_title')}
                      >
                        <div className="flex items-center gap-2.5 text-left">
                          <div className="w-7 h-7 rounded-xl bg-emerald-500/15 dark:bg-emerald-500/25 border border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 group-hover/dockLang:scale-110 transition-transform">
                            <Languages className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div>
                            <div className="text-2xs font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1">
                              <span>{ed('dock_lang_heading')}</span>
                              <span className="text-3xs text-emerald-700 dark:text-emerald-400 font-mono font-semibold">
                                · {ed('dock_lang_phyla')}
                              </span>
                            </div>
                            <div className="text-3xs text-stone-600 dark:text-stone-400">
                              {ed('dock_lang_sub')}
                            </div>
                          </div>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 group-hover/dockLang:translate-x-1 transition-transform" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Focused Historical Cohorts & Research Links */}
                  <ExplorerDockCohortsPanel
                    activeTastLayer={activeTastLayer}
                    setActiveTastLayer={setActiveTastLayer}
                    silhouetteGlowEnabled={silhouetteGlowEnabled}
                    setSilhouetteGlowEnabled={setSilhouetteGlowEnabled}
                    isTerritoryAlignmentEnabled={isTerritoryAlignmentEnabled}
                    setIsTerritoryAlignmentEnabled={setIsTerritoryAlignmentEnabled}
                    selectedEntity={selectedEntity}
                    panToCoordinates={panToCoordinates}
                    resetTerritoryDisplacements={resetTerritoryDisplacements}
                    alignCountryGeometryUnderLabel={alignCountryGeometryUnderLabel}
                    onNavigateToMolecular={onNavigateToMolecular}
                    onNavigateToFoundations={onNavigateToFoundations}
                    onSelectReport={onSelectReport}
                    tOr={tOr}
                    ed={ed}
                  />
                </div>
                <div
                  className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white dark:from-stone-900 to-transparent pointer-events-none z-10"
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
