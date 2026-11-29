/**
 * @module api/geocode
 * @description India-filtered Open-Meteo geocoding proxy with input validation and caching.
 */

import { NextRequest, NextResponse } from 'next/server';
import { geocodeCity } from '@/lib/aqi-service';
import { geocodeQuerySchema } from '@/lib/validation';

export async function GET(request: NextRequest) {
  try {
    const searchParams = Object.fromEntries(request.nextUrl.searchParams);
    const parsed = geocodeQuerySchema.safeParse(searchParams);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid search query. Please provide a city name.' },
        { status: 400 }
      );
    }

    const results = await geocodeCity(parsed.data.q);

    return NextResponse.json({ results }, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to search for cities. Please try again.' },
      { status: 500 }
    );
  }
}
