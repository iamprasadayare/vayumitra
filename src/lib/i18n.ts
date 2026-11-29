/**
 * @module i18n
 * @description English & Hindi UI label translations for VayuMitra.
 */

import type { Language } from '@/types';

type TranslationKey =
  | 'appName'
  | 'tagline'
  | 'searchPlaceholder'
  | 'currentAqi'
  | 'prominentPollutant'
  | 'source'
  | 'lastUpdated'
  | 'routinePlanner'
  | 'indoorAirCoach'
  | 'impactSimulator'
  | 'askVayuMitra'
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'whyThisMatters'
  | 'readinessScore'
  | 'chatPlaceholder'
  | 'send'
  | 'loading'
  | 'error'
  | 'retry'
  | 'selectProfile'
  | 'customProfile'
  | 'hourlyTrend'
  | 'cleanestWindow'
  | 'peakSmogWindow'
  | 'good'
  | 'satisfactory'
  | 'moderate'
  | 'poor'
  | 'veryPoor'
  | 'severe'
  | 'skipToContent'
  | 'methodology'
  | 'disclaimer'
  | 'whatIfSwitch'
  | 'pm25Reduction'
  | 'co2Reduction'
  | 'generatePlan'
  | 'language';

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    appName: 'VayuMitra',
    tagline: 'Your Urban Air Quality & Winter Smog Assistant',
    searchPlaceholder: 'Search Indian city...',
    currentAqi: 'Current NAQI',
    prominentPollutant: 'Prominent Pollutant',
    source: 'Source: Open-Meteo Air Quality (Copernicus CAMS)',
    lastUpdated: 'Last Updated (IST)',
    routinePlanner: 'Daily Routine Planner',
    indoorAirCoach: 'Indoor Air Coach',
    impactSimulator: 'Choice Impact Simulator',
    askVayuMitra: 'Ask VayuMitra',
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
    whyThisMatters: 'Why This Matters',
    readinessScore: 'Indoor Readiness Score',
    chatPlaceholder: 'Ask about air quality, health tips, or smog precautions...',
    send: 'Send',
    loading: 'Loading...',
    error: 'An error occurred. Please try again.',
    retry: 'Retry',
    selectProfile: 'Select Profile',
    customProfile: 'Custom Profile',
    hourlyTrend: '24-Hour Air Quality Trend',
    cleanestWindow: 'Cleanest Window',
    peakSmogWindow: 'Peak Smog Window',
    good: 'Good',
    satisfactory: 'Satisfactory',
    moderate: 'Moderate',
    poor: 'Poor',
    veryPoor: 'Very Poor',
    severe: 'Severe',
    skipToContent: 'Skip to main content',
    methodology: 'CPCB NAQI Methodology: Linear interpolation across official breakpoint tables for PM2.5, PM10, NO₂, SO₂, CO, O₃, NH₃, and Pb. The overall AQI is the maximum sub-index.',
    disclaimer: 'Educational tool only. Not a substitute for medical advice. Consult a healthcare professional for health concerns.',
    whatIfSwitch: 'What If I Switch?',
    pm25Reduction: 'PM2.5 exposure reduction',
    co2Reduction: 'CO₂ reduction',
    generatePlan: 'Generate Personalized Plan',
    language: 'Language',
  },
  hi: {
    appName: 'वायुमित्र',
    tagline: 'आपका शहरी वायु गुणवत्ता और शीतकालीन स्मॉग सहायक',
    searchPlaceholder: 'भारतीय शहर खोजें...',
    currentAqi: 'वर्तमान NAQI',
    prominentPollutant: 'प्रमुख प्रदूषक',
    source: 'स्रोत: Open-Meteo Air Quality (Copernicus CAMS)',
    lastUpdated: 'अंतिम अपडेट (IST)',
    routinePlanner: 'दैनिक दिनचर्या योजनाकार',
    indoorAirCoach: 'इनडोर वायु कोच',
    impactSimulator: 'विकल्प प्रभाव सिम्युलेटर',
    askVayuMitra: 'वायुमित्र से पूछें',
    morning: 'सुबह',
    afternoon: 'दोपहर',
    evening: 'शाम',
    whyThisMatters: 'यह क्यों महत्वपूर्ण है',
    readinessScore: 'इनडोर तत्परता स्कोर',
    chatPlaceholder: 'वायु गुणवत्ता, स्वास्थ्य सुझाव या स्मॉग सावधानियों के बारे में पूछें...',
    send: 'भेजें',
    loading: 'लोड हो रहा है...',
    error: 'एक त्रुटि हुई। कृपया पुनः प्रयास करें।',
    retry: 'पुनः प्रयास',
    selectProfile: 'प्रोफ़ाइल चुनें',
    customProfile: 'कस्टम प्रोफ़ाइल',
    hourlyTrend: '24 घंटे की वायु गुणवत्ता प्रवृत्ति',
    cleanestWindow: 'सबसे स्वच्छ समय',
    peakSmogWindow: 'सबसे प्रदूषित समय',
    good: 'अच्छा',
    satisfactory: 'संतोषजनक',
    moderate: 'मध्यम',
    poor: 'खराब',
    veryPoor: 'बहुत खराब',
    severe: 'गंभीर',
    skipToContent: 'मुख्य सामग्री पर जाएं',
    methodology: 'CPCB NAQI पद्धति: PM2.5, PM10, NO₂, SO₂, CO, O₃, NH₃ और Pb के लिए आधिकारिक ब्रेकपॉइंट तालिकाओं में रैखिक प्रक्षेप। समग्र AQI अधिकतम उप-सूचकांक है।',
    disclaimer: 'केवल शैक्षिक उपकरण। चिकित्सा सलाह का विकल्प नहीं। स्वास्थ्य संबंधी चिंताओं के लिए स्वास्थ्य पेशेवर से परामर्श करें।',
    whatIfSwitch: 'अगर मैं बदलूं तो?',
    pm25Reduction: 'PM2.5 एक्सपोज़र कमी',
    co2Reduction: 'CO₂ कमी',
    generatePlan: 'व्यक्तिगत योजना बनाएं',
    language: 'भाषा',
  },
};

/**
 * Returns a translated label for the given key and language.
 */
export function t(key: TranslationKey, lang: Language = 'en'): string {
  return translations[lang]?.[key] ?? translations.en[key] ?? key;
}

/**
 * Returns the full translation record for a language.
 */
export function getTranslations(lang: Language): Record<TranslationKey, string> {
  return translations[lang] ?? translations.en;
}
