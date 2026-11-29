'use client';

/**
 * @component RoutinePlanner
 * @description Pillar 1: Morning / Afternoon / Evening actionable schedule
 * with risk indicators and "Why This Matters" explanations.
 */

import { t } from '@/lib/i18n';
import type { RoutinePlan, Language } from '@/types';

interface RoutinePlannerProps {
  plan: RoutinePlan | null;
  language: Language;
  loading: boolean;
}

const RISK_COLORS = {
  low: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', badge: 'bg-green-100' },
  moderate: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', badge: 'bg-yellow-100' },
  high: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', badge: 'bg-red-100' },
};

const SLOT_ICONS = {
  morning: '🌅',
  afternoon: '☀️',
  evening: '🌆',
};

export default function RoutinePlanner({ plan, language, loading }: RoutinePlannerProps) {
  if (loading) {
    return (
      <section className="bg-white rounded-2xl shadow-lg p-6" aria-labelledby="routine-title">
        <h2 id="routine-title" className="text-lg font-semibold text-gray-800 mb-4">
          📋 {t('routinePlanner', language)}
        </h2>
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  if (!plan) return null;

  const slots = [
    { key: 'morning' as const, data: plan.morning },
    { key: 'afternoon' as const, data: plan.afternoon },
    { key: 'evening' as const, data: plan.evening },
  ];

  return (
    <section className="bg-white rounded-2xl shadow-lg p-6" aria-labelledby="routine-title">
      <h2 id="routine-title" className="text-lg font-semibold text-gray-800 mb-4">
        📋 {t('routinePlanner', language)}
      </h2>

      <div className="space-y-4">
        {slots.map(({ key, data }) => (
          <div key={key} className="border border-gray-100 rounded-xl overflow-hidden">
            {/* Slot Header */}
            <div className="bg-gray-50 px-4 py-3 flex items-center gap-2">
              <span role="img" aria-hidden="true">{SLOT_ICONS[key]}</span>
              <h3 className="font-semibold text-gray-700">
                {t(key, language)}
              </h3>
              <span className="text-xs text-gray-400 ml-auto">{data.timeRange}</span>
            </div>

            {/* Activities */}
            <div className="p-4 space-y-3">
              {data.activities.map((activity, i) => {
                const riskStyle = RISK_COLORS[activity.riskLevel] ?? RISK_COLORS.low;
                return (
                  <div
                    key={i}
                    className={`p-3 rounded-lg border ${riskStyle.bg} ${riskStyle.border}`}
                  >
                    <div className="flex items-start gap-2">
                      <span role="img" aria-hidden="true" className="text-lg">{activity.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-800 text-sm">{activity.title}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${riskStyle.badge} ${riskStyle.text}`}>
                            {activity.riskLevel}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">{activity.description}</p>
                        <details className="mt-2">
                          <summary className="text-xs text-blue-600 cursor-pointer hover:text-blue-800 focus-visible:ring-2 focus-visible:ring-blue-400 rounded">
                            💡 {t('whyThisMatters', language)}
                          </summary>
                          <p className="text-xs text-gray-500 mt-1 pl-2 border-l-2 border-blue-200">
                            {activity.whyThisMatters}
                          </p>
                        </details>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
