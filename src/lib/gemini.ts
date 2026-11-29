/**
 * @module gemini
 * @description Server-side Google Gemini AI client for structured plan generation
 * and grounded conversational responses. Uses @google/genai with safe error handling.
 */

import { GoogleGenAI } from '@google/genai';
import type { Language } from '@/types';

/** Lazy-initialized Gemini client (server-side only) */
let genaiClient: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  if (!genaiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not configured. Set it in .env.local or Vercel environment variables.');
    }
    genaiClient = new GoogleGenAI({ apiKey });
  }
  return genaiClient;
}

/** Default model for all Gemini calls */
const MODEL = 'gemini-2.5-flash';

/**
 * Generates a structured daily routine plan based on current AQI and household profile.
 * Uses Gemini's structured JSON output for reliable parsing.
 *
 * @param context - AQI context and household profile information
 * @param language - Target language for the response
 * @returns Structured routine plan JSON string
 */
export async function generateRoutinePlan(
  context: {
    city: string;
    aqiValue: number;
    aqiCategory: string;
    pm25: number;
    profileDescription: string;
  },
  language: Language = 'en'
): Promise<string> {
  const client = getClient();
  const langInstruction = language === 'hi'
    ? 'Respond ENTIRELY in Hindi (Devanagari script). All titles, descriptions, and explanations must be in Hindi.'
    : 'Respond in English.';

  const systemPrompt = `You are VayuMitra, an expert Indian urban air quality health advisor. ${langInstruction}

IMPORTANT: You provide educational guidance only, not medical advice. Always include disclaimers.

Current Context:
- City: ${context.city}
- Current NAQI: ${context.aqiValue} (${context.aqiCategory})
- Current PM2.5: ${context.pm25} µg/m³
- Household: ${context.profileDescription}

Generate a personalized daily routine plan with morning (6AM-12PM), afternoon (12PM-5PM), and evening (5PM-10PM) slots.
Each slot should have 2-3 actionable activities considering the current air quality.
Every activity MUST have a "whyThisMatters" field explaining the health/exposure science behind the recommendation.`;

  const response = await client.models.generateContent({
    model: MODEL,
    contents: systemPrompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'object' as const,
        properties: {
          morning: {
            type: 'object' as const,
            properties: {
              timeRange: { type: 'string' as const },
              activities: {
                type: 'array' as const,
                items: {
                  type: 'object' as const,
                  properties: {
                    title: { type: 'string' as const },
                    description: { type: 'string' as const },
                    whyThisMatters: { type: 'string' as const },
                    icon: { type: 'string' as const },
                    riskLevel: { type: 'string' as const, enum: ['low', 'moderate', 'high'] },
                  },
                  required: ['title', 'description', 'whyThisMatters', 'icon', 'riskLevel'],
                },
              },
            },
            required: ['timeRange', 'activities'],
          },
          afternoon: {
            type: 'object' as const,
            properties: {
              timeRange: { type: 'string' as const },
              activities: {
                type: 'array' as const,
                items: {
                  type: 'object' as const,
                  properties: {
                    title: { type: 'string' as const },
                    description: { type: 'string' as const },
                    whyThisMatters: { type: 'string' as const },
                    icon: { type: 'string' as const },
                    riskLevel: { type: 'string' as const, enum: ['low', 'moderate', 'high'] },
                  },
                  required: ['title', 'description', 'whyThisMatters', 'icon', 'riskLevel'],
                },
              },
            },
            required: ['timeRange', 'activities'],
          },
          evening: {
            type: 'object' as const,
            properties: {
              timeRange: { type: 'string' as const },
              activities: {
                type: 'array' as const,
                items: {
                  type: 'object' as const,
                  properties: {
                    title: { type: 'string' as const },
                    description: { type: 'string' as const },
                    whyThisMatters: { type: 'string' as const },
                    icon: { type: 'string' as const },
                    riskLevel: { type: 'string' as const, enum: ['low', 'moderate', 'high'] },
                  },
                  required: ['title', 'description', 'whyThisMatters', 'icon', 'riskLevel'],
                },
              },
            },
            required: ['timeRange', 'activities'],
          },
        },
        required: ['morning', 'afternoon', 'evening'],
      },
    },
  });

  return response.text ?? '{}';
}

/**
 * Generates an indoor air coaching assessment.
 */
export async function generateIndoorCoach(
  context: {
    city: string;
    aqiValue: number;
    pm25: number;
    hasAirPurifier: boolean;
    ventilationType: string;
    cookingFuel: string;
  },
  language: Language = 'en'
): Promise<string> {
  const client = getClient();
  const langInstruction = language === 'hi'
    ? 'Respond ENTIRELY in Hindi (Devanagari script).'
    : 'Respond in English.';

  const prompt = `You are VayuMitra indoor air quality expert. ${langInstruction}

Context:
- City: ${context.city}, NAQI: ${context.aqiValue}, PM2.5: ${context.pm25} µg/m³
- Has Air Purifier: ${context.hasAirPurifier}
- Ventilation: ${context.ventilationType}
- Cooking Fuel: ${context.cookingFuel}

Assess indoor air readiness (score 0-100) and provide 4-6 actionable tips.
Each tip must have "whyThisMatters" explaining the science.
Mark tips as "applicable" based on the household's current setup.`;

  const response = await client.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'object' as const,
        properties: {
          readinessScore: { type: 'number' as const },
          maxScore: { type: 'number' as const },
          tips: {
            type: 'array' as const,
            items: {
              type: 'object' as const,
              properties: {
                title: { type: 'string' as const },
                description: { type: 'string' as const },
                whyThisMatters: { type: 'string' as const },
                icon: { type: 'string' as const },
                impactLevel: { type: 'string' as const, enum: ['low', 'medium', 'high'] },
                applicable: { type: 'boolean' as const },
              },
              required: ['title', 'description', 'whyThisMatters', 'icon', 'impactLevel', 'applicable'],
            },
          },
        },
        required: ['readinessScore', 'maxScore', 'tips'],
      },
    },
  });

  return response.text ?? '{}';
}

/**
 * Generates a grounded conversational response for the chat feature.
 * Input is cleanly separated from system instructions for prompt-injection safety.
 */
export async function generateChatResponse(
  userMessage: string,
  context: {
    city?: string;
    aqiValue?: number;
    aqiCategory?: string;
  },
  language: Language = 'en'
): Promise<string> {
  const client = getClient();
  const langInstruction = language === 'hi'
    ? 'Respond in Hindi (Devanagari script).'
    : 'Respond in English.';

  const systemInstruction = `You are VayuMitra, a helpful Indian urban air quality assistant. ${langInstruction}

Your knowledge covers:
- Air quality science (PM2.5, PM10, AQI, NAQI methodology)
- Health impacts of air pollution (WHO and CPCB guidelines)
- Indian winter smog causes and patterns
- Practical protection tips (masks, purifiers, ventilation)
- Sustainable alternatives for cooking, commute, etc.

RULES:
1. Be concise and actionable (2-3 paragraphs max).
2. Always cite CPCB/WHO when making health claims.
3. Never provide specific medical diagnoses or prescriptions.
4. Add a brief disclaimer for health-related questions.
5. Ground responses in the user's current AQI context when available.
${context.city ? `\nCurrent context: ${context.city}, NAQI ${context.aqiValue ?? 'N/A'} (${context.aqiCategory ?? 'N/A'})` : ''}`;

  const response = await client.models.generateContent({
    model: MODEL,
    contents: [
      { role: 'user', parts: [{ text: systemInstruction }] },
      { role: 'model', parts: [{ text: 'I understand. I am VayuMitra, ready to help with air quality questions.' }] },
      { role: 'user', parts: [{ text: userMessage }] },
    ],
  });

  return response.text ?? 'I apologize, I could not generate a response. Please try again.';
}
