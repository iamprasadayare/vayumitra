/**
 * @module impact-calculator
 * @description Transparent educational formulas for PM2.5 exposure and CO₂ emission
 * deltas based on lifestyle choices. All numbers are illustrative estimates
 * grounded in published WHO/CPCB literature and clearly presented as
 * educational approximations—not medical advice.
 */

import type { ImpactToggle } from '@/types';

/**
 * Average indoor/outdoor PM2.5 ratios by ventilation type.
 * Source: Estimates based on published studies for Indian urban homes.
 */
const INDOOR_OUTDOOR_RATIO: Record<string, number> = {
  ac: 0.3,       // Well-sealed AC rooms filter ~70% of outdoor PM2.5
  cooler: 0.7,   // Evaporative coolers draw outdoor air with minimal filtration
  natural: 0.85, // Open windows provide almost no filtration
};

/**
 * PM2.5 reduction factor when using an air purifier.
 * A HEPA purifier typically reduces indoor PM2.5 by ~60-80%.
 */
const PURIFIER_REDUCTION = 0.65;

/**
 * Daily cooking emission factors (µg/m³ added to indoor PM2.5).
 * Based on published estimates for Indian kitchen environments.
 */
const COOKING_PM25_ADDITION: Record<string, number> = {
  biomass: 150,    // Biomass/chulha: very high indoor PM2.5
  lpg: 25,         // LPG: moderate addition
  electric: 5,     // Electric: minimal
  induction: 3,    // Induction: near-zero combustion
};

/**
 * Daily CO₂ emissions by cooking fuel (kg CO₂/day for typical Indian household).
 */
const COOKING_CO2_DAILY: Record<string, number> = {
  biomass: 4.5,
  lpg: 2.8,
  electric: 1.2,
  induction: 0.8,
};

/**
 * Daily commute CO₂ emissions (kg CO₂/day for typical Indian commute distance ~15km one-way).
 */
const COMMUTE_CO2_DAILY: Record<string, number> = {
  car: 4.6,
  bike: 1.8,
  auto: 2.4,
  bus: 0.6,
  metro: 0.3,
  walk: 0,
  wfh: 0,
};

/**
 * Commute PM2.5 exposure multiplier relative to staying indoors (1.0 = same as indoor).
 * On-road exposure is typically 2-5x higher than general ambient.
 */
const COMMUTE_PM25_MULTIPLIER: Record<string, number> = {
  car: 1.5,    // AC car with windows up
  bike: 4.0,   // Direct exposure on two-wheeler
  auto: 3.5,   // Open auto-rickshaw
  bus: 2.0,    // Bus with some shielding
  metro: 1.2,  // Underground/enclosed metro
  walk: 3.0,   // Walking on road
  wfh: 0.5,    // Working from home, indoor only
};

/**
 * Calculates the total daily indoor PM2.5 exposure estimate.
 * Formula: (outdoor_pm25 × IO_ratio × purifier_factor) + cooking_addition
 *
 * @param outdoorPm25 - Current outdoor PM2.5 in µg/m³
 * @param ventilationType - Type of home ventilation
 * @param hasAirPurifier - Whether an air purifier is in use
 * @param cookingFuel - Type of cooking fuel
 * @returns Estimated indoor PM2.5 in µg/m³ (non-negative, bounded)
 */
export function calculateIndoorPm25(
  outdoorPm25: number,
  ventilationType: string,
  hasAirPurifier: boolean,
  cookingFuel: string
): number {
  const ioRatio = INDOOR_OUTDOOR_RATIO[ventilationType] ?? 0.7;
  const purifierFactor = hasAirPurifier ? (1 - PURIFIER_REDUCTION) : 1;
  const cookingAddition = COOKING_PM25_ADDITION[cookingFuel] ?? 25;

  const indoor = (outdoorPm25 * ioRatio * purifierFactor) + cookingAddition;
  return Math.max(0, Math.round(indoor * 10) / 10);
}

/**
 * Calculates the daily commute PM2.5 exposure relative to indoor baseline.
 * Assumes ~2 hours of daily commute exposure.
 *
 * @param outdoorPm25 - Current outdoor PM2.5 in µg/m³
 * @param commuteMode - Mode of commute
 * @returns Additional PM2.5 exposure from commute in µg/m³
 */
export function calculateCommutePm25Exposure(
  outdoorPm25: number,
  commuteMode: string
): number {
  const multiplier = COMMUTE_PM25_MULTIPLIER[commuteMode] ?? 2.0;
  // 2 hours commute out of 24 hours → weighted additional exposure
  const exposure = (outdoorPm25 * multiplier * 2) / 24;
  return Math.max(0, Math.round(exposure * 10) / 10);
}

/**
 * Calculates the total daily CO₂ footprint from cooking + commute.
 *
 * @param cookingFuel - Type of cooking fuel
 * @param commuteMode - Mode of commute
 * @returns Total daily CO₂ in kg
 */
export function calculateDailyCo2(
  cookingFuel: string,
  commuteMode: string
): number {
  const cooking = COOKING_CO2_DAILY[cookingFuel] ?? 2.0;
  const commute = COMMUTE_CO2_DAILY[commuteMode] ?? 2.0;
  return Math.max(0, Math.round((cooking + commute) * 10) / 10);
}

/**
 * Generates the full set of "What If I Switch?" impact toggles,
 * comparing the user's current choices with cleaner alternatives.
 *
 * @param currentProfile - Current household profile settings
 * @param outdoorPm25 - Current outdoor PM2.5 in µg/m³
 * @returns Array of impact toggle options with quantified deltas
 */
export function generateImpactToggles(
  currentProfile: {
    cookingFuel: string;
    commuteMode: string;
    ventilationType: string;
    hasAirPurifier: boolean;
  },
  outdoorPm25: number
): ImpactToggle[] {
  const toggles: ImpactToggle[] = [];

  // Toggle 1: Switch cooking fuel to induction
  if (currentProfile.cookingFuel !== 'induction') {
    const currentCookPm25 = COOKING_PM25_ADDITION[currentProfile.cookingFuel] ?? 25;
    const altCookPm25 = COOKING_PM25_ADDITION.induction;
    const pm25Reduction = Math.max(0, Math.round(((currentCookPm25 - altCookPm25) / Math.max(currentCookPm25, 1)) * 100));

    const currentCo2 = COOKING_CO2_DAILY[currentProfile.cookingFuel] ?? 2.0;
    const altCo2 = COOKING_CO2_DAILY.induction;
    const co2Reduction = Math.max(0, Math.round((currentCo2 - altCo2) * 10) / 10);

    toggles.push({
      id: 'cooking-induction',
      label: 'Switch to Induction Cooking',
      labelHi: 'इंडक्शन कुकिंग पर स्विच करें',
      description: `Replace ${currentProfile.cookingFuel.toUpperCase()} with induction to cut cooking PM2.5 and CO₂.`,
      descriptionHi: `${currentProfile.cookingFuel.toUpperCase()} को इंडक्शन से बदलें, खाना पकाने से PM2.5 और CO₂ कम करें।`,
      currentValue: currentProfile.cookingFuel.toUpperCase(),
      alternativeValue: 'Induction',
      pm25ReductionPercent: pm25Reduction,
      co2ReductionKg: co2Reduction,
      whyThisMatters: `Switching from ${currentProfile.cookingFuel} to induction eliminates ~${currentCookPm25 - altCookPm25} µg/m³ of cooking-generated indoor PM2.5 and saves ${co2Reduction} kg CO₂ per day.`,
      whyThisMattersHi: `${currentProfile.cookingFuel} से इंडक्शन पर स्विच करने से ~${currentCookPm25 - altCookPm25} µg/m³ खाना पकाने से उत्पन्न PM2.5 कम होता है और प्रतिदिन ${co2Reduction} किग्रा CO₂ बचता है।`,
      enabled: false,
    });
  }

  // Toggle 2: Switch commute to metro
  if (currentProfile.commuteMode !== 'metro' && currentProfile.commuteMode !== 'wfh') {
    const currentCommuteCo2 = COMMUTE_CO2_DAILY[currentProfile.commuteMode] ?? 2.0;
    const altCommuteCo2 = COMMUTE_CO2_DAILY.metro;
    const co2Reduction = Math.max(0, Math.round((currentCommuteCo2 - altCommuteCo2) * 10) / 10);

    const currentExposure = calculateCommutePm25Exposure(outdoorPm25, currentProfile.commuteMode);
    const altExposure = calculateCommutePm25Exposure(outdoorPm25, 'metro');
    const pm25Reduction = currentExposure > 0
      ? Math.max(0, Math.round(((currentExposure - altExposure) / currentExposure) * 100))
      : 0;

    toggles.push({
      id: 'commute-metro',
      label: 'Switch to Metro',
      labelHi: 'मेट्रो पर स्विच करें',
      description: `Replace ${currentProfile.commuteMode} commute with metro to reduce on-road PM2.5 exposure and emissions.`,
      descriptionHi: `${currentProfile.commuteMode} के बजाय मेट्रो से जाएं, सड़क पर PM2.5 एक्सपोज़र और उत्सर्जन कम करें।`,
      currentValue: currentProfile.commuteMode.toUpperCase(),
      alternativeValue: 'Metro',
      pm25ReductionPercent: pm25Reduction,
      co2ReductionKg: co2Reduction,
      whyThisMatters: `Metro commute cuts your on-road PM2.5 exposure by ~${pm25Reduction}% and saves ${co2Reduction} kg CO₂ per day compared to ${currentProfile.commuteMode}.`,
      whyThisMattersHi: `मेट्रो आवागमन आपके सड़क पर PM2.5 एक्सपोज़र को ~${pm25Reduction}% कम करता है और ${currentProfile.commuteMode} की तुलना में प्रतिदिन ${co2Reduction} किग्रा CO₂ बचाता है।`,
      enabled: false,
    });
  }

  // Toggle 3: Add air purifier
  if (!currentProfile.hasAirPurifier) {
    const currentIndoor = calculateIndoorPm25(
      outdoorPm25,
      currentProfile.ventilationType,
      false,
      currentProfile.cookingFuel
    );
    const withPurifier = calculateIndoorPm25(
      outdoorPm25,
      currentProfile.ventilationType,
      true,
      currentProfile.cookingFuel
    );
    const pm25Reduction = currentIndoor > 0
      ? Math.max(0, Math.round(((currentIndoor - withPurifier) / currentIndoor) * 100))
      : 0;

    toggles.push({
      id: 'add-purifier',
      label: 'Add HEPA Air Purifier',
      labelHi: 'HEPA एयर प्यूरिफायर लगाएं',
      description: 'Adding a HEPA purifier can reduce indoor PM2.5 by up to 65%.',
      descriptionHi: 'HEPA प्यूरिफायर लगाने से इनडोर PM2.5 65% तक कम हो सकता है।',
      currentValue: 'No Purifier',
      alternativeValue: 'HEPA Purifier',
      pm25ReductionPercent: pm25Reduction,
      co2ReductionKg: 0,
      whyThisMatters: `A HEPA purifier would reduce your indoor PM2.5 from ~${currentIndoor} to ~${withPurifier} µg/m³, a ${pm25Reduction}% reduction.`,
      whyThisMattersHi: `HEPA प्यूरिफायर आपके इनडोर PM2.5 को ~${currentIndoor} से ~${withPurifier} µg/m³ तक कम करेगा, ${pm25Reduction}% की कमी।`,
      enabled: false,
    });
  }

  // Toggle 4: Switch to WFH
  if (currentProfile.commuteMode !== 'wfh') {
    const currentCommuteCo2 = COMMUTE_CO2_DAILY[currentProfile.commuteMode] ?? 2.0;
    const co2Reduction = Math.max(0, Math.round(currentCommuteCo2 * 10) / 10);

    const currentExposure = calculateCommutePm25Exposure(outdoorPm25, currentProfile.commuteMode);
    const pm25Reduction = currentExposure > 0 ? 100 : 0;

    toggles.push({
      id: 'commute-wfh',
      label: 'Work From Home',
      labelHi: 'घर से काम करें',
      description: 'Eliminate commute exposure entirely by working from home on high-AQI days.',
      descriptionHi: 'उच्च AQI दिनों में घर से काम करके आवागमन एक्सपोज़र पूरी तरह समाप्त करें।',
      currentValue: currentProfile.commuteMode.toUpperCase(),
      alternativeValue: 'WFH',
      pm25ReductionPercent: pm25Reduction,
      co2ReductionKg: co2Reduction,
      whyThisMatters: `Working from home eliminates ${currentExposure} µg/m³ of commute PM2.5 exposure and ${co2Reduction} kg CO₂/day.`,
      whyThisMattersHi: `घर से काम करने से ${currentExposure} µg/m³ आवागमन PM2.5 एक्सपोज़र और ${co2Reduction} किग्रा CO₂/दिन समाप्त होता है।`,
      enabled: false,
    });
  }

  return toggles;
}
