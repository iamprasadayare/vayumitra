/**
 * @module tests/validation
 * @description Tests for Zod input sanitization and schema rejection.
 * Verifies that malformed coordinates, oversized chat prompts,
 * and invalid profile enums are properly rejected.
 */

import { describe, it, expect } from 'vitest';
import {
  geocodeQuerySchema,
  aqiQuerySchema,
  chatRequestSchema,
  planRequestSchema,
} from '@/lib/validation';

describe('geocodeQuerySchema', () => {
  it('accepts valid city name', () => {
    const result = geocodeQuerySchema.safeParse({ q: 'Delhi' });
    expect(result.success).toBe(true);
  });

  it('rejects empty query', () => {
    const result = geocodeQuerySchema.safeParse({ q: '' });
    expect(result.success).toBe(false);
  });

  it('rejects overly long query', () => {
    const result = geocodeQuerySchema.safeParse({ q: 'a'.repeat(101) });
    expect(result.success).toBe(false);
  });

  it('trims whitespace from query', () => {
    const result = geocodeQuerySchema.safeParse({ q: '  Mumbai  ' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.q).toBe('Mumbai');
    }
  });

  it('rejects missing q parameter', () => {
    const result = geocodeQuerySchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe('aqiQuerySchema', () => {
  it('accepts valid Indian coordinates', () => {
    const result = aqiQuerySchema.safeParse({ lat: '28.6', lon: '77.2' });
    expect(result.success).toBe(true);
  });

  it('rejects latitude outside Earth bounds', () => {
    const result = aqiQuerySchema.safeParse({ lat: '95', lon: '77.2' });
    expect(result.success).toBe(false);
  });

  it('rejects longitude outside Earth bounds', () => {
    const result = aqiQuerySchema.safeParse({ lat: '28.6', lon: '200' });
    expect(result.success).toBe(false);
  });

  it('rejects non-numeric latitude', () => {
    const result = aqiQuerySchema.safeParse({ lat: 'abc', lon: '77.2' });
    expect(result.success).toBe(false);
  });

  it('provides default name when missing', () => {
    const result = aqiQuerySchema.safeParse({ lat: '28.6', lon: '77.2' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('Unknown');
    }
  });

  it('rejects missing parameters', () => {
    const result = aqiQuerySchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe('chatRequestSchema', () => {
  it('accepts valid chat message', () => {
    const result = chatRequestSchema.safeParse({
      message: 'What mask should I use?',
      language: 'en',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty message', () => {
    const result = chatRequestSchema.safeParse({
      message: '',
    });
    expect(result.success).toBe(false);
  });

  it('rejects overly long message (>500 chars)', () => {
    const result = chatRequestSchema.safeParse({
      message: 'a'.repeat(501),
    });
    expect(result.success).toBe(false);
  });

  it('defaults language to en when not provided', () => {
    const result = chatRequestSchema.safeParse({
      message: 'Hello',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.language).toBe('en');
    }
  });

  it('rejects invalid language', () => {
    const result = chatRequestSchema.safeParse({
      message: 'Hello',
      language: 'fr',
    });
    expect(result.success).toBe(false);
  });

  it('accepts Hindi language', () => {
    const result = chatRequestSchema.safeParse({
      message: 'मास्क कौन सा?',
      language: 'hi',
    });
    expect(result.success).toBe(true);
  });

  it('accepts message with optional context', () => {
    const result = chatRequestSchema.safeParse({
      message: 'Is it safe?',
      context: { city: 'Delhi', aqiValue: 250, aqiCategory: 'Poor' },
    });
    expect(result.success).toBe(true);
  });
});

describe('planRequestSchema', () => {
  const validPlanRequest = {
    latitude: 28.6,
    longitude: 77.2,
    city: 'New Delhi',
    aqiValue: 250,
    aqiCategory: 'Poor' as const,
    pm25: 120,
    language: 'en' as const,
    profile: {
      members: [
        { name: 'Rajesh', ageGroup: 'adult' as const, hasRespiratoryCondition: false },
      ],
      hasAirPurifier: false,
      cookingFuel: 'lpg' as const,
      commuteMode: 'car' as const,
      ventilationType: 'ac' as const,
    },
  };

  it('accepts valid plan request', () => {
    const result = planRequestSchema.safeParse(validPlanRequest);
    expect(result.success).toBe(true);
  });

  it('rejects invalid AQI category', () => {
    const result = planRequestSchema.safeParse({
      ...validPlanRequest,
      aqiCategory: 'Terrible',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid cooking fuel', () => {
    const result = planRequestSchema.safeParse({
      ...validPlanRequest,
      profile: { ...validPlanRequest.profile, cookingFuel: 'wood' },
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid commute mode', () => {
    const result = planRequestSchema.safeParse({
      ...validPlanRequest,
      profile: { ...validPlanRequest.profile, commuteMode: 'helicopter' },
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid age group', () => {
    const result = planRequestSchema.safeParse({
      ...validPlanRequest,
      profile: {
        ...validPlanRequest.profile,
        members: [{ name: 'Test', ageGroup: 'baby', hasRespiratoryCondition: false }],
      },
    });
    expect(result.success).toBe(false);
  });

  it('rejects AQI value above 500', () => {
    const result = planRequestSchema.safeParse({
      ...validPlanRequest,
      aqiValue: 600,
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty members array', () => {
    const result = planRequestSchema.safeParse({
      ...validPlanRequest,
      profile: { ...validPlanRequest.profile, members: [] },
    });
    expect(result.success).toBe(false);
  });

  it('rejects too many members (>10)', () => {
    const result = planRequestSchema.safeParse({
      ...validPlanRequest,
      profile: {
        ...validPlanRequest.profile,
        members: Array(11).fill({ name: 'Test', ageGroup: 'adult', hasRespiratoryCondition: false }),
      },
    });
    expect(result.success).toBe(false);
  });
});
