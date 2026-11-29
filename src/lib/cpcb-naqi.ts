/**
 * @module cpcb-naqi
 * @description Official CPCB National Air Quality Index (NAQI) calculator.
 * Implements linear interpolation across all 6 AQI bands (0–500) per
 * the Central Pollution Control Board of India specification.
 * @see https://cpcb.nic.in/AQI/AQI-Framework.pdf
 */

import type { AqiCategory, NaqiResult, Pollutant, SubIndex } from '@/types';

/** CPCB AQI breakpoint table for each pollutant (24h avg unless noted) */
interface Breakpoint {
  bpLow: number;
  bpHigh: number;
  aqiLow: number;
  aqiHigh: number;
}

/** AQI category bands with colors and health implications */
interface CategoryBand {
  min: number;
  max: number;
  category: AqiCategory;
  color: string;
  healthImplication: string;
}

const CATEGORY_BANDS: CategoryBand[] = [
  { min: 0, max: 50, category: 'Good', color: '#009966', healthImplication: 'Minimal impact on health.' },
  { min: 51, max: 100, category: 'Satisfactory', color: '#FFDE33', healthImplication: 'Minor breathing discomfort to sensitive people.' },
  { min: 101, max: 200, category: 'Moderate', color: '#FF9933', healthImplication: 'Breathing discomfort to people with lung/heart disease.' },
  { min: 201, max: 300, category: 'Poor', color: '#CC0033', healthImplication: 'Breathing discomfort on prolonged exposure.' },
  { min: 301, max: 400, category: 'Very Poor', color: '#660099', healthImplication: 'Respiratory illness on prolonged exposure.' },
  { min: 401, max: 500, category: 'Severe', color: '#7E0023', healthImplication: 'Affects healthy people; serious impact on those with existing conditions.' },
];

/**
 * CPCB NAQI breakpoint tables.
 * PM2.5 & PM10: 24-hour average (µg/m³)
 * NO2, SO2, NH3: 24-hour average (µg/m³)
 * CO: 8-hour max (mg/m³)
 * O3: 8-hour average (µg/m³)
 * Pb: 24-hour average (µg/m³)
 */
const BREAKPOINTS: Record<Pollutant, Breakpoint[]> = {
  pm25: [
    { bpLow: 0, bpHigh: 30, aqiLow: 0, aqiHigh: 50 },
    { bpLow: 31, bpHigh: 60, aqiLow: 51, aqiHigh: 100 },
    { bpLow: 61, bpHigh: 90, aqiLow: 101, aqiHigh: 200 },
    { bpLow: 91, bpHigh: 120, aqiLow: 201, aqiHigh: 300 },
    { bpLow: 121, bpHigh: 250, aqiLow: 301, aqiHigh: 400 },
    { bpLow: 251, bpHigh: 380, aqiLow: 401, aqiHigh: 500 },
  ],
  pm10: [
    { bpLow: 0, bpHigh: 50, aqiLow: 0, aqiHigh: 50 },
    { bpLow: 51, bpHigh: 100, aqiLow: 51, aqiHigh: 100 },
    { bpLow: 101, bpHigh: 250, aqiLow: 101, aqiHigh: 200 },
    { bpLow: 251, bpHigh: 350, aqiLow: 201, aqiHigh: 300 },
    { bpLow: 351, bpHigh: 430, aqiLow: 301, aqiHigh: 400 },
    { bpLow: 431, bpHigh: 510, aqiLow: 401, aqiHigh: 500 },
  ],
  no2: [
    { bpLow: 0, bpHigh: 40, aqiLow: 0, aqiHigh: 50 },
    { bpLow: 41, bpHigh: 80, aqiLow: 51, aqiHigh: 100 },
    { bpLow: 81, bpHigh: 180, aqiLow: 101, aqiHigh: 200 },
    { bpLow: 181, bpHigh: 280, aqiLow: 201, aqiHigh: 300 },
    { bpLow: 281, bpHigh: 400, aqiLow: 301, aqiHigh: 400 },
    { bpLow: 401, bpHigh: 520, aqiLow: 401, aqiHigh: 500 },
  ],
  so2: [
    { bpLow: 0, bpHigh: 40, aqiLow: 0, aqiHigh: 50 },
    { bpLow: 41, bpHigh: 80, aqiLow: 51, aqiHigh: 100 },
    { bpLow: 81, bpHigh: 380, aqiLow: 101, aqiHigh: 200 },
    { bpLow: 381, bpHigh: 800, aqiLow: 201, aqiHigh: 300 },
    { bpLow: 801, bpHigh: 1600, aqiLow: 301, aqiHigh: 400 },
    { bpLow: 1601, bpHigh: 2400, aqiLow: 401, aqiHigh: 500 },
  ],
  co: [
    { bpLow: 0, bpHigh: 1.0, aqiLow: 0, aqiHigh: 50 },
    { bpLow: 1.1, bpHigh: 2.0, aqiLow: 51, aqiHigh: 100 },
    { bpLow: 2.1, bpHigh: 10, aqiLow: 101, aqiHigh: 200 },
    { bpLow: 10.1, bpHigh: 17, aqiLow: 201, aqiHigh: 300 },
    { bpLow: 17.1, bpHigh: 34, aqiLow: 301, aqiHigh: 400 },
    { bpLow: 34.1, bpHigh: 46, aqiLow: 401, aqiHigh: 500 },
  ],
  o3: [
    { bpLow: 0, bpHigh: 50, aqiLow: 0, aqiHigh: 50 },
    { bpLow: 51, bpHigh: 100, aqiLow: 51, aqiHigh: 100 },
    { bpLow: 101, bpHigh: 168, aqiLow: 101, aqiHigh: 200 },
    { bpLow: 169, bpHigh: 208, aqiLow: 201, aqiHigh: 300 },
    { bpLow: 209, bpHigh: 748, aqiLow: 301, aqiHigh: 400 },
    { bpLow: 749, bpHigh: 1000, aqiLow: 401, aqiHigh: 500 },
  ],
  nh3: [
    { bpLow: 0, bpHigh: 200, aqiLow: 0, aqiHigh: 50 },
    { bpLow: 201, bpHigh: 400, aqiLow: 51, aqiHigh: 100 },
    { bpLow: 401, bpHigh: 800, aqiLow: 101, aqiHigh: 200 },
    { bpLow: 801, bpHigh: 1200, aqiLow: 201, aqiHigh: 300 },
    { bpLow: 1201, bpHigh: 1800, aqiLow: 301, aqiHigh: 400 },
    { bpLow: 1801, bpHigh: 2400, aqiLow: 401, aqiHigh: 500 },
  ],
  pb: [
    { bpLow: 0, bpHigh: 0.5, aqiLow: 0, aqiHigh: 50 },
    { bpLow: 0.51, bpHigh: 1.0, aqiLow: 51, aqiHigh: 100 },
    { bpLow: 1.1, bpHigh: 2.0, aqiLow: 101, aqiHigh: 200 },
    { bpLow: 2.1, bpHigh: 3.0, aqiLow: 201, aqiHigh: 300 },
    { bpLow: 3.1, bpHigh: 3.5, aqiLow: 301, aqiHigh: 400 },
    { bpLow: 3.6, bpHigh: 4.0, aqiLow: 401, aqiHigh: 500 },
  ],
};

/**
 * Calculates the CPCB sub-index for a single pollutant using linear interpolation.
 * @param pollutant - Pollutant identifier
 * @param concentration - Measured concentration value
 * @returns Sub-index value (0–500), capped at 500
 */
export function calculateSubIndex(pollutant: Pollutant, concentration: number): number {
  if (concentration < 0) return 0;

  const breakpoints = BREAKPOINTS[pollutant];
  if (!breakpoints) return 0;

  for (const bp of breakpoints) {
    if (concentration >= bp.bpLow && concentration <= bp.bpHigh) {
      const subIndex =
        ((bp.aqiHigh - bp.aqiLow) / (bp.bpHigh - bp.bpLow)) *
          (concentration - bp.bpLow) +
        bp.aqiLow;
      return Math.round(subIndex);
    }
  }

  // If concentration exceeds the highest breakpoint, cap at 500
  return 500;
}

/**
 * Determines the AQI category band for a given AQI value.
 */
export function getCategory(aqi: number): CategoryBand {
  const capped = Math.min(Math.max(Math.round(aqi), 0), 500);
  for (const band of CATEGORY_BANDS) {
    if (capped >= band.min && capped <= band.max) {
      return band;
    }
  }
  return CATEGORY_BANDS[CATEGORY_BANDS.length - 1];
}

/**
 * Calculates the complete CPCB NAQI from pollutant concentrations.
 * The overall AQI is the maximum of all sub-indices, and the
 * prominent pollutant is the one driving the highest sub-index.
 *
 * @param concentrations - Map of pollutant to concentration value
 * @returns Complete NAQI result with sub-indices, category, and prominent pollutant
 */
export function calculateNAQI(
  concentrations: Partial<Record<Pollutant, number>>
): NaqiResult {
  const subIndices: SubIndex[] = [];
  let maxSubIndex = 0;
  let prominentPollutant: Pollutant = 'pm25';

  for (const [pollutant, concentration] of Object.entries(concentrations)) {
    if (concentration === undefined || concentration === null) continue;
    const p = pollutant as Pollutant;
    const subIndex = calculateSubIndex(p, concentration);
    subIndices.push({ pollutant: p, concentration, subIndex });

    if (subIndex > maxSubIndex) {
      maxSubIndex = subIndex;
      prominentPollutant = p;
    }
  }

  const cappedAqi = Math.min(maxSubIndex, 500);
  const band = getCategory(cappedAqi);

  return {
    aqi: cappedAqi,
    category: band.category,
    prominentPollutant,
    subIndices,
    color: band.color,
    healthImplication: band.healthImplication,
  };
}

/** Returns a human-readable label for a pollutant. */
export function getPollutantLabel(pollutant: Pollutant): string {
  const labels: Record<Pollutant, string> = {
    pm25: 'PM2.5',
    pm10: 'PM10',
    no2: 'NO₂',
    so2: 'SO₂',
    co: 'CO',
    o3: 'O₃',
    nh3: 'NH₃',
    pb: 'Pb',
  };
  return labels[pollutant] || pollutant;
}

/** Returns the icon for a given AQI category (color-blind safe). */
export function getCategoryIcon(category: AqiCategory): string {
  const icons: Record<AqiCategory, string> = {
    Good: '😊',
    Satisfactory: '🙂',
    Moderate: '😐',
    Poor: '😷',
    'Very Poor': '🤢',
    Severe: '☠️',
  };
  return icons[category] || '❓';
}
