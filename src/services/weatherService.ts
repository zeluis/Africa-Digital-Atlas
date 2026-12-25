/**
 * Open-Meteo Live Weather & Climate Service
 * Provides real-time meteorological observations for African capital cities
 * with offline resilience, WMO code decoding, wind vectors, and localStorage caching.
 */
import * as v from 'valibot';
import { OpenMeteoForecastSchema } from '../utils/apiSchemas';
import { createCachedApiFetcher } from '../utils/apiClient';

export interface LiveWeatherData {
  temperatureC: number;
  temperatureF: number;
  apparentTempC: number;
  apparentTempF: number;
  humidity: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  windCardinal: string;
  precipitationMm: number;
  weatherCode: number;
  condition: string;
  isDay: boolean;
  isLive: boolean;
  isCached: boolean;
  lastUpdated: string;
  source: 'Open-Meteo API' | 'Offline Climatology Cache';
}

export interface WmoCodeInfo {
  description: string;
  iconType: 'sun' | 'sun-cloud' | 'cloud' | 'rain' | 'thunder' | 'fog' | 'snow';
}

export const WMO_CODE_MAP: Record<number, WmoCodeInfo> = {
  0: { description: 'Clear sky', iconType: 'sun' },
  1: { description: 'Mainly clear', iconType: 'sun-cloud' },
  2: { description: 'Partly cloudy', iconType: 'sun-cloud' },
  3: { description: 'Overcast', iconType: 'cloud' },
  45: { description: 'Fog', iconType: 'fog' },
  48: { description: 'Depositing rime fog', iconType: 'fog' },
  51: { description: 'Light drizzle', iconType: 'rain' },
  53: { description: 'Moderate drizzle', iconType: 'rain' },
  55: { description: 'Dense intensity drizzle', iconType: 'rain' },
  56: { description: 'Light freezing drizzle', iconType: 'rain' },
  57: { description: 'Dense freezing drizzle', iconType: 'rain' },
  61: { description: 'Slight rain', iconType: 'rain' },
  63: { description: 'Moderate rain', iconType: 'rain' },
  65: { description: 'Heavy rain', iconType: 'rain' },
  66: { description: 'Light freezing rain', iconType: 'rain' },
  67: { description: 'Heavy freezing rain', iconType: 'rain' },
  71: { description: 'Slight snow fall', iconType: 'snow' },
  73: { description: 'Moderate snow fall', iconType: 'snow' },
  75: { description: 'Heavy snow fall', iconType: 'snow' },
  77: { description: 'Snow grains', iconType: 'snow' },
  80: { description: 'Slight rain showers', iconType: 'rain' },
  81: { description: 'Moderate rain showers', iconType: 'rain' },
  82: { description: 'Violent rain showers', iconType: 'rain' },
  85: { description: 'Slight snow showers', iconType: 'snow' },
  86: { description: 'Heavy snow showers', iconType: 'snow' },
  95: { description: 'Thunderstorm', iconType: 'thunder' },
  96: { description: 'Thunderstorm with slight hail', iconType: 'thunder' },
  99: { description: 'Thunderstorm with heavy hail', iconType: 'thunder' },
};

export const WMO_CODE_KEY: Record<number, string> = {
  0: 'weather_wmo.0',
  1: 'weather_wmo.1',
  2: 'weather_wmo.2',
  3: 'weather_wmo.3',
  45: 'weather_wmo.45',
  48: 'weather_wmo.48',
  51: 'weather_wmo.51',
  53: 'weather_wmo.53',
  55: 'weather_wmo.55',
  56: 'weather_wmo.56',
  57: 'weather_wmo.57',
  61: 'weather_wmo.61',
  63: 'weather_wmo.63',
  65: 'weather_wmo.65',
  66: 'weather_wmo.66',
  67: 'weather_wmo.67',
  71: 'weather_wmo.71',
  73: 'weather_wmo.73',
  75: 'weather_wmo.75',
  77: 'weather_wmo.77',
  80: 'weather_wmo.80',
  81: 'weather_wmo.81',
  82: 'weather_wmo.82',
  85: 'weather_wmo.85',
  86: 'weather_wmo.86',
  95: 'weather_wmo.95',
  96: 'weather_wmo.96',
  99: 'weather_wmo.99',
};

const WMO_DESC_TO_KEY: Record<string, string> = Object.fromEntries(
  Object.entries(WMO_CODE_MAP).map(([code, info]) => [info.description.toLowerCase(), WMO_CODE_KEY[Number(code)]])
);

export function decodeWmoCode(code: number): WmoCodeInfo {
  return WMO_CODE_MAP[code] || { description: 'Variable weather', iconType: 'sun-cloud' };
}

export function resolveWmoConditionTranslationKey(code?: number, condition?: string): string {
  const normalized = condition?.trim().toLowerCase();
  if (normalized) {
    if (normalized in WMO_DESC_TO_KEY) return WMO_DESC_TO_KEY[normalized];
    if (normalized === 'variable weather') return 'weather_wmo.unknown';
  }
  if (typeof code === 'number' && code in WMO_CODE_KEY) {
    return WMO_CODE_KEY[code];
  }
  return 'weather_wmo.unknown';
}

export function degreesToCardinal(deg: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(deg / 22.5) % 16;
  return directions[index];
}

const CACHE_PREFIX = 'atlas_weather_cache_';
const CACHE_INDEX_KEY = 'atlas_weather_cache_index_v1';
const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes fresh cache
const MAX_WEATHER_CACHE_ENTRIES = 54;

interface WeatherBaseline {
  tempC: number;
  humidity: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  weatherCode: number;
  condition: string;
}

interface WeatherFetchParams {
  entityId: string;
  lat: number;
  lng: number;
  fallbackBaseline: WeatherBaseline;
}

const weatherFetcher = createCachedApiFetcher<
  WeatherFetchParams,
  LiveWeatherData,
  v.InferOutput<typeof OpenMeteoForecastSchema>
>({
  getCacheKey: ({ entityId }) => entityId.toUpperCase(),
  ttlMs: CACHE_TTL_MS,
  maxMemoryEntries: MAX_WEATHER_CACHE_ENTRIES,
  timeoutMs: 5000,
  storage: {
    prefix: CACHE_PREFIX,
    indexKey: CACHE_INDEX_KEY,
    maxEntries: MAX_WEATHER_CACHE_ENTRIES,
    parseLegacyEntry: (raw) => {
      if (!raw || typeof raw !== 'object') return null;
      const legacy = raw as { timestamp?: unknown; data?: LiveWeatherData };
      if (typeof legacy.timestamp === 'number' && legacy.data) {
        return { value: legacy.data, timestamp: legacy.timestamp };
      }
      return null;
    },
  },
  getUrl: ({ lat, lng }) =>
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m&timezone=auto`,
  schema: OpenMeteoForecastSchema,
  transform: (validated, { fallbackBaseline }) => {
    const current = validated.current;
    const tempC = Math.round(current.temperature_2m * 10) / 10;
    const tempF = Math.round((tempC * 9) / 5 + 32);
    const apparentC = current.apparent_temperature != null ? Math.round(current.apparent_temperature * 10) / 10 : tempC;
    const apparentF = Math.round((apparentC * 9) / 5 + 32);
    const humidity = Math.round(current.relative_humidity_2m ?? fallbackBaseline.humidity);
    const windSpeed = Math.round(current.wind_speed_10m ?? fallbackBaseline.windSpeedKmh);
    const windDir = Math.round(current.wind_direction_10m ?? fallbackBaseline.windDirectionDeg);
    const weatherCode = current.weather_code ?? fallbackBaseline.weatherCode;
    const condition = decodeWmoCode(weatherCode).description;
    const isDay = current.is_day === 1;

    return {
      temperatureC: tempC,
      temperatureF: tempF,
      apparentTempC: apparentC,
      apparentTempF: apparentF,
      humidity,
      windSpeedKmh: windSpeed,
      windDirectionDeg: windDir,
      windCardinal: degreesToCardinal(windDir),
      precipitationMm: current.precipitation ?? 0,
      weatherCode,
      condition,
      isDay,
      isLive: true,
      isCached: false,
      lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      source: 'Open-Meteo API',
    };
  },
});

export async function fetchLiveWeather(
  entityId: string,
  lat: number,
  lng: number,
  fallbackBaseline: WeatherBaseline
): Promise<LiveWeatherData> {
  const params: WeatherFetchParams = { entityId, lat, lng, fallbackBaseline };

  try {
    const res = await weatherFetcher.fetchWithMeta(params);
    return res.cached ? { ...res.value, isCached: true } : res.value;
  } catch {
    // Graceful offline fallback: Use previously stored stale cache or baseline climatology
    const staleCached = weatherFetcher.getCached(params, { allowStale: true });
    if (staleCached?.value) {
      return {
        ...staleCached.value,
        isLive: false,
        isCached: true,
        source: 'Offline Climatology Cache',
      };
    }
  }

  // Fallback to baseline climatology
  const fallbackTempC = fallbackBaseline.tempC;
  const fallbackTempF = Math.round((fallbackTempC * 9) / 5 + 32);

  return {
    temperatureC: fallbackTempC,
    temperatureF: fallbackTempF,
    apparentTempC: fallbackTempC,
    apparentTempF: fallbackTempF,
    humidity: fallbackBaseline.humidity,
    windSpeedKmh: fallbackBaseline.windSpeedKmh,
    windDirectionDeg: fallbackBaseline.windDirectionDeg,
    windCardinal: degreesToCardinal(fallbackBaseline.windDirectionDeg),
    precipitationMm: 0,
    weatherCode: fallbackBaseline.weatherCode,
    condition: fallbackBaseline.condition,
    isDay: true,
    isLive: false,
    isCached: true,
    lastUpdated: 'Baseline climatology',
    source: 'Offline Climatology Cache',
  };
}
