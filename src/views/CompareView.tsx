import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { m, AnimatePresence } from 'motion/react';
import { 
  SPRING_TACTILE, 
  SlidingPill, 
  StaggerGrid,
  StaggerGridItem,
  usePrefersReducedMotion
} from '../utils/motion';
import { ChartAccessibleTable } from '../components/common/ChartAccessibleTable';
import { atlas } from '../data/atlas-store';
import { getRegionCalmClass, resolveAfricanRegion } from '../data/unGeoschemeColors';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { AtlasSelect } from '../components/common/AtlasSelect';
import { AtlasChartTooltip, ATLAS_CHART_GRID_PROPS, ATLAS_CHART_AXIS_PROPS } from '../components/common/AtlasChartTooltip';
import { LiveOverridesBanner } from '../components/common/LiveOverridesBanner';
import { useLiveObservationSync } from '../hooks/useLiveObservationSync';
import { CountryFlag } from '../components/CountryFlag';
import { CountrySilhouette } from '../components/CountrySilhouette';
import { useOptionalSavedEntities } from '../contexts/SavedEntitiesContext';
import { useOptionalTranslation } from '../i18n/LanguageContext';
import { formatPopulation, formatGDP } from '../data/atlas-formatters';
import {
  GitCompare,
  Plus,
  X,
  Layers,
  Crosshair,
  TrendingUp,
  ArrowRightLeft,
  RefreshCw,
  Quote,
  Star,
  Globe2,
} from 'lucide-react';
import { exportDatasetSliceBibTeX, exportDatasetSliceRIS } from '../utils/academicExport';
import { navigateToAtlasRoute } from '../utils/urlRouting';
import { MultiCountryRadarMatrix } from '../components/MultiCountryRadarMatrix';
import { CompareMetricMatrix } from '../components/compare/CompareMetricMatrix';
const CountryFactsheetModal = lazyWithRetry(
  () => import('../components/CountryFactsheetModal').then(m => ({ default: m.CountryFactsheetModal })),
  'CountryFactsheetModal'
);
const BilateralTradeComplementaritySection = lazyWithRetry(
  () => import('../components/afcfta/BilateralTradeComplementaritySection').then(m => ({ default: m.BilateralTradeComplementaritySection })),
  'BilateralTradeComplementaritySection'
);
const CompareCountrySelectorModal = lazyWithRetry(
  () => import('../components/compare/CompareCountrySelectorModal').then(m => ({ default: m.CompareCountrySelectorModal })),
  'CompareCountrySelectorModal'
);
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { getMultiCountryTimeSeries } from '../data/atlas-selectors';

interface CompareViewProps {
  onSelectCountry: (entityId: string) => void;
  initialCountries?: string[];
  onCountriesChange?: (countries: string[]) => void;
  onNavigateTab?: (tab: string) => void;
}

const DEFAULT_COMPARE_IDS = ['NGA', 'ZAF', 'EGY', 'KEN'];

function resolveCountrySelection(rawIds?: string[]): { valid: string[]; invalid: string[] } {
  const valid: string[] = [];
  const invalid: string[] = [];
  for (const raw of rawIds || []) {
    const normalized = String(raw || '').trim().toUpperCase();
    if (!normalized) continue;
    if (atlas.getEntity(normalized)) {
      if (!valid.includes(normalized) && valid.length < 4) {
        valid.push(normalized);
      }
    } else if (!invalid.includes(normalized)) {
      invalid.push(normalized);
    }
  }
  for (const fallbackId of DEFAULT_COMPARE_IDS) {
    if (valid.length >= 2) break;
    if (!valid.includes(fallbackId) && atlas.getEntity(fallbackId)) {
      valid.push(fallbackId);
    }
  }
  return { valid, invalid };
}

export const CompareView: React.FC<CompareViewProps> = ({
  onSelectCountry,
  initialCountries,
  onCountriesChange,
  onNavigateTab,
}) => {
  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) =>
    i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact;

  const initialCountriesKey = (initialCountries && initialCountries.length > 0 ? initialCountries : DEFAULT_COMPARE_IDS)
    .map((id) => String(id || '').trim().toUpperCase())
    .join(',');
  const initialResolved = React.useMemo(
    () => resolveCountrySelection(initialCountries && initialCountries.length > 0 ? initialCountries : DEFAULT_COMPARE_IDS),
    [initialCountriesKey]
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(() => initialResolved.valid);
  const [invalidRequestedIds, setInvalidRequestedIds] = useState<string[]>(() => initialResolved.invalid);
  const onCountriesChangeRef = React.useRef(onCountriesChange);
  onCountriesChangeRef.current = onCountriesChange;

  // Sync external initialCountries (e.g., from deep link or browser navigation)
  useEffect(() => {
    if (initialCountries && initialCountries.length > 0) {
      const resolved = resolveCountrySelection(initialCountries);
      setInvalidRequestedIds((prev) =>
        prev.length === resolved.invalid.length && prev.every((id, idx) => id === resolved.invalid[idx])
          ? prev
          : resolved.invalid
      );
      setSelectedIds(prev => {
        const isSame = prev.length === resolved.valid.length && prev.every((id, idx) => id === resolved.valid[idx]);
        return isSame ? prev : resolved.valid;
      });
    } else {
      setInvalidRequestedIds((prev) => (prev.length === 0 ? prev : []));
    }
  }, [initialCountriesKey]);

  const updateSelectedCountries = (nextIds: string[]) => {
    setSelectedIds(nextIds);
    onCountriesChangeRef.current?.(nextIds);
  };
  const [activeCompareTab, setActiveCompareTab] = useState<'matrix' | 'afcfta'>('matrix');
  const [showSilhouettes, setShowSilhouettes] = useState(true);
  const [valuationMode, setValuationMode] = useState<'nominal' | 'ppp'>('nominal');
  const [normalizationScale, setNormalizationScale] = useState<'aggregate' | 'perCapita'>('aggregate');
  const [factsheetCountryId, setFactsheetCountryId] = useState<string | null>(null);
  const [convergenceMetricId, setConvergenceMetricId] = useState<string>('NY.GDP.MKTP.CD');

  // Sleek Country Selector Modal State
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [swapTargetIndex, setSwapTargetIndex] = useState<number | null>(null);

  const reducedMotion = usePrefersReducedMotion();

  const handleOpenAdd = () => {
    setSwapTargetIndex(null);
    setIsSelectorOpen(true);
  };

  const handleOpenSwap = (index: number) => {
    setSwapTargetIndex(index);
    setIsSelectorOpen(true);
  };

  const handleSelectCountry = (id: string) => {
    if (swapTargetIndex !== null) {
      const updated = [...selectedIds];
      updated[swapTargetIndex] = id;
      updateSelectedCountries(updated);
    } else {
      if (selectedIds.length < 4 && !selectedIds.includes(id)) {
        updateSelectedCountries([...selectedIds, id]);
      }
    }
    setIsSelectorOpen(false);
  };

  const handleRemoveCountry = (id: string) => {
    if (selectedIds.length > 2) {
      updateSelectedCountries(selectedIds.filter(i => i !== id));
    }
  };

  const countries = useMemo(
    () => selectedIds.map(id => atlas.getEntity(id)).filter((e): e is NonNullable<typeof e> => Boolean(e)),
    [selectedIds, extendedLoaded, obsRevision]
  );

  const liveSync = useLiveObservationSync(selectedIds.join(','));
  const compareDiffs = useMemo(
    () => atlas.getLiveObservationDiffs().filter((d) => selectedIds.includes(d.override.entityId)),
    [selectedIds, obsRevision]
  );

  const { savedCountries } = useOptionalSavedEntities();

  const validSavedCountries = useMemo(
    () =>
      savedCountries
        .map((id) => id.toUpperCase())
        .filter((id) => Boolean(atlas.getEntity(id)))
        .slice(0, 4),
    [savedCountries]
  );

  const isUsingSavedLineup =
    validSavedCountries.length >= 2 &&
    validSavedCountries.length === selectedIds.length &&
    validSavedCountries.every((id, idx) => selectedIds[idx] === id);

  const convergenceMetrics = [
    { id: 'NY.GDP.MKTP.CD', label: 'Nominal GDP ($B)', unit: '$B' },
    { id: 'NY.GDP.MKTP.KD.ZG', label: 'Real GDP Growth (%)', unit: '%' },
    { id: 'SP.DYN.LE00.IN', label: 'Life Expectancy (Years)', unit: 'yrs' },
    { id: 'EG.ELC.ACCS.ZS', label: 'Electricity Access (%)', unit: '%' },
    { id: 'SE.PRM.ENRR', label: 'Primary School Enrollment (%)', unit: '%' },
  ];

  const availableSeriesByDomain = useMemo(() => {
    const groups = new Map<string, { id: string; label: string; unit: string }[]>();
    for (const ind of atlas.getAllIndicators()) {
      const series = getMultiCountryTimeSeries(selectedIds, ind.id);
      const validYears = series.filter((pt) =>
        selectedIds.some((cId) => typeof pt[cId] === 'number' && !Number.isNaN(pt[cId]))
      );
      if (validYears.length >= 2 || ind.id === convergenceMetricId) {
        const domain = ind.domain || 'General';
        const list = groups.get(domain) || [];
        list.push({
          id: ind.id,
          label: ind.label ? `${ind.label} (${ind.unit})` : ind.name,
          unit: ind.unit,
        });
        groups.set(domain, list);
      }
    }
    for (const list of groups.values()) {
      list.sort((a, b) => a.label.localeCompare(b.label));
    }
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [selectedIds, convergenceMetricId, extendedLoaded, obsRevision]);

  const convergenceData = useMemo(() => {
    return getMultiCountryTimeSeries(selectedIds, convergenceMetricId);
  }, [selectedIds, convergenceMetricId, extendedLoaded, obsRevision]);

  const convergenceYearSpan = useMemo(() => {
    const years = convergenceData
      .map((pt) => Number(pt.year))
      .filter((y) => !Number.isNaN(y));
    if (years.length === 0) return '2015–2024';
    const minYr = Math.min(...years);
    const maxYr = Math.max(...years);
    return minYr === maxYr ? String(minYr) : `${minYr}–${maxYr}`;
  }, [convergenceData]);

  const activeConvergenceTitle =
    atlas.getIndicator(convergenceMetricId)?.name ||
    convergenceMetrics.find((mItem) => mItem.id === convergenceMetricId)?.label ||
    convergenceMetricId;

  const COUNTRY_CHART_COLORS = ['#10b981', '#06b6d4', '#8b5cf6', '#f59e0b'];

  return (
    <section aria-label="Multi-Nation Comparative Matrix and Head-to-Head Observatory" className="density-section space-y-8 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 sm:p-6 md:p-8 shadow-2xl transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 mb-2">
              <GitCompare className="w-3.5 h-3.5" /> {tOr('nav.compare', 'Head-to-Head Comparative Matrix')}
            </div>
            <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display">
              {tOr('nav.compare', 'Multi-Nation Comparative Matrix')}
            </h1>
            <p className="text-xs md:text-sm text-zinc-500 dark:text-zinc-400 mt-1">
              Select 2 to 4 African nations to analyze deterministic SVG vector geometries, macroeconomic indicators, and demographic profiles side-by-side.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowSilhouettes(!showSilhouettes)}
              className={`flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                showSilhouettes
                  ? 'bg-emerald-500 text-zinc-950 font-bold border-emerald-400 shadow-xs'
                  : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>{showSilhouettes ? tOr('compare.hide_silhouettes', 'Hide Silhouettes') : tOr('compare.show_silhouettes', 'Show Silhouettes')}</span>
            </button>

            {validSavedCountries.length >= 2 && (
              <button
                type="button"
                onClick={() => updateSelectedCountries(validSavedCountries)}
                className={`flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-bold border transition-all cursor-pointer tabular-nums ${
                  isUsingSavedLineup
                    ? 'bg-amber-500/15 border-amber-500 text-amber-800 dark:text-amber-300'
                    : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:border-amber-400 hover:text-amber-700 dark:hover:text-amber-300'
                }`}
                title={`Load saved countries (${validSavedCountries.join(', ')})`}
              >
                <Star className={`w-3.5 h-3.5 ${isUsingSavedLineup ? 'fill-amber-500 text-amber-500' : 'text-amber-500'}`} />
                <span>{tOr('analytics.load_saved', 'Load Saved')} ({validSavedCountries.length})</span>
              </button>
            )}

            {/* Sleek Add Country Button */}
            {selectedIds.length < 4 && (
              <button
                type="button"
                onClick={handleOpenAdd}
                className="flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-500 transition-all cursor-pointer shadow-xs tabular-nums"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{tOr('compare.add_country', 'Add Country')} ({selectedIds.length}/4)</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                const ind = atlas.getIndicator(convergenceMetricId);
                exportDatasetSliceBibTeX({
                  id: `compare_${selectedIds.join('_')}_${convergenceMetricId}`,
                  title: `Comparative Matrix: ${countries.map(c => c.name).join(', ')} (${ind?.name || convergenceMetricId})`,
                  indicatorCodes: [convergenceMetricId, 'NY.GDP.MKTP.CD', 'SP.POP.TOTL', 'UNDP.HDI.INDEX'],
                  entityIds: selectedIds,
                  preferredSource: ind?.preferredSource || 'World Bank / IMF / UNDP',
                  sourceDataset: ind?.sourceDataset,
                  hashFragment: `compare?countries=${selectedIds.join(',')}`,
                });
              }}
              className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-mono font-semibold border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
              title="Download BibTeX citation (.bib) for this country comparison"
            >
              <Quote className="w-3.5 h-3.5 text-amber-500" />
              <span>.BibTeX</span>
            </button>

            <button
              type="button"
              onClick={() =>
                void liveSync.syncCountries(
                  countries,
                  `${countries.length} compared nation${countries.length === 1 ? '' : 's'}`,
                  2
                )
              }
              disabled={liveSync.status.state === 'syncing' || countries.length === 0}
              className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-semibold border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 transition-colors cursor-pointer disabled:opacity-60"
              title="Sync live World Bank WDI / IMF / WHO indicators for compared countries"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 ${
                  liveSync.status.state === 'syncing' ? 'motion-safe:animate-spin' : ''
                }`}
              />
              <span>{liveSync.status.state === 'syncing' ? 'Syncing…' : 'Sync Live APIs'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const ind = atlas.getIndicator(convergenceMetricId);
                exportDatasetSliceRIS({
                  id: `compare_${selectedIds.join('_')}_${convergenceMetricId}`,
                  title: `Comparative Matrix: ${countries.map(c => c.name).join(', ')} (${ind?.name || convergenceMetricId})`,
                  indicatorCodes: [convergenceMetricId, 'NY.GDP.MKTP.CD', 'SP.POP.TOTL', 'UNDP.HDI.INDEX'],
                  entityIds: selectedIds,
                  preferredSource: ind?.preferredSource || 'World Bank / IMF / UNDP',
                  sourceDataset: ind?.sourceDataset,
                  hashFragment: `compare?countries=${selectedIds.join(',')}`,
                });
              }}
              className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-mono font-semibold border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 transition-colors cursor-pointer"
              title="Download RIS citation (.ris) for Zotero / EndNote"
            >
              <Quote className="w-3.5 h-3.5 text-violet-500" />
              <span>.RIS</span>
            </button>
          </div>
        </div>

        <LiveOverridesBanner
          diffs={compareDiffs}
          syncStatus={liveSync.status}
          onDismissStatus={liveSync.dismissMessage}
          onRevertDiffs={liveSync.revertDiffs}
          onNavigateTab={onNavigateTab}
          includeEntityInSummary
          className="mt-4"
        />
      </div>

      {/* Invalid Requested Country Alert */}
      {invalidRequestedIds.length > 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/50 px-4 py-3 text-xs font-medium text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3"
        >
          <span>
            Unrecognized country code(s) omitted from comparison link: <span className="font-mono font-bold">{invalidRequestedIds.join(', ')}</span>.
          </span>
          <button
            type="button"
            onClick={() => setInvalidRequestedIds([])}
            aria-label="Dismiss warning"
            className="text-amber-700 dark:text-amber-300 hover:underline font-mono text-2xs shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Active Comparison Lineup Ribbon */}
      <div className="density-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {countries.map((country, idx) => {
          const regionKey = resolveAfricanRegion(country.region);
          const REGION_CARD_BORDER_SHADOW: Record<string, string> = {
            'Eastern Africa': 'border-amber-300/70 dark:border-amber-700/50 shadow-[0_4px_16px_-4px_rgba(255,165,0,0.14)]',
            'Central Africa': 'border-fuchsia-300/70 dark:border-fuchsia-700/50 shadow-[0_4px_16px_-4px_rgba(255,0,254,0.14)]',
            'Northern Africa': 'border-blue-300/70 dark:border-blue-700/50 shadow-[0_4px_16px_-4px_rgba(24,2,255,0.14)]',
            'Southern Africa': 'border-rose-300/70 dark:border-rose-700/50 shadow-[0_4px_16px_-4px_rgba(255,10,10,0.14)]',
            'Western Africa': 'border-emerald-300/70 dark:border-emerald-700/50 shadow-[0_4px_16px_-4px_rgba(0,255,0,0.14)]',
          };
          const cardSurfaceClass = `${getRegionCalmClass(country.region)} ${REGION_CARD_BORDER_SHADOW[regionKey] || 'border-zinc-200 dark:border-zinc-800'}`;
          const pop = atlas.getIndicatorValue(country.id, 'SP.POP.TOTL');
          const gdp = atlas.getIndicatorValue(country.id, 'NY.GDP.MKTP.CD');

          return (
            <m.div
              key={country.id}
              layout="position"
              whileHover={reducedMotion ? {} : { y: -2 }}
              className={`density-card-sm p-4 rounded-2xl border transition-all relative group flex flex-col justify-between ${cardSurfaceClass}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <div className="shrink-0 drop-shadow-xs">
                    <CountryFlag entityId={country.id} size="md" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold text-sm text-zinc-900 dark:text-zinc-100 truncate">
                      {country.name}
                    </div>
                    <div className="flex items-center text-2xs font-mono text-zinc-700 dark:text-zinc-300 mt-0.5 min-w-0">
                      <span className="shrink-0">{country.id}</span>
                      <span aria-hidden="true" className="mx-1 shrink-0">·</span>
                      <span className="truncate">{country.region}</span>
                    </div>
                  </div>
                </div>

                {/* Actions: Swap & Remove */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenSwap(idx)}
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-800/80 hover:bg-white dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 hover:text-emerald-600 transition-colors cursor-pointer shadow-2xs"
                    title={`Swap ${country.name} with another nation`}
                    aria-label={`Swap ${country.name}`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  {selectedIds.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCountry(country.id)}
                      className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-800/80 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-zinc-500 hover:text-rose-600 transition-colors cursor-pointer shadow-2xs"
                      title={`Remove ${country.name} from comparison`}
                      aria-label={`Remove ${country.name}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Bottom Quick Metric Indicator */}
              <div className="mt-3 pt-2.5 border-t border-zinc-200/60 dark:border-zinc-800/60 flex items-center justify-between text-2xs font-mono text-zinc-600 dark:text-zinc-400 tabular-nums">
                <span>Pop: {formatPopulation(pop)}</span>
                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                  GDP: {formatGDP(gdp)}
                </span>
              </div>
            </m.div>
          );
        })}

        {/* Empty Slots */}
        {Array.from({ length: 4 - selectedIds.length }).map((_, emptyIdx) => {
          const slotNum = selectedIds.length + emptyIdx + 1;
          return (
            <m.button
              key={`empty-slot-${slotNum}`}
              type="button"
              layout="position"
              onClick={handleOpenAdd}
              whileHover={reducedMotion ? {} : { scale: 1.01 }}
              whileTap={reducedMotion ? {} : { scale: 0.985 }}
              className="p-4 rounded-2xl border-2 border-dashed border-zinc-300 dark:border-zinc-700 hover:border-emerald-500 dark:hover:border-emerald-500 bg-zinc-50/60 dark:bg-zinc-900/30 hover:bg-emerald-50/20 dark:hover:bg-emerald-950/20 transition-all flex flex-col items-center justify-center min-h-[96px] gap-2 text-zinc-500 hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer group"
            >
              <div className="w-7 h-7 rounded-full bg-zinc-200/80 dark:bg-zinc-800 group-hover:bg-emerald-500 group-hover:text-zinc-950 text-zinc-600 dark:text-zinc-300 flex items-center justify-center transition-all">
                <Plus className="w-4 h-4" />
              </div>
              <div className="text-center">
                <span className="text-xs font-bold font-display block text-zinc-700 dark:text-zinc-300">Slot {slotNum} Available</span>
                <span className="text-3xs font-mono text-zinc-600 dark:text-zinc-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                  + Add Nation to Compare
                </span>
              </div>
            </m.button>
          );
        })}
      </div>

      {/* Compare View Switcher Tabs with SlidingPill */}
      <AtlasTabList<'matrix' | 'afcfta'>
        ariaLabel="Comparative analysis perspective"
        className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-fit max-w-full overflow-x-auto scroll-shadow-x no-scrollbar"
        value={activeCompareTab}
        onChange={setActiveCompareTab}
        items={[
          {
            id: 'matrix',
            tabId: 'compare-perspective-tab-matrix',
            controlsId: 'compare-perspective-panel-matrix',
            icon: <GitCompare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
            label: 'Macroeconomic & Indicator Matrix',
          },
          {
            id: 'afcfta',
            tabId: 'compare-perspective-tab-afcfta',
            controlsId: 'compare-perspective-panel-afcfta',
            icon: <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
            label: 'AfCFTA & Bilateral Trade Complementarity',
          },
        ]}
        getTabClassName={(_item, isActive) =>
          `relative flex items-center gap-2 px-4 py-2 min-h-[40px] whitespace-nowrap shrink-0 rounded-xl text-xs font-bold transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
            isActive
              ? 'text-zinc-900 dark:text-zinc-100'
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
          }`
        }
        renderActiveIndicator={() => (
          <SlidingPill layoutId="compareActivePerspectiveTab" className="absolute inset-0 rounded-xl bg-white dark:bg-zinc-800 shadow-xs" />
        )}
        renderItem={({ item, activeIndicator }) => (
          <>
            {activeIndicator}
            <span className="relative z-10 flex items-center gap-2">
              {item.icon}
              <span>{item.label}</span>
            </span>
          </>
        )}
      />

      {activeCompareTab === 'afcfta' ? (
        <div
          id="compare-perspective-panel-afcfta"
          role="tabpanel"
          aria-labelledby="compare-perspective-tab-afcfta"
        >
          <Suspense fallback={<div className="p-12 text-center text-xs font-mono text-zinc-400">Loading AfCFTA Bilateral Trade Matrix...</div>}>
            <BilateralTradeComplementaritySection
              countryIds={selectedIds}
              onSelectCountry={onSelectCountry}
            />
          </Suspense>
        </div>
      ) : (
        <div
          id="compare-perspective-panel-matrix"
          role="tabpanel"
          aria-labelledby="compare-perspective-tab-matrix"
          className="density-section space-y-8"
        >
          {/* Side-by-Side SVG Geographic Silhouettes */}
          {showSilhouettes && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-500" /> Comparative SVG Geography & Vector Silhouettes
                </h2>
                <span className="text-2xs font-mono text-zinc-500">Build-phase deterministic coordinates</span>
              </div>

              <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {countries.map(country => (
                  <StaggerGridItem key={country.id} className="relative">
                    <CountrySilhouette entityId={country.id} size="md" />
                  </StaggerGridItem>
                ))}
              </StaggerGrid>
            </div>
          )}

      {/* Multi-Country 8-Pillar Radar Matrix */}
      <MultiCountryRadarMatrix
        countries={countries}
        onSelectCountry={onSelectCountry}
      />

      {/* Historical Convergence Trajectory */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 font-display">
                Historical Convergence Trajectory ({convergenceYearSpan})
              </h2>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Multi-year trajectory comparison tracking structural convergence between selected nations
            </p>
            {(() => {
              const activeInd = atlas.getIndicator(convergenceMetricId);
              return (
                <p className="text-2xs font-mono text-zinc-500 dark:text-zinc-400 mt-1">
                  Code: <strong className="text-zinc-800 dark:text-zinc-200">{convergenceMetricId}</strong> · Source: {activeInd?.preferredSource || 'World Bank / Multilateral'}{activeInd?.sourceDataset ? ` (${activeInd.sourceDataset})` : ''}
                </p>
              );
            })()}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 max-w-full">
            <AtlasTabList<string>
              ariaLabel="Convergence trajectory quick presets"
              className="flex flex-nowrap overflow-x-auto scroll-shadow-x no-scrollbar sm:flex-wrap items-center gap-1.5 pb-1 sm:pb-0 max-w-full"
              value={convergenceMetricId}
              onChange={setConvergenceMetricId}
              items={convergenceMetrics.map((mItem) => ({ id: mItem.id, label: mItem.label }))}
              getTabClassName={(_item, isSelected) =>
                `relative px-3 py-1.5 min-h-[36px] whitespace-nowrap shrink-0 rounded-xl text-xs font-mono font-semibold transition-colors duration-150 cursor-pointer select-none border border-zinc-200 dark:border-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  isSelected
                    ? 'text-white dark:text-zinc-950 font-bold shadow-xs'
                    : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300'
                }`
              }
              renderActiveIndicator={() => (
                <m.div
                  layoutId="compareConvergenceMetric"
                  className="absolute inset-0 rounded-xl bg-zinc-900 dark:bg-zinc-100 shadow-xs"
                  transition={SPRING_TACTILE}
                />
              )}
              renderItem={({ item, activeIndicator }) => (
                <>
                  {activeIndicator}
                  <span className="relative z-10">{item.label}</span>
                </>
              )}
            />

            {availableSeriesByDomain.length > 0 && (
              <AtlasSelect
                aria-label="Select any multi-year indicator for convergence trajectory"
                value={convergenceMetricId}
                onChange={(e) => setConvergenceMetricId(e.target.value)}
                accent="emerald"
                size="xs"
                className="font-semibold py-1.5 min-w-[200px] max-w-[260px]"
              >
                {availableSeriesByDomain.map(([domain, list]) => (
                  <optgroup key={domain} label={domain}>
                    {list.map((ind) => (
                      <option key={ind.id} value={ind.id}>
                        {ind.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </AtlasSelect>
            )}

            <button
              type="button"
              onClick={() => {
                const primaryCountry = selectedIds[0] ? `&country=${encodeURIComponent(selectedIds[0])}` : '';
                navigateToAtlasRoute(`map?metric=${encodeURIComponent(convergenceMetricId)}${primaryCountry}`, onNavigateTab);
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-xl text-2xs font-mono font-semibold bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title="Inspect selected convergence metric spatially on the interactive African map"
            >
              <Globe2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Visualize Metric on Map ↗</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const yAxis = convergenceMetricId === 'UNDP.HDI.INDEX' ? 'NY.GDP.MKTP.CD' : 'UNDP.HDI.INDEX';
                navigateToAtlasRoute(
                  `analytics?tab=correlation&x=${encodeURIComponent(convergenceMetricId)}&y=${encodeURIComponent(yAxis)}`,
                  onNavigateTab
                );
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-xl text-2xs font-mono font-semibold bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              title="Plot this indicator against structural benchmarks in Correlation Analytics"
            >
              <TrendingUp className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Plot in Correlation Analytics →</span>
            </button>
          </div>
        </div>

        <div className="h-64 sm:h-72 min-h-[256px] w-full min-w-0 pt-2">
          <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={220}>
            <LineChart data={convergenceData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid {...ATLAS_CHART_GRID_PROPS} />
              <XAxis dataKey="year" {...ATLAS_CHART_AXIS_PROPS} />
              <YAxis {...ATLAS_CHART_AXIS_PROPS} />
              <Tooltip
                content={
                  <AtlasChartTooltip
                    labelFormatter={(yr) => {
                      const activeInd = atlas.getIndicator(convergenceMetricId);
                      return `${yr} · ${convergenceMetricId} (${activeInd?.preferredSource || 'Curated Snapshot'})`;
                    }}
                  />
                }
              />
              <Legend formatter={(value) => <span className="text-zinc-700 dark:text-zinc-300 font-medium text-xs">{value}</span>} />
              {selectedIds.map((cId, idx) => {
                const ent = atlas.getEntity(cId);
                return (
                  <Line
                    key={cId}
                    type="monotone"
                    dataKey={cId}
                    name={ent?.name || cId}
                    stroke={COUNTRY_CHART_COLORS[idx % COUNTRY_CHART_COLORS.length]}
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                    isAnimationActive={!reducedMotion}
                  />
                );
              })}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div role="status" aria-live="polite" className="sr-only">
          Comparing {countries.map(c => c.name).join(', ')} on {activeConvergenceTitle} ({valuationMode.toUpperCase()}, {normalizationScale}).
        </div>
        <ChartAccessibleTable
          caption={`Multi-country convergence trajectory: ${activeConvergenceTitle}`}
          headers={['Year', ...countries.map(c => c.name)]}
          rows={convergenceData.map((pt: Record<string, string | number | undefined>) => [
            pt.year ?? '—',
            ...selectedIds.map(id => {
              const val = pt[id];
              return typeof val === 'number' ? Number(val.toFixed(2)) : (val ?? '—');
            })
          ])}
          summaryLabel="Inspect multi-country trajectory table"
        />
      </div>

      {/* Valuation/Scale Switchers & Multi-Domain Comparison Matrix */}
      <CompareMetricMatrix
        countries={countries}
        selectedIds={selectedIds}
        valuationMode={valuationMode}
        onValuationModeChange={setValuationMode}
        normalizationScale={normalizationScale}
        onNormalizationScaleChange={setNormalizationScale}
        reducedMotion={reducedMotion}
        onOpenSwap={handleOpenSwap}
        onRemoveCountry={handleRemoveCountry}
        onOpenFactsheet={(id) => setFactsheetCountryId(id)}
        onSelectCountry={onSelectCountry}
        onNavigateTab={onNavigateTab}
      />
      </div>
      )}

      {/* Sleek Interactive Country Selector Modal */}
      <AnimatePresence>
        {isSelectorOpen && (
          <Suspense fallback={null}>
            <CompareCountrySelectorModal
              isOpen={isSelectorOpen}
              onClose={() => setIsSelectorOpen(false)}
              selectedIds={selectedIds}
              swapTargetIndex={swapTargetIndex}
              onSelectCountry={handleSelectCountry}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        )}
      </AnimatePresence>

      {/* 1-Page Printable Country Factsheet Modal */}
      {factsheetCountryId && (
        <Suspense fallback={null}>
          <CountryFactsheetModal
            entityId={factsheetCountryId}
            isOpen={true}
            onClose={() => setFactsheetCountryId(null)}
          />
        </Suspense>
      )}
    </section>
  );
};

export default CompareView;
