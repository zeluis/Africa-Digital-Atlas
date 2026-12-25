import React, { useState, useEffect } from 'react';
import { getCountryClimateData, useClimateDataLoaded } from '../data/climateData';
import { fetchLiveWeather, LiveWeatherData, decodeWmoCode, resolveWmoConditionTranslationKey } from '../services/weatherService';
import { atlas } from '../data/atlas-store';
import { getRegionCalmClass, getCountryRegionTonalPalette } from '../data/unGeoschemeColors';
import { useTOr, useLocaleNamespace } from '../i18n/LanguageContext';
import { usePrefersReducedMotion } from '../utils/motion';
import { ChartAccessibleTable } from './common/ChartAccessibleTable';
import { AtlasChartTooltip, ATLAS_CHART_GRID_PROPS, ATLAS_CHART_AXIS_PROPS } from './common/AtlasChartTooltip';
import './country/countryHeader.css';
import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  CloudLightning,
  CloudFog,
  Wind,
  Droplets,
  Thermometer,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
  Trees,
  TrendingUp,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface ClimateEcologySectionProps {
  entityId: string;
  countryName: string;
  className?: string;
}

export const ClimateEcologySection: React.FC<ClimateEcologySectionProps> = ({
  entityId,
  countryName,
  className = ''
}) => {
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const prefersReducedMotion = usePrefersReducedMotion();
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [isNarrativeExpanded, setIsNarrativeExpanded] = useState<boolean>(false);
  const [weatherData, setWeatherData] = useState<LiveWeatherData | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState<boolean>(false);

  const climateLoaded = useClimateDataLoaded();
  const climateData = getCountryClimateData(entityId, countryName);
  const entity = atlas.getEntity(entityId);
  const regionCalmClass = getRegionCalmClass(entity?.region);
  const regionPalette = getCountryRegionTonalPalette(entityId);

  // Fetch live weather data with fallback
  const loadWeather = async () => {
    setIsLoadingWeather(true);
    try {
      const data = await fetchLiveWeather(
        entityId,
        climateData.coordinates.lat,
        climateData.coordinates.lng,
        climateData.offlineBaseline
      );
      setWeatherData(data);
    } catch {
      // Handled in service fallback
    } finally {
      setIsLoadingWeather(false);
    }
  };

  useEffect(() => {
    loadWeather();
  }, [entityId, climateLoaded, climateData.coordinates.lat, climateData.coordinates.lng]);

  // Format monthly cycle data for chart according to selected temp unit
  const chartCycleData = climateData.monthlyCycle.map(item => ({
    month: item.month,
    monthNum: item.monthNum,
    temp: tempUnit === 'C' ? item.tempC : Math.round((item.tempC * 9) / 5 + 32),
    precip: item.precipMm,
  }));

  // Format historical trend data
  const chartTrendData = climateData.historicalTrends.map(item => ({
    decade: item.decade,
    year: item.year,
    temp: tempUnit === 'C' ? item.meanTempC : Math.round((item.meanTempC * 9) / 5 + 32),
  }));

  // Render weather icon based on WMO condition
  const renderLiveWeatherIcon = () => {
    if (!weatherData) return <Sun className="w-8 h-8 text-amber-500 motion-safe:animate-pulse" />;
    const wmoInfo = decodeWmoCode(weatherData.weatherCode);

    switch (wmoInfo.iconType) {
      case 'sun':
        return <Sun className="w-8 h-8 text-amber-500 motion-safe:animate-spin-slow" />;
      case 'sun-cloud':
        return <CloudSun className="w-8 h-8 text-amber-500" />;
      case 'cloud':
        return <Cloud className="w-8 h-8 text-slate-500" />;
      case 'rain':
        return <CloudRain className="w-8 h-8 text-cyan-600" />;
      case 'thunder':
        return <CloudLightning className="w-8 h-8 text-amber-500 motion-safe:animate-pulse" />;
      case 'fog':
        return <CloudFog className="w-8 h-8 text-zinc-500" />;
      default:
        return <CloudSun className="w-8 h-8 text-amber-500" />;
    }
  };

  const currentDisplayTemp = weatherData
    ? tempUnit === 'C'
      ? `${weatherData.temperatureC}°C`
      : `${weatherData.temperatureF}°F`
    : `${climateData.offlineBaseline.tempC}°C`;

  const currentFeelsLike = weatherData
    ? tempUnit === 'C'
      ? `${weatherData.apparentTempC}°C`
      : `${weatherData.apparentTempF}°F`
    : `${climateData.offlineBaseline.tempC}°C`;

  return (
    <div id={`climate-ecology-section-${entityId}`} className={`space-y-6 ${className}`}>
      {/* Header Banner & Live Weather Card with Pure Regional Tonal Directional Gradient */}
      <div
        data-region={regionPalette.cssVarKey}
        className="relative rounded-3xl p-6 md:p-8 shadow-sm overflow-hidden space-y-6 transition-all duration-300 region-header-card"
      >
        {/* Subtle Ambient Regional Radial Glow in top-left */}
        <div
          data-region={regionPalette.cssVarKey}
          className="pointer-events-none absolute -top-28 -left-28 w-96 h-96 rounded-full blur-3xl opacity-30 region-header-aura"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Section Identity */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-emerald-600 dark:text-emerald-400">
                <Trees className="w-5 h-5" />
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100 font-display">
                {tOr('climate.title', 'Climate')}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 max-w-3xl leading-relaxed">
              {tOr('climate.subtitle', '')}
            </p>
          </div>

          {/* Unit Toggle & Refresh Controls */}
          <div className="flex items-center gap-3 self-start lg:self-center">
            {/* °C / °F Unit Toggle */}
            <div className="inline-flex rounded-xl bg-zinc-100 dark:bg-zinc-800/90 p-1 border border-zinc-200 dark:border-zinc-700 shadow-xs">
              <button
                type="button"
                onClick={() => setTempUnit('C')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  tempUnit === 'C'
                    ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-xs border border-zinc-200 dark:border-zinc-700'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                °C
              </button>
              <button
                type="button"
                onClick={() => setTempUnit('F')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  tempUnit === 'F'
                    ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 shadow-xs border border-zinc-200 dark:border-zinc-700'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                °F
              </button>
            </div>

            {/* Weather Refresh Button */}
            <button
              type="button"
              onClick={loadWeather}
              disabled={isLoadingWeather}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-200 shadow-xs transition-all cursor-pointer disabled:opacity-50"
              title={tOr('weather.refresh', 'Refresh')}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingWeather ? 'motion-safe:animate-spin text-emerald-600 dark:text-emerald-400' : 'text-zinc-500 dark:text-zinc-400'}`} />
              <span className="hidden sm:inline">{tOr('weather.refresh', 'Refresh')}</span>
            </button>
          </div>
        </div>

        {/* Live Weather Capsule Plaque - Elevated Surface */}
        <div className="relative z-10 rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white/95 dark:bg-zinc-900/95 p-5 shadow-xs">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            {/* Left: Weather Identity & Temperature */}
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 shadow-xs">
                {renderLiveWeatherIcon()}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-mono">
                    {tOr('weather.live_title', 'Live Capital Weather')} ({climateData.capitalCity})
                  </span>
                  <span className={`text-3xs font-mono font-semibold ${
                    weatherData?.isLive
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}>
                    · {weatherData?.isLive
                      ? tOr('weather.source_openmeteo', 'Open-Meteo')
                      : tOr('weather.source_cached', 'Cached')}
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono font-extrabold text-3xl sm:text-4xl text-zinc-900 dark:text-zinc-100 tracking-tight">
                    {currentDisplayTemp}
                  </span>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400 font-medium">
                    {tOr('weather.apparent_temp', 'Feels like')} {currentFeelsLike}
                  </span>
                </div>
                <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {e(
                    resolveWmoConditionTranslationKey(
                      weatherData?.weatherCode ?? climateData.offlineBaseline.weatherCode,
                      weatherData?.condition ?? climateData.offlineBaseline.condition
                    ),
                    weatherData?.condition || climateData.offlineBaseline.condition
                  )} • {climateData.climateZone}
                </div>
              </div>
            </div>

            {/* Right: Weather Metrics Grid (Humidity, Wind, Precipitation) */}
            <div className="grid grid-cols-3 gap-4 sm:gap-6 border-t md:border-t-0 md:border-l border-zinc-200/80 dark:border-zinc-800 pt-4 md:pt-0 md:pl-6 w-full md:w-auto">
              {/* Humidity */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 text-xs">
                  <Droplets className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                  <span>{tOr('weather.humidity', 'Humidity')}</span>
                </div>
                <div className="font-mono font-bold text-base sm:text-lg text-zinc-900 dark:text-zinc-100">
                  {weatherData?.humidity ?? climateData.offlineBaseline.humidity}%
                </div>
                <span className="text-3xs text-zinc-500 dark:text-zinc-400 font-mono">{e('clim.relative')}</span>
              </div>

              {/* Wind Speed & Direction */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 text-xs">
                  <Wind className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  <span>{tOr('weather.wind', 'Wind')}</span>
                </div>
                <div className="font-mono font-bold text-base sm:text-lg text-zinc-900 dark:text-zinc-100">
                  {weatherData?.windSpeedKmh ?? climateData.offlineBaseline.windSpeedKmh} <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">km/h</span>
                </div>
                <span className="text-3xs text-teal-700 dark:text-teal-400 font-mono font-medium">
                  {weatherData?.windCardinal ?? 'N'} ({weatherData?.windDirectionDeg ?? 0}°)
                </span>
              </div>

              {/* WMO Status / Rain */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 text-xs">
                  <CloudRain className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>{e('clim.rainfall')}</span>
                </div>
                <div className="font-mono font-bold text-base sm:text-lg text-zinc-900 dark:text-zinc-100">
                  {weatherData?.precipitationMm ?? 0} <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">mm</span>
                </div>
                <span className="text-3xs text-zinc-500 dark:text-zinc-400 font-mono">{e('clim.hourly_rate')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: 12-Month Climatology Cycle & Historical Warming Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Dual Axis 12-Month Temperature Cycle & Monthly Precipitation */}
        <div 
          className={`lg:col-span-7 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors ${regionCalmClass}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200/60 dark:border-zinc-800/70 pb-3">
            <div>
              <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-amber-500" />
                {tOr('climate.temp_cycle_title', 'Temp Cycle')}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {tOr('climate.temp_cycle_desc', '')}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> {e('clim.temp_legend', { unit: tempUnit === 'C' ? '°C' : '°F' })}
              </span>
              <span className="flex items-center gap-1.5 text-cyan-700 dark:text-cyan-400">
                <span className="w-2.5 h-2.5 rounded-xs bg-cyan-500"></span> {e('clim.rain_legend')}
              </span>
            </div>
          </div>

          <div className="h-72 min-h-[288px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={240}>
              <ComposedChart data={chartCycleData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="tempGradCycle" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid {...ATLAS_CHART_GRID_PROPS} />
                <XAxis dataKey="month" {...ATLAS_CHART_AXIS_PROPS} />
                <YAxis yAxisId="temp" stroke="#d97706" fontSize={11} tickFormatter={v => `${v}°`} />
                <YAxis yAxisId="precip" orientation="right" stroke="#0891b2" fontSize={11} tickFormatter={v => `${v}mm`} />
                <Tooltip
                  content={
                    <AtlasChartTooltip
                      valueFormatter={(val, name) => [
                        name === 'temp' ? `${val}°${tempUnit}` : `${val} mm`,
                        name === 'temp' ? e('clim.mean_temp') : e('clim.precip')
                      ]}
                    />
                  }
                />
                <Bar yAxisId="precip" dataKey="precip" fill="#06b6d4" opacity={0.65} radius={[4, 4, 0, 0]} maxBarSize={30} isAnimationActive={!prefersReducedMotion} />
                <Area yAxisId="temp" type="monotone" dataKey="temp" stroke="#f59e0b" strokeWidth={2.5} fill="url(#tempGradCycle)" isAnimationActive={!prefersReducedMotion} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <ChartAccessibleTable
            caption={e('clim.cycle_table_cap', { name: countryName })}
            headers={[e('clim.col_month'), e('clim.col_mean_temp', { unit: tempUnit }), e('clim.col_precip')]}
            rows={chartCycleData.map(d => [d.month, d.temp, d.precip])}
          />

          {/* Climatology Callout Badges - Elevated Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-zinc-200/60 dark:border-zinc-800/70 text-xs">
            <div className="p-2.5 rounded-xl bg-white/95 dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-800 shadow-xs">
              <span className="text-zinc-500 dark:text-zinc-400 block text-3xs uppercase font-bold font-mono">{e('clim.annual_mean_temp')}</span>
              <span className="font-mono font-bold text-amber-700 dark:text-amber-400 text-sm">
                {tempUnit === 'C'
                  ? `${climateData.annualMeanTempC}°C`
                  : `${Math.round((climateData.annualMeanTempC * 9) / 5 + 32)}°F`}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/95 dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-800 shadow-xs">
              <span className="text-zinc-500 dark:text-zinc-400 block text-3xs uppercase font-bold font-mono">{e('clim.annual_rainfall')}</span>
              <span className="font-mono font-bold text-cyan-700 dark:text-cyan-400 text-sm">
                {e('clim.mm_yr', { val: climateData.annualPrecipitationMm })}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/95 dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-800 col-span-2 sm:col-span-1 shadow-xs">
              <span className="text-zinc-500 dark:text-zinc-400 block text-3xs uppercase font-bold font-mono">{e('clim.warming_traj')}</span>
              <span className="font-mono font-bold text-rose-700 dark:text-rose-400 text-sm">
                {e('clim.deg_per_dec', { rate: climateData.warmingRatePerDecadeC })}
              </span>
            </div>
          </div>
        </div>

        {/* Historical Warming Trend (1970-2024) */}
        <div 
          className={`lg:col-span-5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-4 shadow-xs transition-colors ${regionCalmClass}`}
        >
          <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-zinc-800/70 pb-3">
            <div>
              <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-rose-500" />
                {tOr('climate.historical_trend_title', 'Warming Trends')}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">{e('clim.trend_sub')}</p>
            </div>
            <span className="text-xs font-mono font-bold text-rose-700 dark:text-rose-400">
              {e('clim.deg_dec_short', { rate: climateData.warmingRatePerDecadeC })}
            </span>
          </div>

          <div className="h-48 min-h-[192px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={160}>
              <AreaChart data={chartTrendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="warmGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid {...ATLAS_CHART_GRID_PROPS} />
                <XAxis dataKey="year" {...ATLAS_CHART_AXIS_PROPS} />
                <YAxis {...ATLAS_CHART_AXIS_PROPS} domain={['auto', 'auto']} tickFormatter={v => `${v}°`} />
                <Tooltip
                  content={
                    <AtlasChartTooltip
                      valueFormatter={(val) => [`${val}°${tempUnit}`, e('clim.annual_mean_temp')]}
                    />
                  }
                />
                <Area type="monotone" dataKey="temp" stroke="#f43f5e" strokeWidth={2.5} fill="url(#warmGrad)" isAnimationActive={!prefersReducedMotion} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <ChartAccessibleTable
            caption={e('clim.trend_table_cap', { name: countryName })}
            headers={[e('clim.col_year'), e('clim.col_temp_trend', { unit: tempUnit })]}
            rows={chartTrendData.map(d => [d.year, d.temp])}
          />

          {/* Temperature Anomaly Bar Preview - Elevated Tiles */}
          <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800/80">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                {tOr('climate.anomaly_title', 'Anomaly Trends')}
              </span>
              <span className="text-3xs text-zinc-500 dark:text-zinc-400 font-mono">{e('clim.baseline_ref')}</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1 text-center">
              {climateData.anomalies.map((anom, idx) => (
                <div key={idx} className="p-1.5 rounded-lg bg-white/95 dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-800 shadow-xs">
                  <span className="text-3xs text-zinc-500 dark:text-zinc-400 block font-mono">{anom.year}</span>
                  <span className={`text-xs font-mono font-bold ${
                    anom.anomalyC > 1.2 ? 'text-rose-700 dark:text-rose-400' : anom.anomalyC > 0.6 ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'
                  }`}>
                    {anom.anomalyC > 0 ? `+${anom.anomalyC}` : anom.anomalyC}°C
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Climate Vulnerability & Risk Matrix */}
      <div 
        className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-5 shadow-xs transition-colors ${regionCalmClass}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200/60 dark:border-zinc-800/70 pb-3">
          <div>
            <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              {tOr('climate.vulnerability_title', 'Vulnerability Matrix')}
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {tOr('climate.vulnerability_desc', '')}
            </p>
          </div>
          <span className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 px-2.5 py-1 rounded-md self-start sm:self-auto">
            {e('clim.ndgain_org')}
          </span>
        </div>

        {/* 6 Core Vulnerability Indicators Grid - Elevated Tiles */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* 1. ND-GAIN Index */}
          <div className="p-3.5 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-800 space-y-1 shadow-xs">
            <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 block font-mono tracking-wider">
              {tOr('vuln.ndgain_index', 'ND-GAIN')}
            </span>
            <div className="font-mono font-extrabold text-xl text-amber-700 dark:text-amber-400">
              {climateData.vulnerability.ndGainIndex}
            </div>
            <span className="text-3xs text-zinc-600 dark:text-zinc-400 block font-mono">
              {e('clim.rank_fmt', { rank: climateData.vulnerability.ndGainRank })}
            </span>
          </div>

          {/* 2. ND-GAIN Readiness */}
          <div className="p-3.5 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-800 space-y-1 shadow-xs">
            <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 block font-mono tracking-wider">
              {tOr('vuln.readiness', 'Readiness')}
            </span>
            <div className="font-mono font-extrabold text-xl text-emerald-700 dark:text-emerald-400">
              {climateData.vulnerability.readinessScore}
            </div>
            <span className="text-3xs text-zinc-600 dark:text-zinc-400 block font-mono">
              {e('clim.invest_cap')}
            </span>
          </div>

          {/* 3. Drought & Extreme Heat Risk */}
          <div className="p-3.5 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-800 space-y-1 shadow-xs">
            <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 block font-mono tracking-wider">
              {tOr('vuln.drought_risk', 'Drought & Heat')}
            </span>
            <div className={`font-mono font-extrabold text-base ${
              climateData.vulnerability.droughtRisk === 'Critical' ? 'text-rose-700 dark:text-rose-400' : 'text-amber-700 dark:text-amber-400'
            }`}>
              {climateData.vulnerability.droughtRisk}
            </div>
            <span className="text-3xs text-zinc-600 dark:text-zinc-400 block font-mono">
              {e('clim.heat_days', { days: climateData.vulnerability.extremeHeatDaysPerYear })}
            </span>
          </div>

          {/* 4. Flood & Coastal Surge Risk */}
          <div className="p-3.5 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-800 space-y-1 shadow-xs">
            <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 block font-mono tracking-wider">
              {tOr('vuln.flood_risk', 'Flood & Surge')}
            </span>
            <div className={`font-mono font-extrabold text-base ${
              climateData.vulnerability.floodRisk === 'Severe' ? 'text-rose-700 dark:text-rose-400' : 'text-cyan-700 dark:text-cyan-400'
            }`}>
              {climateData.vulnerability.floodRisk}
            </div>
            <span className="text-3xs text-zinc-600 dark:text-zinc-400 block font-mono">
              {e('clim.basin_inund')}
            </span>
          </div>

          {/* 5. Freshwater Stress */}
          <div className="p-3.5 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-800 space-y-1 shadow-xs">
            <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 block font-mono tracking-wider">
              {tOr('vuln.water_stress', 'Water Stress')}
            </span>
            <div className={`font-mono font-extrabold text-base ${
              climateData.vulnerability.waterStress === 'Extremely High' ? 'text-rose-700 dark:text-rose-400' : 'text-teal-700 dark:text-teal-400'
            }`}>
              {climateData.vulnerability.waterStress}
            </div>
            <span className="text-3xs text-zinc-600 dark:text-zinc-400 block font-mono">
              {e('clim.aquifer')}
            </span>
          </div>

          {/* 6. Renewable Share & NDC Target */}
          <div className="p-3.5 rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-800 space-y-1 shadow-xs">
            <span className="text-3xs uppercase font-bold text-zinc-500 dark:text-zinc-400 block font-mono tracking-wider">
              {tOr('vuln.renewable_share', 'Renewable')}
            </span>
            <div className="font-mono font-extrabold text-xl text-emerald-700 dark:text-emerald-400">
              {climateData.vulnerability.renewableElectricitySharePct}%
            </div>
            <span className="text-3xs text-emerald-700 dark:text-emerald-400 block font-mono font-medium">
              {e('clim.target_2030', { pct: climateData.vulnerability.renewableTarget2030Pct })}
            </span>
          </div>
        </div>
      </div>

      {/* National Ecological Profile & Clamped Resilience Narrative */}
      <div 
        className={`rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 p-6 space-y-5 shadow-xs transition-colors ${regionCalmClass}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200/60 dark:border-zinc-800/70 pb-3">
          <div>
            <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              {tOr('climate.resilience_title', 'Resilience Strategy')}
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {tOr('climate.resilience_desc', '')}
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-zinc-600 dark:text-zinc-300">
            {e('clim.biome_fmt', { biome: climateData.ecology.biome })}
          </span>
        </div>

        {/* Flagship Climate & Ecology Tags - Clean Regional Chips */}
        <div className="flex flex-wrap gap-2">
          {climateData.resilience.flagshipInitiatives.map((flagship, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-xs font-semibold text-emerald-800 dark:text-emerald-300 shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {flagship}
            </span>
          ))}
        </div>

        {/* Text Clamping Container with Read More / Show Less Toggle - Elevated Surface */}
        <div className="relative rounded-2xl bg-white/95 dark:bg-zinc-900/95 border border-zinc-200/90 dark:border-zinc-800 p-4 sm:p-5 space-y-3 shadow-xs">
          <div className={`space-y-3 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed ${
            !isNarrativeExpanded ? 'line-clamp-3 relative' : ''
          }`}>
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
              {climateData.resilience.summary}
            </p>
            {climateData.resilience.fullNarrative.map((paragraph, pIdx) => (
              <p key={pIdx}>
                {paragraph}
              </p>
            ))}
            <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
              <strong>{e('clim.ndc_label')}</strong> {climateData.resilience.ndcTargetSummary}
            </div>
          </div>

          {/* Clamped Gradient Fade Overlay when collapsed */}
          {!isNarrativeExpanded && (
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white via-white/80 dark:from-zinc-900 dark:via-zinc-900/80 to-transparent pointer-events-none rounded-b-2xl" />
          )}

          {/* Interactive Clamp Toggle Button */}
          <div className="pt-2 flex justify-center relative z-10">
            <button
              type="button"
              onClick={() => setIsNarrativeExpanded(prev => !prev)}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 hover:border-emerald-300 dark:hover:border-emerald-700 bg-white dark:bg-zinc-950 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition-all cursor-pointer shadow-xs"
            >
              {isNarrativeExpanded ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  <span>{tOr('action.show_less', 'Show Less')}</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-4 h-4" />
                  <span>{tOr('action.read_more', 'Read More')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClimateEcologySection;
