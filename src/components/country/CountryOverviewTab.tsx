import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Sparkles,
  Trees,
  Globe,
  Award,
  TrendingUp,
  Users,
} from 'lucide-react';
import { atlas } from '../../data/atlas-store';
import type { AtlasEntity, HeritageSite } from '../../data/types';
import {
  formatPopulation,
  formatGDP,
  formatCurrency,
  formatPercentage,
  formatHDI,
  formatArea,
} from '../../data/atlas-formatters';
import { CountryFlag } from '../CountryFlag';
import { DataSourceBadge } from '../DataSourceBadge';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import {
  AtlasChartTooltip,
  ATLAS_CHART_GRID_PROPS,
  ATLAS_CHART_AXIS_PROPS,
} from '../common/AtlasChartTooltip';
import {
  ConnectedObservatoryPanel,
  type ConnectedObservatorySummary,
} from './ConnectedObservatoryPanel';
import { useTOr, useLocaleNamespace, useOptionalTranslation } from '../../i18n/LanguageContext';
import { useAtlasExtendedLoaded } from '../../hooks/useAtlasExtendedLoaded';
import {
  resolveOfflineCountryBriefLocale,
  useOfflineCountryBriefs,
} from '../../i18n/offlineSummariesLoader';
import {
  INCOME_LEVEL_KEY,
  GEO_TYPE_KEY,
  GOVERNMENT_TYPE_KEY,
  localizeRegion,
} from '../../data/countryMetadataI18n';

export interface CountryOverviewTabProps {
  entity: AtlasEntity;
  pop: number | null;
  gdp: number | null;
  gdpPerCapita: number | null;
  hdi: number | null;
  hdiCatLabel: string;
  electricity: number | null;
  countryCalmClass: string;
  gdpSeries: Array<{ year: string; gdp: number | null; growth: number | null }>;
  popSeries: Array<{ year: string; population: number | null }>;
  prefersReducedMotion: boolean | null;
  heritageSites: HeritageSite[];
  connectedObservatory: ConnectedObservatorySummary;
  climateTeaserLabel: string;
  onSelectTab: (tab: 'climate') => void;
  onSelectCountry: (entityId: string) => void;
  onNavigateObservatory: (target: string) => void;
  onOpenCiteDossier: () => void;
}

export const CountryOverviewTab: React.FC<CountryOverviewTabProps> = ({
  entity,
  pop,
  gdp,
  gdpPerCapita,
  hdi,
  hdiCatLabel,
  electricity,
  countryCalmClass,
  gdpSeries,
  popSeries,
  prefersReducedMotion,
  heritageSites,
  connectedObservatory,
  climateTeaserLabel,
  onSelectTab,
  onSelectCountry,
  onNavigateObservatory,
  onOpenCiteDossier,
}) => {
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const extendedLoaded = useAtlasExtendedLoaded();
  const translationCtx = useOptionalTranslation();
  const briefLang = resolveOfflineCountryBriefLocale(translationCtx?.language ?? 'en');
  const offlineBriefs = useOfflineCountryBriefs(briefLang);
  const offlineCountryBrief = offlineBriefs?.[entity.id] ?? null;

  return (
    <div className="density-grid grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: General Facts Card */}
      <div className="lg:col-span-6 density-section space-y-6">
        {/* Why This Nation Matters: Executive Strategic Insight */}
        <div
          className={`density-card rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-3 shadow-xs transition-colors ${countryCalmClass}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-2xs font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> {tOr('country.macro_role', 'Macroeconomic & Regional Role')}
            </span>
            <span className="text-3xs font-mono text-zinc-600 dark:text-zinc-400">{tOr('country.harmonized_2024', 'Harmonized 2024')}</span>
          </div>
          <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 font-display">
            {tOr('country.why_matters_title', 'Why {name} Matters in Pan-African Growth').replace('{name}', entity.name)}
          </h2>
          <p className="density-prose text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            {e('country.why_matters_body')
              .replace('{region}', localizeRegion(entity.region, tOr))
              .replace(/\{name\}/g, entity.name)
              .replace('{pop}', formatPopulation(pop))
              .replace('{gdp}', formatGDP(gdp))
              .replace('{blocs}', entity.blocs.join(', '))}
          </p>
          {offlineCountryBrief && (
            <p
              lang={briefLang}
              dir={briefLang === 'ar' ? 'rtl' : 'ltr'}
              className="density-prose text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed border-t border-zinc-200/60 dark:border-zinc-800/80 pt-2.5"
            >
              <span className="font-mono text-3xs uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mr-1.5">
                {`${tOr('country.offline_brief_label', 'Offline brief')} · ${briefLang.toUpperCase()}`}
              </span>
              {offlineCountryBrief}
            </p>
          )}
          <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-zinc-700 dark:text-zinc-300 tabular-nums">
            <span>{tOr('country.capita_short', 'Capita')}: <strong className="text-zinc-900 dark:text-zinc-100">{formatCurrency(gdpPerCapita)}</strong></span>
            <span aria-hidden="true" className="text-zinc-400">·</span>
            <span>
              {tOr('country.hdi_short', 'HDI')}:{' '}
              <strong className="text-zinc-900 dark:text-zinc-100">
                {formatHDI(hdi)}
                {hdi !== null && Number.isFinite(hdi) ? ` (${hdiCatLabel.split(' ')[0]})` : ''}
              </strong>
            </span>
            <span aria-hidden="true" className="text-zinc-400">·</span>
            <span>{tOr('country.grid_short', 'Grid')}: <strong className="text-zinc-900 dark:text-zinc-100">{formatPercentage(electricity)}</strong></span>
          </div>
        </div>

        {/* Climate Teaser Banner in Overview */}
        <button
          type="button"
          onClick={() => onSelectTab('climate')}
          className="w-full text-left rounded-2xl border border-emerald-200 dark:border-emerald-800/70 bg-white/95 dark:bg-zinc-900/90 p-4 flex items-center justify-between gap-4 cursor-pointer hover:border-emerald-300 dark:hover:border-emerald-700 shadow-xs transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
              <Trees className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider font-mono">
                {climateTeaserLabel}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                {tOr('country.climate_teaser_sub', '12-Month Cycles, Live Weather, Vulnerability Matrix & Resilience')}
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 group-hover:translate-x-1 transition-transform flex items-center gap-1 font-mono shrink-0">
            {tOr('country.explore_arrow', 'Explore →')}
          </span>
        </button>

        <div
          className={`density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors ${countryCalmClass}`}
        >
          <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2 border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
            <Globe className="w-4 h-4 text-emerald-500" /> {tOr('country.geo_profile', 'Geographic & National Profile')}
          </h2>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-zinc-600 dark:text-zinc-400 font-medium">{tOr('country.capital_city', 'Capital City')}</span>
              <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">{entity.capital}</div>
            </div>
            <div>
              <span className="text-zinc-600 dark:text-zinc-400 font-medium">{tOr('country.land_area', 'Land Area')}</span>
              <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">{formatArea(entity.landAreaKm2)}</div>
            </div>
            <div>
              <span className="text-zinc-600 dark:text-zinc-400 font-medium">{tOr('country.currency', 'Currency')}</span>
              <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">
                {entity.currency.name} ({entity.currency.code}, {entity.currency.symbol})
              </div>
            </div>
            <div>
              <span className="text-zinc-600 dark:text-zinc-400 font-medium">{tOr('country.income_class', 'Income Classification')}</span>
              <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">
                {INCOME_LEVEL_KEY[entity.incomeLevel] ? e(INCOME_LEVEL_KEY[entity.incomeLevel]) : entity.incomeLevel}
                {' · '}
                {GEO_TYPE_KEY[entity.geographicType] ? e(GEO_TYPE_KEY[entity.geographicType]) : entity.geographicType}
              </div>
            </div>
            <div>
              <span className="text-zinc-600 dark:text-zinc-400 font-medium">{tOr('country.official_langs', 'Official Languages')}</span>
              <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">
                {entity.languages.official.join(', ')}
              </div>
            </div>
            <div>
              <span className="text-zinc-600 dark:text-zinc-400 font-medium">{tOr('country.gov_form', 'Government Form')}</span>
              <div className="font-semibold text-zinc-800 dark:text-zinc-200 text-sm mt-0.5">
                {GOVERNMENT_TYPE_KEY[entity.governmentType] ? e(GOVERNMENT_TYPE_KEY[entity.governmentType]) : entity.governmentType}
              </div>
            </div>
          </div>

          {/* Bordering Nations */}
          <div className="pt-3 border-t border-zinc-200/60 dark:border-zinc-800">
            <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">{tOr('country.land_borders', 'Land Borders')} ({(entity.borders || []).length}):</span>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {entity.borders && entity.borders.length > 0 ? (
                entity.borders.map((borderId) => {
                  const borderEntity = atlas.getEntity(borderId);
                  return (
                    <button
                      type="button"
                      key={borderId}
                      onClick={() => onSelectCountry(borderId)}
                      className="flex items-center gap-1.5 bg-white/80 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 text-xs px-2.5 py-1 rounded-lg border border-zinc-200/80 dark:border-zinc-700 transition-colors cursor-pointer shadow-xs"
                    >
                      <CountryFlag entityId={borderId} size="xs" />
                      <span>{borderEntity?.name || borderId}</span>
                    </button>
                  );
                })
              ) : (
                <span className="text-xs text-zinc-600 dark:text-zinc-400 italic">{tOr('country.no_land_borders', 'No land borders or regional insular state')}</span>
              )}
            </div>
          </div>
        </div>

        {/* Economic Drivers & Facts */}
        <div
          className={`density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors ${countryCalmClass}`}
        >
          <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2 border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
            <Award className="w-4 h-4 text-amber-500" /> {tOr('country.strategic_exports', 'Strategic Commodities & Exports')}
          </h2>
          <div className="space-y-3">
            <div>
              <span className="text-xs text-zinc-600 dark:text-zinc-400">{tOr('country.key_exports', 'Key Export Commodities')}</span>
              <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 mt-1 leading-relaxed">
                {Array.isArray(entity.facts?.majorExports)
                  ? entity.facts.majorExports.join(' · ')
                  : !extendedLoaded
                    ? tOr('country.loading_short', 'Loading…')
                    : tOr('country.default_exports', 'Petroleum · Mineral ores · Agricultural produce')}
              </div>
            </div>
            <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800">
              <span className="text-xs text-zinc-600 dark:text-zinc-400">{tOr('country.trading_partners', 'Major Trading Partners')}</span>
              <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mt-1 leading-relaxed">
                {Array.isArray(entity.facts?.majorTradingPartners)
                  ? entity.facts.majorTradingPartners.join(' · ')
                  : !extendedLoaded
                    ? tOr('country.loading_short', 'Loading…')
                    : tOr('country.default_partners', 'African Union · EU · Global Partners')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: GDP Trajectory Preview Chart */}
      <div className="lg:col-span-6 density-section space-y-6">
        <div
          className={`density-card rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors ${countryCalmClass}`}
        >
          <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
            <div>
              <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-500" /> {tOr('country.gdp_trajectory', 'Gross Domestic Product Trajectory')}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{tOr('country.gdp_trajectory_sub', 'Nominal GDP in USD Billions (2015-2024)')}</p>
            </div>
            <DataSourceBadge entityId={entity.id} indicatorId="NY.GDP.MKTP.CD" />
          </div>

          <div className="h-64 min-h-[256px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={220}>
              <AreaChart data={gdpSeries}>
                <defs>
                  <linearGradient id="gdpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid {...ATLAS_CHART_GRID_PROPS} />
                <XAxis dataKey="year" {...ATLAS_CHART_AXIS_PROPS} textAnchor="middle" />
                <YAxis {...ATLAS_CHART_AXIS_PROPS} tickFormatter={(v) => `$${v}B`} />
                <Tooltip
                  content={
                    <AtlasChartTooltip
                      valueFormatter={(val) => [
                        val !== null && val !== undefined && Number.isFinite(Number(val))
                          ? `$${Number(val).toFixed(2)} ${tOr('country.unit_billion', 'Billion')}`
                          : '—',
                        tOr('country.col_nominal_gdp', 'Nominal GDP'),
                      ]}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="gdp"
                  stroke="#06b6d4"
                  strokeWidth={2.5}
                  fill="url(#gdpGrad)"
                  isAnimationActive={!prefersReducedMotion}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <ChartAccessibleTable
            caption={tOr('country.gdp_table_caption', '{name} nominal GDP trajectory in USD billions').replace('{name}', entity.name)}
            headers={[tOr('country.col_year', 'Year'), tOr('country.col_nominal_gdp_b', 'Nominal GDP (USD Billions)'), tOr('country.col_real_growth_pct', 'Real Growth (%)')]}
            rows={gdpSeries.map((d) => [
              d.year,
              d.gdp !== null ? d.gdp.toFixed(2) : '—',
              d.growth !== null ? d.growth.toFixed(2) : '—',
            ])}
          />
        </div>

        {/* Population Trajectory Chart */}
        <div
          className={`density-card cv-auto rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors ${countryCalmClass}`}
        >
          <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
            <div>
              <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-500" /> {tOr('country.pop_expansion', 'Population Expansion')}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{tOr('country.pop_expansion_sub', 'Total Population in Millions (2015-2024)')}</p>
            </div>
            <DataSourceBadge entityId={entity.id} indicatorId="SP.POP.TOTL" />
          </div>

          <div className="h-48 min-h-[192px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={170}>
              <AreaChart data={popSeries}>
                <defs>
                  <linearGradient id="popGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid {...ATLAS_CHART_GRID_PROPS} />
                <XAxis dataKey="year" {...ATLAS_CHART_AXIS_PROPS} />
                <YAxis {...ATLAS_CHART_AXIS_PROPS} tickFormatter={(v) => `${v}M`} />
                <Tooltip
                  content={
                    <AtlasChartTooltip
                      valueFormatter={(val) => [
                        val !== null && val !== undefined && Number.isFinite(Number(val))
                          ? `${Number(val).toFixed(2)} ${tOr('country.unit_million', 'Million')}`
                          : '—',
                        tOr('regional.population', 'Population'),
                      ]}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="population"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  fill="url(#popGrad)"
                  isAnimationActive={!prefersReducedMotion}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <ChartAccessibleTable
            caption={tOr('country.pop_table_caption', '{name} population expansion in millions').replace('{name}', entity.name)}
            headers={[tOr('country.col_year', 'Year'), tOr('country.col_pop_millions', 'Population (Millions)')]}
            rows={popSeries.map((d) => [d.year, d.population])}
          />
        </div>
      </div>

      {/* Full-Width Connected Observatory Records */}
      <ConnectedObservatoryPanel
        entity={entity}
        countryCalmClass={countryCalmClass}
        heritageSites={heritageSites}
        connectedObservatory={connectedObservatory}
        onNavigateObservatory={onNavigateObservatory}
        onOpenCiteDossier={onOpenCiteDossier}
      />
    </div>
  );
};

export default CountryOverviewTab;
