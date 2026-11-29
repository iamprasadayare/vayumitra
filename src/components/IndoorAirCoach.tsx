'use client';

/**
 * @component IndoorAirCoach
 * @description Pillar 2: Purifier/DIY hacks + interactive Indoor Readiness Score.
 * Shows actionable tips with impact levels and "Why This Matters" explanations.
 */

import { t } from '@/lib/i18n';
import type { IndoorAirCoach as IndoorAirCoachType, Language } from '@/types';

interface IndoorAirCoachProps {
  coach: IndoorAirCoachType | null;
  language: Language;
  loading: boolean;
}

const IMPACT_STYLES = {
  low: { bg: 'bg-blue-50', border: 'border-blue-200', badge: 'bg-blue-100 text-blue-700' },
  medium: { bg: 'bg-amber-50', border: 'border-amber-200', badge: 'bg-amber-100 text-amber-700' },
  high: { bg: 'bg-emerald-50', border: 'border-emerald-200', badge: 'bg-emerald-100 text-emerald-700' },
};

export default function IndoorAirCoach({ coach, language, loading }: IndoorAirCoachProps) {
  if (loading) {
    return (
      <section className="bg-white rounded-2xl shadow-lg p-6" aria-labelledby="indoor-title">
        <h2 id="indoor-title" className="text-lg font-semibold text-gray-800 mb-4">
          🏠 {t('indoorAirCoach', language)}
        </h2>
        <div className="animate-pulse space-y-3">
          <div className="h-16 bg-gray-100 rounded-xl" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-100 rounded-xl" />
          ))}
        </div>
      </section>
    );
  }

  if (!coach) return null;

  const scorePercent = Math.round((coach.readinessScore / coach.maxScore) * 100);
  const scoreColor = scorePercent >= 70 ? 'text-green-600' : scorePercent >= 40 ? 'text-amber-600' : 'text-red-600';
  const scoreBg = scorePercent >= 70 ? 'bg-green-500' : scorePercent >= 40 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <section className="bg-white rounded-2xl shadow-lg p-6" aria-labelledby="indoor-title">
      <h2 id="indoor-title" className="text-lg font-semibold text-gray-800 mb-4">
        🏠 {t('indoorAirCoach', language)}
      </h2>

      {/* Readiness Score */}
      <div className="mb-6 p-4 bg-gray-50 rounded-xl">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">
            {t('readinessScore', language)}
          </span>
          <span className={`text-2xl font-bold ${scoreColor}`}>
            {coach.readinessScore}/{coach.maxScore}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3" role="progressbar" aria-valuenow={scorePercent} aria-valuemin={0} aria-valuemax={100} aria-label={`Indoor readiness score ${scorePercent}%`}>
          <div
            className={`h-3 rounded-full transition-all duration-500 ${scoreBg}`}
            style={{ width: `${scorePercent}%` }}
          />
        </div>
      </div>

      {/* Tips */}
      <div className="space-y-3">
        {coach.tips.map((tip, i) => {
          const style = IMPACT_STYLES[tip.impactLevel] ?? IMPACT_STYLES.low;
          return (
            <div
              key={i}
              className={`p-3 rounded-lg border ${style.bg} ${style.border} ${!tip.applicable ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start gap-2">
                <span role="img" aria-hidden="true" className="text-lg">{tip.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-800 text-sm">{tip.title}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${style.badge}`}>
                      {tip.impactLevel} impact
                    </span>
                    {!tip.applicable && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-200 text-gray-500">
                        Already done ✓
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-600">{tip.description}</p>
                  <details className="mt-2">
                    <summary className="text-xs text-blue-600 cursor-pointer hover:text-blue-800 focus-visible:ring-2 focus-visible:ring-blue-400 rounded">
                      💡 {t('whyThisMatters', language)}
                    </summary>
                    <p className="text-xs text-gray-500 mt-1 pl-2 border-l-2 border-blue-200">
                      {tip.whyThisMatters}
                    </p>
                  </details>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
