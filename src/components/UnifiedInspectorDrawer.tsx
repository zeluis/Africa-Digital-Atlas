import React, { useState, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { m, AnimatePresence } from 'motion/react';
import { AtlasEntity, AfricanRegion } from '../data/types';
import { atlas } from '../data/atlas-store';
import { CountryFlag } from './CountryFlag';
import { formatPopulation, formatGDP, formatHDI } from '../data/atlas-formatters';
import { AfriataAdmin1 } from '../data/types';
import { usePrefersReducedMotion } from '../utils/motion';
import { useDensity } from '../contexts/DensityContext';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { useCountryHeaderDataLoaded } from '../data/countryHeaderData';
import { useOptionalSavedEntities } from '../contexts/SavedEntitiesContext';
import { navigateToAtlasRoute } from '../utils/urlRouting';
import { useDialogIsolation } from './common/AtlasDialog';
import { useTOr, useLocaleNamespace, useFormatNumber } from '../i18n/LanguageContext';

const CountryFactsheetModal = lazyWithRetry(
  () => import('./CountryFactsheetModal').then(m => ({ default: m.CountryFactsheetModal })),
  'CountryFactsheetModal'
);
import {
  X,
  Sparkles,
  MapPin,
  Landmark,
  Coins,
  Globe2,
  Users,
  TrendingUp,
  HeartHandshake,
  Layers,
  ExternalLink,
  ShieldCheck,
  Building2,
  Clock,
  Compass,
  FileText,
  Star,
  GitCompare
} from 'lucide-react';

export interface UnifiedInspectorDrawerProps {
  entityId: string;
  isOpen: boolean;
  onClose: () => void;
  onOpenDossier: (entityId: string) => void;
  onOpenCompare?: (entityId: string) => void;
  selectedAdmin1?: { id: string; name: string; countryId?: string; admin1Code?: string } | null;
  hoveredAdmin1?: { id: string; name: string; countryId: string } | null;
}

export const UnifiedInspectorDrawer: React.FC<UnifiedInspectorDrawerProps> = ({
  entityId,
  isOpen,
  onClose,
  onOpenDossier,
  onOpenCompare,
  selectedAdmin1,
  hoveredAdmin1
}) => {
  const [showFactsheet, setShowFactsheet] = useState(false);
  useAtlasExtendedLoaded();
  useAtlasObservationRevision();
  useCountryHeaderDataLoaded();
  const savedCtx = useOptionalSavedEntities();
  const reducedMotion = usePrefersReducedMotion();
  const { density } = useDensity();
  const tOr = useTOr();
  const _er = useLocaleNamespace('editorial');
  const e = (k: string) => _er(`inspector_ui.${k}`);
  const fmtNum = useFormatNumber();
  const drawerRef = React.useRef<HTMLElement | null>(null);
  const entity = atlas.getEntity(entityId);

  useDialogIsolation({
    isOpen: Boolean(isOpen && entity),
    onClose,
    panelRef: drawerRef,
    isolateBackground: false,
    trapFocus: false,
  });

  const showDrawer = Boolean(isOpen && entity);

  // Quantitative Statistics
  const population = atlas.getIndicatorValue(entityId, 'SP.POP.TOTL');
  const gdp = atlas.getIndicatorValue(entityId, 'NY.GDP.MKTP.CD');
  const rawGdpPerCapita = atlas.getIndicatorValue(entityId, 'NY.GDP.PCAP.CD');
  const gdpPerCapita = rawGdpPerCapita ?? (
    population !== null && population > 0 && gdp !== null && gdp > 0
      ? Math.round((gdp * 1e9) / (population * 1e6))
      : null
  );
  const lifeExp = atlas.getIndicatorValue(entityId, 'SP.DYN.LE00.IN');
  const hdi = atlas.getIndicatorValue(entityId, 'UNDP.HDI.INDEX');
  const heritageSites = atlas.getHeritageSites(entityId).length;

  const currentAdmin1 = hoveredAdmin1 || (selectedAdmin1 && selectedAdmin1.countryId === entityId ? selectedAdmin1 : null);

  return (
    <AnimatePresence>
      {showDrawer && entity && (
      <m.aside
        key={`inspector-drawer-${entityId}`}
        ref={drawerRef}
        tabIndex={-1}
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -24, scale: 0.98 }}
        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.98 }}
        transition={reducedMotion ? { duration: 0.1 } : { duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className={`absolute top-3 end-3 start-3 md:start-auto ${
          density === 'analytical'
            ? 'md:w-[420px]'
            : density === 'editorial'
              ? 'md:w-[500px]'
              : 'md:w-[460px]'
        } max-h-[calc(88dvh-1.5rem)] flex flex-col z-50 rounded-2xl bg-parchment/98 dark:bg-stone-900/98 text-stone-900 dark:text-stone-100 border border-[#dcd3c1] dark:border-stone-800 shadow-2xl backdrop-blur-md overflow-hidden font-sans select-text pointer-events-auto focus:outline-none`}
        role="region"
        aria-label={_er('inspector.region_aria', 'Tactical Inspector for {name}', { name: entity.name })}
      >
        {/* Top Architectural Banner: Editorial Parchment Styling */}
        <div className="density-card-sm p-4 border-b border-[#e5dccb] dark:border-stone-800/80 bg-[#f4eee1] dark:bg-stone-900/90 flex items-start justify-between gap-3 shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <CountryFlag entityId={entity.id} size="md" className="shadow-md rounded-md shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap text-3xs font-mono text-stone-600 dark:text-stone-400">
                <span className="font-bold tracking-widest text-stone-900 dark:text-stone-100">
                  {entity.id}
                </span>
                <span aria-hidden="true">·</span>
                <span className="uppercase tracking-wider font-semibold text-emerald-800 dark:text-emerald-400">
                  {entity.region}
                </span>
                {entity.geographicType && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{entity.geographicType}</span>
                  </>
                )}
              </div>
              <h3 className="text-base font-extrabold tracking-tight text-stone-950 dark:text-stone-50 truncate mt-1">
                {entity.name}
              </h3>
              <p className="text-2xs text-stone-600 dark:text-stone-400 truncate italic">
                {entity.officialName || entity.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {savedCtx && (
              <button
                type="button"
                onClick={() => savedCtx.toggleSaveCountry(entityId)}
                aria-pressed={savedCtx.isCountrySaved(entityId)}
                aria-label={savedCtx.isCountrySaved(entityId) ? `${tOr('inspector.remove_saved', 'Remove from Saved Workspace')}: ${entity.name}` : `${tOr('inspector.save_workspace', 'Save to Saved Workspace')}: ${entity.name}`}
                title={savedCtx.isCountrySaved(entityId) ? tOr('inspector.remove_saved', 'Remove from Saved Workspace') : tOr('inspector.save_workspace', 'Save to Saved Workspace')}
                className={`min-touch-target p-2 rounded-xl border transition-colors cursor-pointer ${
                  savedCtx.isCountrySaved(entityId)
                    ? 'bg-amber-500/15 border-amber-500/50 text-amber-600 dark:text-amber-400'
                    : 'bg-stone-200/60 hover:bg-stone-300 dark:bg-stone-800 dark:hover:bg-stone-700 border-transparent text-stone-600 dark:text-stone-300'
                }`}
              >
                <Star className={`w-4 h-4 ${savedCtx.isCountrySaved(entityId) ? 'fill-amber-500 text-amber-500' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-touch-target p-2 rounded-xl bg-stone-200/60 hover:bg-stone-300 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white transition-colors cursor-pointer shrink-0"
              title={tOr('inspector.dismiss_title', 'Dismiss Inspector Drawer (Esc)')}
              aria-label={tOr('inspector.close_aria', 'Close tactical inspector')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Admin-1 Subdivision Highlight (if active) */}
        {currentAdmin1 && (
          <div className="px-4 py-2 bg-emerald-50/80 dark:bg-emerald-950/40 border-b border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-between text-xs text-emerald-900 dark:text-emerald-200 shrink-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="font-bold truncate">{currentAdmin1.name}</span>
              <span className="text-3xs text-emerald-700 dark:text-emerald-400">· {tOr('inspector.subdivision', 'Subdivision')}</span>
            </div>
            <span className="font-mono text-3xs font-bold text-emerald-800 dark:text-emerald-300">
              {currentAdmin1.id || 'ADMIN-1'}
            </span>
          </div>
        )}

        {/* Content Body: Tactical Telemetry & Quantitative Metrics */}
        <div
          tabIndex={0}
          role="region"
          aria-label={e('metrics_region_aria').replace('{name}', entity.name)}
          className="density-card-sm density-section p-4 space-y-3.5 flex-1 min-h-0 overflow-y-auto overscroll-contain sleek-scrollbar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
        >
          {/* Tactical Telemetry Chips */}
          <div className="density-grid grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white/70 dark:bg-stone-950/60 border border-[#e5dccb] dark:border-stone-800">
              <span className="text-3xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1 mb-0.5">
                <Landmark className="w-3 h-3 text-stone-400" /> {tOr('explore.col_capital', 'Capital')}
              </span>
              <span className="font-bold text-stone-900 dark:text-stone-100 truncate block">
                {entity.capital || 'N/A'}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-white/70 dark:bg-stone-950/60 border border-[#e5dccb] dark:border-stone-800">
              <span className="text-3xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1 mb-0.5">
                <Coins className="w-3 h-3 text-stone-400" /> {tOr('inspector.currency', 'Currency')}
              </span>
              <span className="font-bold text-stone-900 dark:text-stone-100 truncate block">
                {entity.currency ? `${entity.currency.code} (${entity.currency.symbol || ''})` : 'N/A'}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-white/70 dark:bg-stone-950/60 border border-[#e5dccb] dark:border-stone-800">
              <span className="text-3xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1 mb-0.5">
                <Globe2 className="w-3 h-3 text-stone-400" /> {tOr('inspector.land_area', 'Land Area')}
              </span>
              <span className="font-bold text-stone-900 dark:text-stone-100 font-mono block">
                {entity.landAreaKm2 ? `${fmtNum(entity.landAreaKm2)} km²` : 'N/A'}
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-white/70 dark:bg-stone-950/60 border border-[#e5dccb] dark:border-stone-800">
              <span className="text-3xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 flex items-center gap-1 mb-0.5">
                <ShieldCheck className="w-3 h-3 text-stone-400" /> {tOr('inspector.income_level', 'Income Level')}
              </span>
              <span className="font-bold text-stone-900 dark:text-stone-100 truncate block">
                {entity.incomeLevel || tOr('inspector.undocumented', 'Undocumented')}
              </span>
            </div>
          </div>

          {/* Regional Economic Communities (RECs) */}
          {entity.blocs && entity.blocs.length > 0 && (
            <div className="p-2.5 rounded-xl bg-white/60 dark:bg-stone-950/50 border border-[#e5dccb] dark:border-stone-800">
              <span className="text-3xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 block mb-1">
                {tOr('inspector.blocs_heading', 'Regional Economic Blocs & Free Trade')}
              </span>
              <p className="text-2xs font-mono font-semibold text-stone-800 dark:text-stone-200 leading-relaxed">
                {entity.blocs.join(' · ')}
              </p>
            </div>
          )}

          {/* Quantitative Macro Indicators Grid */}
          <div className="density-card-sm p-3 rounded-xl bg-white/90 dark:bg-stone-950/80 border border-[#e5dccb] dark:border-stone-800 space-y-2">
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-1.5">
              <span className="text-3xs font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                {tOr('inspector.core_macro_heading', 'Core Macroeconomic Indicators')}
              </span>
              <span className="text-4xs font-mono text-stone-400">{tOr('inspector.harmonized_2024', 'Harmonized 2024')}</span>
            </div>

            <div className="density-grid grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <div>
                <span className="text-3xs text-stone-500 dark:text-stone-400 block font-medium">{tOr('country.population_label', 'Population')}</span>
                <span className="font-bold font-mono font-tabular tabular-nums text-stone-950 dark:text-stone-50">
                  {formatPopulation(population)}
                </span>
              </div>

              <div>
                <span className="text-3xs text-stone-500 dark:text-stone-400 block font-medium">{tOr('country.nominal_gdp_label', 'Nominal GDP')}</span>
                <span className="font-bold font-mono font-tabular tabular-nums text-stone-950 dark:text-stone-50">
                  {formatGDP(gdp)}
                </span>
              </div>

              <div>
                <span className="text-3xs text-stone-500 dark:text-stone-400 block font-medium">{tOr('inspector.gdp_per_capita', 'GDP Per Capita')}</span>
                <span className="font-bold font-mono font-tabular tabular-nums text-stone-950 dark:text-stone-50">
                  {gdpPerCapita !== null && gdpPerCapita > 0 ? `$${fmtNum(gdpPerCapita)}` : 'N/A'}
                </span>
              </div>

              <div>
                <span className="text-3xs text-stone-500 dark:text-stone-400 block font-medium">{tOr('inspector.life_expectancy', 'Life Expectancy')}</span>
                <span className="font-bold font-mono font-tabular tabular-nums text-stone-950 dark:text-stone-50">
                  {lifeExp !== null ? `${lifeExp} ${tOr('inspector.yrs_short', 'yrs')}` : 'N/A'}
                </span>
              </div>

              <div>
                <span className="text-3xs text-stone-500 dark:text-stone-400 block font-medium">{tOr('explore.hdi_score', 'HDI Score')}</span>
                <span className="font-bold font-mono font-tabular tabular-nums text-stone-950 dark:text-stone-50">
                  {formatHDI(hdi)}
                </span>
              </div>

              <div>
                <span className="text-3xs text-stone-500 dark:text-stone-400 block font-medium">{tOr('inspector.world_heritage', 'World Heritage')}</span>
                <span className="font-bold font-mono font-tabular tabular-nums text-stone-950 dark:text-stone-50">
                  {heritageSites} {heritageSites === 1 ? tOr('inspector.site_singular', 'Site') : tOr('overview.sites_unit', 'Sites')}
                </span>
              </div>
            </div>
          </div>

          {/* Curated Source Citations (UN DESA, World Bank, IMF, UNESCO) */}
          <div className="density-card-sm p-2.5 rounded-xl bg-stone-100/70 dark:bg-stone-950/60 border border-stone-200/80 dark:border-stone-800 text-3xs space-y-1 text-stone-600 dark:text-stone-400">
            <span className="font-mono uppercase font-bold text-stone-500 dark:text-stone-400 block tracking-wider">
              {tOr('inspector.curated_citations', 'Curated Source Citations')}
            </span>
            {density === 'analytical' ? (
              <p className="font-mono text-3xs text-stone-600 dark:text-stone-400 truncate">
                UN DESA · World Bank · IMF · UNESCO (2024)
              </p>
            ) : (
              <div className="flex flex-col gap-0.5 density-prose !text-[11px]">
                <span>• <strong>UN DESA</strong>: Population Division (2024 Revision)</span>
                <span>• <strong>World Bank & EC JRC AKP</strong>: National Accounts Data (2024)</span>
                <span>• <strong>IMF</strong>: World Economic Outlook (October 2024)</span>
                <span>• <strong>UNESCO</strong>: World Heritage Centre (State of Conservation 2024)</span>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions: Primary Dossier CTA & Dismiss */}
        <div className="p-3.5 border-t border-[#e5dccb] dark:border-stone-800 bg-[#f4eee1] dark:bg-stone-900/90 flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenDossier(entityId)}
            className="flex-1 py-2.5 px-4 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{tOr('inspector.open_dossier', 'Open Country Dossier')}</span>
            <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
          </button>

          <button
            type="button"
            onClick={() => setShowFactsheet(true)}
            className="py-2.5 px-3 rounded-xl bg-purple-100 hover:bg-purple-200 dark:bg-purple-950/80 text-purple-900 dark:text-purple-300 font-bold text-xs border border-purple-300 dark:border-purple-800 transition-all flex items-center gap-1.5 cursor-pointer"
            title={tOr('compare.factsheet_title', 'Print or export 1-page executive factsheet brief')}
          >
            <FileText className="w-3.5 h-3.5 text-purple-600" />
            <span className="hidden sm:inline">{tOr('compare.one_page_brief', '1-Page Brief')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (onOpenCompare) {
                onOpenCompare(entityId);
              } else {
                const existing = savedCtx?.savedCountries ?? [];
                const merged = [entityId, ...existing.filter(id => id !== entityId)].slice(0, 4);
                navigateToAtlasRoute(`compare?countries=${merged.join(',')}`);
              }
              onClose();
            }}
            className="py-2.5 px-3 rounded-xl bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-950/70 dark:hover:bg-emerald-900/70 text-emerald-900 dark:text-emerald-300 font-bold text-xs border border-emerald-300 dark:border-emerald-800 transition-all flex items-center gap-1.5 cursor-pointer"
            title={`${tOr('analytics.compare_verb', 'Compare')}: ${entity.name}`}
          >
            <GitCompare className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span className="hidden sm:inline">{tOr('analytics.compare_verb', 'Compare')}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-3 rounded-xl bg-stone-200/80 hover:bg-stone-300/80 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 font-semibold text-xs transition-colors cursor-pointer"
          >
            {tOr('inspector.dismiss', 'Dismiss')}
          </button>
        </div>

        {/* 1-Page Executive Factsheet Modal */}
        {showFactsheet && (
          <Suspense fallback={null}>
            <CountryFactsheetModal
              entityId={entityId}
              isOpen={showFactsheet}
              onClose={() => setShowFactsheet(false)}
            />
          </Suspense>
        )}
      </m.aside>
      )}
    </AnimatePresence>
  );
};

export default UnifiedInspectorDrawer;
