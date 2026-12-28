import {
  DemandRequest,
  EvaluationScenario,
  EvaluationScenarioId,
  Language,
  MarketZone,
  QualityGrade,
  SupplyListing,
} from '../types/freshmatch';

export const DEFAULT_MARKET_NOW_MIN = 8 * 60; // 08:00 AM
export const MAX_DISTANCE_KM = 12;
export const STALE_THRESHOLD_MIN = 240; // 4 hours without confirmation

export const MARKET_ZONES: MarketZone[] = [
  {
    id: 'unit1',
    name: { en: 'Unit 1 Mandi', hi: 'यूनिट 1 मंडी', or: 'ୟୁନିଟ୍ ୧ ମଣ୍ଡି' },
    xKm: 0.0,
    yKm: 0.0,
  },
  {
    id: 'saheed',
    name: { en: 'Saheed Nagar', hi: 'शहीद नगर', or: 'ସହିଦ ନଗର' },
    xKm: 2.6,
    yKm: 1.4,
  },
  {
    id: 'oldtown',
    name: { en: 'Old Town', hi: 'ओल्ड टाउन', or: 'ପୁରୁଣା ଭୁବନେଶ୍ୱର' },
    xKm: 0.8,
    yKm: -2.4,
  },
  {
    id: 'jaydev',
    name: { en: 'Jaydev Vihar', hi: 'जयदेव विहार', or: 'ଜୟଦେବ ବିହାର' },
    xKm: -2.2,
    yKm: 2.1,
  },
  {
    id: 'rasulgarh',
    name: { en: 'Rasulgarh', hi: 'रसूलगढ़', or: 'ରସୁଲଗଡ଼' },
    xKm: 4.5,
    yKm: 2.8,
  },
  {
    id: 'patia',
    name: { en: 'Patia', hi: 'पटिया', or: 'ପଟିଆ' },
    xKm: 1.8,
    yKm: 6.4,
  },
  {
    id: 'khandagiri',
    name: { en: 'Khandagiri', hi: 'खंडगिरी', or: 'ଖଣ୍ଡଗିରି' },
    xKm: -5.8,
    yKm: -2.9,
  },
  {
    id: 'balkati',
    name: { en: 'Balianta Farm Belt', hi: 'बलियंता फार्म बेल्ट', or: 'ବାଲିଅନ୍ତା ଚାଷ ଅଞ୍ଚଳ' },
    xKm: 7.4,
    yKm: 5.1,
  },
];

export function getZoneById(id: string): MarketZone {
  return MARKET_ZONES.find((z) => z.id === id) || MARKET_ZONES[0];
}

export function getZoneName(id: string, lang: Language): string {
  return getZoneById(id).name[lang];
}

/**
 * Computes approximate road distance (1.22x straight-line factor) between two local zones.
 */
export function calculateDistanceKm(zoneAId: string, zoneBId: string): number {
  if (zoneAId === zoneBId) return 0.6;
  const a = getZoneById(zoneAId);
  const b = getZoneById(zoneBId);
  const euclidean = Math.hypot(a.xKm - b.xKm, a.yKm - b.yKm);
  return Math.round(euclidean * 1.22 * 10) / 10;
}

export function gradeRank(grade: QualityGrade): number {
  if (grade === 'A') return 3;
  if (grade === 'B') return 2;
  return 1;
}

export function minutesToTimeString(min: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(min)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function minutesToLabel(min: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(min)));
  const h24 = Math.floor(clamped / 60);
  const m = clamped % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function timeStringToMinutes(value: string): number | null {
  const trimmed = value.trim();
  const match = /^(\d{1,2}):(\d{2})$/.exec(trimmed);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

export const INITIAL_SUPPLIES: SupplyListing[] = [
  {
    id: 'sup-1',
    farmerName: 'Ramesh Swain',
    quantityKg: 120,
    originalQuantityKg: 120,
    zoneId: 'unit1',
    availableFromMin: 7 * 60,
    availableUntilMin: 12 * 60,
    pricePerKg: 26,
    grade: 'A',
    sellByMin: 14 * 60,
    lastConfirmedMin: 7 * 60 + 20,
    status: 'active',
    revision: 1,
    syncStatus: 'synced',
    createdOrder: 1,
  },
  {
    id: 'sup-2',
    farmerName: 'Laxmi Behera',
    quantityKg: 90,
    originalQuantityKg: 90,
    zoneId: 'oldtown',
    availableFromMin: 7 * 60 + 30,
    availableUntilMin: 11 * 60 + 30,
    pricePerKg: 21,
    grade: 'B',
    sellByMin: 10 * 60 + 30, // urgent: expires in 2.5 hrs
    lastConfirmedMin: 7 * 60 + 45,
    status: 'active',
    revision: 1,
    syncStatus: 'synced',
    createdOrder: 2,
  },
  {
    id: 'sup-3',
    farmerName: 'Bikash Mohanty',
    quantityKg: 75,
    originalQuantityKg: 75,
    zoneId: 'saheed',
    availableFromMin: 8 * 60,
    availableUntilMin: 15 * 60,
    pricePerKg: 28,
    grade: 'A',
    sellByMin: 18 * 60,
    lastConfirmedMin: 7 * 60 + 10,
    status: 'active',
    revision: 1,
    syncStatus: 'synced',
    createdOrder: 3,
  },
  {
    id: 'sup-4',
    farmerName: 'Sita Nayak',
    quantityKg: 60,
    originalQuantityKg: 60,
    zoneId: 'jaydev',
    availableFromMin: 6 * 60 + 30,
    availableUntilMin: 11 * 60,
    pricePerKg: 17,
    grade: 'C',
    sellByMin: 10 * 60, // urgent cooking grade
    lastConfirmedMin: 7 * 60 + 30,
    status: 'active',
    revision: 1,
    syncStatus: 'synced',
    createdOrder: 4,
  },
  {
    id: 'sup-5',
    farmerName: 'Gopal Parida',
    quantityKg: 80,
    originalQuantityKg: 80,
    zoneId: 'rasulgarh',
    availableFromMin: 6 * 60,
    availableUntilMin: 13 * 60,
    pricePerKg: 24,
    grade: 'B',
    sellByMin: 13 * 60,
    lastConfirmedMin: 3 * 60, // 5 hours ago -> stale!
    status: 'needs_recheck',
    revision: 1,
    syncStatus: 'synced',
    createdOrder: 5,
  },
  {
    id: 'sup-6',
    farmerName: 'Harihar Sahoo',
    quantityKg: 45,
    originalQuantityKg: 45,
    zoneId: 'khandagiri',
    availableFromMin: 5 * 60,
    availableUntilMin: 8 * 60,
    pricePerKg: 19,
    grade: 'B',
    sellByMin: 7 * 60 + 30, // already past 08:00 -> expired
    lastConfirmedMin: 5 * 60,
    status: 'expired',
    revision: 1,
    syncStatus: 'synced',
    createdOrder: 6,
  },
];

export const INITIAL_DEMANDS: DemandRequest[] = [
  {
    id: 'dem-1',
    buyerName: 'Maheswar Kirana',
    buyerType: 'kirana',
    quantityKg: 60,
    zoneId: 'saheed',
    neededByMin: 11 * 60 + 30,
    maxPricePerKg: 30,
    minGrade: 'A',
    status: 'active',
    syncStatus: 'synced',
    createdOrder: 1,
  },
  {
    id: 'dem-2',
    buyerName: 'Annapurna Dhaba',
    buyerType: 'restaurant',
    quantityKg: 85,
    zoneId: 'unit1',
    neededByMin: 11 * 60,
    maxPricePerKg: 25,
    minGrade: 'C',
    status: 'active',
    syncStatus: 'synced',
    createdOrder: 2,
  },
  {
    id: 'dem-3',
    buyerName: 'Kalinga Spice Kitchen',
    buyerType: 'restaurant',
    quantityKg: 70,
    zoneId: 'jaydev',
    neededByMin: 12 * 60,
    maxPricePerKg: 27,
    minGrade: 'B',
    status: 'active',
    syncStatus: 'synced',
    createdOrder: 3,
  },
  {
    id: 'dem-4',
    buyerName: 'Pradhan Fresh Mart',
    buyerType: 'kirana',
    quantityKg: 55,
    zoneId: 'oldtown',
    neededByMin: 11 * 60,
    maxPricePerKg: 26,
    minGrade: 'B',
    status: 'active',
    syncStatus: 'synced',
    createdOrder: 4,
  },
  {
    id: 'dem-5',
    buyerName: 'Sunrise Tiffin House',
    buyerType: 'restaurant',
    quantityKg: 50,
    zoneId: 'patia',
    neededByMin: 14 * 60,
    maxPricePerKg: 32,
    minGrade: 'A',
    status: 'active',
    syncStatus: 'synced',
    createdOrder: 5,
  },
  {
    id: 'dem-6',
    buyerName: 'Bapi General Store',
    buyerType: 'kirana',
    quantityKg: 40,
    zoneId: 'rasulgarh',
    neededByMin: 13 * 60,
    maxPricePerKg: 23,
    minGrade: 'B',
    status: 'active',
    syncStatus: 'synced',
    createdOrder: 6,
  },
];

export const EVALUATION_SCENARIOS: EvaluationScenario[] = [
  {
    id: 'normal',
    nowMin: 8 * 60,
    maxDistanceKm: 12,
    staleThresholdMin: 240,
    supplies: [
      { id: 'n-s1', farmerName: 'Ramesh Swain', quantityKg: 100, originalQuantityKg: 100, zoneId: 'unit1', availableFromMin: 420, availableUntilMin: 780, pricePerKg: 25, grade: 'A', sellByMin: 900, lastConfirmedMin: 450, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 1 },
      { id: 'n-s2', farmerName: 'Laxmi Behera', quantityKg: 80, originalQuantityKg: 80, zoneId: 'oldtown', availableFromMin: 450, availableUntilMin: 720, pricePerKg: 21, grade: 'B', sellByMin: 645, lastConfirmedMin: 460, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 2 },
      { id: 'n-s3', farmerName: 'Bikash Mohanty', quantityKg: 90, originalQuantityKg: 90, zoneId: 'saheed', availableFromMin: 450, availableUntilMin: 840, pricePerKg: 27, grade: 'A', sellByMin: 1020, lastConfirmedMin: 440, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 3 },
      { id: 'n-s4', farmerName: 'Sita Nayak', quantityKg: 60, originalQuantityKg: 60, zoneId: 'jaydev', availableFromMin: 420, availableUntilMin: 690, pricePerKg: 18, grade: 'C', sellByMin: 600, lastConfirmedMin: 465, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 4 },
      { id: 'n-s5', farmerName: 'Manoj Das', quantityKg: 70, originalQuantityKg: 70, zoneId: 'rasulgarh', availableFromMin: 450, availableUntilMin: 780, pricePerKg: 23, grade: 'B', sellByMin: 840, lastConfirmedMin: 445, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 5 },
    ],
    demands: [
      { id: 'n-d1', buyerName: 'Maheswar Kirana', buyerType: 'kirana', quantityKg: 75, zoneId: 'saheed', neededByMin: 720, maxPricePerKg: 30, minGrade: 'A', status: 'active', syncStatus: 'synced', createdOrder: 1 },
      { id: 'n-d2', buyerName: 'Annapurna Dhaba', buyerType: 'restaurant', quantityKg: 90, zoneId: 'unit1', neededByMin: 690, maxPricePerKg: 26, minGrade: 'C', status: 'active', syncStatus: 'synced', createdOrder: 2 },
      { id: 'n-d3', buyerName: 'Kalinga Kitchen', buyerType: 'restaurant', quantityKg: 70, zoneId: 'jaydev', neededByMin: 720, maxPricePerKg: 28, minGrade: 'B', status: 'active', syncStatus: 'synced', createdOrder: 3 },
      { id: 'n-d4', buyerName: 'Pradhan Fresh Mart', buyerType: 'kirana', quantityKg: 80, zoneId: 'oldtown', neededByMin: 690, maxPricePerKg: 25, minGrade: 'B', status: 'active', syncStatus: 'synced', createdOrder: 4 },
      { id: 'n-d5', buyerName: 'Sunrise Tiffin', buyerType: 'restaurant', quantityKg: 65, zoneId: 'patia', neededByMin: 840, maxPricePerKg: 31, minGrade: 'A', status: 'active', syncStatus: 'synced', createdOrder: 5 },
    ],
  },
  {
    id: 'oversupply',
    nowMin: 8 * 60,
    maxDistanceKm: 12,
    staleThresholdMin: 240,
    supplies: [
      // Long shelf life lots arrive first
      { id: 'o-s1', farmerName: 'Deepak Jena', quantityKg: 140, originalQuantityKg: 140, zoneId: 'saheed', availableFromMin: 420, availableUntilMin: 900, pricePerKg: 24, grade: 'B', sellByMin: 1140, lastConfirmedMin: 460, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 1 },
      { id: 'o-s2', farmerName: 'Suresh Panda', quantityKg: 130, originalQuantityKg: 130, zoneId: 'unit1', availableFromMin: 420, availableUntilMin: 900, pricePerKg: 24, grade: 'A', sellByMin: 1080, lastConfirmedMin: 455, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 2 },
      // Urgent expiring lots arrive later — baseline ignores expiry!
      { id: 'o-s3', farmerName: 'Kavita Rout', quantityKg: 110, originalQuantityKg: 110, zoneId: 'oldtown', availableFromMin: 450, availableUntilMin: 630, pricePerKg: 20, grade: 'B', sellByMin: 615, lastConfirmedMin: 470, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 3 },
      { id: 'o-s4', farmerName: 'Nabin Mallick', quantityKg: 100, originalQuantityKg: 100, zoneId: 'jaydev', availableFromMin: 450, availableUntilMin: 630, pricePerKg: 18, grade: 'B', sellByMin: 600, lastConfirmedMin: 465, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 4 },
      { id: 'o-s5', farmerName: 'Padmini Mohapatra', quantityKg: 90, originalQuantityKg: 90, zoneId: 'rasulgarh', availableFromMin: 450, availableUntilMin: 640, pricePerKg: 19, grade: 'C', sellByMin: 625, lastConfirmedMin: 460, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 5 },
    ],
    demands: [
      { id: 'o-d1', buyerName: 'Hotel Utkal Inn', buyerType: 'restaurant', quantityKg: 90, zoneId: 'unit1', neededByMin: 690, maxPricePerKg: 28, minGrade: 'C', status: 'active', syncStatus: 'synced', createdOrder: 1 },
      { id: 'o-d2', buyerName: 'Sahoo Kirana', buyerType: 'kirana', quantityKg: 80, zoneId: 'saheed', neededByMin: 720, maxPricePerKg: 27, minGrade: 'B', status: 'active', syncStatus: 'synced', createdOrder: 2 },
      { id: 'o-d3', buyerName: 'Bhojan Bhandar', buyerType: 'restaurant', quantityKg: 85, zoneId: 'jaydev', neededByMin: 690, maxPricePerKg: 26, minGrade: 'B', status: 'active', syncStatus: 'synced', createdOrder: 3 },
      { id: 'o-d4', buyerName: 'Temple Street Mart', buyerType: 'kirana', quantityKg: 55, zoneId: 'oldtown', neededByMin: 660, maxPricePerKg: 25, minGrade: 'B', status: 'active', syncStatus: 'synced', createdOrder: 4 },
    ],
  },
  {
    id: 'stale',
    nowMin: 9 * 60, // 09:00 AM
    maxDistanceKm: 12,
    staleThresholdMin: 240, // confirmed before 05:00 AM -> stale!
    supplies: [
      { id: 'st-s1', farmerName: 'Gopal Parida', quantityKg: 110, originalQuantityKg: 110, zoneId: 'saheed', availableFromMin: 420, availableUntilMin: 780, pricePerKg: 22, grade: 'A', sellByMin: 840, lastConfirmedMin: 210, status: 'needs_recheck', revision: 1, syncStatus: 'synced', createdOrder: 1 },
      { id: 'st-s2', farmerName: 'Trilochan Das', quantityKg: 90, originalQuantityKg: 90, zoneId: 'unit1', availableFromMin: 420, availableUntilMin: 750, pricePerKg: 21, grade: 'B', sellByMin: 780, lastConfirmedMin: 240, status: 'needs_recheck', revision: 1, syncStatus: 'synced', createdOrder: 2 },
      { id: 'st-s3', farmerName: 'Anita Biswal', quantityKg: 95, originalQuantityKg: 95, zoneId: 'oldtown', availableFromMin: 480, availableUntilMin: 840, pricePerKg: 24, grade: 'A', sellByMin: 900, lastConfirmedMin: 510, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 3 },
      { id: 'st-s4', farmerName: 'Dinesh Patra', quantityKg: 85, originalQuantityKg: 85, zoneId: 'jaydev', availableFromMin: 480, availableUntilMin: 780, pricePerKg: 20, grade: 'B', sellByMin: 675, lastConfirmedMin: 520, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 4 },
      { id: 'st-s5', farmerName: 'Bimala Tripathy', quantityKg: 60, originalQuantityKg: 60, zoneId: 'rasulgarh', availableFromMin: 480, availableUntilMin: 810, pricePerKg: 23, grade: 'B', sellByMin: 840, lastConfirmedMin: 500, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 5 },
    ],
    demands: [
      { id: 'st-d1', buyerName: 'Maheswar Kirana', buyerType: 'kirana', quantityKg: 80, zoneId: 'saheed', neededByMin: 750, maxPricePerKg: 28, minGrade: 'A', status: 'active', syncStatus: 'synced', createdOrder: 1 },
      { id: 'st-d2', buyerName: 'Annapurna Dhaba', buyerType: 'restaurant', quantityKg: 95, zoneId: 'unit1', neededByMin: 720, maxPricePerKg: 26, minGrade: 'B', status: 'active', syncStatus: 'synced', createdOrder: 2 },
      { id: 'st-d3', buyerName: 'City Spice Cafe', buyerType: 'restaurant', quantityKg: 65, zoneId: 'jaydev', neededByMin: 750, maxPricePerKg: 25, minGrade: 'B', status: 'active', syncStatus: 'synced', createdOrder: 3 },
    ],
  },
  {
    id: 'reduced_qty',
    nowMin: 8 * 60 + 30,
    maxDistanceKm: 12,
    staleThresholdMin: 240,
    quantityReductionEvent: {
      supplyId: 'rq-s1',
      newQuantityKg: 60, // drops from 180 kg after sorting damaged crates
    },
    supplies: [
      { id: 'rq-s1', farmerName: 'Ramesh Swain', quantityKg: 180, originalQuantityKg: 180, zoneId: 'unit1', availableFromMin: 450, availableUntilMin: 780, pricePerKg: 24, grade: 'A', sellByMin: 870, lastConfirmedMin: 490, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 1 },
      { id: 'rq-s2', farmerName: 'Mamata Barik', quantityKg: 90, originalQuantityKg: 90, zoneId: 'oldtown', availableFromMin: 450, availableUntilMin: 750, pricePerKg: 22, grade: 'B', sellByMin: 660, lastConfirmedMin: 495, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 2 },
      { id: 'rq-s3', farmerName: 'Prakash Sahu', quantityKg: 100, originalQuantityKg: 100, zoneId: 'saheed', availableFromMin: 480, availableUntilMin: 840, pricePerKg: 25, grade: 'A', sellByMin: 960, lastConfirmedMin: 485, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 3 },
      { id: 'rq-s4', farmerName: 'Sunita Maharana', quantityKg: 70, originalQuantityKg: 70, zoneId: 'rasulgarh', availableFromMin: 450, availableUntilMin: 750, pricePerKg: 20, grade: 'B', sellByMin: 690, lastConfirmedMin: 500, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 4 },
    ],
    demands: [
      { id: 'rq-d1', buyerName: 'Green Basket Mart', buyerType: 'kirana', quantityKg: 100, zoneId: 'saheed', neededByMin: 750, maxPricePerKg: 29, minGrade: 'A', status: 'active', syncStatus: 'synced', createdOrder: 1 },
      { id: 'rq-d2', buyerName: 'Dawat Kitchen', buyerType: 'restaurant', quantityKg: 95, zoneId: 'unit1', neededByMin: 720, maxPricePerKg: 27, minGrade: 'B', status: 'active', syncStatus: 'synced', createdOrder: 2 },
      { id: 'rq-d3', buyerName: 'Old Town Grocer', buyerType: 'kirana', quantityKg: 85, zoneId: 'oldtown', neededByMin: 720, maxPricePerKg: 25, minGrade: 'B', status: 'active', syncStatus: 'synced', createdOrder: 3 },
    ],
  },
  {
    id: 'declined',
    nowMin: 8 * 60,
    maxDistanceKm: 12,
    staleThresholdMin: 240,
    preDeclinedPairs: [
      { supplyId: 'dc-s1', demandId: 'dc-d1', declinedBy: 'buyer' },
      { supplyId: 'dc-s2', demandId: 'dc-d2', declinedBy: 'farmer' },
    ],
    supplies: [
      { id: 'dc-s1', farmerName: 'Laxmi Behera', quantityKg: 100, originalQuantityKg: 100, zoneId: 'unit1', availableFromMin: 420, availableUntilMin: 720, pricePerKg: 22, grade: 'A', sellByMin: 640, lastConfirmedMin: 460, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 1 },
      { id: 'dc-s2', farmerName: 'Bikash Mohanty', quantityKg: 85, originalQuantityKg: 85, zoneId: 'saheed', availableFromMin: 450, availableUntilMin: 780, pricePerKg: 25, grade: 'A', sellByMin: 810, lastConfirmedMin: 460, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 2 },
      { id: 'dc-s3', farmerName: 'Sita Nayak', quantityKg: 75, originalQuantityKg: 75, zoneId: 'oldtown', availableFromMin: 450, availableUntilMin: 720, pricePerKg: 20, grade: 'B', sellByMin: 660, lastConfirmedMin: 450, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 3 },
      { id: 'dc-s4', farmerName: 'Harihar Sahoo', quantityKg: 70, originalQuantityKg: 70, zoneId: 'jaydev', availableFromMin: 450, availableUntilMin: 780, pricePerKg: 23, grade: 'B', sellByMin: 780, lastConfirmedMin: 460, status: 'active', revision: 1, syncStatus: 'synced', createdOrder: 4 },
    ],
    demands: [
      { id: 'dc-d1', buyerName: 'Maheswar Kirana', buyerType: 'kirana', quantityKg: 90, zoneId: 'unit1', neededByMin: 700, maxPricePerKg: 28, minGrade: 'A', status: 'active', syncStatus: 'synced', createdOrder: 1 },
      { id: 'dc-d2', buyerName: 'Kalinga Spice Kitchen', buyerType: 'restaurant', quantityKg: 80, zoneId: 'saheed', neededByMin: 720, maxPricePerKg: 30, minGrade: 'A', status: 'active', syncStatus: 'synced', createdOrder: 2 },
      { id: 'dc-d3', buyerName: 'Pradhan Fresh Mart', buyerType: 'kirana', quantityKg: 85, zoneId: 'oldtown', neededByMin: 720, maxPricePerKg: 26, minGrade: 'B', status: 'active', syncStatus: 'synced', createdOrder: 3 },
      { id: 'dc-d4', buyerName: 'Annapurna Dhaba', buyerType: 'restaurant', quantityKg: 75, zoneId: 'jaydev', neededByMin: 750, maxPricePerKg: 27, minGrade: 'B', status: 'active', syncStatus: 'synced', createdOrder: 4 },
    ],
  },
];

export const SCENARIO_ORDER: EvaluationScenarioId[] = [
  'normal',
  'oversupply',
  'stale',
  'reduced_qty',
  'declined',
];
