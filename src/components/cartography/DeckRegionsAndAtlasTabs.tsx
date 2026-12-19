import React from 'react';
import {
  Compass,
  Database,
  Droplet,
  ExternalLink,
  Eye,
  EyeOff,
  Grid,
  Landmark,
  MapPin,
  Quote,
  SunMedium,
  Zap,
} from 'lucide-react';
import { AfricanRegion } from '../../data/types';
import { SUBREGION_PILL_DEFS } from '../InteractiveMapLegend';
import { triggerHaptic } from '../../utils/mobileHaptics';
import { atlasModalStore } from '../../stores/useAtlasModalStore';
import { useOptionalTranslation } from '../../i18n/LanguageContext';
import type { RegionalBlocOption } from '../CartographicIntelligenceDeckPanel';

export interface DeckRegionsTabProps {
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
}

export const DeckRegionsTab: React.FC<DeckRegionsTabProps> = ({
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
}) => {
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) =>
    i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact;
  return (
  <div
    role="tabpanel"
    id="deck-panel-regions"
    aria-labelledby="deck-tab-regions"
    className="p-4 space-y-5"
  >
    {/* UN M49 Sub-Regions */}
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
            {tOr('map.un_m49_macro_regions', 'UN M49 Macro-Regions')}
          </h4>
          <p className="text-2xs text-zinc-500 dark:text-zinc-400">
            {tOr('map.un_m49_hint', 'Click a region to focus & zoom, or toggle its eye icon to layer visibility.')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            handleShowAllRegions();
            handleResetZoom();
          }}
          className="text-2xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
        >
          {tOr('map.show_all_54', 'Show All 54')}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {SUBREGION_PILL_DEFS.map(pill => {
          const isAll = pill.id === 'All';
          const regionId = pill.id as AfricanRegion;
          const isVisible = isAll ? visibleRegions.size === 5 : visibleRegions.has(regionId);
          const isIsolated = !isAll && visibleRegions.size === 1 && visibleRegions.has(regionId);

          return (
            <div
              key={pill.id}
              onMouseEnter={() => {
                if (!isAll) setActiveRegionHover(regionId);
              }}
              onMouseLeave={() => {
                if (!isAll) setActiveRegionHover(null);
              }}
              className={`flex items-center justify-between p-2.5 rounded-xl border transition-all select-none ${
                (isAll && visibleRegions.size === 5) || isIsolated
                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 border-zinc-900 dark:border-white shadow-sm'
                  : isVisible
                    ? 'bg-white dark:bg-zinc-900/70 text-zinc-800 dark:text-zinc-200 border-zinc-200/90 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                    : 'bg-zinc-100/50 dark:bg-zinc-900/30 text-zinc-400 dark:text-zinc-500 border-zinc-200/50 dark:border-zinc-800/50 opacity-65'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  if (isAll) {
                    handleShowAllRegions();
                    handleResetZoom();
                  } else if (visibleRegions.size === 1 && visibleRegions.has(regionId)) {
                    handleShowAllRegions();
                    handleResetZoom();
                  } else {
                    handleIsolateRegion(regionId);
                    handleFocusRegion(regionId);
                  }
                }}
                className="flex items-center gap-2.5 flex-1 text-left cursor-pointer"
              >
                <svg
                  className={`w-2.5 h-2.5 shrink-0 transition-opacity ${
                    isAll || visibleRegions.has(regionId) ? 'opacity-100' : 'opacity-45'
                  }`}
                  viewBox="0 0 10 10"
                  aria-hidden="true"
                >
                  <circle cx="5" cy="5" r="5" fill={pill.color} />
                </svg>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{pill.fullName || pill.label}</div>
                  <div className={`text-3xs font-mono ${
                    (isAll && visibleRegions.size === 5) || isIsolated
                      ? 'text-zinc-300 dark:text-zinc-600'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}>
                    {pill.count} {tOr('map.sovereign_states', 'sovereign states')}
                  </div>
                </div>
              </button>

              {!isAll && (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    handleToggleRegion(regionId);
                  }}
                  className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  title={isVisible ? `Hide ${pill.label}` : `Show ${pill.label}`}
                  aria-label={isVisible ? `Hide ${pill.label}` : `Show ${pill.label}`}
                >
                  {isVisible ? (
                    <Eye className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>

    {/* Regional Economic Blocs */}
    <div className="space-y-2.5 pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
            {tOr('map.recs_heading', 'Regional Economic Communities (RECs)')}
          </h4>
          <p className="text-2xs text-zinc-500 dark:text-zinc-400">
            {tOr('map.recs_subtitle', 'Highlight member states across African Union trade blocs.')}
          </p>
        </div>
        {selectedBlocId !== 'ALL' && (
          <button
            type="button"
            onClick={() => setSelectedBlocId('ALL')}
            className="text-2xs font-mono font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
          >
            {tOr('map.clear_bloc', 'Clear Bloc')}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {regionalBlocs.map(bloc => {
          const isSelected = selectedBlocId === bloc.id;
          return (
            <button
              key={bloc.id}
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setSelectedBlocId(bloc.id);
              }}
              className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-zinc-50/80 dark:bg-zinc-900/60 text-zinc-800 dark:text-zinc-200 border-zinc-200/80 dark:border-zinc-800 hover:border-emerald-500/40'
              }`}
            >
              <div className="min-w-0 pr-2">
                <div className="text-xs font-bold truncate">{bloc.shortName}</div>
                <div className={`text-3xs truncate ${isSelected ? 'text-emerald-100' : 'text-zinc-500 dark:text-zinc-400'}`}>
                  {bloc.name}
                </div>
              </div>
              <span className={`text-2xs font-mono font-bold shrink-0 ${
                isSelected ? 'text-white' : 'text-zinc-500 dark:text-zinc-400'
              }`}>
                {bloc.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  </div>
  );
};

export interface DeckAtlasTabProps {
  isFinalMode: boolean;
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
}

export const DeckAtlasTab: React.FC<DeckAtlasTabProps> = ({
  isFinalMode,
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
}) => {
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) =>
    i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact;
  return (
  <div
    role="tabpanel"
    id="deck-panel-atlas"
    aria-labelledby="deck-tab-atlas"
    className="p-4 space-y-5"
  >
    {/* Boundaries, Heritage & Minerals */}
    <div className="space-y-2.5">
      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
        {tOr('map.topology_heritage_heading', 'Sovereign Topology, Heritage & Resources')}
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {isFinalMode && (
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              handleToggleUnescoSites();
            }}
            className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              showUnescoSites
                ? 'bg-amber-500/12 border-amber-500/40 text-zinc-900 dark:text-zinc-100'
                : 'bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Landmark className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">{tOr('map.unesco_sites_title', 'UNESCO Heritage Sites')}</div>
                <div className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">
                  {unescoSitesCount} {tOr('map.inscribed_properties', 'inscribed properties')}
                </div>
              </div>
            </div>
            <span className={`text-3xs font-mono font-bold ${showUnescoSites ? 'text-amber-700 dark:text-amber-400' : 'text-zinc-400'}`}>
              {showUnescoSites ? tOr('map.on_label', 'ON') : tOr('map.off_label', 'OFF')}
            </span>
          </button>
        )}

        {isFinalMode && (
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setShowAdmin1Borders(prev => !prev);
            }}
            className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              showAdmin1Borders
                ? 'bg-emerald-500/12 border-emerald-500/40 text-zinc-900 dark:text-zinc-100'
                : 'bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">{tOr('map.admin1_subdivisions', 'Admin-1 Subdivisions')}</div>
                <div className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">
                  {tOr('map.internal_boundaries_count', '1,017 internal boundaries')}
                </div>
              </div>
            </div>
            <span className={`text-3xs font-mono font-bold ${showAdmin1Borders ? 'text-emerald-700 dark:text-emerald-400' : 'text-zinc-400'}`}>
              {showAdmin1Borders ? tOr('map.on_label', 'ON') : tOr('map.off_label', 'OFF')}
            </span>
          </button>
        )}

        {isFinalMode && (
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              handleToggleCriticalMinerals();
            }}
            className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              showCriticalMinerals
                ? 'bg-emerald-500/12 border-emerald-500/40 text-zinc-900 dark:text-zinc-100'
                : 'bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">{tOr('map.critical_minerals_title', 'Critical Minerals Layer')}</div>
                <div className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">
                  {tOr('map.critical_minerals_sub', 'Strategic beneficiation nodes')}
                </div>
              </div>
            </div>
            <span className={`text-3xs font-mono font-bold ${showCriticalMinerals ? 'text-emerald-700 dark:text-emerald-400' : 'text-zinc-400'}`}>
              {showCriticalMinerals ? tOr('map.on_label', 'ON') : tOr('map.off_label', 'OFF')}
            </span>
          </button>
        )}
      </div>
    </div>

    {/* Cartographic Framing & Geodesy */}
    <div className="space-y-2.5 pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
        {tOr('map.grid_geodesy_heading', 'Cartographic Grid & Geodesy Overlays')}
      </h4>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setShowGraticuleAndCompass(prev => !prev)}
          className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
            showGraticuleAndCompass
              ? 'bg-sky-500/12 border-sky-500/40 text-zinc-900 dark:text-zinc-100'
              : 'bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
          }`}
        >
          <span className="flex items-center gap-2 text-xs font-bold">
            <Grid className="w-3.5 h-3.5 text-sky-500" />
            {tOr('map.graticule', 'Graticule')}
          </span>
          <span className="text-3xs font-mono font-bold">{showGraticuleAndCompass ? tOr('map.on_label', 'ON') : tOr('map.off_label', 'OFF')}</span>
        </button>

        {isFinalMode && (
          <button
            type="button"
            onClick={() => setShowCartouche(prev => !prev)}
            className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              showCartouche
                ? 'bg-emerald-500/12 border-emerald-500/40 text-zinc-900 dark:text-zinc-100'
                : 'bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <span className="flex items-center gap-2 text-xs font-bold">
              <Compass className="w-3.5 h-3.5 text-emerald-500" />
              {tOr('map.cartouche_overlay', 'Cartouche Overlay')}
            </span>
            <span className="text-3xs font-mono font-bold">{showCartouche ? tOr('map.on_label', 'ON') : tOr('map.off_label', 'OFF')}</span>
          </button>
        )}

        {isFinalMode && (
          <button
            type="button"
            onClick={() => setShowItcz(prev => !prev)}
            className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              showItcz
                ? 'bg-cyan-500/12 border-cyan-500/40 text-zinc-900 dark:text-zinc-100'
                : 'bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <span className="flex items-center gap-2 text-xs font-bold">
              <Droplet className="w-3.5 h-3.5 text-cyan-500" />
              {tOr('map.itcz_monsoon', 'ITCZ Monsoon')}
            </span>
            <span className="text-3xs font-mono font-bold">{showItcz ? tOr('map.on_label', 'ON') : tOr('map.off_label', 'OFF')}</span>
          </button>
        )}

        {isFinalMode && (
          <button
            type="button"
            onClick={() => setShowSolarTerminator(prev => !prev)}
            className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
              showSolarTerminator
                ? 'bg-amber-500/12 border-amber-500/40 text-zinc-900 dark:text-zinc-100'
                : 'bg-zinc-50/70 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
            }`}
          >
            <span className="flex items-center gap-2 text-xs font-bold">
              <SunMedium className="w-3.5 h-3.5 text-amber-500" />
              {tOr('map.solar_terminator', 'Solar Terminator')}
            </span>
            <span className="text-3xs font-mono font-bold">{showSolarTerminator ? tOr('map.on_label', 'ON') : tOr('map.off_label', 'OFF')}</span>
          </button>
        )}
      </div>
    </div>

    {/* Catalogues, Colophon & Academic Citation */}
    <div className="space-y-2.5 pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
        {tOr('map.registries_colophon_heading', 'Registries, Colophon & Citation')}
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setIsCatalogueModalOpen(true)}
          className="flex items-center gap-2 p-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-900 dark:text-cyan-200 border border-cyan-500/30 text-left transition-all cursor-pointer"
        >
          <Database className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">{tOr('map.akp_registry', 'AKP Registry')}</div>
            <div className="text-3xs opacity-75 truncate">{tOr('map.dataset_index_241', '241-Dataset Index')}</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => atlasModalStore.openColophon()}
          className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-500/30 text-left transition-all cursor-pointer"
        >
          <Compass className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">{tOr('quality.colophon', 'Colophon')}</div>
            <div className="text-3xs opacity-75 truncate">{tOr('map.geodesy_specs', 'Geodesy & Specs')}</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            atlasModalStore.openAcademicExport({
              title: 'Africa Data Atlas & Cartographic Observatory',
              sourceContext: 'High-Precision Continental Vector Cartography (5,796 × 5,867 Grid)',
            })
          }
          className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-500/30 text-left transition-all cursor-pointer"
        >
          <Quote className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">{tOr('quality.cite_doi', 'Cite (DOI)')}</div>
            <div className="text-3xs opacity-75 truncate">BibTeX · CFF · RIS</div>
          </div>
        </button>
      </div>

      {onNavigateToHeritage && (
        <button
          type="button"
          onClick={() => onNavigateToHeritage(18)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-900 hover:bg-amber-50 dark:hover:bg-amber-950/30 border border-stone-200/80 dark:border-stone-800 text-xs font-semibold text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
        >
          <span>{tOr('map.open_unesco_archive', 'Open Full UNESCO World Heritage Archive')}</span>
          <ExternalLink className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
        </button>
      )}
    </div>
  </div>
  );
};

export const DeckRegionsAndAtlasTabs = { DeckRegionsTab, DeckAtlasTab };
export default DeckRegionsAndAtlasTabs;
