'use client';

/**
 * @component VayuMitra Dashboard
 * @description Main VayuMitra dashboard page integrating all components:
 * AQI header, profile bar, hourly trend chart, routine planner,
 * indoor air coach, impact simulator, and grounded chat.
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import AqiHeader from '@/components/AqiHeader';
import ProfileBar from '@/components/ProfileBar';
import HourlyTrendChart from '@/components/HourlyTrendChart';
import RoutinePlanner from '@/components/RoutinePlanner';
import IndoorAirCoach from '@/components/IndoorAirCoach';
import ImpactSimulator from '@/components/ImpactSimulator';
import AskVayuMitra from '@/components/AskVayuMitra';
import { t } from '@/lib/i18n';
import { PRESETS } from '@/lib/presets';
import type {
  Language,
  HouseholdProfile,
  AqiResponse,
  RoutinePlan,
  IndoorAirCoach as IndoorAirCoachType,
  ImpactToggle,
} from '@/types';

interface GeoResult {
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country?: string;
}

export default function Home() {
  // State (initialized with default Delhi preset)
  const [language, setLanguage] = useState<Language>('en');
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(PRESETS[0].id);
  const [profile, setProfile] = useState<HouseholdProfile | null>(PRESETS[0]);
  const [aqiData, setAqiData] = useState<AqiResponse | null>(null);
  const [routinePlan, setRoutinePlan] = useState<RoutinePlan | null>(null);
  const [indoorCoach, setIndoorCoach] = useState<IndoorAirCoachType | null>(null);
  const [impactToggles, setImpactToggles] = useState<ImpactToggle[]>([]);
  const [aqiLoading, setAqiLoading] = useState(true);
  const [planLoading, setPlanLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState(PRESETS[0].city);
  const [searchResults, setSearchResults] = useState<GeoResult[]>([]);
  const [showResults, setShowResults] = useState(false);

  // Debounce timer ref
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch AQI data for coordinates
  const fetchAqi = useCallback(async (lat: number, lon: number, name: string) => {
    setAqiLoading(true);
    try {
      const response = await fetch(
        `/api/aqi?lat=${lat}&lon=${lon}&name=${encodeURIComponent(name)}`
      );
      if (!response.ok) throw new Error('AQI fetch failed');
      const data: AqiResponse = await response.json();
      setAqiData(data);
    } catch {
      console.error('Failed to fetch AQI data');
    } finally {
      setAqiLoading(false);
    }
  }, []);

  // Generate personalized plan
  const generatePlan = useCallback(
    async (profileData: HouseholdProfile, aqi: AqiResponse) => {
      setPlanLoading(true);
      try {
        const response = await fetch('/api/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            latitude: profileData.latitude,
            longitude: profileData.longitude,
            city: profileData.city,
            aqiValue: aqi.current.naqi.aqi,
            aqiCategory: aqi.current.naqi.category,
            pm25: aqi.current.pm25,
            language,
            profile: {
              members: profileData.members,
              hasAirPurifier: profileData.hasAirPurifier,
              cookingFuel: profileData.cookingFuel,
              commuteMode: profileData.commuteMode,
              ventilationType: profileData.ventilationType,
            },
          }),
        });
        if (!response.ok) throw new Error('Plan generation failed');
        const data = await response.json();
        setRoutinePlan(data.routinePlan);
        setIndoorCoach(data.indoorCoach);
        setImpactToggles(data.impactToggles ?? []);
      } catch {
        console.error('Failed to generate plan');
      } finally {
        setPlanLoading(false);
      }
    },
    [language]
  );

  // Handle profile selection
  const handleProfileSelect = useCallback(
    (profileData: HouseholdProfile & { id?: string }) => {
      const presetId = 'id' in profileData ? (profileData as { id: string }).id : null;
      setSelectedProfileId(presetId);
      setProfile(profileData);
      setSearchQuery(profileData.city);
      fetchAqi(profileData.latitude, profileData.longitude, profileData.city);
    },
    [fetchAqi]
  );

  // When AQI data loads and we have a profile, generate the plan
  useEffect(() => {
    if (!aqiData || !profile) return;
    let cancelled = false;
    const run = async () => {
      if (!cancelled) {
        await generatePlan(profile, aqiData);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [aqiData, profile, generatePlan]);

  // Debounced city search
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);

      if (value.trim().length < 2) {
        setSearchResults([]);
        setShowResults(false);
        return;
      }

      debounceRef.current = setTimeout(async () => {
        try {
          const response = await fetch(
            `/api/geocode?q=${encodeURIComponent(value.trim())}`
          );
          if (response.ok) {
            const data = await response.json();
            setSearchResults(data.results ?? []);
            setShowResults(true);
          }
        } catch {
          setSearchResults([]);
        }
      }, 300);
    },
    []
  );

  // Handle city selection from search
  const handleCitySelect = useCallback(
    (result: GeoResult) => {
      setSearchQuery(result.name);
      setShowResults(false);
      setSelectedProfileId(null);

      // Create a default profile for the selected city
      const newProfile: HouseholdProfile = {
        city: result.name,
        latitude: result.latitude,
        longitude: result.longitude,
        members: [{ name: 'User', ageGroup: 'adult', hasRespiratoryCondition: false }],
        hasAirPurifier: false,
        cookingFuel: 'lpg',
        commuteMode: 'bus',
        ventilationType: 'natural',
      };
      setProfile(newProfile);
      fetchAqi(result.latitude, result.longitude, result.name);
    },
    [fetchAqi]
  );

  // Load Delhi preset AQI on initial mount
  useEffect(() => {
    const defaultPreset = PRESETS[0];
    let cancelled = false;
    const init = async () => {
      try {
        const response = await fetch(
          `/api/aqi?lat=${defaultPreset.latitude}&lon=${defaultPreset.longitude}&name=${encodeURIComponent(defaultPreset.city)}`
        );
        if (!response.ok) throw new Error('AQI fetch failed');
        const data: AqiResponse = await response.json();
        if (!cancelled) {
          setAqiData(data);
        }
      } catch {
        console.error('Failed to fetch initial AQI data');
      } finally {
        if (!cancelled) {
          setAqiLoading(false);
        }
      }
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* App Header */}
      <header className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-700 text-white py-6 px-4 shadow-lg">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold tracking-tight">
            🌬️ {t('appName', language)}
          </h1>
          <p className="text-blue-200 text-sm mt-1">{t('tagline', language)}</p>
        </div>
      </header>

      <main id="main-content" className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* City Search */}
        <section className="bg-white rounded-2xl shadow-lg p-4" aria-label="City search">
          <div className="relative max-w-md">
            <label htmlFor="city-search" className="sr-only">
              {t('searchPlaceholder', language)}
            </label>
            <div className="flex items-center">
              <span className="text-gray-400 mr-2">🔍</span>
              <input
                id="city-search"
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => searchResults.length > 0 && setShowResults(true)}
                onBlur={() => setTimeout(() => setShowResults(false), 200)}
                placeholder={t('searchPlaceholder', language)}
                className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                autoComplete="off"
              />
            </div>
            {showResults && searchResults.length > 0 && (
              <ul
                className="absolute z-40 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-xl max-h-60 overflow-y-auto"
                role="listbox"
                aria-label="Search results"
              >
                {searchResults.map((result, i) => (
                  <li key={i}>
                    <button
                      className="w-full text-left px-4 py-3 text-sm hover:bg-blue-50 focus-visible:bg-blue-50 focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors"
                      onClick={() => handleCitySelect(result)}
                      role="option"
                      aria-selected={false}
                    >
                      <span className="font-medium text-gray-800">{result.name}</span>
                      {result.admin1 && (
                        <span className="text-gray-400 ml-1">— {result.admin1}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Profile Bar */}
        <ProfileBar
          language={language}
          onLanguageChange={setLanguage}
          onProfileSelect={handleProfileSelect}
          selectedProfileId={selectedProfileId}
        />

        {/* AQI Header */}
        <AqiHeader
          naqi={aqiData?.current.naqi ?? null}
          locationName={aqiData?.locationName ?? ''}
          timestamp={aqiData?.current.timestamp ?? ''}
          source={aqiData?.source ?? ''}
          language={language}
          loading={aqiLoading}
        />

        {/* Hourly Trend Chart */}
        {aqiData && (
          <HourlyTrendChart
            hourlyData={aqiData.hourly}
            cleanestWindow={aqiData.cleanestWindow}
            peakSmogWindow={aqiData.peakSmogWindow}
            language={language}
          />
        )}

        {/* Three Pillars Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pillar 1: Routine Planner */}
          <RoutinePlanner
            plan={routinePlan}
            language={language}
            loading={planLoading}
          />

          {/* Pillar 2: Indoor Air Coach */}
          <IndoorAirCoach
            coach={indoorCoach}
            language={language}
            loading={planLoading}
          />
        </div>

        {/* Pillar 3: Impact Simulator */}
        {impactToggles.length > 0 && (
          <ImpactSimulator toggles={impactToggles} language={language} />
        )}

        {/* Grounded Chat */}
        <AskVayuMitra
          language={language}
          context={{
            city: aqiData?.locationName,
            aqiValue: aqiData?.current.naqi.aqi,
            aqiCategory: aqiData?.current.naqi.category,
          }}
        />

        {/* Disclaimer Footer */}
        <footer className="text-center py-6 text-xs text-gray-400 border-t border-gray-200">
          <p>{t('disclaimer', language)}</p>
          <p className="mt-2">
            {t('source', language)} | CPCB NAQI Methodology |{' '}
            <a
              href="https://open-meteo.com/en/docs/air-quality-api"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:underline focus-visible:ring-2 focus-visible:ring-blue-400 rounded"
            >
              Open-Meteo API
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}
