'use client';

/**
 * @component ImpactSimulator
 * @description Pillar 3: "What If I Switch?" toggles with quantified PM2.5 and CO₂ impact.
 * Uses instant local math for toggle results with optional Gemini deep-dive.
 */

import { useState, useMemo } from 'react';
import { t } from '@/lib/i18n';
import type { ImpactToggle, Language } from '@/types';

interface ImpactSimulatorProps {
  toggles: ImpactToggle[];
  language: Language;
}

export default function ImpactSimulator({ toggles: initialToggles, language }: ImpactSimulatorProps) {
  const [toggles, setToggles] = useState<ImpactToggle[]>(initialToggles);

  // Recompute totals whenever toggles change (instant local math)
  const totals = useMemo(() => {
    const enabled = toggles.filter((toggle) => toggle.enabled);
    return {
      totalPm25Reduction: enabled.reduce((sum, t) => sum + t.pm25ReductionPercent, 0),
      totalCo2Reduction: enabled.reduce((sum, t) => sum + t.co2ReductionKg, 0),
      enabledCount: enabled.length,
    };
  }, [toggles]);

  const handleToggle = (id: string) => {
    setToggles((prev) =>
      prev.map((toggle) =>
        toggle.id === id ? { ...toggle, enabled: !toggle.enabled } : toggle
      )
    );
  };

  if (!initialToggles || initialToggles.length === 0) return null;

  return (
    <section className="bg-white rounded-2xl shadow-lg p-6" aria-labelledby="impact-title">
      <h2 id="impact-title" className="text-lg font-semibold text-gray-800 mb-2">
        🔄 {t('impactSimulator', language)}
      </h2>
      <p className="text-sm text-gray-500 mb-4">
        {t('whatIfSwitch', language)}
      </p>

      {/* Summary Bar */}
      {totals.enabledCount > 0 && (
        <div className="mb-4 p-4 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl" aria-live="polite">
          <div className="flex flex-col sm:flex-row justify-around text-center gap-3">
            <div>
              <p className="text-xs text-gray-500">{t('pm25Reduction', language)}</p>
              <p className="text-2xl font-bold text-green-600">
                ~{Math.min(totals.totalPm25Reduction, 100)}%
              </p>
            </div>
            <div className="hidden sm:block w-px bg-gray-200" />
            <div>
              <p className="text-xs text-gray-500">{t('co2Reduction', language)}</p>
              <p className="text-2xl font-bold text-blue-600">
                {totals.totalCo2Reduction} kg/day
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Cards */}
      <div className="space-y-3">
        {toggles.map((toggle) => (
          <div
            key={toggle.id}
            className={`p-4 rounded-xl border transition-all ${
              toggle.enabled
                ? 'bg-green-50 border-green-300 shadow-sm'
                : 'bg-gray-50 border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm text-gray-800">
                    {language === 'hi' ? toggle.labelHi : toggle.label}
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  {language === 'hi' ? toggle.descriptionHi : toggle.description}
                </p>
                <div className="flex gap-4 mt-2 text-xs">
                  <span className="text-green-600">
                    📉 PM2.5: -{toggle.pm25ReductionPercent}%
                  </span>
                  {toggle.co2ReductionKg > 0 && (
                    <span className="text-blue-600">
                      🌱 CO₂: -{toggle.co2ReductionKg} kg/day
                    </span>
                  )}
                </div>
              </div>

              {/* Toggle Switch */}
              <button
                role="switch"
                aria-checked={toggle.enabled}
                aria-label={`${language === 'hi' ? toggle.labelHi : toggle.label}: ${toggle.currentValue} → ${toggle.alternativeValue}`}
                onClick={() => handleToggle(toggle.id)}
                className={`relative w-12 h-6 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  toggle.enabled ? 'bg-green-500' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${
                    toggle.enabled ? 'translate-x-6' : ''
                  }`}
                />
              </button>
            </div>

            {/* Why This Matters (expanded when enabled) */}
            {toggle.enabled && (
              <div className="mt-3 p-2 bg-white rounded-lg border border-green-200 text-xs text-gray-600">
                <span className="font-medium text-blue-600">💡 {t('whyThisMatters', language)}: </span>
                {language === 'hi' ? toggle.whyThisMattersHi : toggle.whyThisMatters}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
