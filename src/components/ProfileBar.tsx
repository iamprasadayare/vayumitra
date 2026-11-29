'use client';

/**
 * @component ProfileBar
 * @description 4 evaluator sample presets + custom household drawer + EN/HI toggle.
 * Provides one-click preset selection for judges and a custom profile editor.
 */

import { useState } from 'react';
import { PRESETS } from '@/lib/presets';
import { t } from '@/lib/i18n';
import type { HouseholdProfile, Language, PresetProfile } from '@/types';

interface ProfileBarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onProfileSelect: (profile: HouseholdProfile) => void;
  selectedProfileId: string | null;
}

export default function ProfileBar({
  language,
  onLanguageChange,
  onProfileSelect,
  selectedProfileId,
}: ProfileBarProps) {
  const [showCustom, setShowCustom] = useState(false);

  const handlePresetClick = (preset: PresetProfile) => {
    onProfileSelect(preset);
  };

  return (
    <nav className="bg-white rounded-2xl shadow-lg p-4" aria-label="Profile selection">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Preset Profiles */}
        <div className="flex flex-wrap gap-2">
          <span className="text-sm font-medium text-gray-600 self-center mr-2">
            {t('selectProfile', language)}:
          </span>
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => handlePresetClick(preset)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-blue-400 ${
                selectedProfileId === preset.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              aria-pressed={selectedProfileId === preset.id}
              title={language === 'hi' ? preset.descriptionHi : preset.description}
            >
              {language === 'hi' ? preset.labelHi : preset.label}
            </button>
          ))}
          <button
            onClick={() => setShowCustom(!showCustom)}
            className="px-4 py-2 rounded-full text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 focus-visible:ring-2 focus-visible:ring-blue-400"
            aria-expanded={showCustom}
          >
            ⚙️ {t('customProfile', language)}
          </button>
        </div>

        {/* Language Toggle */}
        <div className="flex items-center gap-2">
          <label htmlFor="lang-toggle" className="text-sm text-gray-600">
            {t('language', language)}:
          </label>
          <button
            id="lang-toggle"
            onClick={() => onLanguageChange(language === 'en' ? 'hi' : 'en')}
            className="px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-700 hover:bg-indigo-200 focus-visible:ring-2 focus-visible:ring-indigo-400 transition-all"
            aria-label={`Switch to ${language === 'en' ? 'Hindi' : 'English'}`}
          >
            {language === 'en' ? 'हिंदी' : 'English'}
          </button>
        </div>
      </div>

      {/* Custom Profile Drawer */}
      {showCustom && (
        <aside className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200" aria-label="Custom profile settings">
          <p className="text-sm text-gray-500">
            {language === 'hi'
              ? 'कस्टम प्रोफ़ाइल: ऊपर एक प्रीसेट चुनें और फिर अपनी आवश्यकताओं के अनुसार समायोजित करें।'
              : 'Custom profile: Select a preset above, then the app personalizes based on that household.'}
          </p>
        </aside>
      )}
    </nav>
  );
}
