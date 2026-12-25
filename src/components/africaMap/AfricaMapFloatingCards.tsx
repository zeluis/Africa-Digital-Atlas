import React, { Suspense } from 'react';
import { m, AnimatePresence } from 'motion/react';
import {
  MapPin,
  X,
  Grid,
  Compass,
  Sparkles,
  AlertTriangle,
  ArrowUpRight,
  Star,
} from 'lucide-react';
import { lazyWithRetry } from '../../utils/lazyWithRetry';
import { atlas } from '../../data/atlas-store';
import { AfriataAdmin1, AtlasEntity } from '../../data/types';
import { CountryFlag } from '../CountryFlag';
import { MicroSparkline } from '../common/MicroSparkline';
import { formatPopulation, formatGDP, formatHDI } from '../../data/atlas-formatters';
import { formatBivariateValue } from '../../data/bivariateConstants';
import type { AnyThematicItem } from '../ThematicOverlaysLayer';
import { AkpInfrastructurePoint, AkpMetricDef, AkpProtectedArea } from '../../data/akpDatasets';
import { UnescoSiteMetadata } from '../../data/slaveTradeIllustrations';
import { getThematicItemDisplay } from './africaMapPresets';
import { useOptionalSavedEntities } from '../../contexts/SavedEntitiesContext';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../../i18n/LanguageContext';
import {
  AKP_INFRA_TYPE_KEY,
  AKP_PROT_CATEGORY_KEY,
  AKP_PROT_DESIGNATION_KEY,
  UNESCO_CATEGORY_KEY,
  localizeRegion,
  translateEditorialLookup,
} from '../../data/countryMetadataI18n';

const UnifiedInspectorDrawer = lazyWithRetry(
  () => import('../UnifiedInspectorDrawer').then(m => ({ default: m.UnifiedInspectorDrawer })),
  'UnifiedInspectorDrawer'
);

export interface AfricaMapFloatingCardsProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  cursorPos: { x: number; y: number };
  hoveredThematicItem: AnyThematicItem | null;
  selectedThematicItem: AnyThematicItem | null;
  setSelectedThematicItem: React.Dispatch<React.SetStateAction<AnyThematicItem | null>>;
  hoveredAkpNode: AkpInfrastructurePoint | AkpProtectedArea | null;
  hoveredUnescoSite: UnescoSiteMetadata | null;
  selectedUnescoSite: UnescoSiteMetadata | null;
  activeTooltipEntityId: string | null;
  setActiveTooltipEntityId: React.Dispatch<React.SetStateAction<string | null>>;
  setFixedTooltipCoords: React.Dispatch<React.SetStateAction<{ x: number; y: number } | null>>;
  displayEntityId: string | null;
  hoveredCountryData: unknown;
  hoveredEntity: AtlasEntity | null | undefined;
  hoveredAdmin1: { id: string; name: string; countryId: string } | null;
  selectedAdmin1: AfriataAdmin1 | null;
  getTooltipPosition: () => { left: number; top: number };
  handleTooltipMouseEnter: () => void;
  handleTooltipMouseLeave: () => void;
  mapMode: string;
  metricValues: Record<string, number>;
  currentMetricDef: AkpMetricDef;
  choroplethYear: number;
  modeledEntityIds: Set<string>;
  bivariateData: {
    countryCoords: Record<string, { x: number; y: number; valX: number; valY: number }>;
  };
  activeBivariateMeta: {
    labelX: string;
    labelY: string;
    unitX: string;
    unitY: string;
  };
  isolatedCountryId: string | null;
  setIsolatedCountryId: React.Dispatch<React.SetStateAction<string | null>>;
  zoomToCountry: (countryId: string) => void;
  setShowAdmin1Borders: React.Dispatch<React.SetStateAction<boolean>>;
  handleSelectCountry: (entityId: string) => void;
  onOpenCompare?: (entityId: string) => void;
  onNavigateRoute?: (route: string) => void;
  onOpenAkpCatalogue?: () => void;
}

export const AfricaMapFloatingCards: React.FC<AfricaMapFloatingCardsProps> = ({
  containerRef,
  cursorPos,
  hoveredThematicItem,
  selectedThematicItem,
  setSelectedThematicItem,
  hoveredAkpNode,
  hoveredUnescoSite,
  selectedUnescoSite,
  activeTooltipEntityId,
  setActiveTooltipEntityId,
  setFixedTooltipCoords,
  displayEntityId,
  hoveredCountryData,
  hoveredEntity,
  hoveredAdmin1,
  selectedAdmin1,
  getTooltipPosition,
  handleTooltipMouseEnter,
  handleTooltipMouseLeave,
  mapMode,
  metricValues,
  currentMetricDef,
  choroplethYear,
  modeledEntityIds,
  bivariateData,
  activeBivariateMeta,
  isolatedCountryId,
  setIsolatedCountryId,
  zoomToCountry,
  setShowAdmin1Borders,
  handleSelectCountry,
  onOpenCompare,
  onNavigateRoute,
  onOpenAkpCatalogue,
}) => {
  const tOr = useTOr();
  const _ed = useLocaleNamespace('editorial');
  const fc = (k: string) => _ed(`mfc.${k}`);
  const fmtNum = useFormatNumber();
  const savedCtx = useOptionalSavedEntities();
  return (
    <>
      {/* Rich Interactive Floating Hover Card for All Thematic Overlays & Beacons */}
      {hoveredThematicItem && !selectedThematicItem && (() => {
        const info = getThematicItemDisplay(hoveredThematicItem, fmtNum, _ed);
        const boundsW = containerRef.current?.clientWidth || window.innerWidth;
        const boundsH = containerRef.current?.clientHeight || window.innerHeight;
        return (
          <div
            style={{
              left: `${Math.min(Math.max(20, boundsW - 360), Math.max(20, cursorPos.x + 18))}px`,
              top: `${Math.max(20, Math.min(Math.max(20, boundsH - 340), cursorPos.y - 140))}px`,
            }}
            className="absolute z-40 pointer-events-none w-84 p-4 rounded-2xl bg-white/98 dark:bg-zinc-950/98 text-zinc-900 dark:text-zinc-100 border border-zinc-200/90 dark:border-zinc-800/90 shadow-2xl animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 text-3xs font-mono uppercase tracking-wider font-bold px-2 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200">
                <svg viewBox="0 0 8 8" className="w-2 h-2 shrink-0" aria-hidden="true">
                  <circle cx="4" cy="4" r="4" fill={info.accentColor} />
                </svg>
                <span>{info.badge}</span>
              </span>
              <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400 font-bold uppercase truncate max-w-[120px]">
                {info.category}
              </span>
            </div>

            <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 leading-snug mb-1">
              {info.name}
            </h4>

            {info.subtitle && (
              <p className="text-2xs font-semibold mb-2 text-zinc-700 dark:text-zinc-300">
                {info.subtitle}
              </p>
            )}

            <div className="space-y-1.5 text-xs text-zinc-700 dark:text-zinc-300 my-2">
              {info.stats.slice(0, 4).map((st, idx) => (
                <div key={idx} className="flex justify-between items-center text-2xs">
                  <span className="text-zinc-500 dark:text-zinc-400">{st.label}:</span>
                  <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">{st.value}</span>
                </div>
              ))}
            </div>

            <p className="text-2xs text-zinc-600 dark:text-zinc-400 line-clamp-2 my-2 leading-relaxed">
              {info.description}
            </p>

            <div className="mt-2.5 pt-2 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-3xs text-zinc-500 dark:text-zinc-400 font-medium">
              <span className="truncate mr-2">{info.source}</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">{fc('click_inspect')}</span>
            </div>
          </div>
        );
      })()}

      {/* Unified Top-Docked Inspector Drawer (Slide-Over Card with Full Tactical Telemetry) */}
      <AnimatePresence>
        {selectedThematicItem && (() => {
          const info = getThematicItemDisplay(selectedThematicItem, fmtNum, _ed);
          return (
            <m.div
              initial={{ opacity: 0, y: -24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -24, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="absolute top-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-[420px] max-w-[calc(100vw-32px)] z-50 p-5 rounded-2xl bg-white/98 dark:bg-zinc-950/98 text-zinc-900 dark:text-zinc-100 border border-zinc-200/90 dark:border-zinc-800/90 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-2xs font-mono uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200">
                  <svg viewBox="0 0 8 8" className="w-2 h-2 shrink-0" aria-hidden="true">
                    <circle cx="4" cy="4" r="4" fill={info.accentColor} />
                  </svg>
                  <span>{info.badge}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedThematicItem(null)}
                  className="p-1 rounded-full text-zinc-400 hover:text-zinc-800 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  title={fc('close_inspector')}
                  aria-label={fc('close_inspector')}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h3 className="font-extrabold text-base text-zinc-900 dark:text-zinc-100 leading-snug mb-1">
                {info.name}
              </h3>

              {info.subtitle && (
                <p className="text-xs font-semibold mb-2.5 text-zinc-700 dark:text-zinc-300">
                  {info.subtitle}
                </p>
              )}

              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed mb-3.5">
                {info.description}
              </p>

              <div className="grid grid-cols-2 gap-2 bg-zinc-50 dark:bg-zinc-900/80 p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 mb-3.5">
                {info.stats.map((st, idx) => (
                  <div key={idx} className="flex flex-col">
                    <span className="text-3xs text-zinc-500 dark:text-zinc-400 font-medium">{st.label}</span>
                    <span className="text-xs font-mono font-bold text-zinc-900 dark:text-zinc-100">{st.value}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2.5 border-t border-zinc-200 dark:border-zinc-800 space-y-2.5 text-2xs text-zinc-500 dark:text-zinc-400">
                {(info.countryIso3 || onOpenAkpCatalogue) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {info.countryIso3 && (
                      <button
                        type="button"
                        onClick={() => {
                          const targetIso = info.countryIso3!;
                          setSelectedThematicItem(null);
                          if (onNavigateRoute) {
                            onNavigateRoute(`countries/${targetIso}`);
                          } else {
                            handleSelectCountry(targetIso);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-600 text-emerald-800 dark:text-emerald-300 hover:text-white border border-emerald-300/70 dark:border-emerald-700/60 text-2xs font-semibold transition-colors cursor-pointer"
                      >
                        <span>{fc('host_country').replace('{iso}', info.countryIso3)}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    )}
                    {onOpenAkpCatalogue && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedThematicItem(null);
                          onOpenAkpCatalogue();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-700 text-amber-800 dark:text-amber-300 hover:text-white border border-amber-300/70 dark:border-amber-700/60 text-2xs font-semibold transition-colors cursor-pointer"
                      >
                        <span>{fc('akp_registry')}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex flex-col min-w-0 pr-2">
                    <span className="text-4xs text-zinc-400 dark:text-zinc-500 uppercase tracking-wider font-semibold">{fc('curated_source')}</span>
                    <span className="text-3xs font-medium text-zinc-700 dark:text-zinc-300 truncate">{info.source}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedThematicItem(null)}
                    className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-zinc-900 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
                  >
                    {fc('dismiss')}
                  </button>
                </div>
              </div>
            </m.div>
          );
        })()}
      </AnimatePresence>

      {/* Interactive Hover Card for AKP Infrastructure & Protected Reserves */}
      {hoveredAkpNode && !hoveredThematicItem && !selectedThematicItem && (
        <div
          style={{
            left: `${Math.min(window.innerWidth - 320, Math.max(20, cursorPos.x + 18))}px`,
            top: `${Math.max(20, Math.min(window.innerHeight - 280, cursorPos.y - 120))}px`,
          }}
          className="absolute z-40 pointer-events-none w-72 p-3.5 rounded-2xl bg-white/98 dark:bg-zinc-950/98 text-zinc-900 dark:text-zinc-100 border border-zinc-200/90 dark:border-zinc-800/90 shadow-2xl animate-in fade-in zoom-in-95 duration-150"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-3xs font-mono uppercase tracking-wider font-bold px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/60">
              {'capacity' in hoveredAkpNode ? `⚡ ${fc('clean_energy')}` : `🌿 ${fc('protected_biosphere')}`}
            </span>
            <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400 font-bold">
              {hoveredAkpNode.countryIso3}
            </span>
          </div>
          <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 leading-snug mb-1">
            {hoveredAkpNode.name}
          </h4>
          <div className="space-y-1 text-xs text-zinc-600 dark:text-zinc-300">
            {'capacity' in hoveredAkpNode ? (
              <>
                <div className="flex justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400 text-2xs">{fc('type_tech')}</span>
                  <span className="font-semibold capitalize text-amber-700 dark:text-amber-300">
                    {translateEditorialLookup(AKP_INFRA_TYPE_KEY, (hoveredAkpNode as AkpInfrastructurePoint).type, _ed)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400 text-2xs">{fc('total_cap')}</span>
                  <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">{(hoveredAkpNode as AkpInfrastructurePoint).capacity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400 text-2xs">{fc('commissioned')}</span>
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">{(hoveredAkpNode as AkpInfrastructurePoint).commissioned}</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400 text-2xs">{fc('designation')}</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                    {translateEditorialLookup(AKP_PROT_DESIGNATION_KEY, (hoveredAkpNode as AkpProtectedArea).designation, _ed)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400 text-2xs">{fc('protected_area')}</span>
                  <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">{(hoveredAkpNode as AkpProtectedArea).areaKm2}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 dark:text-zinc-400 text-2xs">{fc('classification')}</span>
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">
                    {translateEditorialLookup(AKP_PROT_CATEGORY_KEY, (hoveredAkpNode as AkpProtectedArea).category, _ed)}
                  </span>
                </div>
              </>
            )}
          </div>
          <div className="mt-2 pt-1.5 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-3xs text-zinc-500 dark:text-zinc-400 font-medium">
            <span>European Commission JRC / BIOPAMA</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{fc('akp_source')}</span>
          </div>
        </div>
      )}

      {/* Interactive Hover Card for UNESCO World Heritage Sites */}
      {hoveredUnescoSite && !selectedUnescoSite && !hoveredThematicItem && !selectedThematicItem && (() => {
        const boundsW = containerRef.current?.clientWidth || window.innerWidth;
        const boundsH = containerRef.current?.clientHeight || window.innerHeight;
        return (
          <div
            style={{
              left: `${Math.min(Math.max(20, boundsW - 340), Math.max(20, cursorPos.x + 18))}px`,
              top: `${Math.max(20, Math.min(Math.max(20, boundsH - 260), cursorPos.y - 120))}px`,
            }}
            className="absolute z-40 pointer-events-none w-80 p-3.5 rounded-2xl bg-white/98 dark:bg-stone-900/98 text-stone-900 dark:text-stone-100 border border-stone-200/90 dark:border-stone-800/90 shadow-2xl animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between gap-1.5 mb-1.5">
              <span className="text-3xs font-mono font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30">
                {fc('whc_heritage')
                  .replace('{id}', String(hoveredUnescoSite.idNumber))
                  .replace('{cat}', translateEditorialLookup(UNESCO_CATEGORY_KEY, hoveredUnescoSite.category, _ed))}
              </span>
              {hoveredUnescoSite.danger && (
                <span className="text-4xs font-mono font-bold px-1.5 py-0.5 rounded-md bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30 flex items-center gap-1">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  <span>{fc('in_danger')}</span>
                </span>
              )}
            </div>
            <h4 className="font-serif font-bold text-sm text-stone-900 dark:text-stone-100 leading-snug mb-1">
              {hoveredUnescoSite.site}
            </h4>
            <div className="flex items-center gap-2 text-xs font-mono text-stone-500 dark:text-stone-400 mb-1.5">
              <span>{hoveredUnescoSite.states}</span>
              <span>• {fc('inscribed_fmt').replace('{date}', String(hoveredUnescoSite.dateInscribed))}</span>
            </div>
            <p className="text-2xs font-serif text-stone-600 dark:text-stone-300 line-clamp-2 leading-relaxed">
              {hoveredUnescoSite.shortDescription}
            </p>
            <div className="mt-2 pt-1.5 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between text-3xs font-mono text-amber-800 dark:text-amber-400 font-semibold">
              <span>{fc('click_pin')}</span>
              <span>{fc('unesco_archive')}</span>
            </div>
          </div>
        );
      })()}

      {/* Top-Docked Unified Tactical Inspector Drawer */}
      {activeTooltipEntityId && (
        <Suspense fallback={null}>
          <UnifiedInspectorDrawer
            entityId={activeTooltipEntityId}
            isOpen={true}
            onClose={() => {
              setActiveTooltipEntityId(null);
              setFixedTooltipCoords(null);
            }}
            onOpenDossier={(id) => {
              handleSelectCountry(id);
              setActiveTooltipEntityId(null);
            }}
            onOpenCompare={onOpenCompare}
            selectedAdmin1={selectedAdmin1}
            hoveredAdmin1={hoveredAdmin1}
          />
        </Suspense>
      )}

      {/* Lightweight Floating Preview Card for Unpinned Hover State */}
      {!activeTooltipEntityId && displayEntityId && hoveredCountryData && hoveredEntity && !hoveredAkpNode && !hoveredThematicItem && !selectedThematicItem && (
        <div
          id="pinned-country-tooltip"
          style={{
            left: `${getTooltipPosition().left}px`,
            top: `${getTooltipPosition().top}px`,
          }}
          onMouseEnter={handleTooltipMouseEnter}
          onMouseLeave={handleTooltipMouseLeave}
          className="absolute z-30 pointer-events-auto w-80 p-4 rounded-2xl border shadow-2xl transition-all duration-150 animate-in fade-in zoom-in-95 bg-white/96 dark:bg-zinc-950/96 border-zinc-200 dark:border-zinc-800"
        >
          {(hoveredAdmin1 || (selectedAdmin1 && selectedAdmin1.iso3 === hoveredEntity.id)) && (
            <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-500/40 text-emerald-900 dark:text-emerald-200 text-xs font-semibold mb-2.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="truncate font-bold text-emerald-800 dark:text-emerald-200">
                  {hoveredAdmin1?.name || selectedAdmin1?.name}
                </span>
              </div>
              <span className="text-3xs font-mono px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/80 text-emerald-700 dark:text-emerald-300 font-bold shrink-0">
                {selectedAdmin1?.admin1Code || 'ADMIN-1'}
              </span>
            </div>
          )}
          <div className="flex items-start justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2.5">
              <CountryFlag
                entityId={hoveredEntity.id}
                size="sm"
                className="shadow-sm"
              />
              <div>
                <h4 className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100 leading-tight">
                  {hoveredEntity.name}
                </h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-3xs font-mono font-bold text-zinc-500 dark:text-zinc-400">
                    {hoveredEntity.id}
                  </span>
                  <span className="text-3xs text-zinc-400">•</span>
                  <span className="text-3xs font-medium text-emerald-600 dark:text-emerald-400">
                    {localizeRegion(hoveredEntity.region, tOr)}
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                savedCtx.toggleSaveCountry(hoveredEntity.id);
              }}
              aria-pressed={savedCtx.isCountrySaved(hoveredEntity.id)}
              aria-label={savedCtx.isCountrySaved(hoveredEntity.id)
                ? `${tOr('inspector.remove_saved', 'Remove from Saved Workspace')}: ${hoveredEntity.name}`
                : `${tOr('inspector.save_workspace', 'Pin to Saved Workspace')}: ${hoveredEntity.name}`}
              title={savedCtx.isCountrySaved(hoveredEntity.id)
                ? tOr('inspector.remove_saved', 'Remove from Saved Workspace')
                : tOr('inspector.save_workspace', 'Pin to Saved Workspace')}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                savedCtx.isCountrySaved(hoveredEntity.id)
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-600 dark:text-amber-400'
                  : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${savedCtx.isCountrySaved(hoveredEntity.id) ? 'fill-amber-500 text-amber-500' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 p-2 rounded-xl bg-zinc-50 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 mb-3 text-xs">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-3xs text-zinc-500 dark:text-zinc-400 block font-medium">{tOr('country.population_label', 'Population')}</span>
                {atlas.getObservations(hoveredEntity.id, 'SP.POP.TOTL').length > 1 && (
                  <MicroSparkline
                    data={atlas.getObservations(hoveredEntity.id, 'SP.POP.TOTL').map(o => o.value).filter((v): v is number => v !== null)}
                    width={38}
                    height={14}
                    color="#059669"
                  />
                )}
              </div>
              <span className="font-bold text-zinc-900 dark:text-zinc-100 block">
                {formatPopulation(atlas.getIndicatorValue(hoveredEntity.id, 'SP.POP.TOTL'))}
              </span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-3xs text-zinc-500 dark:text-zinc-400 block font-medium">{tOr('country.nominal_gdp_label', 'Nominal GDP')}</span>
                {atlas.getObservations(hoveredEntity.id, 'NY.GDP.MKTP.CD').length > 1 && (
                  <MicroSparkline
                    data={atlas.getObservations(hoveredEntity.id, 'NY.GDP.MKTP.CD').map(o => o.value).filter((v): v is number => v !== null)}
                    width={38}
                    height={14}
                    color="#0284c7"
                  />
                )}
              </div>
              <span className="font-bold text-zinc-900 dark:text-zinc-100 block">
                {formatGDP(atlas.getIndicatorValue(hoveredEntity.id, 'NY.GDP.MKTP.CD'))}
              </span>
            </div>
            <div>
              <span className="text-3xs text-zinc-500 dark:text-zinc-400 block font-medium">{fc('life_expectancy')}</span>
              <span className="font-bold text-zinc-900 dark:text-zinc-100">
                {(() => {
                  const le = atlas.getIndicatorValue(hoveredEntity.id, 'SP.DYN.LE00.IN');
                  return le !== null ? fc('yrs_fmt').replace('{val}', String(le)) : fc('na_short');
                })()}
              </span>
            </div>
            <div>
              <span className="text-3xs text-zinc-500 dark:text-zinc-400 block font-medium">{fc('hdi_score')}</span>
              <span className="font-bold text-zinc-900 dark:text-zinc-100">
                {formatHDI(atlas.getIndicatorValue(hoveredEntity.id, 'UNDP.HDI.INDEX'))}
              </span>
            </div>
          </div>

          {mapMode === 'choropleth' && metricValues[hoveredEntity.id] !== undefined && (
            <div className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-300 dark:border-emerald-800/80 mb-2.5">
              <span className="font-semibold text-emerald-900 dark:text-emerald-200 text-2xs truncate max-w-[165px]">
                {currentMetricDef.label} ({choroplethYear})
                {modeledEntityIds.has(hoveredEntity.id) && (
                  <span className="text-4xs font-mono text-amber-700 dark:text-amber-300 ml-1">· {fc('modeled')}</span>
                )}:
              </span>
              <span className="font-mono font-bold font-tabular text-emerald-700 dark:text-emerald-300 text-2xs">
                {fmtNum(metricValues[hoveredEntity.id], { maximumFractionDigits: 1 })} {currentMetricDef.unit}
              </span>
            </div>
          )}

          {mapMode === 'bivariate' && bivariateData.countryCoords[hoveredEntity.id] && (() => {
            const coord = bivariateData.countryCoords[hoveredEntity.id];
            const tierLow = tOr('map.scale_low', 'Low');
            const tierMid = fc('tier_mid');
            const tierHigh = tOr('map.scale_high', 'High');
            const xTier = coord.x === 0 ? tierLow : coord.x === 1 ? tierMid : tierHigh;
            const yTier = coord.y === 0 ? tierLow : coord.y === 1 ? tierMid : tierHigh;
            return (
              <div className="space-y-1 text-xs px-2.5 py-2 rounded-xl bg-purple-50 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800/80 mb-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Grid className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                    <span className="font-semibold text-purple-900 dark:text-purple-200 text-2xs">{fc('bivariate_tier')}</span>
                  </div>
                  <span className="font-mono font-bold text-purple-700 dark:text-purple-300 text-2xs">
                    {fc('tier_xy').replace('{x}', xTier).replace('{y}', yTier)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-3xs font-mono text-zinc-600 dark:text-zinc-300 tabular-nums">
                  <span className="truncate">{activeBivariateMeta.labelX}: {formatBivariateValue(coord.valX, activeBivariateMeta.unitX)}</span>
                  <span className="truncate">{activeBivariateMeta.labelY}: {formatBivariateValue(coord.valY, activeBivariateMeta.unitY)}</span>
                </div>
              </div>
            );
          })()}

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                const nextIsolated = isolatedCountryId === hoveredEntity.id ? null : hoveredEntity.id;
                setIsolatedCountryId(nextIsolated);
                if (nextIsolated) {
                  zoomToCountry(nextIsolated);
                  setShowAdmin1Borders(true);
                }
              }}
              className={`w-full py-1.5 px-3 rounded-xl font-bold text-2xs border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                isolatedCountryId === hoveredEntity.id
                  ? 'bg-amber-100 dark:bg-amber-950/80 border-amber-400 text-amber-900 dark:text-amber-200'
                  : 'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{isolatedCountryId === hoveredEntity.id ? fc('exit_isolation') : fc('isolate_territory')}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                handleSelectCountry(hoveredEntity.id);
                setActiveTooltipEntityId(null);
              }}
              className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>{fc('inspect_details')}</span>
              <Sparkles className="w-3.5 h-3.5 text-white/80" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AfricaMapFloatingCards;
