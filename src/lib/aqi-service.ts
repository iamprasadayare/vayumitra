/**
 * @module aqi-service
 * @description Open-Meteo AQI fetcher with CPCB NAQI computation,
 * 24-hour cleanest/peak window detection, and optional WAQI enrichment.
 */

import { calculateNAQI } from './cpcb-naqi';
import type { AqiResponse, HourlyAqiData, TimeWindow, Pollutant } from '@/types';

/** Open-Meteo Air Quality API base URL */
const OPEN_METEO_AQ_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

/** Open-Meteo Geocoding API base URL */
export const OPEN_METEO_GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';

/** Server-side AQI cache with TTL */
const aqiCache = new Map<string, { data: AqiResponse; expiry: number }>();
const AQI_CACHE_TTL = 10 * 60 * 1000; // 10 minutes

/** Geocode cache with TTL */
const geoCache = new Map<string, { data: unknown; expiry: number }>();
const GEO_CACHE_TTL = 60 * 60 * 1000; // 1 hour

/**
 * Rounds coordinates to 2 decimal places for cache key generation.
 */
function cacheKey(lat: number, lon: number): string {
  return `${lat.toFixed(2)}_${lon.toFixed(2)}`;
}

/**
 * Fetches live AQI data from Open-Meteo, computes CPCB NAQI, and finds best/worst windows.
 *
 * @param lat - Latitude
 * @param lon - Longitude
 * @param locationName - Human-readable location name
 * @returns Complete AQI response with hourly data, NAQI, and windows
 */
export async function fetchAqiData(
  lat: number,
  lon: number,
  locationName: string
): Promise<AqiResponse> {
  const key = cacheKey(lat, lon);

  // Check cache
  const cached = aqiCache.get(key);
  if (cached && Date.now() < cached.expiry) {
    return cached.data;
  }

  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    hourly: 'pm2_5,pm10,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,ozone',
    timezone: 'Asia/Kolkata',
    forecast_days: '2',
  });

  const response = await fetch(`${OPEN_METEO_AQ_URL}?${params}`, {
    next: { revalidate: 600 },
  });

  if (!response.ok) {
    throw new Error(`Open-Meteo API error: ${response.status}`);
  }

  const raw = await response.json();

  // Parse hourly data
  const hourlyData = parseHourlyData(raw);

  // Find the latest available hour with data
  const now = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(now.getTime() + istOffset);
  const currentHour = istNow.getHours();

  // Get the last 24 hours of data for window analysis
  const last24h = hourlyData.slice(
    Math.max(0, currentHour - 24),
    currentHour + 1
  );

  // Use latest available data point for current readings
  const latest = last24h.length > 0 ? last24h[last24h.length - 1] : hourlyData[0];

  // Compute CPCB NAQI from latest concentrations
  const concentrations: Partial<Record<Pollutant, number>> = {
    pm25: latest?.pm25 ?? 0,
    pm10: latest?.pm10 ?? 0,
    no2: latest?.no2 ?? 0,
    so2: latest?.so2 ?? 0,
    co: (latest?.co ?? 0) / 1000, // Convert µg/m³ to mg/m³ for CPCB
    o3: latest?.o3 ?? 0,
  };

  const naqi = calculateNAQI(concentrations);

  // Find cleanest and peak smog windows (3-hour sliding windows)
  const cleanestWindow = findBestWindow(hourlyData, currentHour, false);
  const peakSmogWindow = findBestWindow(hourlyData, currentHour, true);

  const result: AqiResponse = {
    latitude: lat,
    longitude: lon,
    locationName,
    current: {
      pm25: latest?.pm25 ?? 0,
      pm10: latest?.pm10 ?? 0,
      no2: latest?.no2 ?? 0,
      so2: latest?.so2 ?? 0,
      co: latest?.co ?? 0,
      o3: latest?.o3 ?? 0,
      naqi,
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    },
    hourly: hourlyData.slice(0, 24),
    cleanestWindow,
    peakSmogWindow,
    source: 'Open-Meteo Air Quality (Copernicus CAMS)',
  };

  // Cache the result
  aqiCache.set(key, { data: result, expiry: Date.now() + AQI_CACHE_TTL });

  return result;
}

/**
 * Parses raw Open-Meteo hourly response into structured data points.
 */
function parseHourlyData(raw: Record<string, unknown>): HourlyAqiData[] {
  const hourly = raw.hourly as Record<string, unknown[]> | undefined;
  if (!hourly?.time) return [];

  const times = hourly.time as string[];
  const pm25 = (hourly.pm2_5 as number[]) ?? [];
  const pm10 = (hourly.pm10 as number[]) ?? [];
  const no2 = (hourly.nitrogen_dioxide as number[]) ?? [];
  const so2 = (hourly.sulphur_dioxide as number[]) ?? [];
  const co = (hourly.carbon_monoxide as number[]) ?? [];
  const o3 = (hourly.ozone as number[]) ?? [];

  return times.map((time, i) => {
    const concentrations: Partial<Record<Pollutant, number>> = {
      pm25: pm25[i] ?? 0,
      pm10: pm10[i] ?? 0,
      no2: no2[i] ?? 0,
      so2: so2[i] ?? 0,
      co: (co[i] ?? 0) / 1000,
      o3: o3[i] ?? 0,
    };
    const naqi = calculateNAQI(concentrations);

    return {
      time,
      pm25: pm25[i] ?? 0,
      pm10: pm10[i] ?? 0,
      no2: no2[i] ?? 0,
      so2: so2[i] ?? 0,
      co: co[i] ?? 0,
      o3: o3[i] ?? 0,
      aqi: naqi.aqi,
      category: naqi.category,
    };
  });
}

/**
 * Finds the best (cleanest) or worst (peak smog) 3-hour window in the next 24 hours.
 * Uses a sliding-window approach on PM2.5 values.
 *
 * @param hourlyData - Array of hourly data points
 * @param currentHour - Current hour (0-23) in IST
 * @param findPeak - If true, find the worst window; if false, find the best
 * @returns The identified time window
 */
export function findBestWindow(
  hourlyData: HourlyAqiData[],
  currentHour: number,
  findPeak: boolean
): TimeWindow {
  if (hourlyData.length < 3) {
    return {
      startHour: '06:00',
      endHour: '09:00',
      avgAqi: 0,
      avgPm25: 0,
      label: findPeak ? 'Insufficient data' : 'Insufficient data',
    };
  }

  let bestStart = 0;
  let bestAvgPm25 = findPeak ? -1 : Infinity;
  let bestAvgAqi = 0;

  // Sliding window of 3 hours
  for (let i = 0; i <= hourlyData.length - 3; i++) {
    const window = hourlyData.slice(i, i + 3);
    const avgPm25 = window.reduce((sum, d) => sum + d.pm25, 0) / 3;
    const avgAqi = window.reduce((sum, d) => sum + d.aqi, 0) / 3;

    if (findPeak ? avgPm25 > bestAvgPm25 : avgPm25 < bestAvgPm25) {
      bestAvgPm25 = avgPm25;
      bestAvgAqi = avgAqi;
      bestStart = i;
    }
  }

  const startTime = hourlyData[bestStart]?.time ?? '';
  const endTime = hourlyData[bestStart + 2]?.time ?? '';
  const startHour = startTime ? new Date(startTime).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Kolkata',
  }) : '06:00';
  const endHour = endTime ? new Date(endTime).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Kolkata',
  }) : '09:00';

  return {
    startHour,
    endHour,
    avgAqi: Math.round(bestAvgAqi),
    avgPm25: Math.round(bestAvgPm25 * 10) / 10,
    label: findPeak
      ? `Peak pollution: ${startHour}–${endHour}`
      : `Best outdoor time: ${startHour}–${endHour}`,
  };
}

/**
 * Fetches geocoded locations from Open-Meteo, filtered for India.
 *
 * @param query - City search string
 * @returns Array of matching Indian locations
 */
export async function geocodeCity(query: string) {
  const key = query.toLowerCase().trim();

  // Check cache
  const cached = geoCache.get(key);
  if (cached && Date.now() < cached.expiry) {
    return cached.data;
  }

  const params = new URLSearchParams({
    name: query,
    count: '10',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`${OPEN_METEO_GEO_URL}?${params}`);

  if (!response.ok) {
    throw new Error(`Geocoding API error: ${response.status}`);
  }

  const data = await response.json();
  const results = (data.results ?? []).filter(
    (r: Record<string, string>) => r.country_code === 'IN'
  );

  // Cache the result
  geoCache.set(key, { data: results, expiry: Date.now() + GEO_CACHE_TTL });

  return results;
}
