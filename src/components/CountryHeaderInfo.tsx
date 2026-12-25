import React, { useState, useEffect } from 'react';
import { getCountryHeaderData, useCountryHeaderDataLoaded } from '../data/countryHeaderData';
import {
  Landmark,
  Scale,
  Calendar,
  Globe2,
  Languages,
  Church,
  Clock,
  Sun,
  CloudSun,
  Cloud,
  CloudRain,
  Wind
} from 'lucide-react';
import { useTOr, useLocaleNamespace, useOptionalTranslation } from '../i18n/LanguageContext';
import {
  GOVERNMENT_TYPE_KEY,
  UN_STATUS_KEY,
  translateEditorialLookup,
} from '../data/countryMetadataI18n';

interface CountryHeaderInfoProps {
  entityId: string;
  className?: string;
  theme?: 'dark' | 'light';
}

export const CountryHeaderInfo: React.FC<CountryHeaderInfoProps> = ({
  entityId,
  className = ''
}) => {
  useCountryHeaderDataLoaded();
  const i18n = useOptionalTranslation();
  const activeLocale = i18n?.language || 'en';
  const tOr = useTOr();
  const e = useLocaleNamespace('editorial');
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const metadata = getCountryHeaderData(entityId);

  // Update live clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Format local time for the country's timezone
  const formatTime = (timeZone: string) => {
    try {
      const timeFormatter = new Intl.DateTimeFormat(activeLocale === 'en' ? 'en-GB' : activeLocale, {
        timeZone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      const dateFormatter = new Intl.DateTimeFormat(activeLocale === 'en' ? 'en-US' : activeLocale, {
        timeZone,
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
      const hourFormatter = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hour: 'numeric',
        hour12: false
      });

      const timeStr = timeFormatter.format(currentTime);
      const dateStr = dateFormatter.format(currentTime);
      const localHour = parseInt(hourFormatter.format(currentTime), 10) || 12;

      return { timeStr, dateStr, localHour };
    } catch {
      // Fallback if IANA timezone is invalid
      return {
        timeStr: currentTime.toLocaleTimeString(activeLocale),
        dateStr: currentTime.toLocaleDateString(activeLocale),
        localHour: currentTime.getHours()
      };
    }
  };

  const { timeStr, dateStr, localHour } = formatTime(metadata.timeZone);

  // Calculate dynamic realistic temperature based on time of day (diurnal solar cycle) and base climatology
  const calculateLocalTemp = (baseTemp: number, range: [number, number], hour: number) => {
    // Diurnal variation curve: coolest around 05:00 (dawn), warmest around 14:00-15:00
    const hourRad = ((hour - 5) / 24) * 2 * Math.PI;
    const diurnalFactor = Math.sin(hourRad - Math.PI / 2); // -1 at dawn, +1 in mid afternoon
    const spread = (range[1] - range[0]) * 0.4;
    const currentTempC = Math.round(baseTemp + (diurnalFactor * spread));
    const currentTempF = Math.round((currentTempC * 9) / 5 + 32);
    const isNight = hour < 6 || hour >= 19;

    return { currentTempC, currentTempF, isNight };
  };

  const { currentTempC, currentTempF, isNight } = calculateLocalTemp(
    metadata.climate.baseTempC,
    metadata.climate.tempRangeC,
    localHour
  );

  const renderWeatherIcon = () => {
    if (isNight) {
      return <CloudSun className="w-5 h-5 text-indigo-400" />;
    }
    switch (metadata.climate.icon) {
      case 'sun':
        return <Sun className="w-5 h-5 text-amber-400 motion-safe:animate-spin-slow" />;
      case 'sun-cloud':
        return <CloudSun className="w-5 h-5 text-amber-300" />;
      case 'rain':
      case 'tropical':
        return <CloudRain className="w-5 h-5 text-cyan-400" />;
      case 'wind':
        return <Wind className="w-5 h-5 text-teal-400" />;
      case 'cloud':
      default:
        return <Cloud className="w-5 h-5 text-slate-300" />;
    }
  };

  return (
    <div id={`country-header-info-${entityId}`} className={`space-y-4 pt-1 ${className}`}>
      {/* Primary Key Metadata Grid (Capital, Government, Independence, UN Admission) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* 1. Capital City */}
        <div className="group relative rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 p-3.5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 text-amber-600 dark:text-amber-300">
              <Landmark className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-3xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block font-mono">
                {tOr('country.capital_city', 'Capital City')}
              </span>
              <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-50 block truncate" title={metadata.capital}>
                {metadata.capital}
              </span>
              {metadata.capitalType && (
                <span className="text-3xs text-amber-700 dark:text-amber-300 block truncate font-medium">
                  {metadata.capitalType}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 2. Type of Government */}
        <div className="group relative rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 p-3.5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-300">
              <Scale className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-3xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block font-mono">
                {e('chi.govt_type')}
              </span>
              <span
                className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-50 block truncate"
                title={translateEditorialLookup(GOVERNMENT_TYPE_KEY, metadata.governmentType, e)}
              >
                {translateEditorialLookup(GOVERNMENT_TYPE_KEY, metadata.governmentType, e)}
              </span>
              <span className="text-3xs text-emerald-700 dark:text-emerald-300 block truncate font-medium">
                {e('chi.const_system')}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Independence Date */}
        <div className="group relative rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 p-3.5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-blue-600 dark:text-blue-300">
              <Calendar className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-3xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block font-mono">
                {e('chi.indep_date')}
              </span>
              <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-50 block truncate" title={metadata.independenceDate}>
                {metadata.independenceDate}
              </span>
              {metadata.independenceFrom && (
                <span className="text-3xs text-zinc-600 dark:text-zinc-300 block truncate font-mono" title={e('chi.from_power', { power: metadata.independenceFrom })}>
                  {e('chi.from_power', { power: metadata.independenceFrom })}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 4. UN Member Date */}
        <div className="group relative rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 p-3.5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-800/60 text-cyan-600 dark:text-cyan-300">
              <Globe2 className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-3xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block font-mono">
                {e('chi.un_member_date')}
              </span>
              <span className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-50 block truncate" title={metadata.unMemberDate}>
                {metadata.unMemberDate}
              </span>
              <span className="text-3xs text-cyan-700 dark:text-cyan-300 block truncate font-mono font-medium">
                {translateEditorialLookup(UN_STATUS_KEY, metadata.unStatus, e)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Bar: Languages & Religion */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Languages (Official & Most Spoken) */}
        <div className="rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 p-3.5 space-y-2 shadow-xs">
          <div className="flex items-center gap-2">
            <Languages className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-100 font-mono">
              {e('chi.languages')}
            </span>
          </div>

          <div className="space-y-1.5">
            {/* Official Languages */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-2xs font-semibold text-purple-700 dark:text-purple-300 min-w-[76px] font-mono">
                {e('chi.official')}
              </span>
              {metadata.languages.official.map((lang, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-lg bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800/60 text-purple-900 dark:text-purple-200 font-medium text-2xs"
                >
                  {lang}
                </span>
              ))}
            </div>

            {/* Most Spoken Vernaculars / National */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-2xs font-semibold text-zinc-600 dark:text-zinc-300 min-w-[76px] font-mono">
                {e('chi.most_spoken')}
              </span>
              {metadata.languages.mostSpoken.map((lang, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 text-2xs"
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Religion Demographics */}
        <div className="rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 p-3.5 space-y-2 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Church className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-800 dark:text-zinc-100 font-mono">
                {e('chi.religion')}
              </span>
            </div>
            <span className="text-3xs px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200 font-semibold font-mono">
              {metadata.religion.primary}
            </span>
          </div>

          <div className="pt-0.5">
            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-normal">
              {metadata.religion.breakdown}
            </p>
          </div>
        </div>
      </div>

      {/* Live Local Time & Temperature Capsule - Harmonized Soft Aesthetic */}
      <div className="rounded-2xl bg-white/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 p-3.5 sm:p-4 shadow-xs transition-colors">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Left: Live Ticking Local Time */}
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-300 motion-safe:animate-pulse">
              <Clock className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-3xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 font-mono">
                  {e('chi.live_time')}
                </span>
                <span translate="no" className="notranslate font-mono text-3xs text-emerald-800 dark:text-emerald-200 font-semibold">
                  · {metadata.timeZoneAbbr} ({metadata.utcOffset})
                </span>
              </div>
              <div translate="no" className="notranslate flex items-baseline gap-2">
                <span className="font-mono font-extrabold text-xl md:text-2xl text-zinc-900 dark:text-zinc-50 tracking-tight">
                  {timeStr}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                  • {dateStr}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Modeled Diurnal Climatology & Climate Profile */}
          <div className="flex items-center justify-between sm:justify-end gap-3.5 border-t sm:border-t-0 border-zinc-200/80 dark:border-zinc-800 pt-3 sm:pt-0">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 text-amber-600 dark:text-amber-300">
                {renderWeatherIcon()}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-3xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 font-mono">
                    {e('chi.climatology_label')}
                  </span>
                  {/* C / F Unit Toggle */}
                  <div translate="no" className="notranslate inline-flex rounded-lg bg-zinc-100 dark:bg-zinc-800 p-0.5 border border-zinc-200 dark:border-zinc-700">
                    <button
                      type="button"
                      onClick={() => setTempUnit('C')}
                      className={`text-3xs font-bold px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                        tempUnit === 'C'
                          ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 shadow-xs border border-zinc-200 dark:border-zinc-700'
                          : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      °C
                    </button>
                    <button
                      type="button"
                      onClick={() => setTempUnit('F')}
                      className={`text-3xs font-bold px-1.5 py-0.5 rounded transition-colors cursor-pointer ${
                        tempUnit === 'F'
                          ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 shadow-xs border border-zinc-200 dark:border-zinc-700'
                          : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100'
                      }`}
                    >
                      °F
                    </button>
                  </div>
                </div>

                <div translate="no" className="notranslate flex items-baseline gap-2">
                  <span className="font-mono font-extrabold text-xl md:text-2xl text-amber-700 dark:text-amber-300 tabular-nums">
                    {tempUnit === 'C' ? `${currentTempC}°C` : `${currentTempF}°F`}
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium font-mono tabular-nums">
                    ({tempUnit === 'C' ? `${currentTempF}°F` : `${currentTempC}°C`})
                  </span>
                </div>
                <span className="text-3xs text-zinc-500 dark:text-zinc-400 block">
                  {e('chi.estimated_disclaimer')}
                </span>
              </div>
            </div>

            <div className="hidden lg:block text-right pl-3 border-l border-zinc-200/80 dark:border-zinc-800">
              <span className="text-2xs font-semibold text-zinc-800 dark:text-zinc-100 block">
                {metadata.climate.condition}
              </span>
              <span className="text-3xs text-zinc-500 dark:text-zinc-400 block truncate max-w-[200px]" title={metadata.climate.description}>
                {metadata.climate.description}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
