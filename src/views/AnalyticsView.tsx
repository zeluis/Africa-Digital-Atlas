import React, { useState, useMemo } from 'react';
import { m } from 'motion/react';
import { SPRING_TACTILE, AnimatedTabPanel, usePrefersReducedMotion } from '../utils/motion';
import { AtlasTabList } from '../components/common/AtlasTabList';
import { useOptionalTranslation } from '../i18n/LanguageContext';
import { useOptionalSavedEntities } from '../contexts/SavedEntitiesContext';
import { navigateToAtlasRoute } from '../utils/urlRouting';
import { atlas } from '../data/atlas-store';
import { atlasModalStore } from '../stores/useAtlasModalStore';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../hooks/useAtlasExtendedLoaded';
import { 
  getCorrelationDataset, 
  getMultiCountryTimeSeries 
} from '../data/atlas-selectors';
import { IndicatorDefinition, AtlasEntity, Observation } from '../data/types';
import { CountryFlag } from '../components/CountryFlag';
import { DataSourceBadge } from '../components/DataSourceBadge';
import { IndicatorQuickSearch } from '../components/IndicatorQuickSearch';
import { AnalyticsTimeSeriesTab } from '../components/analytics/AnalyticsTimeSeriesTab';
import { AnalyticsCorrelationTab } from '../components/analytics/AnalyticsCorrelationTab';
import { downloadFile, escapeCsvCell } from '../utils/exportUtils';
import { exportDatasetSliceBibTeX, exportDatasetSliceRIS } from '../utils/academicExport';
import { formatValueByUnit } from '../data/atlas-formatters';
import { computeLinearRegression } from '../utils/statistics';
import { 
  TrendingUp, 
  ScatterChart as ScatterIcon, 
  ListFilter, 
  Download, 
  ArrowUpDown,
  Layers,
  Globe2,
  Check,
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Quote
} from 'lucide-react';

interface AnalyticsViewProps {
  onSelectCountry: (entityId: string) => void;
  initialIndicatorId?: string;
  initialTab?: 'rankings' | 'timeseries' | 'correlation';
  initialCorrX?: string;
  initialCorrY?: string;
  onSelectIndicator?: (indicatorId: string) => void;
  onSelectTabMode?: (tab: 'rankings' | 'timeseries' | 'correlation') => void;
  onSelectCorrAxes?: (varX: string, varY: string) => void;
  onNavigateTab?: (tab: string) => void;
}

interface DomainConfig {
  id: string;
  label: string;
  aliases: string[];
  defaultIndicator: string;
  corrPreset?: { x: string; y: string };
}

const DOMAIN_CONFIGS: DomainConfig[] = [
  { id: 'All', label: 'All Domains', aliases: ['All'], defaultIndicator: 'NY.GDP.MKTP.CD' },
  { id: 'Demographic', label: 'Demographic', aliases: ['Demographic', 'Demographics'], defaultIndicator: 'SP.POP.TOTL', corrPreset: { x: 'SP.POP.TOTL', y: 'SP.URB.TOTL.IN.ZS' } },
  { id: 'Macroeconomic', label: 'Macroeconomic', aliases: ['Macroeconomic', 'Economy', 'Economic'], defaultIndicator: 'NY.GDP.MKTP.CD', corrPreset: { x: 'NY.GDP.PCAP.CD', y: 'NY.GDP.MKTP.KD.ZG' } },
  { id: 'Social', label: 'Social', aliases: ['Social'], defaultIndicator: 'SI.POV.DDAY', corrPreset: { x: 'NY.GDP.PCAP.CD', y: 'SI.POV.DDAY' } },
  { id: 'Governance', label: 'Governance', aliases: ['Governance'], defaultIndicator: 'MO.IIAG.SCORE', corrPreset: { x: 'TI.CPI.SCORE', y: 'MO.IIAG.SCORE' } },
  { id: 'Environmental', label: 'Environmental', aliases: ['Environmental', 'Climate', 'Environment'], defaultIndicator: 'EN.ATM.CO2E.PC', corrPreset: { x: 'EG.FEC.RNEW.ZS', y: 'EN.ATM.CO2E.PC' } },
  { id: 'Health', label: 'Health', aliases: ['Health'], defaultIndicator: 'SH.DYN.MORT', corrPreset: { x: 'SH.XPD.GHED.GD.ZS', y: 'SH.DYN.MORT' } },
  { id: 'Education', label: 'Education', aliases: ['Education'], defaultIndicator: 'SE.ADT.LITR.ZS', corrPreset: { x: 'SE.PRM.ENRR', y: 'SE.ADT.LITR.ZS' } },
  { id: 'Infrastructure', label: 'Infrastructure', aliases: ['Infrastructure'], defaultIndicator: 'EG.ELC.ACCS.ZS', corrPreset: { x: 'EG.ELC.ACCS.ZS', y: 'IT.NET.USER.ZS' } },
];

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  onSelectCountry,
  initialIndicatorId = 'NY.GDP.MKTP.CD',
  initialTab = 'rankings',
  initialCorrX = 'NY.GDP.PCAP.CD',
  initialCorrY = 'SP.DYN.LE00.IN',
  onSelectIndicator,
  onSelectTabMode,
  onSelectCorrAxes,
  onNavigateTab,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const i18n = useOptionalTranslation();
  const tOr = (key: string, enExact: string) =>
    i18n && i18n.language !== 'en' ? i18n.t(key, enExact) : enExact;
  const savedCtx = useOptionalSavedEntities();
  const extendedLoaded = useAtlasExtendedLoaded();
  const obsRevision = useAtlasObservationRevision();
  const validSavedCountries = useMemo(
    () => (savedCtx?.savedCountries ?? []).filter((id) => Boolean(atlas.getEntity(id))),
    [savedCtx?.savedCountries, extendedLoaded]
  );
  const [activeTab, setActiveTab] = useState<'rankings' | 'timeseries' | 'correlation'>(initialTab);
  const [selectedDomain, setSelectedDomain] = useState<string>('All');
  const [selectedIndicatorId, setSelectedIndicatorId] = useState<string>(initialIndicatorId);

  React.useEffect(() => {
    if (initialIndicatorId) {
      setSelectedIndicatorId(initialIndicatorId);
    }
  }, [initialIndicatorId]);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const handleIndicatorChange = (id: string) => {
    setSelectedIndicatorId(id);
    onSelectIndicator?.(id);
  };

  const handleAnalyticsTabChange = (tab: 'rankings' | 'timeseries' | 'correlation') => {
    setActiveTab(tab);
    onSelectTabMode?.(tab);
  };
  const [sortAscending, setSortAscending] = useState<boolean>(false);

  // Correlation state
  const [corrIndicatorX, setCorrIndicatorX] = useState<string>(initialCorrX);
  const [corrIndicatorY, setCorrIndicatorY] = useState<string>(initialCorrY);

  React.useEffect(() => {
    if (initialCorrX) setCorrIndicatorX(initialCorrX);
  }, [initialCorrX]);

  React.useEffect(() => {
    if (initialCorrY) setCorrIndicatorY(initialCorrY);
  }, [initialCorrY]);

  const updateCorrAxes = (nextX: string, nextY: string) => {
    setCorrIndicatorX(nextX);
    setCorrIndicatorY(nextY);
    onSelectCorrAxes?.(nextX, nextY);
  };

  const handleVisualizeOnMap = (metricId: string) => {
    navigateToAtlasRoute(`map?metric=${encodeURIComponent(metricId)}`, onNavigateTab);
  };

  const handleVisualizeBivariateOnMap = (varX: string, varY: string) => {
    navigateToAtlasRoute(
      `map?mode=bivariate&corrX=${encodeURIComponent(varX)}&corrY=${encodeURIComponent(varY)}`,
      onNavigateTab
    );
  };

  // Time Series state
  const [selectedCountries, setSelectedCountries] = useState<string[]>(['NGA', 'ZAF', 'EGY', 'KEN', 'GHA']);

  const allIndicators = useMemo(() => atlas.getAllIndicators(), [extendedLoaded, obsRevision]);
  const activeOverrides = useMemo(() => {
    const relevantIds = activeTab === 'correlation'
      ? new Set([corrIndicatorX, corrIndicatorY])
      : new Set([selectedIndicatorId]);
    return atlas.getLiveObservationOverrides().filter((o) => relevantIds.has(o.indicatorId));
  }, [obsRevision, activeTab, selectedIndicatorId, corrIndicatorX, corrIndicatorY]);
  const allEntities = useMemo(() => atlas.getAllEntities(), [extendedLoaded]);

  // Helper to check if an indicator matches a domain
  const indicatorMatchesDomain = (ind: IndicatorDefinition, domainId: string): boolean => {
    if (domainId === 'All') return true;
    const config = DOMAIN_CONFIGS.find(c => c.id === domainId);
    if (!config) return ind.domain.toLowerCase().includes(domainId.toLowerCase());
    return config.aliases.some(alias => ind.domain.toLowerCase().includes(alias.toLowerCase()));
  };

  // Helper to change domain and immediately update selected indicator to that domain's primary indicator
  const handleDomainChange = (domainId: string) => {
    setSelectedDomain(domainId);
    if (domainId !== 'All') {
      const config = DOMAIN_CONFIGS.find(c => c.id === domainId);
      const domainIndicators = allIndicators.filter(i => indicatorMatchesDomain(i, domainId));
      if (domainIndicators.length > 0) {
        const preferred = domainIndicators.find(i => i.id === config?.defaultIndicator) || domainIndicators[0];
        handleIndicatorChange(preferred.id);

        // If in correlation tab, also set Y-axis indicator to this domain's indicator
        if (activeTab === 'correlation') {
          if (config?.corrPreset) {
            updateCorrAxes(config.corrPreset.x, config.corrPreset.y);
          } else {
            updateCorrAxes(corrIndicatorX, preferred.id);
          }
        }
      }
    }
  };

  const currentIndicator = useMemo(
    () => atlas.getIndicator(selectedIndicatorId) || allIndicators[0],
    [selectedIndicatorId, allIndicators]
  );

  // Historical Timeline Playback State (2015–2024)
  const [timelineYear, setTimelineYear] = useState<number>(2024);
  const [isPlayingTimeline, setIsPlayingTimeline] = useState<boolean>(false);
  const [playSpeed, setPlaySpeed] = useState<number>(1.0);
  const playbackTimerRef = React.useRef<NodeJS.Timeout | null>(null);

  // Autoplay loop timer with variable speed
  React.useEffect(() => {
    if (isPlayingTimeline) {
      const intervalMs = Math.round(800 / playSpeed);
      playbackTimerRef.current = setInterval(() => {
        setTimelineYear(prev => (prev >= 2024 ? 2015 : prev + 1));
      }, intervalMs);
    } else if (playbackTimerRef.current) {
      clearInterval(playbackTimerRef.current);
    }
    return () => {
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    };
  }, [isPlayingTimeline, playSpeed]);

  const rankings = useMemo(() => {
    const indicator = atlas.getIndicator(selectedIndicatorId);
    if (!indicator) return [];

    const entities = atlas.getAllEntities();
    const items: { entity: AtlasEntity; obs: Observation }[] = [];

    for (const ent of entities) {
      const obsList = atlas.getObservations(ent.id, selectedIndicatorId);
      // Find observation for selected timelineYear, or closest prior observation
      const matched = obsList.find(o => o.period === timelineYear) ||
        [...obsList].reverse().find(o => o.period <= timelineYear) ||
        atlas.getLatestObservation(ent.id, selectedIndicatorId);

      if (matched && matched.value !== null && !isNaN(matched.value)) {
        items.push({ entity: ent, obs: matched });
      }
    }

    items.sort((a, b) => sortAscending ? (a.obs.value as number) - (b.obs.value as number) : (b.obs.value as number) - (a.obs.value as number));

    return items.map((item, idx) => ({
      rank: idx + 1,
      entity: item.entity,
      value: item.obs.value as number,
      formattedValue: formatValueByUnit(item.obs.value, indicator.unit),
      unit: indicator.unit,
      year: item.obs.period,
      source: item.obs.sourceId
    }));
  }, [selectedIndicatorId, sortAscending, timelineYear, extendedLoaded, obsRevision]);

  // Correlation Dataset
  const correlationData = useMemo(() => {
    return getCorrelationDataset(corrIndicatorX, corrIndicatorY);
  }, [corrIndicatorX, corrIndicatorY, extendedLoaded, obsRevision]);

  // Statistical Regression & Correlation Calculations
  const correlationStats = useMemo(() => {
    return computeLinearRegression(correlationData);
  }, [correlationData]);

  // Time Series Dataset
  const timeSeriesData = useMemo(() => {
    return getMultiCountryTimeSeries(selectedCountries, selectedIndicatorId);
  }, [selectedCountries, selectedIndicatorId, extendedLoaded, obsRevision]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Rank', 'Country ID', 'Country Name', 'Region', 'Indicator ID', 'Value', 'Unit', 'Source', 'Period'];
    const rows = rankings.map(r => [
      escapeCsvCell(r.rank),
      escapeCsvCell(r.entity.id),
      escapeCsvCell(r.entity.name, { quoteAllStrings: true }),
      escapeCsvCell(r.entity.region, { quoteAllStrings: true }),
      escapeCsvCell(selectedIndicatorId),
      escapeCsvCell(r.value),
      escapeCsvCell(r.unit, { quoteAllStrings: true }),
      escapeCsvCell(r.source, { quoteAllStrings: true }),
      escapeCsvCell(r.year)
    ]);

    const csvContent = '\uFEFF' + [headers.map(h => escapeCsvCell(h)).join(','), ...rows.map(e => e.join(','))].join('\r\n');
    downloadFile(`africa_atlas_${selectedIndicatorId}_rankings.csv`, csvContent, 'text/csv;charset=utf-8');
  };

  // Export JSON
  const handleExportJSON = () => {
    const exportPayload = {
      indicator: currentIndicator,
      generatedAt: new Date().toISOString(),
      license: 'CC-BY-4.0 Open Access',
      rankings: rankings.map(r => ({
        rank: r.rank,
        id: r.entity.id,
        name: r.entity.name,
        region: r.entity.region,
        value: r.value,
        unit: r.unit,
        source: r.source,
        year: r.year
      }))
    };

    downloadFile(
      `africa_atlas_${selectedIndicatorId}_rankings.json`,
      JSON.stringify(exportPayload, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const buildActiveSliceCitationInput = () => {
    if (activeTab === 'correlation') {
      const indX = atlas.getIndicator(corrIndicatorX);
      const indY = atlas.getIndicator(corrIndicatorY);
      return {
        id: `corr_${corrIndicatorX}_${corrIndicatorY}`,
        title: `Bivariate Analysis: ${indX?.name || corrIndicatorX} vs. ${indY?.name || corrIndicatorY}`,
        indicatorCodes: [corrIndicatorX, corrIndicatorY],
        entityIds: correlationData.map(d => d.entityId),
        preferredSource: [indX?.preferredSource, indY?.preferredSource].filter(Boolean).join(' / ') || 'Multilateral Snapshot',
        sourceDataset: [indX?.sourceDataset, indY?.sourceDataset].filter(Boolean).join(', '),
        hashFragment: 'analytics',
      };
    }
    return {
      id: `${selectedIndicatorId}_${timelineYear}`,
      title: `${currentIndicator.name} (${selectedIndicatorId}, ${timelineYear})`,
      indicatorCodes: [selectedIndicatorId],
      entityIds: activeTab === 'timeseries' ? selectedCountries : rankings.map(r => r.entity.id),
      preferredSource: currentIndicator.preferredSource || 'World Bank / Multilateral',
      sourceDataset: currentIndicator.sourceDataset,
      hashFragment: 'analytics',
    };
  };

  const handleExportBibTeX = () => exportDatasetSliceBibTeX(buildActiveSliceCitationInput());
  const handleExportRIS = () => exportDatasetSliceRIS(buildActiveSliceCitationInput());

  return (
    <section aria-label="Indicator Analytics and Comparative Engine" className="density-section space-y-8 animate-in fade-in duration-200">
      {/* Header Banner - Matches Global Japandi Standard */}
      <header className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 sm:p-6 md:p-8 shadow-sm transition-colors">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {tOr('app.title', 'Africa Atlas')} · {tOr('nav.analytics', 'Indicator Analytics')}
            </p>
            <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-zinc-100 font-display text-balance">
              {tOr('nav.analytics', 'Indicator Analytics & Comparative Engine')}
            </h1>
            <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-400">
              Explore 50+ normalized socio-economic indicators across 54 African nations with real-time domain filtering and live search.
            </p>
          </div>

          {/* Mode Switcher */}
          <AtlasTabList<'rankings' | 'timeseries' | 'correlation'>
            ariaLabel="Analytical mode switcher"
            className="relative flex bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-1 sm:p-1.5 rounded-2xl shrink-0 max-w-full overflow-x-auto no-scrollbar"
            value={activeTab}
            onChange={handleAnalyticsTabChange}
            items={[
              { id: 'rankings', tabId: 'analytics-mode-tab-rankings', controlsId: 'analytics-mode-panel-rankings', label: tOr('analytics.tab_rankings', 'Rankings'), icon: <TrendingUp className="w-4 h-4 relative z-10" /> },
              { id: 'timeseries', tabId: 'analytics-mode-tab-timeseries', controlsId: 'analytics-mode-panel-timeseries', label: tOr('analytics.tab_timeseries', 'Time Series'), icon: <Layers className="w-4 h-4 relative z-10" /> },
              { id: 'correlation', tabId: 'analytics-mode-tab-correlation', controlsId: 'analytics-mode-panel-correlation', label: tOr('analytics.tab_correlation', 'Correlations'), icon: <ScatterIcon className="w-4 h-4 relative z-10" /> },
            ]}
            getTabClassName={(_item, isActive) =>
              `relative px-2.5 sm:px-3.5 py-2 rounded-xl text-xs md:text-sm font-semibold transition-colors duration-150 cursor-pointer select-none flex items-center gap-1.5 sm:gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isActive
                  ? 'text-white dark:text-zinc-950 font-bold shadow-xs'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
              }`
            }
            renderActiveIndicator={() => (
              <m.div
                layoutId="analyticsModeSwitch"
                className="absolute inset-0 rounded-xl bg-zinc-900 dark:bg-white shadow-xs"
                transition={prefersReducedMotion ? { duration: 0 } : SPRING_TACTILE}
              />
            )}
            renderItem={({ item, activeIndicator }) => (
              <>
                {activeIndicator}
                {item.icon}
                <span className="relative z-10">{item.label}</span>
              </>
            )}
          />
        </div>
      </header>

      {/* Universal Domain Selector & Quick Search Card */}
      <div className="density-card rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6 md:p-7 shadow-sm transition-colors space-y-5">
        {/* Domain Filter Controls */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 font-mono uppercase tracking-wider">
              <ListFilter className="w-3.5 h-3.5 text-emerald-500" />
              {tOr('analytics.select_domain', 'Select Domain')}
            </span>
            <span className="text-2xs font-mono text-zinc-500 dark:text-zinc-400">
              Active Domain: <strong className="text-zinc-900 dark:text-zinc-200">{selectedDomain}</strong>
            </span>
          </div>

          <AtlasTabList<string>
            ariaLabel="Select indicator domain"
            className="flex flex-wrap items-center gap-2 pt-1"
            value={selectedDomain}
            onChange={handleDomainChange}
            items={DOMAIN_CONFIGS.map((d) => ({ id: d.id, label: d.label }))}
            getTabClassName={(_item, isSelected) =>
              `relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors duration-150 cursor-pointer select-none whitespace-nowrap flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isSelected
                  ? 'text-white dark:text-zinc-950 font-bold shadow-xs'
                  : 'bg-zinc-50 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`
            }
            renderActiveIndicator={() => (
              <m.div
                layoutId="analyticsDomainPill"
                className="absolute inset-0 rounded-xl bg-zinc-900 dark:bg-zinc-100 shadow-xs"
                transition={prefersReducedMotion ? { duration: 0 } : SPRING_TACTILE}
              />
            )}
            renderItem={({ item, isActive, activeIndicator }) => (
              <>
                {activeIndicator}
                {isActive && <Check className="w-3 h-3 text-emerald-400 dark:text-emerald-600 relative z-10" />}
                <span className="relative z-10">{item.label}</span>
              </>
            )}
          />
        </div>

        {/* Quick Search Autocomplete & Actions */}
        <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex-1">
            <IndicatorQuickSearch
              selectedIndicatorId={selectedIndicatorId}
              onSelectIndicator={id => {
                handleIndicatorChange(id);
                const ind = atlas.getIndicator(id);
                if (ind) {
                  const matchingDomain = DOMAIN_CONFIGS.find(d => indicatorMatchesDomain(ind, d.id));
                  if (matchingDomain && selectedDomain !== 'All') {
                    setSelectedDomain(matchingDomain.id);
                  }
                }
              }}
              selectedDomain={selectedDomain}
              placeholder="Quick search 50+ indicators as you type (e.g. GDP, Life Expectancy, Population, Health)..."
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-semibold border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title="Download full indicator rankings as CSV"
            >
              <Download className="w-3.5 h-3.5 text-emerald-500" /> Export CSV
            </button>
            <button
              type="button"
              onClick={handleExportJSON}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-semibold border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title="Download full indicator dataset as JSON"
            >
              <Download className="w-3.5 h-3.5 text-cyan-500" /> Export JSON
            </button>
            <button
              type="button"
              onClick={handleExportBibTeX}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-mono font-semibold border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title="Download BibTeX citation (.bib) for active indicator slice"
            >
              <Quote className="w-3.5 h-3.5 text-amber-500" /> .BibTeX
            </button>
            <button
              type="button"
              onClick={handleExportRIS}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-mono font-semibold border border-zinc-200 dark:border-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              title="Download RIS citation (.ris) for Zotero / EndNote"
            >
              <Quote className="w-3.5 h-3.5 text-violet-500" /> .RIS
            </button>
          </div>
        </div>
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {activeTab === 'rankings' &&
          `Rankings mode: ${currentIndicator.name} for ${timelineYear}, ${rankings.length} nations shown.`}
        {activeTab === 'timeseries' &&
          `Time series mode: ${currentIndicator.name} across ${selectedCountries.length} selected countries.`}
        {activeTab === 'correlation' &&
          `Correlation mode: ${correlationData.length} nations plotted, Pearson r equals ${correlationStats.r.toFixed(3)}.`}
      </div>

      {activeOverrides.length > 0 && (
        <div className="rounded-2xl border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/40 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="text-amber-950 dark:text-amber-200 font-sans">
            <strong className="font-semibold">Live API Override Active ({activeOverrides.length}):</strong>{' '}
            <span className="font-mono tabular-nums text-2xs">
              {activeOverrides.slice(0, 3).map((o) => `${o.entityId} ${o.indicatorId} (${o.period})`).join(' · ')}
              {activeOverrides.length > 3 ? ` · +${activeOverrides.length - 3} more` : ''}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                for (const ov of activeOverrides) {
                  atlas.revertLiveObservation(ov.entityId, ov.indicatorId, ov.period);
                }
              }}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 font-semibold hover:bg-amber-100 dark:hover:bg-amber-900/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              Reset ({activeOverrides.length})
            </button>
            <button
              type="button"
              onClick={() => atlasModalStore.openApiHub()}
              className="text-amber-900 dark:text-amber-300 font-semibold hover:underline underline-offset-2 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              API Hub
            </button>
            <button
              type="button"
              onClick={() => navigateToAtlasRoute('provenance', onNavigateTab)}
              className="text-amber-900 dark:text-amber-300 font-semibold underline underline-offset-2 cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              Provenance →
            </button>
          </div>
        </div>
      )}

      {/* Mode Content Tabpanel */}
      <div
        id={`analytics-mode-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`analytics-mode-tab-${activeTab}`}
      >
      <AnimatedTabPanel tabKey={activeTab} className="density-section space-y-6">
      {/* VIEW MODE 1: RANKINGS TABLE */}
      {activeTab === 'rankings' && (
        <div className="density-section space-y-6">
          {/* Indicator Info Banner - Styled as elevated sub-card */}
          <div 
            className="density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs shadow-xs transition-colors bg-[var(--region-pan-african-calm)]"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-2xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  {currentIndicator.domain}
                </span>
                <span aria-hidden="true" className="text-zinc-400">·</span>
                <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{currentIndicator.name}</span>
                <span className="font-mono text-zinc-500 dark:text-zinc-400">{currentIndicator.id}</span>
              </div>
              <p className="density-prose density-line-clamp text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">{currentIndicator.definition}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-zinc-600 dark:text-zinc-400 shrink-0">
              <span>Unit: <strong className="text-zinc-900 dark:text-zinc-200">{currentIndicator.unit}</strong></span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => handleVisualizeOnMap(selectedIndicatorId)}
                className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-800 transition-colors cursor-pointer font-semibold shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                title="Inspect this indicator across all African nations on the spatial map"
              >
                <Globe2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{tOr('analytics.visualize_map', 'Visualize on Map ↗')}</span>
              </button>
              <button
                type="button"
                onClick={() => setSortAscending(!sortAscending)}
                className="flex items-center gap-1.5 bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 transition-colors cursor-pointer font-semibold shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-emerald-500" /> 
                <span>{sortAscending ? 'Lowest First (Ascending)' : 'Highest First (Descending)'}</span>
              </button>
            </div>
          </div>

          {/* Interactive Historical Playback Scrubber (2015–2024) */}
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/30 p-3 sm:p-4 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsPlayingTimeline(prev => !prev)}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer shadow-xs ${
                  isPlayingTimeline
                    ? 'bg-amber-700 hover:bg-amber-800 text-white shadow-amber-700/30'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30'
                }`}
                title={isPlayingTimeline ? 'Pause temporal playback' : 'Play 2015–2024 temporal progression'}
                aria-label={isPlayingTimeline ? 'Pause playback' : 'Play progression'}
              >
                {isPlayingTimeline ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setTimelineYear(prev => Math.max(2015, prev - 1))}
                  disabled={timelineYear <= 2015}
                  className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 disabled:opacity-40 cursor-pointer"
                  title="Step backward 1 year"
                  aria-label="Step backward 1 year"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setTimelineYear(prev => Math.min(2024, prev + 1))}
                  disabled={timelineYear >= 2024}
                  className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 disabled:opacity-40 cursor-pointer"
                  title="Step forward 1 year"
                  aria-label="Step forward 1 year"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setTimelineYear(2024)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-emerald-600 transition-colors cursor-pointer"
                  title="Reset to latest 2024 observation baseline"
                  aria-label="Reset to 2024"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                {/* Speed Controls */}
                <div className="flex items-center ml-1 bg-white dark:bg-zinc-900 p-0.5 rounded-lg border border-emerald-200/80 dark:border-emerald-800/80">
                  {[0.5, 1, 2].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setPlaySpeed(s)}
                      className={`px-1.5 py-0.5 rounded text-4xs font-mono font-bold transition-all cursor-pointer ${
                        playSpeed === s
                          ? 'bg-emerald-700 text-white shadow-2xs'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-emerald-700'
                      }`}
                      title={`Play at ${s}x speed`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col pl-2 border-l border-emerald-300 dark:border-emerald-800">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-xl font-black font-mono font-tabular tabular-nums text-emerald-950 dark:text-emerald-100">
                    {timelineYear}
                  </span>
                  <span className="text-3xs font-mono font-bold uppercase text-emerald-700 dark:text-emerald-400">
                    {timelineYear === 2024 ? 'Baseline' : `${2024 - timelineYear}y ago`}
                  </span>
                </div>
              </div>
            </div>

            {/* Slider Scrubber */}
            <div className="flex-1 w-full max-w-lg flex items-center gap-3">
              <span className="text-3xs font-mono font-bold text-zinc-600 dark:text-zinc-400">2015</span>
              <input
                type="range"
                min={2015}
                max={2024}
                step={1}
                value={timelineYear}
                onChange={(e) => setTimelineYear(Number(e.target.value))}
                className="w-full h-1.5 bg-emerald-200 dark:bg-emerald-900/60 rounded-lg appearance-none cursor-pointer accent-emerald-700"
                aria-label="Select Observation Year"
              />
              <span className="text-3xs font-mono font-bold text-zinc-600 dark:text-zinc-400">2024</span>
            </div>
          </div>

          {/* Rankings Table Card - Header Style Match */}
          <div className="overflow-x-auto rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-xl">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/90 font-mono text-zinc-600 dark:text-zinc-400">
                <tr>
                  <th className="py-3.5 px-4 w-16 text-center">Rank</th>
                  <th className="py-3.5 px-4">Country / Sovereign State</th>
                  <th className="py-3.5 px-4">UN Region</th>
                  <th className="py-3.5 px-4 text-right">Observation Value ({currentIndicator.unit})</th>
                  <th className="py-3.5 px-4 text-right">Reference Year</th>
                  <th className="py-3.5 px-4 text-center">Data Source &amp; Provenance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                {rankings.map(item => (
                  <tr
                    key={item.entity.id}
                    className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors group"
                  >
                    <td className="py-3.5 px-4 font-mono tabular-nums font-bold text-center text-zinc-500 group-hover:text-emerald-600">
                      #{item.rank}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => onSelectCountry(item.entity.id)}
                        className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-md"
                      >
                        <CountryFlag entityId={item.entity.id} size="sm" />
                        <span className="font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          {item.entity.name}
                        </span>
                        <span className="text-3xs font-mono text-zinc-500 dark:text-zinc-400">{item.entity.id}</span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-600 dark:text-zinc-400">{item.entity.region}</td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                      {item.value != null && !isNaN(item.value) ? item.value.toLocaleString() : '—'}{' '}
                      <span className="text-xs font-normal text-zinc-600 dark:text-zinc-400">{item.unit}</span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-zinc-600 dark:text-zinc-400">{item.year}</td>
                    <td className="py-3.5 px-4 text-center">
                      <DataSourceBadge entityId={item.entity.id} indicatorId={selectedIndicatorId} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW MODE 2: TIME SERIES */}
      {activeTab === 'timeseries' && (
        <AnalyticsTimeSeriesTab
          currentIndicator={currentIndicator}
          selectedIndicatorId={selectedIndicatorId}
          selectedCountries={selectedCountries}
          onChangeSelectedCountries={setSelectedCountries}
          validSavedCountries={validSavedCountries}
          allEntities={allEntities}
          timeSeriesData={timeSeriesData}
          prefersReducedMotion={prefersReducedMotion}
          loadSavedLabel={tOr('analytics.load_saved', 'Load Saved')}
          onNavigateTab={onNavigateTab}
        />
      )}

      {/* VIEW MODE 3: BIVARIATE CORRELATION EXPLORER & REGRESSION WORKBENCH */}
      {activeTab === 'correlation' && (
        <AnalyticsCorrelationTab
          corrIndicatorX={corrIndicatorX}
          corrIndicatorY={corrIndicatorY}
          onUpdateCorrAxes={updateCorrAxes}
          allIndicators={allIndicators}
          correlationData={correlationData}
          correlationStats={correlationStats}
          prefersReducedMotion={prefersReducedMotion}
          visualizeMapLabel={tOr('analytics.visualize_map', 'Visualize on Map ↗')}
          onSelectCountry={onSelectCountry}
          onVisualizeBivariateOnMap={handleVisualizeBivariateOnMap}
          onNavigateTab={onNavigateTab}
        />
      )}
      </AnimatedTabPanel>
      </div>
    </section>
  );
};

export default AnalyticsView;
