/**
 * @module tests/cpcb-naqi
 * @description Unit tests for CPCB NAQI sub-index interpolation across all 6 categories,
 * edge cases, prominent pollutant detection, and capping at 500.
 */

import { describe, it, expect } from 'vitest';
import { calculateSubIndex, calculateNAQI, getCategory, getCategoryIcon, getPollutantLabel } from '@/lib/cpcb-naqi';

describe('calculateSubIndex', () => {
  describe('PM2.5 breakpoints', () => {
    it('returns 0 for 0 µg/m³', () => {
      expect(calculateSubIndex('pm25', 0)).toBe(0);
    });

    it('returns Good range (0-50) for 0-30 µg/m³', () => {
      const result = calculateSubIndex('pm25', 15);
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThanOrEqual(50);
    });

    it('returns 50 for 30 µg/m³ (Good upper bound)', () => {
      expect(calculateSubIndex('pm25', 30)).toBe(50);
    });

    it('returns Satisfactory range (51-100) for 31-60 µg/m³', () => {
      const result = calculateSubIndex('pm25', 45);
      expect(result).toBeGreaterThanOrEqual(51);
      expect(result).toBeLessThanOrEqual(100);
    });

    it('returns Moderate range (101-200) for 61-90 µg/m³', () => {
      const result = calculateSubIndex('pm25', 75);
      expect(result).toBeGreaterThanOrEqual(101);
      expect(result).toBeLessThanOrEqual(200);
    });

    it('returns Poor range (201-300) for 91-120 µg/m³', () => {
      const result = calculateSubIndex('pm25', 105);
      expect(result).toBeGreaterThanOrEqual(201);
      expect(result).toBeLessThanOrEqual(300);
    });

    it('returns Very Poor range (301-400) for 121-250 µg/m³', () => {
      const result = calculateSubIndex('pm25', 185);
      expect(result).toBeGreaterThanOrEqual(301);
      expect(result).toBeLessThanOrEqual(400);
    });

    it('returns Severe range (401-500) for 251-380 µg/m³', () => {
      const result = calculateSubIndex('pm25', 315);
      expect(result).toBeGreaterThanOrEqual(401);
      expect(result).toBeLessThanOrEqual(500);
    });
  });

  describe('Edge cases', () => {
    it('returns 0 for negative concentration', () => {
      expect(calculateSubIndex('pm25', -10)).toBe(0);
    });

    it('caps at 500 for extreme concentration', () => {
      expect(calculateSubIndex('pm25', 1000)).toBe(500);
    });

    it('handles CO in mg/m³ correctly', () => {
      const result = calculateSubIndex('co', 0.5);
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThanOrEqual(50);
    });

    it('handles PM10 breakpoints', () => {
      const result = calculateSubIndex('pm10', 25);
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThanOrEqual(50);
    });

    it('handles Pb (lead) breakpoints', () => {
      const result = calculateSubIndex('pb', 0.25);
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThanOrEqual(50);
    });
  });
});

describe('calculateNAQI', () => {
  it('calculates overall AQI as max of sub-indices', () => {
    const result = calculateNAQI({ pm25: 150, pm10: 25, no2: 20 });
    // PM2.5 of 150 is in Moderate-to-Poor, should dominate
    expect(result.aqi).toBeGreaterThan(100);
    expect(result.prominentPollutant).toBe('pm25');
  });

  it('identifies correct prominent pollutant', () => {
    const result = calculateNAQI({ pm25: 10, pm10: 400 });
    expect(result.prominentPollutant).toBe('pm10');
  });

  it('handles all Good values', () => {
    const result = calculateNAQI({ pm25: 10, pm10: 25, no2: 20 });
    expect(result.category).toBe('Good');
    expect(result.aqi).toBeLessThanOrEqual(50);
  });

  it('handles Severe values', () => {
    const result = calculateNAQI({ pm25: 350 });
    expect(result.category).toBe('Severe');
  });

  it('caps AQI at 500', () => {
    const result = calculateNAQI({ pm25: 1000 });
    expect(result.aqi).toBe(500);
  });

  it('returns valid color for each category', () => {
    const result = calculateNAQI({ pm25: 15 });
    expect(result.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });

  it('handles empty concentrations', () => {
    const result = calculateNAQI({});
    expect(result.aqi).toBe(0);
  });
});

describe('getCategory', () => {
  it('returns Good for AQI 0-50', () => {
    expect(getCategory(25).category).toBe('Good');
  });

  it('returns Satisfactory for AQI 51-100', () => {
    expect(getCategory(75).category).toBe('Satisfactory');
  });

  it('returns Moderate for AQI 101-200', () => {
    expect(getCategory(150).category).toBe('Moderate');
  });

  it('returns Poor for AQI 201-300', () => {
    expect(getCategory(250).category).toBe('Poor');
  });

  it('returns Very Poor for AQI 301-400', () => {
    expect(getCategory(350).category).toBe('Very Poor');
  });

  it('returns Severe for AQI 401-500', () => {
    expect(getCategory(450).category).toBe('Severe');
  });

  it('clamps to Severe for AQI > 500', () => {
    expect(getCategory(600).category).toBe('Severe');
  });

  it('clamps to Good for AQI < 0', () => {
    expect(getCategory(-10).category).toBe('Good');
  });
});

describe('getCategoryIcon', () => {
  it('returns emoji for each category', () => {
    expect(getCategoryIcon('Good')).toBe('😊');
    expect(getCategoryIcon('Severe')).toBe('☠️');
  });
});

describe('getPollutantLabel', () => {
  it('returns formatted label for PM2.5', () => {
    expect(getPollutantLabel('pm25')).toBe('PM2.5');
  });

  it('returns subscript label for NO₂', () => {
    expect(getPollutantLabel('no2')).toBe('NO₂');
  });
});
