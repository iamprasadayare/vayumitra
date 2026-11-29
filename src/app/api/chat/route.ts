/**
 * @module api/chat
 * @description Server-side grounded conversational Q&A endpoint (EN / HI)
 * with rate limiting and input validation.
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateChatResponse } from '@/lib/gemini';
import { chatRequestSchema } from '@/lib/validation';
import type { RateLimitEntry, Language } from '@/types';

/** Per-IP sliding window rate limiter: 15 requests per minute */
const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT_WINDOW = 60 * 1000;
const RATE_LIMIT_MAX = 15;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry) {
    rateLimitMap.set(ip, { count: 1, timestamps: [now] });
    return true;
  }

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
    const parsed = chatRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid message. Please keep your question under 500 characters.' },
        { status: 400 }
      );
    }

    const { message, language, context } = parsed.data;

    const response = await generateChatResponse(
      message,
      {
        city: context?.city,
        aqiValue: context?.aqiValue,
        aqiCategory: context?.aqiCategory,
      },
      language as Language
    );

    return NextResponse.json({
      reply: response,
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to generate response. Please try again.' },
      { status: 500 }
    );
  }
}
