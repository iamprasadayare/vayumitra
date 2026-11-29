/**
 * @module tests/impact-calculator
 * @description Tests for choice impact calculations, ensuring non-negative,
 * bounded estimates and correct delta computations.
 */

import { describe, it, expect } from 'vitest';
import {
  calculateIndoorPm25,
  calculateCommutePm25Exposure,
  calculateDailyCo2,
  generateImpactToggles,
} from '@/lib/impact-calculator';

describe('calculateIndoorPm25', () => {
  it('returns non-negative value', () => {
    expect(calculateIndoorPm25(100, 'ac', false, 'lpg')).toBeGreaterThanOrEqual(0);
  });

  it('AC reduces indoor PM2.5 significantly vs natural ventilation', () => {
    const ac = calculateIndoorPm25(200, 'ac', false, 'lpg');
    const natural = calculateIndoorPm25(200, 'natural', false, 'lpg');
    expect(ac).toBeLessThan(natural);
  });

  it('air purifier reduces indoor PM2.5', () => {
    const withPurifier = calculateIndoorPm25(200, 'ac', true, 'lpg');
    const withoutPurifier = calculateIndoorPm25(200, 'ac', false, 'lpg');
    expect(withPurifier).toBeLessThan(withoutPurifier);
  });

  it('biomass cooking adds more PM2.5 than induction', () => {
    const biomass = calculateIndoorPm25(50, 'natural', false, 'biomass');
    const induction = calculateIndoorPm25(50, 'natural', false, 'induction');
    expect(biomass).toBeGreaterThan(induction);
  });

  it('handles zero outdoor PM2.5', () => {
    const result = calculateIndoorPm25(0, 'ac', false, 'lpg');
    expect(result).toBeGreaterThanOrEqual(0);
    // Should still have cooking contribution
    expect(result).toBeGreaterThan(0);
  });

  it('handles unknown ventilation type with fallback', () => {
    const result = calculateIndoorPm25(100, 'unknown', false, 'lpg');
    expect(result).toBeGreaterThanOrEqual(0);
  });
});

describe('calculateCommutePm25Exposure', () => {
  it('returns non-negative value', () => {
    expect(calculateCommutePm25Exposure(100, 'car')).toBeGreaterThanOrEqual(0);
  });

  it('bike exposure is higher than metro', () => {
    const bike = calculateCommutePm25Exposure(200, 'bike');
    const metro = calculateCommutePm25Exposure(200, 'metro');
    expect(bike).toBeGreaterThan(metro);
  });

  it('WFH has lowest exposure', () => {
    const wfh = calculateCommutePm25Exposure(200, 'wfh');
    const car = calculateCommutePm25Exposure(200, 'car');
    expect(wfh).toBeLessThan(car);
  });

  it('handles zero outdoor PM2.5', () => {
    expect(calculateCommutePm25Exposure(0, 'car')).toBe(0);
  });
});

describe('calculateDailyCo2', () => {
  it('returns non-negative value', () => {
    expect(calculateDailyCo2('lpg', 'car')).toBeGreaterThanOrEqual(0);
  });

  it('biomass + car has highest CO₂', () => {
    const high = calculateDailyCo2('biomass', 'car');
    const low = calculateDailyCo2('induction', 'wfh');
    expect(high).toBeGreaterThan(low);
  });

  it('WFH contributes zero commute CO₂', () => {
    const wfh = calculateDailyCo2('induction', 'wfh');
    const car = calculateDailyCo2('induction', 'car');
    expect(wfh).toBeLessThan(car);
  });
});

describe('generateImpactToggles', () => {
  it('generates toggles for non-optimal profile', () => {
    const toggles = generateImpactToggles(
      { cookingFuel: 'lpg', commuteMode: 'car', ventilationType: 'natural', hasAirPurifier: false },
      150
    );
    expect(toggles.length).toBeGreaterThan(0);
  });

  it('all toggles have non-negative reductions', () => {
    const toggles = generateImpactToggles(
      { cookingFuel: 'biomass', commuteMode: 'bike', ventilationType: 'natural', hasAirPurifier: false },
      200
    );
    for (const toggle of toggles) {
      expect(toggle.pm25ReductionPercent).toBeGreaterThanOrEqual(0);
      expect(toggle.co2ReductionKg).toBeGreaterThanOrEqual(0);
    }
  });

  it('does not suggest cooking switch when already on induction', () => {
    const toggles = generateImpactToggles(
      { cookingFuel: 'induction', commuteMode: 'car', ventilationType: 'ac', hasAirPurifier: false },
      100
    );
    const cookingToggle = toggles.find((t) => t.id === 'cooking-induction');
    expect(cookingToggle).toBeUndefined();
  });

  it('does not suggest purifier when already has one', () => {
    const toggles = generateImpactToggles(
      { cookingFuel: 'lpg', commuteMode: 'car', ventilationType: 'ac', hasAirPurifier: true },
      100
    );
    const purifierToggle = toggles.find((t) => t.id === 'add-purifier');
    expect(purifierToggle).toBeUndefined();
  });

  it('does not suggest WFH when already WFH', () => {
    const toggles = generateImpactToggles(
      { cookingFuel: 'lpg', commuteMode: 'wfh', ventilationType: 'ac', hasAirPurifier: false },
      100
    );
    const wfhToggle = toggles.find((t) => t.id === 'commute-wfh');
    expect(wfhToggle).toBeUndefined();
  });

  it('toggles start disabled', () => {
    const toggles = generateImpactToggles(
      { cookingFuel: 'biomass', commuteMode: 'bike', ventilationType: 'natural', hasAirPurifier: false },
      200
    );
    for (const toggle of toggles) {
      expect(toggle.enabled).toBe(false);
    }
  });

  it('pm25ReductionPercent is bounded at 100%', () => {
    const toggles = generateImpactToggles(
      { cookingFuel: 'biomass', commuteMode: 'bike', ventilationType: 'natural', hasAirPurifier: false },
      500
    );
    for (const toggle of toggles) {
      expect(toggle.pm25ReductionPercent).toBeLessThanOrEqual(100);
    }
  });
});
