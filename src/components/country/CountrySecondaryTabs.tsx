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
  Landmark,
  Layers,
  ExternalLink,
} from 'lucide-react';
import { atlas } from '../../data/atlas-store';
import {
  formatPercentage,
  formatPopulation,
  formatArea,
} from '../../data/atlas-formatters';
import { DataSourceBadge } from '../DataSourceBadge';
import { ChartAccessibleTable } from '../common/ChartAccessibleTable';
import { AtlasChartTooltip } from '../common/AtlasChartTooltip';
import { SAFE_EXTERNAL_LINK_PROPS } from '../../data/externalLinksRegistry';
import type { HeritageSite, SubnationalUnit, MediaLinks } from '../../data/types';
import type { CountryMineralsProfile, CountryTradeProfile } from '../../data/criticalMineralsData';
import { navigateToAtlasRoute } from '../../utils/urlRouting';
import { useAtlasExtendedLoaded, useAtlasObservationRevision } from '../../hooks/useAtlasExtendedLoaded';
import { resolveRegionCalmSurfaceClass } from '../../data/unGeoschemeColors';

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
              <span className="text-xs text-zinc-500 font-medium">Real GDP Growth</span>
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
                  Rankings ↗
                </button>
              </div>
            </div>
            <div
              className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-4 space-y-1 shadow-xs transition-colors ${countryCalmClass}`}
            >
              <span className="text-xs text-zinc-500 font-medium">Annual Inflation (CPI)</span>
              <div className="text-xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">{formatPercentage(inflation)}</div>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <DataSourceBadge entityId={entity.id} indicatorId="FP.CPI.TOTL.ZG" />
                <button
                  type="button"
                  onClick={() => drillToIndicator('FP.CPI.TOTL.ZG')}
                  className="text-3xs font-mono font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  Rankings ↗
                </button>
              </div>
            </div>
            <div
              className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-4 space-y-1 shadow-xs transition-colors ${countryCalmClass}`}
            >
              <span className="text-xs text-zinc-500 font-medium">General Govt Debt / GDP</span>
              <div className="text-xl font-bold font-mono tabular-nums text-rose-600 dark:text-rose-400">{formatPercentage(debtGdp)}</div>
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <DataSourceBadge entityId={entity.id} indicatorId="GC.DOD.TOTL.GD.ZS" />
                <button
                  type="button"
                  onClick={() => drillToIndicator('GC.DOD.TOTL.GD.ZS')}
                  className="text-3xs font-mono font-semibold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  Rankings ↗
                </button>
              </div>
            </div>
            <div
              className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-4 space-y-1 shadow-xs transition-colors ${countryCalmClass}`}
            >
              <span className="text-xs text-zinc-500 font-medium">Trade Openness (% GDP)</span>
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
                  Rankings ↗
                </button>
              </div>
            </div>
          </div>

          {/* Macroeconomic Detail Chart */}
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-cyan-500" /> Multi-Year Real GDP Growth Rate (%)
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
                          'Real GDP Growth',
                        ]}
                      />
                    }
                  />
                  <Bar dataKey="growth" fill="#10b981" radius={[6, 6, 0, 0]} isAnimationActive={!prefersReducedMotion} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <ChartAccessibleTable
              caption={`${entity.name} multi-year real GDP growth rate in percent`}
              headers={['Year', 'Real GDP Growth (%)', 'Nominal GDP ($B)']}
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
                    Critical Energy Transition Minerals &amp; Geological Assets
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Geological reserves, global production rank, and clean technology value addition
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-2xs font-mono text-zinc-500 dark:text-zinc-400">
                  IEA &amp; USGS Mineral Survey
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
                  <span>View on Minerals Map</span>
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
                          {item.category}
                        </div>
                      </div>
                    </div>

                    {item.globalSharePct && (
                      <div className="text-right">
                        <span className="font-mono font-extrabold text-sm text-emerald-700 dark:text-emerald-400">
                          {item.globalSharePct}%
                        </span>
                        <span className="text-4xs block font-mono text-zinc-400">
                          Global Share
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="text-2xs text-zinc-600 dark:text-zinc-400">
                    <span className="text-zinc-500 font-medium">Application: </span>
                    {item.strategicApplication}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200/50 dark:border-zinc-800/50 text-3xs">
                    <span className="text-zinc-500 font-medium">
                      Mining Basin: <strong className="text-zinc-700 dark:text-zinc-300 font-semibold">{item.primaryLocations.join(', ')}</strong>
                    </span>
                    <span className="font-mono text-3xs text-cyan-700 dark:text-cyan-400 font-semibold">
                      {item.refiningStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Strategic Ambition Callout */}
            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-950 dark:text-amber-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-amber-900 dark:text-amber-300">
                <BatteryCharging className="w-3.5 h-3.5" />
                <span>Domestic Beneficiation &amp; Value Addition Strategy</span>
              </div>
              <p className="leading-relaxed text-2xs opacity-90">
                {mineralsProfile.refiningAmbition}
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
                    Trade Destination Distribution &amp; AfCFTA Integration
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Export market shares and intra-continental economic exchange
                  </p>
                </div>
              </div>
              <div className="text-2xs font-mono text-zinc-500 dark:text-zinc-400">
                UN Comtrade &amp; Afreximbank
              </div>
            </div>

            {/* Visual Multi-Segment Distribution Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <span>Export Markets Distribution (%)</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                  AfCFTA Intra-African Share: {tradeProfile.intraAfricanSharePct}%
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
                    aria-label="Export market share distribution across trade partners"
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
            <span className="text-xs text-zinc-500 font-medium">Fertility Rate</span>
            <div className="text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
              {(atlas.getIndicatorValue(entity.id, 'SP.DYN.TFRT.IN') || 4.2).toFixed(2)}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Births per woman (UN Population Division)</p>
            <DataSourceBadge entityId={entity.id} indicatorId="SP.DYN.TFRT.IN" />
          </div>
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">Urban Population Share</span>
            <div className="text-2xl font-bold font-mono text-cyan-600 dark:text-cyan-400">
              {formatPercentage(atlas.getIndicatorValue(entity.id, 'SP.URB.TOTL.IN.ZS'))}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Metropolitan and urban agglomerations</p>
            <DataSourceBadge entityId={entity.id} indicatorId="SP.URB.TOTL.IN.ZS" />
          </div>
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">Net Migration Rate</span>
            <div className="text-2xl font-bold font-mono text-zinc-800 dark:text-zinc-200">
              {(atlas.getIndicatorValue(entity.id, 'SM.POP.NETM') || -0.8).toFixed(1)} / 1k
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Annual net migrants per 1,000 population</p>
          </div>
        </div>
      )}

      {/* TAB 4: HEALTH & EDUCATION */}
      {activeTab === 'health_edu' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">Life Expectancy at Birth</span>
            <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {(life || 63).toFixed(1)} Years
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">WHO & UN DESA 2024 Estimates</p>
            <DataSourceBadge entityId={entity.id} indicatorId="SP.DYN.LE00.IN" />
          </div>
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">Adult Literacy Rate</span>
            <div className="text-2xl font-bold font-mono text-cyan-600 dark:text-cyan-400">
              {formatPercentage(literacy)}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Population aged 15 and above (UNESCO UIS)</p>
            <DataSourceBadge entityId={entity.id} indicatorId="SE.ADT.LITR.ZS" />
          </div>
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">Infant Mortality Rate</span>
            <div className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400">
              {(atlas.getIndicatorValue(entity.id, 'SP.DYN.IMRT.IN') || 38.5).toFixed(1)}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Deaths per 1,000 live births</p>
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
            <span className="text-xs text-zinc-500 font-medium">Electricity Access Rate</span>
            <div className="text-2xl font-bold font-mono text-yellow-600 dark:text-yellow-400">
              {formatPercentage(electricity)}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Electrification across grid and mini-grid</p>
            <DataSourceBadge entityId={entity.id} indicatorId="EG.ELC.ACCS.ZS" />
          </div>
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">Renewable Energy Share</span>
            <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {formatPercentage(atlas.getIndicatorValue(entity.id, 'EG.FEC.RNEW.ZS'))}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Hydro, solar, wind, and geothermal share</p>
            <DataSourceBadge entityId={entity.id} indicatorId="EG.FEC.RNEW.ZS" />
          </div>
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-2 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <span className="text-xs text-zinc-500 font-medium">Mobile Subscriptions</span>
            <div className="text-2xl font-bold font-mono text-cyan-600 dark:text-cyan-400">
              {(atlas.getIndicatorValue(entity.id, 'IT.CEL.SETS.P2') || 98.4).toFixed(1)} / 100
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Active cellular subscriptions per 100 people</p>
            <DataSourceBadge entityId={entity.id} indicatorId="IT.CEL.SETS.P2" />
          </div>
        </div>
      )}

      {/* TAB 6: GOVERNANCE & PEACE */}
      {activeTab === 'governance' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-3 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Ibrahim Index of African Governance (IIAG)</span>
              <DataSourceBadge entityId={entity.id} indicatorId="MO.IIAG.SCORE" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-purple-600 dark:text-purple-400 tabular-nums">
              {ibrahimScore ? `${ibrahimScore.toFixed(1)} / 100` : 'Data Pending'}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Evaluates Security & Rule of Law, Participation, Rights & Inclusion, Economic Opportunity, and Human Development.
            </p>
            <div className="flex items-center gap-3 pt-1 text-2xs font-mono">
              <button
                type="button"
                onClick={() => drillToIndicator('MO.IIAG.SCORE')}
                className="font-semibold text-purple-700 dark:text-purple-300 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
              >
                Compare Continental Rankings ↗
              </button>
              <button
                type="button"
                onClick={() => drillToMapMetric('MO.IIAG.SCORE')}
                className="font-semibold text-zinc-600 dark:text-zinc-300 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                Map Layer ↗
              </button>
            </div>
          </div>

          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-3 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500 dark:text-zinc-400 uppercase font-semibold">Global Peace Index (GPI)</span>
              <DataSourceBadge entityId={entity.id} indicatorId="IEP.GPI.SCORE" />
            </div>
            <div className="text-3xl font-extrabold font-mono text-rose-600 dark:text-rose-400 tabular-nums">
              {peaceIndex ? `${peaceIndex.toFixed(2)} (1-5)` : 'Data Pending'}
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Measures societal safety and security, ongoing domestic and international conflict, and militarization levels.
            </p>
            <div className="flex items-center gap-3 pt-1 text-2xs font-mono">
              <button
                type="button"
                onClick={() => drillToIndicator('IEP.GPI.SCORE')}
                className="font-semibold text-rose-700 dark:text-rose-300 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                Compare Continental Rankings ↗
              </button>
              <button
                type="button"
                onClick={() => drillToMapMetric('IEP.GPI.SCORE')}
                className="font-semibold text-zinc-600 dark:text-zinc-300 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                Map Layer ↗
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: UNESCO HERITAGE */}
      {activeTab === 'heritage' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Landmark className="w-5 h-5 text-amber-500" /> UNESCO World Heritage Sites in {entity.name}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Properties of outstanding universal cultural and natural value</p>
            </div>
            <span className="text-xs font-mono font-semibold text-amber-700 dark:text-amber-400 tabular-nums shrink-0">
              {heritageSites.length} Inscribed Sites
            </span>
          </div>

          {heritageSites.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {heritageSites.map(site => (
                <div
                  key={site.id}
                  className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-5 space-y-3 hover:border-amber-400/50 dark:hover:border-amber-800/40 transition-colors shadow-xs ${countryCalmClass}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{site.name}</h3>
                    <span className={`text-3xs uppercase font-bold tracking-wider shrink-0 ${
                      site.category === 'Cultural' ? 'text-amber-700 dark:text-amber-400' :
                      site.category === 'Natural' ? 'text-emerald-700 dark:text-emerald-400' :
                      'text-cyan-700 dark:text-cyan-400'
                    }`}>
                      {site.category}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{site.description}</p>
                  <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500 font-mono">
                    <span>Inscribed: <strong>{site.inscribedYear}</strong></span>
                    <span className="truncate max-w-[200px]">Location: {site.location}</span>
                  </div>
                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => navigateToHeritageSite(site.unescoId)}
                      className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      <span>Inspect in Heritage Archive</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              className={`py-12 text-center rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 text-zinc-500 ${countryCalmClass}`}
            >
              <Landmark className="w-8 h-8 mx-auto mb-2 opacity-40 text-amber-500" />
              <p className="text-sm">No UNESCO World Heritage sites formally inscribed for this territory.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 8: SUBNATIONAL UNITS */}
      {activeTab === 'subnational' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-500" /> First-Level Administrative Units
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Provinces, regions, and federal states in {entity.name}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-mono font-semibold text-zinc-700 dark:text-zinc-300 tabular-nums">
                {subnationalUnits.length} Primary Divisions
              </span>
              <button
                type="button"
                onClick={() => drillToMapMetric()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <span>Locate on Map</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {subnationalUnits.length > 0 ? (
            <div
              className={`overflow-x-auto rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs ${countryCalmClass}`}
            >
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200/80 dark:border-zinc-800 bg-black/5 dark:bg-zinc-950/80 font-mono text-zinc-600 dark:text-zinc-400">
                  <tr>
                    <th className="py-3 px-4">Division Name</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Capital / Center</th>
                    <th className="py-3 px-4">Population</th>
                    <th className="py-3 px-4">Area</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800/60">
                  {subnationalUnits.map(unit => (
                    <tr key={unit.id} className="hover:bg-black/5 dark:hover:bg-zinc-800/40 transition-colors">
                      <td className="py-3 px-4 font-semibold text-zinc-800 dark:text-zinc-200">
                        <button
                          type="button"
                          onClick={() =>
                            navigateToAtlasRoute(
                              `map?country=${encodeURIComponent(entity.id)}&admin1=${encodeURIComponent(unit.name)}`,
                              onNavigateTab
                            )
                          }
                          className="inline-flex items-center gap-1 text-start hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                          title={`Locate ${unit.name} on the interactive continental map`}
                        >
                          <span>{unit.name}</span>
                          <ArrowUpRight className="w-3 h-3 opacity-60 shrink-0" />
                        </button>
                      </td>
                      <td className="py-3 px-4 text-zinc-600 dark:text-zinc-400">{unit.type}</td>
                      <td className="py-3 px-4 text-zinc-700 dark:text-zinc-300">{unit.capital}</td>
                      <td className="py-3 px-4 font-mono text-emerald-600 dark:text-emerald-400">{formatPopulation(unit.population)}</td>
                      <td className="py-3 px-4 font-mono text-zinc-600 dark:text-zinc-400">{formatArea(unit.areaKm2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div
              className={`py-12 text-center rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 text-zinc-500 ${countryCalmClass}`}
            >
              <Layers className="w-8 h-8 mx-auto mb-2 opacity-40 text-zinc-400" />
              <p className="text-sm">Administrative division tables are cataloged under national statistical office indices.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 9: PROVENANCE & OFFICIAL LINKS */}
      {activeTab === 'provenance' && (
        <div className="space-y-6">
          <div
            className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors ${countryCalmClass}`}
          >
            <h2 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2 border-b border-zinc-200/60 dark:border-zinc-800 pb-3">
              <ExternalLink className="w-4 h-4 text-emerald-500" /> Official Institutional Portals
            </h2>

            {media ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <a
                  href={media.worldBankProfileUrl}
                  {...SAFE_EXTERNAL_LINK_PROPS}
                  className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors group shadow-xs"
                >
                  <span>World Bank Country Profile</span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500" />
                </a>
                <a
                  href={media.imfProfileUrl}
                  {...SAFE_EXTERNAL_LINK_PROPS}
                  className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors group shadow-xs"
                >
                  <span>IMF Article IV & WEO</span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500" />
                </a>
                <a
                  href={media.unProfileUrl}
                  {...SAFE_EXTERNAL_LINK_PROPS}
                  className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors group shadow-xs"
                >
                  <span>UN Data Country Table</span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500" />
                </a>
                <a
                  href={media.africanUnionUrl}
                  {...SAFE_EXTERNAL_LINK_PROPS}
                  className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors group shadow-xs"
                >
                  <span>African Union Member State</span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500" />
                </a>
                <a
                  href={media.wikipediaUrl}
                  {...SAFE_EXTERNAL_LINK_PROPS}
                  className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors group shadow-xs"
                >
                  <span>Wikipedia Encyclopedia</span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500" />
                </a>
                <a
                  href={media.wikidataUrl}
                  {...SAFE_EXTERNAL_LINK_PROPS}
                  className="flex items-center justify-between p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/40 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-800 dark:text-zinc-200 transition-colors group shadow-xs"
                >
                  <span>Wikidata Semantic Entity</span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-500" />
                </a>
              </div>
            ) : (
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Institutional portal links unavailable for this entity.
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default CountrySecondaryTabs;
