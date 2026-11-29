/**
 * @module api/plan
 * @description Server-side Gemini structured JSON routine/IAQ/impact generator
 * with rate limiting and prompt-injection hygiene.
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateRoutinePlan, generateIndoorCoach } from '@/lib/gemini';
import { planRequestSchema } from '@/lib/validation';
import { generateImpactToggles } from '@/lib/impact-calculator';
import type { RateLimitEntry, Language } from '@/types';

/** Per-IP sliding window rate limiter: 10 requests per minute */
const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 10;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry) {
    rateLimitMap.set(ip, { count: 1, timestamps: [now] });
    return true;
  }

  // Remove timestamps outside the window
  entry.timestamps = entry.timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW);
  entry.count = entry.timestamps.length;

  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }

  entry.timestamps.push(now);
  entry.count++;
  return true;
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a moment and try again.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = planRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid request data. Please check your input.' },
        { status: 400 }
      );
    }

    const { city, aqiValue, aqiCategory, pm25, language, profile, latitude, longitude } = parsed.data;

    // Build profile description for Gemini (separated from user input)
    const profileDescription = [
      `${profile.members.length} member(s)`,
      profile.members.some((m) => m.ageGroup === 'senior') ? 'includes elderly' : '',
      profile.members.some((m) => m.ageGroup === 'child') ? 'includes children' : '',
      profile.members.some((m) => m.hasRespiratoryCondition) ? 'respiratory conditions present' : '',
      `Cooking: ${profile.cookingFuel}`,
      `Commute: ${profile.commuteMode}`,
      `Ventilation: ${profile.ventilationType}`,
      profile.hasAirPurifier ? 'Has air purifier' : 'No air purifier',
    ].filter(Boolean).join(', ');

    // Generate all three outputs in parallel
    const [routinePlanJson, indoorCoachJson] = await Promise.all([
      generateRoutinePlan(
        { city, aqiValue, aqiCategory, pm25, profileDescription },
        language as Language
      ),
      generateIndoorCoach(
        { city, aqiValue, pm25, hasAirPurifier: profile.hasAirPurifier, ventilationType: profile.ventilationType, cookingFuel: profile.cookingFuel },
        language as Language
      ),
    ]);

    // Impact toggles are deterministic (no AI needed)
    const impactToggles = generateImpactToggles(
      {
        cookingFuel: profile.cookingFuel,
        commuteMode: profile.commuteMode,
        ventilationType: profile.ventilationType,
        hasAirPurifier: profile.hasAirPurifier,
      },
      pm25
    );

    let routinePlan, indoorCoach;
    try {
      routinePlan = JSON.parse(routinePlanJson);
    } catch {
      routinePlan = null;
    }
    try {
      indoorCoach = JSON.parse(indoorCoachJson);
    } catch {
      indoorCoach = null;
    }

    return NextResponse.json({
      routinePlan,
      indoorCoach,
      impactToggles,
      city,
      latitude,
      longitude,
      aqiValue,
      aqiCategory,
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to generate plan. Please try again.' },
      { status: 500 }
    );
  }
}
