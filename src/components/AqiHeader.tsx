'use client';

/**
 * @component AqiHeader
 * @description Displays the live CPCB NAQI value, category, prominent pollutant,
 * source attribution, and IST timestamp with color-blind safe indicators.
 */

import { getCategoryIcon, getPollutantLabel } from '@/lib/cpcb-naqi';
import { t } from '@/lib/i18n';
import type { NaqiResult, Language } from '@/types';

interface AqiHeaderProps {
  naqi: NaqiResult | null;
  locationName: string;
  timestamp: string;
  source: string;
  language: Language;
  loading: boolean;
}

export default function AqiHeader({ naqi, locationName, timestamp, source, language, loading }: AqiHeaderProps) {
  if (loading) {
    return (
      <header className="bg-white rounded-2xl shadow-lg p-6 animate-pulse" role="banner">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4" />
        <div className="h-16 bg-gray-200 rounded w-1/2 mb-4" />
        <div className="h-4 bg-gray-200 rounded w-2/3" />
      </header>
    );
  }

  if (!naqi) return null;

  const icon = getCategoryIcon(naqi.category);
  const pollutantLabel = getPollutantLabel(naqi.prominentPollutant);

  return (
    <header
      className="bg-white rounded-2xl shadow-lg p-6 border-l-4"
      style={{ borderLeftColor: naqi.color }}
      role="banner"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* AQI Value & Category */}
        <div className="flex items-center gap-4">
          <div
            className="flex items-center justify-center w-20 h-20 rounded-full text-white text-2xl font-bold shadow-md"
            style={{ backgroundColor: naqi.color }}
            aria-label={`${t('currentAqi', language)}: ${naqi.aqi}, ${naqi.category}`}
          >
            {naqi.aqi}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              {t('currentAqi', language)}
            </h2>
            <p className="text-xl font-bold flex items-center gap-2" style={{ color: naqi.color }}>
              <span role="img" aria-hidden="true">{icon}</span>
              <span>{naqi.category}</span>
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {locationName}
            </p>
          </div>
        </div>

        {/* Prominent Pollutant & Details */}
        <div className="flex flex-col text-sm text-gray-600 gap-1">
          <p>
            <span className="font-medium">{t('prominentPollutant', language)}:</span>{' '}
            <span className="font-semibold text-gray-800">{pollutantLabel}</span>
          </p>
          <p className="text-xs text-gray-400">{naqi.healthImplication}</p>
        </div>

        {/* Source & Timestamp */}
        <div className="flex flex-col text-xs text-gray-400 text-right gap-1">
          <p>{source}</p>
          <p aria-live="polite">
            <span className="font-medium">{t('lastUpdated', language)}:</span> {timestamp}
          </p>
          <div className="relative group inline-block">
            <button
              className="text-blue-500 underline text-xs focus-visible:ring-2 focus-visible:ring-blue-400 rounded"
              aria-label="CPCB NAQI Methodology information"
              type="button"
            >
              ℹ️ {t('methodology', language).substring(0, 20)}...
            </button>
            <div
              className="absolute right-0 bottom-full mb-2 w-80 p-3 bg-gray-800 text-white text-xs rounded-lg shadow-xl opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity z-50 pointer-events-none group-hover:pointer-events-auto"
              role="tooltip"
            >
              {t('methodology', language)}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
