/**
 * @module api/aqi
 * @description Live Open-Meteo AQI endpoint with CPCB NAQI computation,
 * 24-hour window analysis, and server-side caching.
 */

import { NextRequest, NextResponse } from 'next/server';
import { fetchAqiData } from '@/lib/aqi-service';
import { aqiQuerySchema } from '@/lib/validation';

export async function GET(request: NextRequest) {
  try {
    const searchParams = Object.fromEntries(request.nextUrl.searchParams);
    const parsed = aqiQuerySchema.safeParse(searchParams);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid coordinates. Provide valid lat and lon parameters.' },
        { status: 400 }
      );
    }

    const { lat, lon, name } = parsed.data;
    const data = await fetchAqiData(lat, lon, name);

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=1200',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch air quality data. Please try again.' },
      { status: 500 }
    );
  }
}
