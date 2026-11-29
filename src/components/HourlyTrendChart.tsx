'use client';

/**
 * @component HourlyTrendChart
 * @description 24-hour PM2.5/AQI bar chart highlighting cleanest and peak smog windows.
 * Uses pure CSS for rendering (no external chart library needed).
 */

import { t } from '@/lib/i18n';
import { getCategory } from '@/lib/cpcb-naqi';
import type { HourlyAqiData, TimeWindow, Language } from '@/types';

interface HourlyTrendChartProps {
  hourlyData: HourlyAqiData[];
  cleanestWindow: TimeWindow;
  peakSmogWindow: TimeWindow;
  language: Language;
}

export default function HourlyTrendChart({
  hourlyData,
  cleanestWindow,
  peakSmogWindow,
  language,
}: HourlyTrendChartProps) {
  if (!hourlyData || hourlyData.length === 0) return null;

  const maxPm25 = Math.max(...hourlyData.map((d) => d.pm25), 1);

  return (
    <section className="bg-white rounded-2xl shadow-lg p-6" aria-labelledby="hourly-trend-title">
      <h2 id="hourly-trend-title" className="text-lg font-semibold text-gray-800 mb-4">
        📊 {t('hourlyTrend', language)}
      </h2>

      {/* Windows Summary */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 p-3 bg-green-50 border border-green-200 rounded-xl">
          <p className="text-xs font-medium text-green-700">🌿 {t('cleanestWindow', language)}</p>
          <p className="text-sm font-semibold text-green-800 mt-1">
            {cleanestWindow.startHour} – {cleanestWindow.endHour}
          </p>
          <p className="text-xs text-green-600">
            Avg PM2.5: {cleanestWindow.avgPm25} µg/m³ | AQI: {cleanestWindow.avgAqi}
          </p>
        </div>
        <div className="flex-1 p-3 bg-red-50 border border-red-200 rounded-xl">
          <p className="text-xs font-medium text-red-700">🔴 {t('peakSmogWindow', language)}</p>
          <p className="text-sm font-semibold text-red-800 mt-1">
            {peakSmogWindow.startHour} – {peakSmogWindow.endHour}
          </p>
          <p className="text-xs text-red-600">
            Avg PM2.5: {peakSmogWindow.avgPm25} µg/m³ | AQI: {peakSmogWindow.avgAqi}
          </p>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="overflow-x-auto">
        <div className="flex items-end gap-1 min-w-[600px] h-48" role="img" aria-label="24-hour PM2.5 trend chart">
          {hourlyData.slice(0, 24).map((point, i) => {
            const heightPercent = Math.max((point.pm25 / maxPm25) * 100, 2);
            const band = getCategory(point.aqi);
            const hour = new Date(point.time).toLocaleTimeString('en-IN', {
              hour: '2-digit',
              hour12: false,
              timeZone: 'Asia/Kolkata',
            });

            return (
              <div key={i} className="flex flex-col items-center flex-1 min-w-[20px]">
                <div
                  className="w-full rounded-t transition-all hover:opacity-80"
                  style={{
                    height: `${heightPercent}%`,
                    backgroundColor: band.color,
                    minHeight: '4px',
                  }}
                  title={`${hour}:00 — PM2.5: ${point.pm25} µg/m³, AQI: ${point.aqi} (${point.category})`}
                  aria-label={`Hour ${hour}, PM2.5 ${point.pm25} micrograms per cubic meter, AQI ${point.aqi}`}
                />
                <span className="text-[9px] text-gray-400 mt-1 rotate-[-45deg] origin-top-left">
                  {hour}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-4 text-xs text-gray-500">
        {(['Good', 'Satisfactory', 'Moderate', 'Poor', 'Very Poor', 'Severe'] as const).map((cat) => {
          const band = getCategory(cat === 'Good' ? 25 : cat === 'Satisfactory' ? 75 : cat === 'Moderate' ? 150 : cat === 'Poor' ? 250 : cat === 'Very Poor' ? 350 : 450);
          return (
            <div key={cat} className="flex items-center gap-1">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: band.color }} />
              <span>{cat}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
