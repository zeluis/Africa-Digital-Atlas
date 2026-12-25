import React, { Suspense } from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Layers,
  Globe,
  Compass,
  MapPin,
  Download,
  Sparkles,
  Loader2,
  Grid,
  Zap,
  ChevronDown,
  SlidersHorizontal,
  FileImage,
  FileCode,
  Landmark,
  Activity,
  Star,
} from 'lucide-react';
import { atlasModalStore } from '../../stores/useAtlasModalStore';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { AfricaUnLogo } from '../AfricaUnLogo';
import { CartographicScaleBar } from '../cartography/CartographicScaleBar';
import { triggerHaptic } from '../../utils/mobileHaptics';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import { AfricanRegion } from '../../data/types';
import {
  AKP_CHOROPLETH_METRICS,
  AKP_CATEGORIES,
  AkpCategory,
  AkpMetricDef,
} from '../../data/akpDatasets';
import { METRIC_COLOR_PALETTES } from '../../data/akpThematicOverlays';
import { BivariateThresholds, BivariateCountryRow } from '../../data/bivariateConstants';

const BivariateMapTray = lazyWithRetry(() => import('../BivariateMapTray').then(m => ({ default: m.BivariateMapTray })), 'BivariateMapTray');
const ChoroplethTimelineScrubber = lazyWithRetry(() => import('../ChoroplethTimelineScrubber').then(m => ({ default: m.ChoroplethTimelineScrubber })), 'ChoroplethTimelineScrubber');

export type HeaderMapDisplayMode = 'authentic_palette' | 'un_geoscheme' | 'choropleth' | 'bivariate' | 'antique_parchment';

export interface AfricaMapHeaderToolbarProps {
  isFinalMode: boolean;
  mapMode: HeaderMapDisplayMode;
  onSelectMode: (mode: 'authentic' | 'choropleth' | 'schematic' | 'bivariate' | 'antique') => void;
  zoomLevel: number;
  setZoomLevel: React.Dispatch<React.SetStateAction<number>>;
  onResetZoom: () => void;
  geoCoordinatesHud: { lat: string; lon: string } | null;
  exportMenuRef: React.RefObject<HTMLDivElement | null>;
  isExportMenuOpen: boolean;
  setIsExportMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isExporting: boolean;
  isExportingSvg: boolean;
  exportSuccess: boolean;
  exportSvgSuccess: boolean;
  onDownloadPng: () => void;
  onDownloadSvg: () => void;
  isUnifiedDeckOpen: boolean;
  unifiedDeckTab: 'both' | 'regions' | 'atlas' | 'flows' | 'inspector' | 'deck';
  onToggleUnifiedDeck: (tab: 'regions' | 'atlas' | 'flows' | 'inspector' | 'deck') => void;
  selectedBlocId: string;
  setSelectedBlocId: React.Dispatch<React.SetStateAction<string>>;
  visibleRegions: Set<AfricanRegion>;
  atlasActiveCount: number;
  flowsPowerActiveCount: number;
  currentCountryAdmin1Length: number;
  thematicActiveCount: number;
  unescoSitesCount: number;
  onShowAllRegions: () => void;
  activeAkpCategory: AkpCategory;
  setActiveAkpCategory: React.Dispatch<React.SetStateAction<AkpCategory>>;
  activeMetric: string;
  setActiveMetric: (metric: string) => void;
  currentMetricDef: AkpMetricDef;
  choroplethYear: number;
  setChoroplethYear: React.Dispatch<React.SetStateAction<number>>;
  isPlayingChoroplethTimeline: boolean;
  setIsPlayingChoroplethTimeline: React.Dispatch<React.SetStateAction<boolean>>;
  continentalMean: number;
  modeledEntityIdsSize: number;
  totalMappedCount: number;
  selectedBivariatePresetId: string;
  setSelectedBivariatePresetId: React.Dispatch<React.SetStateAction<string>>;
  customBivariateVars: { varX: string; varY: string } | null;
  setCustomBivariateVars: React.Dispatch<React.SetStateAction<{ varX: string; varY: string } | null>>;
  hoveredBivariateCell: { x: number; y: number } | null;
  setHoveredBivariateCell: React.Dispatch<React.SetStateAction<{ x: number; y: number } | null>>;
  lockedBivariateCell: { x: number; y: number } | null;
  setLockedBivariateCell: React.Dispatch<React.SetStateAction<{ x: number; y: number } | null>>;
  bivariateData: {
    cellCounts: number[][];
    cutoffs: { x1: number; x2: number; y1: number; y2: number };
    pearsonR: number | null;
    sampleSize: number;
    countryRows: BivariateCountryRow[];
  };
  bivariateThresholds: BivariateThresholds;
  setBivariateThresholds: React.Dispatch<React.SetStateAction<BivariateThresholds>>;
  onOpenAnalyticsCorrelation?: (varX: string, varY: string) => void;
  liveOverrideCount?: number;
  savedCount?: number;
  showSavedOnly?: boolean;
  onToggleSavedOnly?: () => void;
  onResetSavedOnly?: () => void;
}

export const AfricaMapHeaderToolbar: React.FC<AfricaMapHeaderToolbarProps> = ({
  isFinalMode,
  mapMode,
  onSelectMode,
  zoomLevel,
  setZoomLevel,
  onResetZoom,
  geoCoordinatesHud,
  exportMenuRef,
  isExportMenuOpen,
  setIsExportMenuOpen,
  isExporting,
  isExportingSvg,
  exportSuccess,
  exportSvgSuccess,
  onDownloadPng,
  onDownloadSvg,
  isUnifiedDeckOpen,
  unifiedDeckTab,
  onToggleUnifiedDeck,
  selectedBlocId,
  setSelectedBlocId,
  visibleRegions,
  atlasActiveCount,
  flowsPowerActiveCount,
  currentCountryAdmin1Length,
  thematicActiveCount,
  unescoSitesCount,
  onShowAllRegions,
  activeAkpCategory,
  setActiveAkpCategory,
  activeMetric,
  setActiveMetric,
  currentMetricDef,
  choroplethYear,
  setChoroplethYear,
  isPlayingChoroplethTimeline,
  setIsPlayingChoroplethTimeline,
  continentalMean,
  modeledEntityIdsSize,
  totalMappedCount,
  selectedBivariatePresetId,
  setSelectedBivariatePresetId,
  customBivariateVars,
  setCustomBivariateVars,
  hoveredBivariateCell,
  setHoveredBivariateCell,
  lockedBivariateCell,
  setLockedBivariateCell,
  bivariateData,
  bivariateThresholds,
  setBivariateThresholds,
  onOpenAnalyticsCorrelation,
  liveOverrideCount = 0,
  savedCount = 0,
  showSavedOnly = false,
  onToggleSavedOnly,
  onResetSavedOnly,
}) => {
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');
  const mht = (k: string) => ed(`mht.${k}`);

  return (
    <div
      id="unified-africa-map-control-card"
      className="relative md:sticky md:top-16 z-30 rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white dark:bg-zinc-950 p-2 sm:p-2.5 shadow-sm space-y-2 transition-all"
    >
      {/* Row 1: Brand + Mode Switcher (Left) & Unified Scale HUD + Zoom + Export (Right) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <AfricaUnLogo
              variant="warm-tonal"
              fillOpacity={0.65}
              interactive={false}
              className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 text-amber-600/80 dark:text-amber-500/80 stroke-amber-700/80 dark:stroke-amber-400/80"
              strokeColor="currentColor"
              strokeWidth={1.4}
            />
            <div className="hidden sm:flex items-baseline gap-1.5">
              <h2 className="font-bold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100 tracking-tight leading-tight whitespace-nowrap">
                {tOr('map.heading', 'African Map')}
              </h2>
              <span className="text-3xs font-mono font-semibold text-zinc-500 dark:text-zinc-400">
                · {isFinalMode ? tOr('map.mode_authentic', 'Authentic') : mht('un_m49')}
              </span>
            </div>
          </div>

          <div
            role="radiogroup"
            aria-label={mht('mode_group_aria')}
            className="flex items-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-0.5 rounded-xl relative overflow-x-auto scrollbar-none max-w-full"
          >
            <button
              type="button"
              onClick={() => onSelectMode('authentic')}
              className={`relative px-2 py-1 rounded-lg text-2xs sm:text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 z-10 shrink-0 ${
                mapMode === 'authentic_palette'
                  ? 'text-white font-bold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title={mht('mode_auth_tip')}
            >
              {mapMode === 'authentic_palette' && (
                <m.div
                  layoutId="activeMapModeHighlight"
                  className="absolute inset-0 bg-emerald-700 rounded-lg shadow-xs -z-10"
                  transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.5 }}
                />
              )}
              <Sparkles className="w-3 h-3" />
              <span>{tOr('map.mode_authentic', 'Authentic')}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('antique')}
              className={`relative px-2 py-1 rounded-lg text-2xs sm:text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 z-10 shrink-0 ${
                mapMode === 'antique_parchment'
                  ? 'text-white font-bold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title={mht('mode_ant_tip')}
            >
              {mapMode === 'antique_parchment' && (
                <m.div
                  layoutId="activeMapModeHighlight"
                  className="absolute inset-0 bg-amber-800 rounded-lg shadow-xs -z-10"
                  transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.5 }}
                />
              )}
              <Compass className="w-3 h-3 text-amber-500" />
              <span>{tOr('map.mode_antique', 'Antique')}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('choropleth')}
              className={`relative px-2 py-1 rounded-lg text-2xs sm:text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 z-10 shrink-0 ${
                mapMode === 'choropleth'
                  ? 'text-white font-bold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title={mht('mode_choro_tip')}
            >
              {mapMode === 'choropleth' && (
                <m.div
                  layoutId="activeMapModeHighlight"
                  className="absolute inset-0 bg-cyan-700 rounded-lg shadow-xs -z-10"
                  transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.5 }}
                />
              )}
              <Layers className="w-3 h-3" />
              <span>{tOr('map.mode_choropleth', 'Choropleth')}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('bivariate')}
              className={`relative px-2 py-1 rounded-lg text-2xs sm:text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 z-10 shrink-0 ${
                mapMode === 'bivariate'
                  ? 'text-white font-bold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title={mht('mode_biv_tip')}
            >
              {mapMode === 'bivariate' && (
                <m.div
                  layoutId="activeMapModeHighlight"
                  className="absolute inset-0 bg-purple-600 rounded-lg shadow-xs -z-10"
                  transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.5 }}
                />
              )}
              <Grid className="w-3 h-3" />
              <span>{tOr('map.mode_bivariate', 'Bivariate')}</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectMode('schematic')}
              className={`relative px-2 py-1 rounded-lg text-2xs sm:text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1 z-10 shrink-0 ${
                mapMode === 'un_geoscheme'
                  ? 'text-white font-bold'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
              title={mht('mode_schem_tip')}
            >
              {mapMode === 'un_geoscheme' && (
                <m.div
                  layoutId="activeMapModeHighlight"
                  className="absolute inset-0 bg-amber-700 rounded-lg shadow-xs -z-10"
                  transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.5 }}
                />
              )}
              <Compass className="w-3 h-3" />
              <span>{tOr('map.mode_schematic', 'Schematic')}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-auto">
          <CartographicScaleBar
            variant="inline"
            showZoom={false}
            zoomLevel={zoomLevel}
            centerLat={geoCoordinatesHud ? parseFloat(geoCoordinatesHud.lat) * (geoCoordinatesHud.lat.includes('S') ? -1 : 1) : 4.5}
            centerLon={geoCoordinatesHud ? parseFloat(geoCoordinatesHud.lon) * (geoCoordinatesHud.lon.includes('W') ? -1 : 1) : 21.7}
            className="hidden md:inline-flex"
          />

          <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-0.5 rounded-xl shadow-2xs">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setZoomLevel(prev => Math.max(0.7, Number((prev - 0.25).toFixed(2))));
              }}
              className="p-1 rounded-lg hover:bg-white dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all cursor-pointer active-tactile"
              title={`${tOr('map.zoom_out', 'Zoom Out')} (–)`}
              aria-label={tOr('map.zoom_out', 'Zoom Out')}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-2xs font-mono font-bold text-zinc-700 dark:text-zinc-300 px-1.5 min-w-[2.75rem] text-center select-none tabular-nums">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setZoomLevel(prev => Math.min(4.0, Number((prev + 0.25).toFixed(2))));
              }}
              className="p-1 rounded-lg hover:bg-white dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 transition-all cursor-pointer active-tactile"
              title={`${tOr('map.zoom_in', 'Zoom In')} (+)`}
              aria-label={tOr('map.zoom_in', 'Zoom In')}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onResetZoom();
                }}
                className="p-1 ml-0.5 rounded-lg hover:bg-white dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-all cursor-pointer border-l border-zinc-200/70 dark:border-zinc-800 active-tactile"
                title={`${tOr('map.reset_view', 'Reset View')} (100%)`}
                aria-label={tOr('map.reset_view', 'Reset View')}
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>

            <div className="relative" ref={exportMenuRef}>
              <button
                type="button"
                onClick={() => setIsExportMenuOpen(prev => !prev)}
                disabled={isExporting || isExportingSvg}
                className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 text-2xs font-semibold transition-all shadow-xs cursor-pointer active:scale-95 disabled:opacity-50"
                title={mht('export_tip')}
              >
                {isExporting || isExportingSvg ? (
                  <Loader2 className="w-3 h-3 motion-safe:animate-spin" />
                ) : (
                  <Download className="w-3 h-3" />
                )}
                <span>{exportSuccess || exportSvgSuccess ? tOr('map.exported', 'Exported!') : tOr('map.export', 'Export')}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {isExportMenuOpen && (
                <div className="absolute right-0 top-full mt-1 z-50 w-48 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150">
                  <button
                    type="button"
                    onClick={() => {
                      setIsExportMenuOpen(false);
                      onDownloadPng();
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <FileImage className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      {tOr('map.export_png', 'PNG Image (2x HD)')}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsExportMenuOpen(false);
                      onDownloadSvg();
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                      {tOr('map.export_svg', 'Scalable SVG Vector')}
                    </span>
                  </button>
                </div>
              )}
          </div>
        </div>
      </div>

      {/* Row 2: Unified Segmented Deck Triggers */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-zinc-200/70 dark:border-zinc-800/70">
        <div
          role="toolbar"
          aria-label={mht('controls_aria')}
          className="flex items-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 p-0.5 rounded-xl shadow-2xs gap-0.5 overflow-x-auto scrollbar-none max-w-full relative"
        >
          <button
            id="btn-toggle-regions-blocs-header"
            type="button"
            onClick={() => onToggleUnifiedDeck('regions')}
            aria-expanded={isUnifiedDeckOpen && unifiedDeckTab === 'regions'}
            className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-2xs font-semibold transition-colors cursor-pointer shrink-0 z-10 ${
              isUnifiedDeckOpen && unifiedDeckTab === 'regions'
                ? 'text-white font-bold'
                : 'text-zinc-700 dark:text-zinc-300 hover:bg-white/80 dark:hover:bg-zinc-800/80'
            }`}
            title={mht('deck_reg_tip')}
          >
            {isUnifiedDeckOpen && unifiedDeckTab === 'regions' && (
              <m.div
                layoutId="activeHeaderDeckTrigger"
                className="absolute inset-0 bg-zinc-900 dark:bg-emerald-600 rounded-lg shadow-xs -z-10"
                transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.5 }}
              />
            )}
            <Globe className={`w-3 h-3 ${isUnifiedDeckOpen && unifiedDeckTab === 'regions' ? 'text-emerald-300 dark:text-white' : 'text-emerald-600 dark:text-emerald-400'}`} />
            <span>{tOr('map.deck_regions_blocs', 'Regions & Blocs')}</span>
            <span className={`text-3xs font-mono font-bold tabular-nums ${
              isUnifiedDeckOpen && unifiedDeckTab === 'regions'
                ? 'text-emerald-200 dark:text-emerald-100'
                : 'text-zinc-700 dark:text-zinc-400'
            }`}>
              {selectedBlocId !== 'ALL'
                ? selectedBlocId
                : visibleRegions.size === 5
                  ? '54'
                  : visibleRegions.size === 1
                    ? Array.from(visibleRegions)[0].replace(' Africa', '')
                    : `${visibleRegions.size}/5`}
            </span>
          </button>

          <button
            id="btn-toggle-atlas-heritage-header"
            type="button"
            onClick={() => onToggleUnifiedDeck('atlas')}
            aria-expanded={isUnifiedDeckOpen && unifiedDeckTab === 'atlas'}
            className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-2xs font-semibold transition-colors cursor-pointer shrink-0 z-10 border-l border-zinc-200/70 dark:border-zinc-800 ${
              isUnifiedDeckOpen && unifiedDeckTab === 'atlas'
                ? 'text-white font-bold'
                : 'text-zinc-700 dark:text-zinc-300 hover:bg-white/80 dark:hover:bg-zinc-800/80'
            }`}
            title={mht('deck_atlas_tip')}
          >
            {isUnifiedDeckOpen && unifiedDeckTab === 'atlas' && (
              <m.div
                layoutId="activeHeaderDeckTrigger"
                className="absolute inset-0 bg-amber-700 dark:bg-amber-600 rounded-lg shadow-xs -z-10"
                transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.5 }}
              />
            )}
            <Landmark className={`w-3 h-3 ${isUnifiedDeckOpen && unifiedDeckTab === 'atlas' ? 'text-amber-200' : 'text-amber-600 dark:text-amber-400'}`} />
            <span>{tOr('map.deck_atlas_citations', 'Atlas & Citations')}</span>
            <span className={`text-3xs font-mono font-bold tabular-nums ${
              isUnifiedDeckOpen && unifiedDeckTab === 'atlas'
                ? 'text-amber-100'
                : 'text-zinc-700 dark:text-zinc-400'
            }`}>
              {atlasActiveCount}/7
            </span>
          </button>

          {isFinalMode && (
            <button
              id="btn-toggle-power-flows-header"
              type="button"
              onClick={() => onToggleUnifiedDeck('flows')}
              aria-expanded={isUnifiedDeckOpen && unifiedDeckTab === 'flows'}
              className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-2xs font-semibold transition-colors cursor-pointer shrink-0 z-10 border-l border-zinc-200/70 dark:border-zinc-800 ${
                isUnifiedDeckOpen && unifiedDeckTab === 'flows'
                  ? 'text-white font-bold'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-white/80 dark:hover:bg-zinc-800/80'
              }`}
              title={mht('deck_flows_tip')}
            >
              {isUnifiedDeckOpen && unifiedDeckTab === 'flows' && (
                <m.div
                  layoutId="activeHeaderDeckTrigger"
                  className="absolute inset-0 bg-teal-700 dark:bg-teal-600 rounded-lg shadow-xs -z-10"
                  transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.5 }}
                />
              )}
              <Zap className={`w-3 h-3 ${isUnifiedDeckOpen && unifiedDeckTab === 'flows' ? 'text-teal-200' : 'text-amber-500'}`} />
              <span>{tOr('map.deck_power_flows', 'Power & Flows')}</span>
              <span className={`text-3xs font-mono font-bold tabular-nums ${
                isUnifiedDeckOpen && unifiedDeckTab === 'flows'
                  ? 'text-teal-100'
                  : 'text-zinc-700 dark:text-zinc-400'
              }`}>
                {flowsPowerActiveCount}/3
              </span>
            </button>
          )}

          {isFinalMode && (
            <button
              id="btn-toggle-admin1-inspector-header"
              type="button"
              onClick={() => onToggleUnifiedDeck('inspector')}
              aria-expanded={isUnifiedDeckOpen && (unifiedDeckTab === 'inspector' || unifiedDeckTab === 'both')}
              className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-2xs font-semibold transition-colors cursor-pointer shrink-0 z-10 border-l border-zinc-200/70 dark:border-zinc-800 ${
                isUnifiedDeckOpen && (unifiedDeckTab === 'inspector' || unifiedDeckTab === 'both')
                  ? 'text-white font-bold'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-white/80 dark:hover:bg-zinc-800/80'
              }`}
              title={mht('deck_insp_tip')}
            >
              {isUnifiedDeckOpen && (unifiedDeckTab === 'inspector' || unifiedDeckTab === 'both') && (
                <m.div
                  layoutId="activeHeaderDeckTrigger"
                  className="absolute inset-0 bg-emerald-700 rounded-lg shadow-xs -z-10"
                  transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.5 }}
                />
              )}
              <MapPin className={`w-3 h-3 ${isUnifiedDeckOpen && (unifiedDeckTab === 'inspector' || unifiedDeckTab === 'both') ? 'text-emerald-100' : 'text-emerald-600 dark:text-emerald-400'}`} />
              <span>{tOr('map.deck_inspector', 'Inspector')}</span>
              <span className={`text-3xs font-mono font-bold tabular-nums ${
                isUnifiedDeckOpen && (unifiedDeckTab === 'inspector' || unifiedDeckTab === 'both')
                  ? 'text-emerald-100'
                  : 'text-zinc-700 dark:text-zinc-400'
              }`}>
                {currentCountryAdmin1Length > 0 ? `${currentCountryAdmin1Length}` : '1,017'}
              </span>
            </button>
          )}

          {isFinalMode && (
            <button
              id="btn-toggle-thematic-deck-header"
              type="button"
              onClick={() => onToggleUnifiedDeck('deck')}
              aria-expanded={isUnifiedDeckOpen && (unifiedDeckTab === 'deck' || unifiedDeckTab === 'both')}
              className={`relative flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-2xs font-semibold transition-colors cursor-pointer shrink-0 z-10 border-l border-zinc-200/70 dark:border-zinc-800 ${
                isUnifiedDeckOpen && (unifiedDeckTab === 'deck' || unifiedDeckTab === 'both')
                  ? 'text-white font-bold'
                  : 'text-zinc-700 dark:text-zinc-300 hover:bg-white/80 dark:hover:bg-zinc-800/80'
              }`}
              title={mht('deck_layers_tip')}
            >
              {isUnifiedDeckOpen && (unifiedDeckTab === 'deck' || unifiedDeckTab === 'both') && (
                <m.div
                  layoutId="activeHeaderDeckTrigger"
                  className="absolute inset-0 bg-cyan-700 rounded-lg shadow-xs -z-10"
                  transition={{ type: 'spring', stiffness: 520, damping: 34, mass: 0.5 }}
                />
              )}
              <SlidersHorizontal className={`w-3 h-3 ${isUnifiedDeckOpen && (unifiedDeckTab === 'deck' || unifiedDeckTab === 'both') ? 'text-cyan-100' : 'text-cyan-600 dark:text-cyan-400'}`} />
              <span>{tOr('map.deck_layers', 'Layer Deck')}</span>
              <span className={`text-3xs font-mono font-bold tabular-nums ${
                isUnifiedDeckOpen && (unifiedDeckTab === 'deck' || unifiedDeckTab === 'both')
                  ? 'text-cyan-100'
                  : 'text-zinc-700 dark:text-zinc-400'
              }`}>
                {thematicActiveCount}/9
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <CartographicScaleBar
            variant="inline"
            showZoom={false}
            zoomLevel={zoomLevel}
            centerLat={geoCoordinatesHud ? parseFloat(geoCoordinatesHud.lat) * (geoCoordinatesHud.lat.includes('S') ? -1 : 1) : 4.5}
            centerLon={geoCoordinatesHud ? parseFloat(geoCoordinatesHud.lon) * (geoCoordinatesHud.lon.includes('W') ? -1 : 1) : 21.7}
            className="md:hidden"
          />
          {(selectedBlocId !== 'ALL' || visibleRegions.size < 5 || showSavedOnly) && (
            <button
              type="button"
              onClick={() => {
                setSelectedBlocId('ALL');
                onShowAllRegions();
                onResetSavedOnly?.();
                onResetZoom();
              }}
              className="text-2xs font-mono font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer shrink-0"
              title={mht('reset_scope_tip')}
            >
              {tOr('map.reset_scope', 'Reset Scope')}
            </button>
          )}
          {savedCount > 0 && onToggleSavedOnly && (
            <button
              type="button"
              onClick={onToggleSavedOnly}
              aria-pressed={showSavedOnly}
              title={tOr('explore.saved_only_title', 'Filter map to bookmarked countries in your Saved Workspace')}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-2xs font-mono font-bold transition-colors cursor-pointer shrink-0 tabular-nums border ${
                showSavedOnly
                  ? 'bg-amber-600 text-white border-amber-700 shadow-2xs'
                  : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-700/70 hover:bg-amber-100 dark:hover:bg-amber-900/50'
              }`}
            >
              <Star className={`w-3 h-3 ${showSavedOnly ? 'fill-white text-white' : 'fill-amber-500 text-amber-500'}`} aria-hidden="true" />
              <span>{tOr('explore.saved_label', 'Saved')} · {savedCount}</span>
            </button>
          )}
          {liveOverrideCount > 0 && (
            <button
              type="button"
              onClick={() => atlasModalStore.openApiHub()}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300/80 dark:border-emerald-700/80 text-2xs font-mono font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer shrink-0 tabular-nums"
              title={mht('live_tip').replace('{count}', String(liveOverrideCount))}
            >
              <Activity className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>{mht('live_badge').replace('{count}', String(liveOverrideCount))}</span>
            </button>
          )}
          <span className="hidden xl:inline text-2xs font-mono text-zinc-500 dark:text-zinc-400 select-none">
            {mht('stats_line').replace('{unesco}', String(unescoSitesCount))}
          </span>
        </div>
      </div>

      {/* Dedicated Sliding Context Trays */}
      <AnimatePresence initial={false}>
        {mapMode === 'choropleth' && (
          <m.div
            key="choropleth-sliding-tray"
            initial={{ height: 0, opacity: 0, y: -8 }}
            animate={{ height: 'auto', opacity: 1, y: 0 }}
            exit={{ height: 0, opacity: 0, y: -8, transition: { duration: 0.12, ease: [0.4, 0, 0.2, 1] } }}
            transition={{ type: 'spring', stiffness: 500, damping: 32, mass: 0.55 }}
            className="overflow-hidden transform-gpu"
          >
            <div className="pt-1.5 pb-1">
              <div className="flex flex-col gap-2 bg-gradient-to-r from-cyan-500/10 via-emerald-500/5 to-blue-500/10 dark:from-cyan-950/40 dark:via-emerald-950/20 dark:to-blue-950/40 p-2.5 rounded-2xl border border-cyan-500/30 dark:border-cyan-800/40 shadow-xs">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none border-b border-cyan-500/15 dark:border-cyan-800/25">
                  <span className="text-3xs font-bold uppercase tracking-wider text-cyan-800 dark:text-cyan-300 shrink-0 mr-1 flex items-center gap-1">
                    <Layers className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                    {tOr('map.akp_theme', 'AKP Theme:')}
                  </span>
                  {AKP_CATEGORIES.map(cat => {
                    const CatIcon = cat.icon;
                    const isCatActive = activeAkpCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveAkpCategory(cat.id)}
                        className={`px-2.5 py-0.5 rounded-lg text-2xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                          isCatActive
                            ? 'bg-cyan-700 text-white shadow-xs font-bold'
                            : 'bg-white/80 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-300 hover:bg-cyan-50 dark:hover:bg-zinc-800 border border-zinc-200/60 dark:border-zinc-800'
                        }`}
                      >
                        <CatIcon className="w-2.5 h-2.5" />
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
                    {AKP_CHOROPLETH_METRICS.filter(m => activeAkpCategory === 'all' || m.category === activeAkpCategory).map(m => {
                      const IconComp = m.icon;
                      const isSelected = activeMetric === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setActiveMetric(m.id)}
                          title={m.source ? `${m.label} — ${mht('src_label')} ${m.source}` : m.label}
                          className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                            isSelected
                              ? 'bg-cyan-600 text-white shadow-xs font-bold ring-2 ring-cyan-500/30'
                              : 'bg-white dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-300 hover:bg-cyan-50 dark:hover:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-800'
                          }`}
                        >
                          <IconComp className={`w-3 h-3 ${isSelected ? 'text-white' : 'text-cyan-600 dark:text-cyan-400'}`} />
                          <span>{m.shortLabel || m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {(() => {
                    const activePal = METRIC_COLOR_PALETTES[activeMetric] || METRIC_COLOR_PALETTES['NY.GDP.MKTP.CD'];
                    const isRev = Boolean((currentMetricDef as AkpMetricDef & { reverseScale?: boolean }).reverseScale);
                    const s0 = isRev ? activePal.stops[3] : activePal.stops[0];
                    const s1 = isRev ? activePal.stops[2] : activePal.stops[1];
                    const s2 = isRev ? activePal.stops[1] : activePal.stops[2];
                    const s3 = isRev ? activePal.stops[0] : activePal.stops[3];
                    return (
                      <div className="flex items-center gap-2.5 shrink-0 text-2xs text-zinc-600 dark:text-zinc-400 pl-1">
                        <span className="text-3xs font-medium text-zinc-400">{isRev ? `${tOr('map.scale_high', 'High')}` : tOr('map.scale_low', 'Low')}</span>
                        <div
                          className="h-2.5 w-24 sm:w-28 rounded-full border border-zinc-400/40 dark:border-zinc-600/50 shadow-inner"
                          style={{
                            background: `linear-gradient(to right, ${s0}, ${s1}, ${s2}, ${s3})`
                          }}
                        />
                        <span className="text-3xs font-medium text-zinc-400">{isRev ? `${tOr('map.scale_low', 'Low')}` : tOr('map.scale_high', 'High')}</span>
                        <span className="text-3xs font-mono font-semibold text-cyan-800 dark:text-cyan-200">
                          {currentMetricDef.unit} · {currentMetricDef.source || 'EC JRC AKP'}
                        </span>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </m.div>
        )}

        {mapMode === 'choropleth' && (
          <Suspense key="choropleth-timeline-scrubber" fallback={null}>
            <ChoroplethTimelineScrubber
              currentYear={choroplethYear}
              onYearChange={(yr) => setChoroplethYear(yr)}
              isPlaying={isPlayingChoroplethTimeline}
              onTogglePlay={() => setIsPlayingChoroplethTimeline(!isPlayingChoroplethTimeline)}
              metricName={currentMetricDef.label}
              metricUnit={currentMetricDef.unit}
              continentalMean={continentalMean}
              isModeledTrajectory={modeledEntityIdsSize > 0}
              modeledCount={modeledEntityIdsSize}
              totalCount={totalMappedCount}
            />
          </Suspense>
        )}

        {mapMode === 'bivariate' && (
          <Suspense key="bivariate-sliding-tray" fallback={null}>
            <BivariateMapTray
              activePresetId={selectedBivariatePresetId}
              onSelectPreset={(id) => {
                setSelectedBivariatePresetId(id);
                setCustomBivariateVars(null);
                setLockedBivariateCell(null);
              }}
              customVarX={customBivariateVars?.varX ?? null}
              customVarY={customBivariateVars?.varY ?? null}
              onCustomAxesChange={(varX, varY) => {
                setCustomBivariateVars({ varX, varY });
                setLockedBivariateCell(null);
              }}
              hoveredCell={hoveredBivariateCell}
              onHoverCell={(cell) => setHoveredBivariateCell(cell)}
              lockedCell={lockedBivariateCell}
              onSelectCell={(cell) => setLockedBivariateCell(cell)}
              cellCounts={bivariateData.cellCounts}
              thresholds={bivariateThresholds}
              onThresholdsChange={(t) => setBivariateThresholds(t)}
              cutoffs={bivariateData.cutoffs}
              pearsonR={bivariateData.pearsonR}
              sampleSize={bivariateData.sampleSize}
              countryRows={bivariateData.countryRows}
              onOpenAnalyticsCorrelation={onOpenAnalyticsCorrelation}
            />
          </Suspense>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AfricaMapHeaderToolbar;
