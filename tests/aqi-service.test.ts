/**
 * @module tests/aqi-service
 * @description Tests for 24-hour cleanest/peak window detection and API data parsing.
 */

import { describe, it, expect } from 'vitest';
import { findBestWindow } from '@/lib/aqi-service';
import type { HourlyAqiData } from '@/types';

/** Helper to create hourly data points */
function createHourlyData(pm25Values: number[]): HourlyAqiData[] {
  return pm25Values.map((pm25, i) => ({
    time: new Date(2024, 0, 1, i).toISOString(),
    pm25,
    pm10: pm25 * 1.5,
    no2: 20,
    so2: 10,
    co: 500,
    o3: 30,
    aqi: pm25 * 2, // Simplified mapping for tests
    category: pm25 < 30 ? 'Good' : pm25 < 60 ? 'Satisfactory' : 'Moderate' as const,
  }));
}

describe('findBestWindow', () => {
  describe('cleanest window detection', () => {
    it('finds the 3-hour window with lowest average PM2.5', () => {
      const data = createHourlyData([
        100, 90, 80, 70, 60, 10, 15, 12, 50, 60, 70, 80,
        90, 100, 110, 120, 130, 140, 150, 160, 170, 180, 190, 200,
      ]);

      const result = findBestWindow(data, 12, false);
      expect(result.avgPm25).toBeLessThanOrEqual(15);
    });

    it('returns valid time range for cleanest window', () => {
      const data = createHourlyData(Array(24).fill(50));
      const result = findBestWindow(data, 12, false);
      expect(result.startHour).toBeDefined();
      expect(result.endHour).toBeDefined();
    });

    it('handles uniform PM2.5 values', () => {
      const data = createHourlyData(Array(24).fill(100));
      const result = findBestWindow(data, 12, false);
      expect(result.avgPm25).toBe(100);
    });
  });

  describe('peak smog window detection', () => {
    it('finds the 3-hour window with highest average PM2.5', () => {
      const data = createHourlyData([
        10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120,
        200, 250, 300, 280, 100, 80, 60, 40, 30, 20, 15, 10,
      ]);

      const result = findBestWindow(data, 12, true);
      expect(result.avgPm25).toBeGreaterThanOrEqual(200);
    });

    it('label indicates peak pollution', () => {
      const data = createHourlyData(Array(24).fill(100));
      const result = findBestWindow(data, 12, true);
      expect(result.label).toContain('Peak pollution');
    });
  });

  describe('edge cases', () => {
    it('handles fewer than 3 data points gracefully', () => {
      const data = createHourlyData([100, 200]);
      const result = findBestWindow(data, 0, false);
      expect(result.label).toContain('Insufficient data');
    });

    it('handles exactly 3 data points', () => {
      const data = createHourlyData([50, 100, 150]);
      const result = findBestWindow(data, 1, false);
      expect(result.avgPm25).toBe(100);
    });

    it('handles empty data gracefully', () => {
      const result = findBestWindow([], 0, false);
      expect(result.label).toContain('Insufficient data');
    });

    it('cleanest and peak windows differ when data varies', () => {
      const data = createHourlyData([
        10, 15, 12, 100, 200, 300, 250, 180, 50, 30, 20, 15,
        10, 15, 12, 100, 200, 300, 250, 180, 50, 30, 20, 15,
      ]);

      const cleanest = findBestWindow(data, 12, false);
      const peak = findBestWindow(data, 12, true);

      expect(cleanest.avgPm25).toBeLessThan(peak.avgPm25);
    });
  });
});
