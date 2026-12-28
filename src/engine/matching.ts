import {
  calculateDistanceKm,
  DEFAULT_MARKET_NOW_MIN,
  gradeRank,
  MAX_DISTANCE_KM,
  minutesToLabel,
  STALE_THRESHOLD_MIN,
} from '../data/marketData';
import {
  AlgorithmMetrics,
  DemandRequest,
  EvaluationScenario,
  Language,
  MatchingResult,
  MatchRecord,
  RejectedPair,
  ScenarioRunResult,
  ScoreBreakdown,
  SupplyListing,
} from '../types/freshmatch';

export interface RunMatchOptions {
  nowMin?: number;
  maxDistanceKm?: number;
  staleThresholdMin?: number;
  existingMatches?: MatchRecord[];
  declinedPairs?: Set<string>;
}

export function pairKey(supplyId: string, demandId: string): string {
  return `${supplyId}::${demandId}`;
}

/**
 * Normalizes supply statuses before matching:
 * - Expired if sellByMin <= nowMin
 * - Needs re-check (stale) if inactive > staleThresholdMin without confirmation
 */
export function refreshSupplyStatuses(
  supplies: SupplyListing[],
  nowMin: number = DEFAULT_MARKET_NOW_MIN,
  staleThresholdMin: number = STALE_THRESHOLD_MIN
): SupplyListing[] {
  return supplies.map((s) => {
    if (s.sellByMin <= nowMin || s.availableUntilMin <= nowMin) {
      return { ...s, status: 'expired' };
    }
    if (s.status === 'expired') {
      return s;
    }
    if (nowMin - s.lastConfirmedMin > staleThresholdMin && s.status !== 'sold_out') {
      return { ...s, status: 'needs_recheck' };
    }
    return s;
  });
}

function buildPickupSlot(
  nowMin: number,
  supply: SupplyListing,
  demand: DemandRequest,
  distanceKm: number
): { slot: string; startMin: number; endMin: number } | null {
  const earliestStart = Math.max(nowMin, supply.availableFromMin);
  // Allow travel lead buffer based on distance (10 to 25 min), rounded to 15-min slot
  const travelBuffer = Math.min(25, Math.max(10, Math.round(distanceKm * 2.5)));
  const rawStart = earliestStart + travelBuffer;
  const startMin = Math.ceil(rawStart / 15) * 15;
  const latestEnd = Math.min(supply.availableUntilMin, demand.neededByMin, supply.sellByMin);

  if (earliestStart > latestEnd) {
    return null;
  }

  // Fallback to earliestStart if rounding pushed startMin just past latestEnd
  const finalStart = startMin + 30 <= latestEnd ? startMin : earliestStart;
  const finalEnd = Math.min(latestEnd, finalStart + 30);
  if (finalStart >= finalEnd) {
    return {
      slot: `${minutesToLabel(earliestStart)} – ${minutesToLabel(latestEnd)}`,
      startMin: earliestStart,
      endMin: latestEnd,
    };
  }
  return {
    slot: `${minutesToLabel(finalStart)} – ${minutesToLabel(finalEnd)}`,
    startMin: finalStart,
    endMin: finalEnd,
  };
}

function computeScoreBreakdown(
  supply: SupplyListing,
  demand: DemandRequest,
  distanceKm: number,
  nowMin: number,
  maxDistanceKm: number
): ScoreBreakdown {
  const distanceNorm = Math.max(0, Math.min(1, 1 - distanceKm / maxDistanceKm));

  const priceMargin = demand.maxPricePerKg - supply.pricePerKg;
  const priceNorm = Math.max(0, Math.min(1, priceMargin / Math.max(1, demand.maxPricePerKg * 0.35)));

  const hoursLeft = Math.max(0, (supply.sellByMin - nowMin) / 60);
  // Lots expiring within 2h get max urgency (1.0), tapering linearly down to 0.1 at 12h+
  const urgencyNorm =
    hoursLeft <= 2 ? 1 : hoursLeft >= 12 ? 0.1 : Math.max(0.1, 1 - ((hoursLeft - 2) / 10) * 0.9);

  return {
    distance: Math.round(distanceNorm * 100),
    price: Math.round(priceNorm * 100),
    urgency: Math.round(urgencyNorm * 100),
  };
}

function computeWeightedScore(breakdown: ScoreBreakdown): number {
  return Math.round(
    breakdown.distance * 0.35 + breakdown.price * 0.30 + breakdown.urgency * 0.35
  );
}

function buildReasonText(
  distanceKm: number,
  priceSaving: number,
  hoursToExpiry: number
): Record<Language, string> {
  const hrsText = hoursToExpiry < 1 ? `${Math.max(10, Math.round(hoursToExpiry * 60))}m` : `${hoursToExpiry.toFixed(1)}h`;
  const savingEn = priceSaving > 0 ? `₹${priceSaving}/kg below max` : 'at buyer max price';
  const savingHi = priceSaving > 0 ? `अधिकतम से ₹${priceSaving}/किग्रा कम` : 'अधिकतम भाव पर';
  const savingOr = priceSaving > 0 ? `ସର୍ବାଧିକରୁ ₹${priceSaving}/କିଗ୍ରା କମ୍` : 'ସର୍ବାଧିକ ଦରରେ';

  return {
    en: `${distanceKm.toFixed(1)} km away · ${savingEn} · sell by in ${hrsText}`,
    hi: `${distanceKm.toFixed(1)} किमी दूर · ${savingHi} · ${hrsText} में खराब`,
    or: `${distanceKm.toFixed(1)} କିମି ଦୂର · ${savingOr} · ${hrsText} ମଧ୍ୟରେ ବିକ୍ରି`,
  };
}

/**
 * Checks all hard constraints between a supply listing and a demand request.
 * Returns null if eligible, or a rejection record describing why it failed.
 */
function checkEligibility(
  supply: SupplyListing,
  demand: DemandRequest,
  nowMin: number,
  maxDistanceKm: number,
  declinedPairs: Set<string>
): { distanceKm: number; pickup: { slot: string; startMin: number; endMin: number } } | RejectedPair {
  if (supply.status === 'expired' || supply.sellByMin <= nowMin || supply.availableUntilMin <= nowMin) {
    return {
      supplyId: supply.id,
      demandId: demand.id,
      farmerName: supply.farmerName,
      buyerName: demand.buyerName,
      reasonKey: 'expired',
      detail: `Sell-by time ${minutesToLabel(supply.sellByMin)} has passed`,
    };
  }
  if (supply.status === 'needs_recheck') {
    return {
      supplyId: supply.id,
      demandId: demand.id,
      farmerName: supply.farmerName,
      buyerName: demand.buyerName,
      reasonKey: 'stale',
      detail: `Unconfirmed since ${minutesToLabel(supply.lastConfirmedMin)}`,
    };
  }
  if (declinedPairs.has(pairKey(supply.id, demand.id))) {
    return {
      supplyId: supply.id,
      demandId: demand.id,
      farmerName: supply.farmerName,
      buyerName: demand.buyerName,
      reasonKey: 'declined',
      detail: 'Previously declined by farmer or buyer',
    };
  }
  if (supply.pricePerKg > demand.maxPricePerKg) {
    return {
      supplyId: supply.id,
      demandId: demand.id,
      farmerName: supply.farmerName,
      buyerName: demand.buyerName,
      reasonKey: 'price',
      detail: `₹${supply.pricePerKg}/kg exceeds max ₹${demand.maxPricePerKg}/kg`,
    };
  }
  if (gradeRank(supply.grade) < gradeRank(demand.minGrade)) {
    return {
      supplyId: supply.id,
      demandId: demand.id,
      farmerName: supply.farmerName,
      buyerName: demand.buyerName,
      reasonKey: 'grade',
      detail: `Grade ${supply.grade} below min Grade ${demand.minGrade}`,
    };
  }
  const distanceKm = calculateDistanceKm(supply.zoneId, demand.zoneId);
  if (distanceKm > maxDistanceKm) {
    return {
      supplyId: supply.id,
      demandId: demand.id,
      farmerName: supply.farmerName,
      buyerName: demand.buyerName,
      reasonKey: 'distance',
      detail: `${distanceKm.toFixed(1)} km exceeds ${maxDistanceKm} km limit`,
    };
  }
  const pickup = buildPickupSlot(nowMin, supply, demand, distanceKm);
  if (!pickup) {
    return {
      supplyId: supply.id,
      demandId: demand.id,
      farmerName: supply.farmerName,
      buyerName: demand.buyerName,
      reasonKey: 'time',
      detail: `No pickup overlap before ${minutesToLabel(Math.min(supply.sellByMin, demand.neededByMin))}`,
    };
  }

  return { distanceKm, pickup };
}

function isRejected(val: unknown): val is RejectedPair {
  return typeof val === 'object' && val !== null && 'reasonKey' in val;
}

/**
 * FreshMatch deterministic scoring engine:
 * - Rejects stale, expired, declined, over-price, under-grade, out-of-window, or far pairs.
 * - Scores remaining pairs on distance (35%), price headroom (30%), and expiry urgency (35%).
 * - Allocates partial quantities greedily by highest score without ever double-allocating kg.
 */
export function runFreshMatch(
  rawSupplies: SupplyListing[],
  demands: DemandRequest[],
  options: RunMatchOptions = {}
): MatchingResult {
  const t0 = performance.now();
  const nowMin = options.nowMin ?? DEFAULT_MARKET_NOW_MIN;
  const maxDistanceKm = options.maxDistanceKm ?? MAX_DISTANCE_KM;
  const staleThresholdMin = options.staleThresholdMin ?? STALE_THRESHOLD_MIN;
  const existingMatches = options.existingMatches ?? [];
  const declinedPairs = new Set(options.declinedPairs ?? []);

  existingMatches.forEach((m) => {
    if (m.status === 'declined') {
      declinedPairs.add(pairKey(m.supplyId, m.demandId));
    }
  });

  const supplies = refreshSupplyStatuses(rawSupplies, nowMin, staleThresholdMin);

  const supplyAvail: Record<string, number> = {};
  const demandAvail: Record<string, number> = {};
  supplies.forEach((s) => {
    supplyAvail[s.id] = s.status === 'active' ? s.quantityKg : 0;
  });
  demands.forEach((d) => {
    demandAvail[d.id] = d.quantityKg;
  });

  // Preserve active committed matches (confirmed, pickup_done, or waiting for reconfirm)
  const keptMatches: MatchRecord[] = [];
  const activePairKeys = new Set<string>();
  for (const m of existingMatches) {
    if (m.status === 'declined') {
      keptMatches.push(m);
      continue;
    }
    const sAvail = supplyAvail[m.supplyId] ?? 0;
    const dAvail = demandAvail[m.demandId] ?? 0;
    if (sAvail > 0 && dAvail > 0) {
      const safeQty = Math.min(m.quantityKg, sAvail, dAvail);
      supplyAvail[m.supplyId] -= safeQty;
      demandAvail[m.demandId] -= safeQty;
      keptMatches.push(safeQty === m.quantityKg ? m : { ...m, quantityKg: safeQty, status: 'reconfirm_needed' });
      activePairKeys.add(pairKey(m.supplyId, m.demandId));
    }
  }

  interface Candidate {
    supply: SupplyListing;
    demand: DemandRequest;
    distanceKm: number;
    pickup: { slot: string; startMin: number; endMin: number };
    breakdown: ScoreBreakdown;
    score: number;
    hoursToExpiry: number;
  }

  const candidates: Candidate[] = [];
  const rejectedPairs: RejectedPair[] = [];

  for (const supply of supplies) {
    for (const demand of demands) {
      if (activePairKeys.has(pairKey(supply.id, demand.id))) continue;
      if ((supplyAvail[supply.id] ?? 0) <= 0 && supply.status === 'active') continue;
      if ((demandAvail[demand.id] ?? 0) <= 0) continue;

      const check = checkEligibility(supply, demand, nowMin, maxDistanceKm, declinedPairs);
      if (isRejected(check)) {
        // Record unique informative rejections (skip if already sold out)
        rejectedPairs.push(check);
        continue;
      }

      const breakdown = computeScoreBreakdown(supply, demand, check.distanceKm, nowMin, maxDistanceKm);
      const score = computeWeightedScore(breakdown);
      const hoursToExpiry = Math.max(0.1, (supply.sellByMin - nowMin) / 60);

      candidates.push({
        supply,
        demand,
        distanceKm: check.distanceKm,
        pickup: check.pickup,
        breakdown,
        score,
        hoursToExpiry,
      });
    }
  }

  // Sort highest score first; tie-break by soonest expiry then shortest distance
  candidates.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.hoursToExpiry !== b.hoursToExpiry) return a.hoursToExpiry - b.hoursToExpiry;
    return a.distanceKm - b.distanceKm;
  });

  const newMatches: MatchRecord[] = [];
  for (const c of candidates) {
    const sRem = supplyAvail[c.supply.id] ?? 0;
    const dRem = demandAvail[c.demand.id] ?? 0;
    if (sRem <= 0 || dRem <= 0) continue;

    const allocQty = Math.min(sRem, dRem);
    supplyAvail[c.supply.id] -= allocQty;
    demandAvail[c.demand.id] -= allocQty;

    const priceSaving = c.demand.maxPricePerKg - c.supply.pricePerKg;
    newMatches.push({
      id: `m-${c.supply.id}-${c.demand.id}-${c.supply.revision}-${newMatches.length}`,
      supplyId: c.supply.id,
      demandId: c.demand.id,
      farmerName: c.supply.farmerName,
      buyerName: c.demand.buyerName,
      buyerType: c.demand.buyerType,
      supplyZoneId: c.supply.zoneId,
      demandZoneId: c.demand.zoneId,
      grade: c.supply.grade,
      quantityKg: allocQty,
      pricePerKg: c.supply.pricePerKg,
      maxPricePerKg: c.demand.maxPricePerKg,
      distanceKm: c.distanceKm,
      hoursToExpiry: Math.round(c.hoursToExpiry * 10) / 10,
      score: c.score,
      scoreBreakdown: c.breakdown,
      reason: buildReasonText(c.distanceKm, priceSaving, c.hoursToExpiry),
      status: 'proposed',
      pickupSlot: c.pickup.slot,
      pickupStartMin: c.pickup.startMin,
      pickupEndMin: c.pickup.endMin,
      supplyRevisionAtMatch: c.supply.revision,
      createdAtMin: nowMin,
    });
  }

  const executionMs = performance.now() - t0;
  return {
    matches: [...keptMatches, ...newMatches],
    rejectedPairs,
    remainingSupply: supplyAvail,
    remainingDemand: demandAvail,
    executionMs,
  };
}

/**
 * Baseline algorithm: First-come, nearest eligible buyer.
 * Processes active supplies in arrival order and picks the closest eligible buyer
 * without scoring expiry urgency or price savings.
 */
export function runBaselineMatching(
  rawSupplies: SupplyListing[],
  demands: DemandRequest[],
  options: RunMatchOptions = {}
): MatchingResult {
  const t0 = performance.now();
  const nowMin = options.nowMin ?? DEFAULT_MARKET_NOW_MIN;
  const maxDistanceKm = options.maxDistanceKm ?? MAX_DISTANCE_KM;
  const staleThresholdMin = options.staleThresholdMin ?? STALE_THRESHOLD_MIN;
  const declinedPairs = new Set(options.declinedPairs ?? []);

  const supplies = refreshSupplyStatuses(rawSupplies, nowMin, staleThresholdMin)
    .slice()
    .sort((a, b) => a.createdOrder - b.createdOrder);

  const supplyAvail: Record<string, number> = {};
  const demandAvail: Record<string, number> = {};
  supplies.forEach((s) => {
    supplyAvail[s.id] = s.status === 'active' ? s.quantityKg : 0;
  });
  demands.forEach((d) => {
    demandAvail[d.id] = d.quantityKg;
  });

  const matches: MatchRecord[] = [];
  const rejectedPairs: RejectedPair[] = [];

  for (const supply of supplies) {
    if ((supplyAvail[supply.id] ?? 0) <= 0) continue;

    // Find all eligible buyers, sort strictly by nearest distance (tie-break by arrival order)
    const eligible: Array<{
      demand: DemandRequest;
      distanceKm: number;
      pickup: { slot: string; startMin: number; endMin: number };
    }> = [];

    for (const demand of demands) {
      if ((demandAvail[demand.id] ?? 0) <= 0) continue;
      const check = checkEligibility(supply, demand, nowMin, maxDistanceKm, declinedPairs);
      if (isRejected(check)) {
        rejectedPairs.push(check);
        continue;
      }
      eligible.push({ demand, distanceKm: check.distanceKm, pickup: check.pickup });
    }

    eligible.sort((a, b) => {
      if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm;
      return a.demand.createdOrder - b.demand.createdOrder;
    });

    for (const item of eligible) {
      const sRem = supplyAvail[supply.id] ?? 0;
      const dRem = demandAvail[item.demand.id] ?? 0;
      if (sRem <= 0 || dRem <= 0) continue;

      const allocQty = Math.min(sRem, dRem);
      supplyAvail[supply.id] -= allocQty;
      demandAvail[item.demand.id] -= allocQty;

      const breakdown = computeScoreBreakdown(supply, item.demand, item.distanceKm, nowMin, maxDistanceKm);
      const score = computeWeightedScore(breakdown);
      const hoursToExpiry = Math.max(0.1, (supply.sellByMin - nowMin) / 60);
      const priceSaving = item.demand.maxPricePerKg - supply.pricePerKg;

      matches.push({
        id: `base-${supply.id}-${item.demand.id}-${matches.length}`,
        supplyId: supply.id,
        demandId: item.demand.id,
        farmerName: supply.farmerName,
        buyerName: item.demand.buyerName,
        buyerType: item.demand.buyerType,
        supplyZoneId: supply.zoneId,
        demandZoneId: item.demand.zoneId,
        grade: supply.grade,
        quantityKg: allocQty,
        pricePerKg: supply.pricePerKg,
        maxPricePerKg: item.demand.maxPricePerKg,
        distanceKm: item.distanceKm,
        hoursToExpiry: Math.round(hoursToExpiry * 10) / 10,
        score,
        scoreBreakdown: breakdown,
        reason: buildReasonText(item.distanceKm, priceSaving, hoursToExpiry),
        status: 'proposed',
        pickupSlot: item.pickup.slot,
        pickupStartMin: item.pickup.startMin,
        pickupEndMin: item.pickup.endMin,
        supplyRevisionAtMatch: supply.revision,
        createdAtMin: nowMin,
      });
    }
  }

  const executionMs = performance.now() - t0;
  return {
    matches,
    rejectedPairs,
    remainingSupply: supplyAvail,
    remainingDemand: demandAvail,
    executionMs,
  };
}

/**
 * Shared objective metrics computation for BOTH FreshMatch and Baseline.
 * Every number comes strictly from the actual allocation outputs.
 */
function computeMetrics(
  algorithm: 'freshmatch' | 'baseline',
  supplies: SupplyListing[],
  result: MatchingResult,
  nowMin: number,
  computeTimeMs: number,
  declinedHandledCount: number,
  reconfirmCount: number
): AlgorithmMetrics {
  const refreshed = refreshSupplyStatuses(supplies, nowMin, STALE_THRESHOLD_MIN);
  const totalSupplyKg = refreshed.reduce((acc, s) => acc + s.quantityKg, 0);
  const staleHeldKg = refreshed
    .filter((s) => s.status === 'needs_recheck')
    .reduce((acc, s) => acc + s.quantityKg, 0);
  const expiredKg = refreshed
    .filter((s) => s.status === 'expired')
    .reduce((acc, s) => acc + s.quantityKg, 0);
  const eligibleSupplyKg = refreshed
    .filter((s) => s.status === 'active')
    .reduce((acc, s) => acc + s.quantityKg, 0);

  const activeMatches = result.matches.filter((m) => m.status !== 'declined');
  const matchedKg = activeMatches.reduce((acc, m) => acc + m.quantityKg, 0);
  const unsoldKg = Math.max(0, totalSupplyKg - matchedKg);
  const unsoldActiveKg = Math.max(0, eligibleSupplyKg - matchedKg);

  // Quantity-weighted average match quality score using the shared formula
  const matchQualityScore =
    matchedKg > 0
      ? Math.round(
          (activeMatches.reduce((acc, m) => acc + m.score * m.quantityKg, 0) / matchedKg) * 10
        ) / 10
      : 0;

  const avgDistanceKm =
    matchedKg > 0
      ? Math.round(
          (activeMatches.reduce((acc, m) => acc + m.distanceKm * m.quantityKg, 0) / matchedKg) * 10
        ) / 10
      : 0;

  const avgPriceSavingsPerKg =
    matchedKg > 0
      ? Math.round(
          (activeMatches.reduce((acc, m) => acc + (m.maxPricePerKg - m.pricePerKg) * m.quantityKg, 0) /
            matchedKg) *
            10
        ) / 10
      : 0;

  // Urgent lots = active supply expiring in <= 3.5 hours from now
  const urgentIds = new Set(
    refreshed
      .filter((s) => s.status === 'active' && s.sellByMin - nowMin <= 210)
      .map((s) => s.id)
  );
  const totalUrgentKg = refreshed
    .filter((s) => urgentIds.has(s.id))
    .reduce((acc, s) => acc + s.quantityKg, 0);
  const matchedUrgentKg = activeMatches
    .filter((m) => urgentIds.has(m.supplyId))
    .reduce((acc, m) => acc + m.quantityKg, 0);
  const urgentRescuedPct =
    totalUrgentKg > 0 ? Math.round((matchedUrgentKg / totalUrgentKg) * 100) : 100;

  const estPickupWaitMin =
    matchedKg > 0
      ? Math.round(
          activeMatches.reduce(
            (acc, m) => acc + ((m.pickupStartMin + m.pickupEndMin) / 2 - nowMin) * m.quantityKg,
            0
          ) / matchedKg
        )
      : 0;

  const supplyMap = new Map(refreshed.map((s) => [s.id, s]));
  const partialMatchesCount = activeMatches.filter((m) => {
    const s = supplyMap.get(m.supplyId);
    return s && m.quantityKg < s.quantityKg;
  }).length;

  return {
    algorithm,
    totalSupplyKg,
    eligibleSupplyKg,
    matchedKg,
    unsoldKg,
    unsoldActiveKg,
    staleHeldKg,
    expiredKg,
    matchQualityScore,
    avgDistanceKm,
    avgPriceSavingsPerKg,
    urgentRescuedPct,
    computeTimeMs: Math.round(computeTimeMs * 1000) / 1000,
    estPickupWaitMin,
    partialMatchesCount,
    matchesCount: activeMatches.length,
    declinedHandledCount,
    reconfirmCount,
  };
}

/**
 * Runs a preloaded evaluation scenario comparing FreshMatch vs Baseline fairly.
 * Averages wall-clock runtime over 50 iterations to reduce timer jitter.
 */
export function runEvaluationScenario(scenario: EvaluationScenario): ScenarioRunResult {
  const iterations = 50;
  const declinedSet = new Set<string>(
    (scenario.preDeclinedPairs ?? []).map((p) => pairKey(p.supplyId, p.demandId))
  );

  // Clone supplies and apply quantity reduction event if present
  const workingSupplies = scenario.supplies.map((s) => {
    if (scenario.quantityReductionEvent && s.id === scenario.quantityReductionEvent.supplyId) {
      return {
        ...s,
        quantityKg: scenario.quantityReductionEvent.newQuantityKg,
        revision: s.revision + 1,
      };
    }
    return { ...s };
  });

  // Measure FreshMatch average compute time
  let fmTotalMs = 0;
  let fmResult: MatchingResult | null = null;
  let reconfirmCount = 0;

  for (let i = 0; i < iterations; i++) {
    const tStart = performance.now();
    let res: MatchingResult;
    if (scenario.quantityReductionEvent) {
      // Simulate initial match before quantity dropped, then recalculate after reduction
      const initial = runFreshMatch(scenario.supplies, scenario.demands, {
        nowMin: scenario.nowMin,
        maxDistanceKm: scenario.maxDistanceKm,
        staleThresholdMin: scenario.staleThresholdMin,
        declinedPairs: declinedSet,
      });
      const reducedId = scenario.quantityReductionEvent.supplyId;
      const marked = initial.matches.map((m) =>
        m.supplyId === reducedId ? { ...m, status: 'reconfirm_needed' as const } : m
      );
      res = runFreshMatch(workingSupplies, scenario.demands, {
        nowMin: scenario.nowMin,
        maxDistanceKm: scenario.maxDistanceKm,
        staleThresholdMin: scenario.staleThresholdMin,
        existingMatches: marked.filter((m) => m.supplyId !== reducedId),
        declinedPairs: declinedSet,
      });
      if (i === 0) {
        reconfirmCount = marked.filter((m) => m.status === 'reconfirm_needed').length;
      }
    } else {
      res = runFreshMatch(workingSupplies, scenario.demands, {
        nowMin: scenario.nowMin,
        maxDistanceKm: scenario.maxDistanceKm,
        staleThresholdMin: scenario.staleThresholdMin,
        declinedPairs: declinedSet,
      });
    }
    fmTotalMs += performance.now() - tStart;
    if (i === 0) fmResult = res;
  }

  // Measure Baseline average compute time
  let baseTotalMs = 0;
  let baseResult: MatchingResult | null = null;
  for (let i = 0; i < iterations; i++) {
    const tStart = performance.now();
    const res = runBaselineMatching(workingSupplies, scenario.demands, {
      nowMin: scenario.nowMin,
      maxDistanceKm: scenario.maxDistanceKm,
      staleThresholdMin: scenario.staleThresholdMin,
      declinedPairs: declinedSet,
    });
    baseTotalMs += performance.now() - tStart;
    if (i === 0) baseResult = res;
  }

  const finalFm = fmResult!;
  const finalBase = baseResult!;
  const declinedHandled = (scenario.preDeclinedPairs ?? []).length;

  return {
    scenarioId: scenario.id,
    freshmatch: computeMetrics(
      'freshmatch',
      workingSupplies,
      finalFm,
      scenario.nowMin,
      fmTotalMs / iterations,
      declinedHandled,
      reconfirmCount
    ),
    baseline: computeMetrics(
      'baseline',
      workingSupplies,
      finalBase,
      scenario.nowMin,
      baseTotalMs / iterations,
      declinedHandled,
      0
    ),
    freshmatchMatches: finalFm.matches,
    baselineMatches: finalBase.matches,
    rejectedByFreshmatch: finalFm.rejectedPairs,
  };
}
