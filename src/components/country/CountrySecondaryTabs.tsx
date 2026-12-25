import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  DollarSign,
  Pickaxe,
  BatteryCharging,
  ArrowUpRight,
} from 'lucide-react';
import { atlas } from '../../data/atlas-store';
import { formatPercentage } from '../../data/atlas-formatters';
import { DataSourceBadge } from '../DataSourceBadge';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import { AtlasChartTooltip } from '../common/AtlasChartTooltip';
import { CountryCivicAndHeritageTabs } from './CountryCivicAndHeritageTabs';
import type { HeritageSite, SubnationalUnit, MediaLinks } from '../../data/types';
import type { CountryMineralsProfile, CountryTradeProfile } from '../../data/criticalMineralsData';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../../hooks/useAtlasExtendedLoaded';
import { resolveRegionCalmSurfaceClass } from '../../data/unGeoschemeColors';
import { useTOr, useLocaleNamespace } from '../../i18n/LanguageContext';
import {
  MINERAL_CATEGORY_KEY,
  MINERAL_REFINING_AMBITION_KEY,
  MINERAL_REFINING_KEY,
  MINERAL_STRATEGIC_APP_KEY,
  translateEditorialLookup,
} from '../../data/countryMetadataI18n';

export type CountrySecondaryTabType =
  | 'economy'
  | 'demographics'
  | 'health_edu'
  | 'infrastructure'
  | 'governance'
  | 'heritage'
  | 'subnational'
  | 'provenance';

export interface CountrySecondaryTabsProps {
  activeTab: CountrySecondaryTabType;
  entity: {
    id: string;
    name: string;
  };
  countryCalmBg: string;
  gdpGrowth: number | null;
  inflation: number | null;
  debtGdp: number | null;
  life: number | null;
  literacy: number | null;
  electricity: number | null;
  ibrahimScore: number | null;
  peaceIndex: number | null;
  gdpSeries: Array<{
    year: string;
    gdp: number | null;
    growth: number | null;
  }>;
  prefersReducedMotion: boolean | null;
  mineralsProfile: CountryMineralsProfile;
  tradeProfile: CountryTradeProfile;
  heritageSites: HeritageSite[];
  subnationalUnits: SubnationalUnit[];
  media: MediaLinks | undefined;
  onSelectIndicator?: (indicatorId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

export const CountrySecondaryTabs: React.FC<CountrySecondaryTabsProps> = ({
  activeTab,
  entity,
  countryCalmBg,
  gdpGrowth,
  inflation,
  debtGdp,
  life,
  literacy,
  electricity,
  ibrahimScore,
  peaceIndex,
  gdpSeries,
  prefersReducedMotion,
  mineralsProfile,
  tradeProfile,
  heritageSites,
  subnationalUnits,
  media,
  onSelectIndicator,
  onNavigateTab,
}) => {
  useAtlasExtendedLoaded();
  useAtlasObservationRevision();
  const tOr = useTOr();
  const ed = useLocaleNamespace('editorial');
  const countryCalmClass = resolveRegionCalmSurfaceClass(countryCalmBg);

  const navigateToHeritageSite = (unescoId: number) => {
    navigateToAtlasRoute(`heritage?id=${unescoId}`, onNavigateTab);
  };

  const drillToIndicator = (indicatorId: string) => {
    if (onSelectIndicator) {
      onSelectIndicator(indicatorId);
    } else {
      navigateToAtlasRoute(`analytics?indicator=${encodeURIComponent(indicatorId)}`, onNavigateTab);
    }
  };

  const drillToMapMetric = (indicatorId?: string) => {
    const target = indicatorId
      ? `map?country=${encodeURIComponent(entity.id)}&metric=${encodeURIComponent(indicatorId)}`
      : `map?country=${encodeURIComponent(entity.id)}`;
    navigateToAtlasRoute(target, onNavigateTab);
  };

  return (
    <>
      {/* TAB 3: ECONOMY & TRADE */}
      {activeTab === 'economy' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div
              className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-4 space-y-1 shadow-xs transition-colors ${countryCalmClass}`}
            >
              <span className="text-xs text-zinc-500 font-medium">{tOr('country.real_gdp_growth', 'Real GDP Growth')}</span>
              <div
                className={`text-xl font-bold font-mono tabular-nums ${
                  gdpGrowth === null || gdpGrowth === undefined || Number.isNaN(gdpGrowth)
                    ? 'text-zinc-500 dark:text-zinc-400'
                    : gdpGrowth < 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {gdpGrowth === null || gdpGrowth === undefined || Number.isNaN(gdpGrowth)
                  ? '—'
                  : `${gdpGrowth > 0 ? '+' : ''}${gdpGrowth.toFixed(1)}%`}
              </div>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <DataSourceBadge entityId={entity.id} indicatorId="NY.GDP.MKTP.KD.ZG" />
                <button
                  type="button"
                  onClick={() => drillToIndicator('NY.GDP.MKTP.KD.ZG')}
                  className="text-3xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  {tOr('country.rankings_link', 'Rankings ↗')}
                </button>
              </div>
            </div>
            <div
              className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-4 space-y-1 shadow-xs transition-colors ${countryCalmClass}`}
            >
              <span className="text-xs text-zinc-500 font-medium">{tOr('country.annual_inflation', 'Annual Inflation (CPI)')}</span>
              <div className="text-xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">{formatPercentage(inflation)}</div>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <DataSourceBadge entityId={entity.id} indicatorId="FP.CPI.TOTL.ZG" />
                <button
                  type="button"
                  onClick={() => drillToIndicator('FP.CPI.TOTL.ZG')}
                  className="text-3xs font-mono font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  {tOr('country.rankings_link', 'Rankings ↗')}
                </button>
              </div>
            </div>
            <div
              className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-4 space-y-1 shadow-xs transition-colors ${countryCalmClass}`}
            >
              <span className="text-xs text-zinc-500 font-medium">{tOr('country.govt_debt_gdp', 'General Govt Debt / GDP')}</span>
              <div className="text-xl font-bold font-mono tabular-nums text-rose-600 dark:text-rose-400">{formatPercentage(debtGdp)}</div>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <DataSourceBadge entityId={entity.id} indicatorId="GC.DOD.TOTL.GD.ZS" />
                <button
                  type="button"
                  onClick={() => drillToIndicator('GC.DOD.TOTL.GD.ZS')}
                  className="text-3xs font-mono font-semibold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  {tOr('country.rankings_link', 'Rankings ↗')}
                </button>
              </div>
            </div>
            <div
              className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-4 space-y-1 shadow-xs transition-colors ${countryCalmClass}`}
            >
              <span className="text-xs text-zinc-500 font-medium">{tOr('country.trade_openness', 'Trade Openness (% GDP)')}</span>
              <div className="text-xl font-bold font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
                {formatPercentage(atlas.getIndicatorValue(entity.id, 'NE.TRD.GNFS.ZS'))}
              </div>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <DataSourceBadge entityId={entity.id} indicatorId="NE.TRD.GNFS.ZS" />
                <button
                  type="button"
                  onClick={() => drillToIndicator('NE.TRD.GNFS.ZS')}
                  className="text-3xs font-mono font-semibold text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                >
                  {tOr('country.rankings_link', 'Rankings ↗')}
                </button>
              </div>
            </div>
          </div>

          {/* Macroeconomic Detail Chart */}
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-cyan-500" /> {tOr('country.multiyear_gdp_growth', 'Multi-Year Real GDP Growth Rate (%)')}
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gdpSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" className="dark:stroke-zinc-800" />
                  <XAxis dataKey="year" stroke="#71717a" fontSize={11} />
                  <YAxis stroke="#71717a" fontSize={11} tickFormatter={v => `${v}%`} />
                  <Tooltip
                    content={
                      <AtlasChartTooltip
                        valueFormatter={(val) => [
                          val !== null && val !== undefined && Number.isFinite(Number(val)) ? `${Number(val).toFixed(2)}%` : '—',
                          tOr('country.real_gdp_growth', 'Real GDP Growth'),
                        ]}
                      />
                    }
                  />
                  <Bar dataKey="growth" fill="#10b981" radius={[6, 6, 0, 0]} isAnimationActive={!prefersReducedMotion} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <ChartAccessibleTable
              caption={tOr('country.growth_table_caption', '{name} multi-year real GDP growth rate in percent').replace('{name}', entity.name)}
              headers={[tOr('country.col_year', 'Year'), tOr('country.col_real_growth_paren', 'Real GDP Growth (%)'), tOr('country.col_nominal_gdp_short', 'Nominal GDP ($B)')]}
              rows={gdpSeries.map(d => [d.year, d.growth !== null ? d.growth.toFixed(2) : '—', d.gdp !== null ? d.gdp.toFixed(2) : '—'])}
            />
          </div>

          {/* Critical Energy Transition Minerals Card */}
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-5 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-400">
                  <Pickaxe className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    {tOr('country.critical_minerals_title', 'Critical Energy Transition Minerals & Geological Assets')}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {tOr('country.critical_minerals_sub', 'Geological reserves, global production rank, and clean technology value addition')}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-2xs font-mono text-zinc-500 dark:text-zinc-400">
                  {tOr('country.iea_usgs_source', 'IEA & USGS Mineral Survey')}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    navigateToAtlasRoute(
                      `map?country=${encodeURIComponent(entity.id)}&minerals=1`,
                      onNavigateTab
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/10 hover:bg-amber-700 text-amber-900 dark:text-amber-200 hover:text-white border border-amber-500/30 text-2xs font-semibold transition-colors cursor-pointer"
                >
                  <span>{tOr('country.view_minerals_map', 'View on Minerals Map')}</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans">
              {mineralsProfile.summary}
            </p>

            {/* Minerals Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {mineralsProfile.keyMinerals.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800/80 space-y-2 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-mono font-black flex items-center justify-center">
                        {item.chemicalSymbol}
                      </span>
                      <div>
                        <div className="font-bold text-xs text-zinc-900 dark:text-zinc-100">
                          {item.mineral}
                        </div>
                        <div className="text-3xs text-zinc-500 font-medium">
                          {translateEditorialLookup(MINERAL_CATEGORY_KEY, item.category, ed)}
                        </div>
                      </div>
                    </div>

                    {item.globalSharePct && (
                      <div className="text-right">
                        <span className="font-mono font-extrabold text-sm text-emerald-700 dark:text-emerald-400">
                          {item.globalSharePct}%
                        </span>
                        <span className="text-4xs block font-mono text-zinc-400">
                          {tOr('country.global_share', 'Global Share')}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="text-2xs text-zinc-600 dark:text-zinc-400">
                    <span className="text-zinc-500 font-medium">{tOr('country.application_label', 'Application')}: </span>
                    {translateEditorialLookup(MINERAL_STRATEGIC_APP_KEY, item.strategicApplication, ed)}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200/50 dark:border-zinc-800/50 text-3xs">
                    <span className="text-zinc-500 font-medium">
                      {tOr('country.mining_basin', 'Mining Basin')}: <strong className="text-zinc-700 dark:text-zinc-300 font-semibold">{item.primaryLocations.join(', ')}</strong>
                    </span>
                    <span className="font-mono text-3xs text-cyan-700 dark:text-cyan-400 font-semibold">
                      {translateEditorialLookup(MINERAL_REFINING_KEY, item.refiningStatus, ed)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Strategic Ambition Callout */}
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-950 dark:text-amber-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-amber-900 dark:text-amber-300">
                <BatteryCharging className="w-3.5 h-3.5" />
                <span>{tOr('country.beneficiation_strategy', 'Domestic Beneficiation & Value Addition Strategy')}</span>
              </div>
              <p className="leading-relaxed text-2xs opacity-90">
                {(() => {
                  const ambKey = MINERAL_REFINING_AMBITION_KEY[entity.id.toUpperCase()];
                  return ambKey ? ed(ambKey, mineralsProfile.refiningAmbition) : mineralsProfile.refiningAmbition;
                })()}
              </p>
            </div>
          </div>

          {/* Bilateral Trade Flow & Destination Distribution Card */}
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-5 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-700 dark:text-cyan-400">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                    {tOr('country.trade_dist_title', 'Trade Destination Distribution & AfCFTA Integration')}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {tOr('country.trade_dist_sub', 'Export market shares and intra-continental economic exchange')}
                  </p>
                </div>
              </div>
              <div className="text-2xs font-mono text-zinc-500 dark:text-zinc-400">
                {tOr('country.comtrade_afrexim_source', 'UN Comtrade & Afreximbank')}
              </div>
            </div>

            {/* Visual Multi-Segment Distribution Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <span>{tOr('country.export_markets_pct', 'Export Markets Distribution (%)')}</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  {tOr('country.afcfta_share', 'AfCFTA Intra-African Share')}: {tradeProfile.intraAfricanSharePct}%
                </span>
              </div>
              {(() => {
                const totalShare = tradeProfile.flows.reduce((s, f) => s + Math.max(0, f.sharePct), 0) || 100;
                let accX = 0;
                return (
                  <svg
                    className="h-4 w-full rounded-lg overflow-hidden block shadow-2xs border border-zinc-200/60 dark:border-zinc-800"
                    viewBox="0 0 100 10"
                    preserveAspectRatio="none"
                    role="img"
                    aria-label={tOr('country.export_share_aria', 'Export market share distribution across trade partners')}
                  >
                    {tradeProfile.flows.map((flow, idx) => {
                      const pctWidth = (Math.max(0, flow.sharePct) / totalShare) * 100;
                      const segX = accX;
                      accX += pctWidth;
                      return (
                        <rect key={idx} x={segX} y={0} width={pctWidth} height={10} fill={flow.color}>
                          <title>{`${flow.destination}: ${flow.sharePct}%`}</title>
                        </rect>
                      );
                    })}
                  </svg>
                );
              })()}
            </div>

            {/* Trade Flow Legend Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
              {tradeProfile.flows.map((flow, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-white/70 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800/80 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 font-bold text-zinc-900 dark:text-zinc-100 text-xs">
                      <svg width="10" height="10" viewBox="0 0 10 10" className="shrink-0" aria-hidden="true">
                        <circle cx="5" cy="5" r="5" fill={flow.color} />
                      </svg>
                      <span className="truncate">{flow.destination}</span>
                    </div>
                    <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">
                      {flow.sharePct}%
                    </span>
                  </div>
                  <div className="text-2xs text-zinc-500 truncate">
                    {flow.primaryGoods}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800 text-2xs text-zinc-500 dark:text-zinc-400">
              {tradeProfile.afcftaCorridorNote}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DEMOGRAPHICS */}
      {activeTab === 'demographics' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">{tOr('country.fertility_rate', 'Fertility Rate')}</span>
            <div className="text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
              {(atlas.getIndicatorValue(entity.id, 'SP.DYN.TFRT.IN') || 4.2).toFixed(2)}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{tOr('country.fertility_sub', 'Births per woman (UN Population Division)')}</p>
            <DataSourceBadge entityId={entity.id} indicatorId="SP.DYN.TFRT.IN" />
          </div>
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">{tOr('country.urban_pop_share', 'Urban Population Share')}</span>
            <div className="text-2xl font-bold font-mono text-cyan-600 dark:text-cyan-400">
              {formatPercentage(atlas.getIndicatorValue(entity.id, 'SP.URB.TOTL.IN.ZS'))}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{tOr('country.urban_sub', 'Metropolitan and urban agglomerations')}</p>
            <DataSourceBadge entityId={entity.id} indicatorId="SP.URB.TOTL.IN.ZS" />
          </div>
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">{tOr('country.net_migration_rate', 'Net Migration Rate')}</span>
            <div className="text-2xl font-bold font-mono text-zinc-800 dark:text-zinc-200">
              {(atlas.getIndicatorValue(entity.id, 'SM.POP.NETM') || -0.8).toFixed(1)} / 1k
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{tOr('country.migration_sub', 'Annual net migrants per 1,000 population')}</p>
          </div>
        </div>
      )}

      {/* TAB 4: HEALTH & EDUCATION */}
      {activeTab === 'health_edu' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">{tOr('country.life_expectancy', 'Life Expectancy at Birth')}</span>
            <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {(life || 63).toFixed(1)} {tOr('country.years_unit', 'Years')}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{tOr('country.life_sub', 'WHO & UN DESA 2024 Estimates')}</p>
            <DataSourceBadge entityId={entity.id} indicatorId="SP.DYN.LE00.IN" />
          </div>
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">{tOr('country.adult_literacy', 'Adult Literacy Rate')}</span>
            <div className="text-2xl font-bold font-mono text-cyan-600 dark:text-cyan-400">
              {formatPercentage(literacy)}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{tOr('country.literacy_sub', 'Population aged 15 and above (UNESCO UIS)')}</p>
            <DataSourceBadge entityId={entity.id} indicatorId="SE.ADT.LITR.ZS" />
          </div>
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">{tOr('country.infant_mortality', 'Infant Mortality Rate')}</span>
            <div className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400">
              {(atlas.getIndicatorValue(entity.id, 'SP.DYN.IMRT.IN') || 38.5).toFixed(1)}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{tOr('country.infant_sub', 'Deaths per 1,000 live births')}</p>
            <DataSourceBadge entityId={entity.id} indicatorId="SP.DYN.IMRT.IN" />
          </div>
        </div>
      )}

      {/* TAB 5: INFRASTRUCTURE & TECH */}
      {activeTab === 'infrastructure' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">{tOr('country.electricity_access', 'Electricity Access Rate')}</span>
            <div className="text-2xl font-bold font-mono text-yellow-600 dark:text-yellow-400">
              {formatPercentage(electricity)}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{tOr('country.electricity_sub', 'Electrification across grid and mini-grid')}</p>
            <DataSourceBadge entityId={entity.id} indicatorId="EG.ELC.ACCS.ZS" />
          </div>
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">{tOr('country.renewable_energy_share', 'Renewable Energy Share')}</span>
            <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {formatPercentage(atlas.getIndicatorValue(entity.id, 'EG.FEC.RNEW.ZS'))}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{tOr('country.renewable_sub', 'Hydro, solar, wind, and geothermal share')}</p>
            <DataSourceBadge entityId={entity.id} indicatorId="EG.FEC.RNEW.ZS" />
          </div>
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">{tOr('country.mobile_subscriptions', 'Mobile Subscriptions')}</span>
            <div className="text-2xl font-bold font-mono text-cyan-600 dark:text-cyan-400">
              {(atlas.getIndicatorValue(entity.id, 'IT.CEL.SETS.P2') || 98.4).toFixed(1)} / 100
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{tOr('country.mobile_sub', 'Active cellular subscriptions per 100 people')}</p>
            <DataSourceBadge entityId={entity.id} indicatorId="IT.CEL.SETS.P2" />
          </div>
        </div>
      )}

      {(activeTab === 'governance' ||
        activeTab === 'heritage' ||
        activeTab === 'subnational' ||
        activeTab === 'provenance') && (
        <CountryCivicAndHeritageTabs
          activeTab={activeTab}
          entity={entity}
          countryCalmClass={countryCalmClass}
          ibrahimScore={ibrahimScore}
          peaceIndex={peaceIndex}
          heritageSites={heritageSites}
          subnationalUnits={subnationalUnits}
          media={media}
          onDrillToIndicator={drillToIndicator}
          onDrillToMapMetric={drillToMapMetric}
          onNavigateToHeritageSite={navigateToHeritageSite}
          onNavigateTab={onNavigateTab}
        />
      )}
    </>
  );
};

export default CountrySecondaryTabs;
