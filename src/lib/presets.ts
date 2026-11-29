/**
 * @module presets
 * @description 4 Indian evaluator sample profiles for quick-start demonstration.
 * Each preset represents a realistic urban Indian household scenario across
 * different cities and demographics.
 */

import type { PresetProfile } from '@/types';

export const PRESETS: PresetProfile[] = [
  {
    id: 'delhi-family',
    label: 'Delhi Family',
    labelHi: 'दिल्ली परिवार',
    description: 'Joint family in Dwarka with elderly grandparent & toddler, LPG kitchen, car commute',
    descriptionHi: 'द्वारका में संयुक्त परिवार, बुजुर्ग दादा-दादी और छोटा बच्चा, LPG रसोई, कार से आवागमन',
    city: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    members: [
      { name: 'Rajesh', ageGroup: 'adult', hasRespiratoryCondition: false },
      { name: 'Priya', ageGroup: 'adult', hasRespiratoryCondition: false },
      { name: 'Aarav', ageGroup: 'child', hasRespiratoryCondition: false },
      { name: 'Dadaji', ageGroup: 'senior', hasRespiratoryCondition: true },
    ],
    hasAirPurifier: true,
    cookingFuel: 'lpg',
    commuteMode: 'car',
    ventilationType: 'ac',
  },
  {
    id: 'mumbai-commuter',
    label: 'Mumbai Commuter',
    labelHi: 'मुंबई यात्री',
    description: 'Young professional in Andheri, local train commute, shared flat with natural ventilation',
    descriptionHi: 'अंधेरी में युवा पेशेवर, लोकल ट्रेन से आवागमन, प्राकृतिक हवादार साझा फ्लैट',
    city: 'Mumbai',
    latitude: 19.076,
    longitude: 72.8777,
    members: [
      { name: 'Sneha', ageGroup: 'adult', hasRespiratoryCondition: false },
    ],
    hasAirPurifier: false,
    cookingFuel: 'lpg',
    commuteMode: 'bus',
    ventilationType: 'natural',
  },
  {
    id: 'kolkata-student',
    label: 'Kolkata Student',
    labelHi: 'कोलकाता छात्र',
    description: 'College student in Salt Lake, bike commute, hostel with cooler, mild asthma',
    descriptionHi: 'साल्ट लेक में कॉलेज छात्र, बाइक से आवागमन, कूलर वाला छात्रावास, हल्का दमा',
    city: 'Kolkata',
    latitude: 22.5726,
    longitude: 88.3639,
    members: [
      { name: 'Aritra', ageGroup: 'teen', hasRespiratoryCondition: true },
    ],
    hasAirPurifier: false,
    cookingFuel: 'electric',
    commuteMode: 'bike',
    ventilationType: 'cooler',
  },
  {
    id: 'bengaluru-senior',
    label: 'Bengaluru Senior',
    labelHi: 'बेंगलुरु वरिष्ठ',
    description: 'Retired couple in Jayanagar, morning walkers, induction cooking, AC flat with purifier',
    descriptionHi: 'जयनगर में सेवानिवृत्त दंपति, सुबह सैर, इंडक्शन खाना पकाना, प्यूरीफायर वाला AC फ्लैट',
    city: 'Bengaluru',
    latitude: 12.9716,
    longitude: 77.5946,
    members: [
      { name: 'Suresh', ageGroup: 'senior', hasRespiratoryCondition: true },
      { name: 'Kamala', ageGroup: 'senior', hasRespiratoryCondition: false },
    ],
    hasAirPurifier: true,
    cookingFuel: 'induction',
    commuteMode: 'walk',
    ventilationType: 'ac',
  },
];
