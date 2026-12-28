export type Language = 'en' | 'hi' | 'or';
export type UserRole = 'farmer' | 'buyer';
export type QualityGrade = 'A' | 'B' | 'C';
export type BuyerType = 'kirana' | 'restaurant';
export type SyncStatus = 'synced' | 'pending_sync';

export type SupplyStatus = 'active' | 'needs_recheck' | 'expired' | 'sold_out';
export type DemandStatus = 'active' | 'fulfilled';

export type MatchStatus =
  | 'proposed'
  | 'farmer_confirmed'
  | 'buyer_confirmed'
  | 'both_confirmed'
  | 'pickup_done'
  | 'declined'
  | 'reconfirm_needed';

export type PageTab = 'market' | 'add' | 'matches' | 'evaluate' | 'about';

export interface MarketZone {
  id: string;
  name: Record<Language, string>;
  xKm: number;
  yKm: number;
}

export interface SupplyListing {
  id: string;
  farmerName: string;
  quantityKg: number;
  originalQuantityKg: number;
  zoneId: string;
  availableFromMin: number; // minutes from midnight (0-1440)
  availableUntilMin: number;
  pricePerKg: number;
  grade: QualityGrade;
  sellByMin: number; // minutes from midnight
  lastConfirmedMin: number; // used to detect stale listings
  status: SupplyStatus;
  revision: number;
  syncStatus: SyncStatus;
  createdOrder: number;
  sourceNote?: string;
}

export interface DemandRequest {
  id: string;
  buyerName: string;
  buyerType: BuyerType;
  quantityKg: number;
  zoneId: string;
  neededByMin: number; // minutes from midnight
  maxPricePerKg: number;
  minGrade: QualityGrade;
  status: DemandStatus;
  syncStatus: SyncStatus;
  createdOrder: number;
  sourceNote?: string;
}

export interface ScoreBreakdown {
  distance: number; // 0..100
  price: number; // 0..100
  urgency: number; // 0..100
}

export interface MatchRecord {
  id: string;
  supplyId: string;
  demandId: string;
  farmerName: string;
  buyerName: string;
  buyerType: BuyerType;
  supplyZoneId: string;
  demandZoneId: string;
  grade: QualityGrade;
  quantityKg: number;
  pricePerKg: number;
  maxPricePerKg: number;
  distanceKm: number;
  hoursToExpiry: number;
  score: number; // 0..100
  scoreBreakdown: ScoreBreakdown;
  reason: Record<Language, string>;
  status: MatchStatus;
  pickupSlot: string;
  pickupStartMin: number;
  pickupEndMin: number;
  supplyRevisionAtMatch: number;
  declinedBy?: UserRole;
  declinedReason?: string;
  createdAtMin: number;
}

export interface RejectedPair {
  supplyId: string;
  demandId: string;
  farmerName: string;
  buyerName: string;
  reasonKey: 'stale' | 'expired' | 'price' | 'grade' | 'time' | 'distance' | 'declined';
  detail: string;
}

export interface MatchingResult {
  matches: MatchRecord[];
  rejectedPairs: RejectedPair[];
  remainingSupply: Record<string, number>;
  remainingDemand: Record<string, number>;
  executionMs: number;
}

export interface AlgorithmMetrics {
  algorithm: 'freshmatch' | 'baseline';
  totalSupplyKg: number;
  eligibleSupplyKg: number;
  matchedKg: number;
  unsoldKg: number;
  unsoldActiveKg: number;
  staleHeldKg: number;
  expiredKg: number;
  matchQualityScore: number; // 0..100 average across matched kg
  avgDistanceKm: number;
  avgPriceSavingsPerKg: number;
  urgentRescuedPct: number; // % of lots expiring in <= 3h that were matched
  computeTimeMs: number; // actual measured ms
  estPickupWaitMin: number; // avg minutes from current time to pickup window midpoint
  partialMatchesCount: number;
  matchesCount: number;
  declinedHandledCount: number;
  reconfirmCount: number;
}

export type EvaluationScenarioId =
  | 'normal'
  | 'oversupply'
  | 'stale'
  | 'reduced_qty'
  | 'declined';

export interface EvaluationScenario {
  id: EvaluationScenarioId;
  nowMin: number;
  maxDistanceKm: number;
  staleThresholdMin: number;
  supplies: SupplyListing[];
  demands: DemandRequest[];
  preDeclinedPairs?: Array<{ supplyId: string; demandId: string; declinedBy: UserRole }>;
  quantityReductionEvent?: { supplyId: string; newQuantityKg: number };
}

export interface ScenarioRunResult {
  scenarioId: EvaluationScenarioId;
  freshmatch: AlgorithmMetrics;
  baseline: AlgorithmMetrics;
  freshmatchMatches: MatchRecord[];
  baselineMatches: MatchRecord[];
  rejectedByFreshmatch: RejectedPair[];
}

export interface ParsedEntryResponse {
  role: UserRole;
  quantityKg: number | null;
  zoneId: string | null;
  pricePerKg: number | null;
  grade: QualityGrade | null;
  availableFrom: string | null; // HH:MM
  availableUntil: string | null; // HH:MM
  sellBy: string | null; // HH:MM
  neededBy: string | null; // HH:MM
  name: string | null;
  buyerType: BuyerType | null;
  missingFields: string[];
  followUpQuestion: string;
  detectedLanguage: Language;
}

export interface PendingSyncItem {
  id: string;
  kind: 'supply' | 'demand' | 'match_action';
  label: string;
  payload: unknown;
  queuedAt: string;
}
