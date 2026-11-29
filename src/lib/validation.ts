/**
 * @module validation
 * @description Zod schemas for all API input validation and LLM response sanitization.
 * Enforces strict coordinate bounds, string length caps, and enum validation.
 */

import { z } from 'zod';

/** India bounding box for latitude validation (6°N to 37°N) */
const INDIA_LAT_MIN = 6.0;
const INDIA_LAT_MAX = 37.5;

/** India bounding box for longitude validation (68°E to 97.5°E) */
const INDIA_LON_MIN = 68.0;
const INDIA_LON_MAX = 97.5;

/** Earth coordinate bounds for general validation */
const EARTH_LAT_MIN = -90;
const EARTH_LAT_MAX = 90;
const EARTH_LON_MIN = -180;
const EARTH_LON_MAX = 180;

/** Maximum chat message length */
const MAX_CHAT_LENGTH = 500;

/** Maximum city search query length */
const MAX_SEARCH_LENGTH = 100;

/** Schema for geocode API query parameters */
export const geocodeQuerySchema = z.object({
  q: z
    .string()
    .min(1, 'Search query is required')
    .max(MAX_SEARCH_LENGTH, `Search query must be under ${MAX_SEARCH_LENGTH} characters`)
    .transform((s) => s.trim()),
});

/** Schema for AQI API query parameters with India-focused coordinates */
export const aqiQuerySchema = z.object({
  lat: z
    .string()
    .transform((s) => parseFloat(s))
    .pipe(
      z.number().min(EARTH_LAT_MIN, 'Invalid latitude').max(EARTH_LAT_MAX, 'Invalid latitude')
    ),
  lon: z
    .string()
    .transform((s) => parseFloat(s))
    .pipe(
      z.number().min(EARTH_LON_MIN, 'Invalid longitude').max(EARTH_LON_MAX, 'Invalid longitude')
    ),
  name: z
    .string()
    .max(MAX_SEARCH_LENGTH)
    .optional()
    .default('Unknown'),
});

/** Schema for India-specific coordinate bounds */
export const indiaCoordinateSchema = z.object({
  lat: z.number().min(INDIA_LAT_MIN).max(INDIA_LAT_MAX),
  lon: z.number().min(INDIA_LON_MIN).max(INDIA_LON_MAX),
});

/** Household member age groups */
export const ageGroupSchema = z.enum(['child', 'teen', 'adult', 'senior']);

/** Cooking fuel types */
export const cookingFuelSchema = z.enum(['lpg', 'electric', 'biomass', 'induction']);

/** Commute mode types */
export const commuteModeSchema = z.enum(['car', 'bike', 'auto', 'bus', 'metro', 'walk', 'wfh']);

/** Ventilation types */
export const ventilationTypeSchema = z.enum(['ac', 'cooler', 'natural']);

/** Language selection */
export const languageSchema = z.enum(['en', 'hi']);

/** Schema for household member */
export const householdMemberSchema = z.object({
  name: z.string().min(1).max(50),
  ageGroup: ageGroupSchema,
  hasRespiratoryCondition: z.boolean(),
});

/** Schema for plan generation API body */
export const planRequestSchema = z.object({
  latitude: z.number().min(EARTH_LAT_MIN).max(EARTH_LAT_MAX),
  longitude: z.number().min(EARTH_LON_MIN).max(EARTH_LON_MAX),
  city: z.string().min(1).max(MAX_SEARCH_LENGTH),
  aqiValue: z.number().min(0).max(500),
  aqiCategory: z.enum(['Good', 'Satisfactory', 'Moderate', 'Poor', 'Very Poor', 'Severe']),
  pm25: z.number().min(0),
  language: languageSchema.optional().default('en'),
  profile: z.object({
    members: z.array(householdMemberSchema).min(1).max(10),
    hasAirPurifier: z.boolean(),
    cookingFuel: cookingFuelSchema,
    commuteMode: commuteModeSchema,
    ventilationType: ventilationTypeSchema,
  }),
});

/** Schema for chat API body */
export const chatRequestSchema = z.object({
  message: z
    .string()
    .min(1, 'Message is required')
    .max(MAX_CHAT_LENGTH, `Message must be under ${MAX_CHAT_LENGTH} characters`),
  language: languageSchema.optional().default('en'),
  context: z.object({
    city: z.string().max(MAX_SEARCH_LENGTH).optional(),
    aqiValue: z.number().min(0).max(500).optional(),
    aqiCategory: z.string().max(20).optional(),
  }).optional(),
});

/** Schema for validating Gemini routine plan response */
export const routinePlanResponseSchema = z.object({
  morning: z.object({
    timeRange: z.string(),
    activities: z.array(
      z.object({
        title: z.string(),
        description: z.string(),
        whyThisMatters: z.string(),
        icon: z.string(),
        riskLevel: z.enum(['low', 'moderate', 'high']),
      })
    ),
  }),
  afternoon: z.object({
    timeRange: z.string(),
    activities: z.array(
      z.object({
        title: z.string(),
        description: z.string(),
        whyThisMatters: z.string(),
        icon: z.string(),
        riskLevel: z.enum(['low', 'moderate', 'high']),
      })
    ),
  }),
  evening: z.object({
    timeRange: z.string(),
    activities: z.array(
      z.object({
        title: z.string(),
        description: z.string(),
        whyThisMatters: z.string(),
        icon: z.string(),
        riskLevel: z.enum(['low', 'moderate', 'high']),
      })
    ),
  }),
});

/** Schema for validating indoor air coach response */
export const indoorAirCoachResponseSchema = z.object({
  readinessScore: z.number().min(0).max(100),
  maxScore: z.number(),
  tips: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      whyThisMatters: z.string(),
      icon: z.string(),
      impactLevel: z.enum(['low', 'medium', 'high']),
      applicable: z.boolean(),
    })
  ),
});

/** Type exports for validated inputs */
export type GeocodeQuery = z.infer<typeof geocodeQuerySchema>;
export type AqiQuery = z.infer<typeof aqiQuerySchema>;
export type PlanRequest = z.infer<typeof planRequestSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;
