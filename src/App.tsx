/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutView } from './components/AboutView';
import { EntryFormView } from './components/EntryFormView';
import { EvaluationView } from './components/EvaluationView';
import { Header } from './components/Header';
import { MarketView } from './components/MarketView';
import { MatchesView } from './components/MatchesView';
import { Toolbar } from './components/Toolbar';
import {
  DEFAULT_MARKET_NOW_MIN,
  INITIAL_DEMANDS,
  INITIAL_SUPPLIES,
  MAX_DISTANCE_KM,
  STALE_THRESHOLD_MIN,
} from './data/marketData';
import { pairKey, refreshSupplyStatuses, runFreshMatch } from './engine/matching';
import { TRANSLATIONS } from './i18n/translations';
import {
  DemandRequest,
  Language,
  MatchRecord,
  PageTab,
  PendingSyncItem,
  RejectedPair,
  SupplyListing,
  UserRole,
} from './types/freshmatch';

const STORAGE_KEY = 'freshmatch_state_v1';

interface PersistedState {
  language: Language;
  role: UserRole;
  nowMin: number;
  supplies: SupplyListing[];
  demands: DemandRequest[];
  matches: MatchRecord[];
  declinedKeys: string[];
  pendingQueue: PendingSyncItem[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (Array.isArray(parsed.supplies) && Array.isArray(parsed.demands)) {
        return {
          language: parsed.language === 'hi' || parsed.language === 'or' ? parsed.language : 'en',
          role: parsed.role === 'buyer' ? 'buyer' : 'farmer',
          nowMin: typeof parsed.nowMin === 'number' ? parsed.nowMin : DEFAULT_MARKET_NOW_MIN,
          supplies: parsed.supplies,
          demands: parsed.demands,
          matches: Array.isArray(parsed.matches) ? parsed.matches : [],
          declinedKeys: Array.isArray(parsed.declinedKeys) ? parsed.declinedKeys : [],
          pendingQueue: Array.isArray(parsed.pendingQueue) ? parsed.pendingQueue : [],
        };
      }
    }
  } catch {
    // Ignore storage read errors and fall back to fresh synthetic market data
  }

  const initialMatchesResult = runFreshMatch(INITIAL_SUPPLIES, INITIAL_DEMANDS, {
    nowMin: DEFAULT_MARKET_NOW_MIN,
    maxDistanceKm: MAX_DISTANCE_KM,
    staleThresholdMin: STALE_THRESHOLD_MIN,
  });

  return {
    language: 'en',
    role: 'farmer',
    nowMin: DEFAULT_MARKET_NOW_MIN,
    supplies: INITIAL_SUPPLIES,
    demands: INITIAL_DEMANDS,
    matches: initialMatchesResult.matches,
    declinedKeys: [],
    pendingQueue: [],
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [activeTab, setActiveTab] = useState<PageTab>('market');
  const [language, setLanguage] = useState<Language>(initial.language);
  const [role, setRole] = useState<UserRole>(initial.role);
  const [nowMin, setNowMin] = useState<number>(initial.nowMin);
  const [supplies, setSupplies] = useState<SupplyListing[]>(initial.supplies);
  const [demands, setDemands] = useState<DemandRequest[]>(initial.demands);
  const [matches, setMatches] = useState<MatchRecord[]>(initial.matches);
  const [declinedKeys, setDeclinedKeys] = useState<string[]>(initial.declinedKeys);
  const [pendingQueue, setPendingQueue] = useState<PendingSyncItem[]>(initial.pendingQueue);
  const [browserOnline, setBrowserOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulatedOffline, setSimulatedOffline] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  const isEffectiveOffline = !browserOnline || simulatedOffline;
  const t = TRANSLATIONS[language];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Listen to browser online/offline transitions
  useEffect(() => {
    const onOnline = () => setBrowserOnline(true);
    const onOffline = () => setBrowserOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Persist locally so offline reloads keep all entries and pending queue
  useEffect(() => {
    try {
      const payload: PersistedState = {
        language,
        role,
        nowMin,
        supplies,
        demands,
        matches,
        declinedKeys,
        pendingQueue,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage quota full — ignore gracefully
    }
  }, [language, role, nowMin, supplies, demands, matches, declinedKeys, pendingQueue]);

  // Compute remaining kg & rejected pairs from current state (never double-allocates)
  const { remainingSupply, remainingDemand, rejectedPairs } = useMemo(() => {
    const declinedSet = new Set(declinedKeys);
    const audit = runFreshMatch(supplies, demands, {
      nowMin,
      maxDistanceKm: MAX_DISTANCE_KM,
      staleThresholdMin: STALE_THRESHOLD_MIN,
      existingMatches: matches,
      declinedPairs: declinedSet,
    });

    // Compute exact remaining kg directly from non-declined active matches
    const remSup: Record<string, number> = {};
    const remDem: Record<string, number> = {};
    refreshSupplyStatuses(supplies, nowMin, STALE_THRESHOLD_MIN).forEach((s) => {
      remSup[s.id] = s.status === 'active' ? s.quantityKg : 0;
    });
    demands.forEach((d) => {
      remDem[d.id] = d.quantityKg;
    });
    matches.forEach((m) => {
      if (m.status === 'declined') return;
      if (remSup[m.supplyId] !== undefined) {
        remSup[m.supplyId] = Math.max(0, remSup[m.supplyId] - m.quantityKg);
      }
      if (remDem[m.demandId] !== undefined) {
        remDem[m.demandId] = Math.max(0, remDem[m.demandId] - m.quantityKg);
      }
    });

    return {
      remainingSupply: remSup,
      remainingDemand: remDem,
      rejectedPairs: audit.rejectedPairs as RejectedPair[],
    };
  }, [supplies, demands, matches, declinedKeys, nowMin]);

  const openMatchCount = matches.filter(
    (m) => m.status !== 'pickup_done' && m.status !== 'declined'
  ).length;

  const syncPendingItems = useCallback(async () => {
    if (isEffectiveOffline || pendingQueue.length === 0 || isSyncing) return;
    setIsSyncing(true);
    try {
      const resp = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: pendingQueue }),
      });
      if (!resp.ok) return;
      const data = await resp.json();
      const ackSet = new Set<string>(Array.isArray(data?.ackIds) ? data.ackIds : []);
      if (ackSet.size > 0) {
        setPendingQueue((prev) => prev.filter((item) => !ackSet.has(item.id)));
        setSupplies((prev) =>
          prev.map((s) => (s.syncStatus === 'pending_sync' ? { ...s, syncStatus: 'synced' } : s))
        );
        setDemands((prev) =>
          prev.map((d) => (d.syncStatus === 'pending_sync' ? { ...d, syncStatus: 'synced' } : d))
        );
        showToast(t.toolbar.syncedMsg);
      }
    } catch {
      // Keep items safely queued locally until connection stabilizes
    } finally {
      setIsSyncing(false);
    }
  }, [isEffectiveOffline, pendingQueue, isSyncing, showToast, t.toolbar.syncedMsg]);

  // Automatically sync when returning online
  useEffect(() => {
    if (!isEffectiveOffline && pendingQueue.length > 0) {
      void syncPendingItems();
    }
  }, [isEffectiveOffline, pendingQueue.length, syncPendingItems]);

  const rerunMatching = useCallback(
    (
      nextSupplies: SupplyListing[],
      nextDemands: DemandRequest[],
      nextExistingMatches: MatchRecord[],
      nextDeclinedKeys: string[],
      nextNowMin: number
    ) => {
      const res = runFreshMatch(nextSupplies, nextDemands, {
        nowMin: nextNowMin,
        maxDistanceKm: MAX_DISTANCE_KM,
        staleThresholdMin: STALE_THRESHOLD_MIN,
        existingMatches: nextExistingMatches,
        declinedPairs: new Set(nextDeclinedKeys),
      });
      setMatches(res.matches);
    },
    []
  );

  const handleSaveSupply = (
    entry: Omit<
      SupplyListing,
      'id' | 'status' | 'revision' | 'syncStatus' | 'createdOrder' | 'originalQuantityKg' | 'lastConfirmedMin'
    >
  ) => {
    const id = `sup-${Date.now()}`;
    const newSupply: SupplyListing = {
      ...entry,
      id,
      originalQuantityKg: entry.quantityKg,
      lastConfirmedMin: nowMin,
      status: entry.sellByMin <= nowMin ? 'expired' : 'active',
      revision: 1,
      syncStatus: isEffectiveOffline ? 'pending_sync' : 'synced',
      createdOrder: supplies.length + 1,
    };

    const nextSupplies = [newSupply, ...supplies];
    setSupplies(nextSupplies);
    rerunMatching(nextSupplies, demands, matches, declinedKeys, nowMin);

    if (isEffectiveOffline) {
      setPendingQueue((prev) => [
        ...prev,
        {
          id: `q-${id}`,
          kind: 'supply',
          label: `${newSupply.farmerName} (${newSupply.quantityKg} kg)`,
          payload: newSupply,
          queuedAt: new Date().toISOString(),
        },
      ]);
      showToast(t.form.savedOfflineToast);
    } else {
      showToast(t.form.savedOnlineToast);
    }
    setActiveTab('matches');
  };

  const handleSaveDemand = (
    entry: Omit<DemandRequest, 'id' | 'status' | 'syncStatus' | 'createdOrder'>
  ) => {
    const id = `dem-${Date.now()}`;
    const newDemand: DemandRequest = {
      ...entry,
      id,
      status: 'active',
      syncStatus: isEffectiveOffline ? 'pending_sync' : 'synced',
      createdOrder: demands.length + 1,
    };

    const nextDemands = [newDemand, ...demands];
    setDemands(nextDemands);
    rerunMatching(supplies, nextDemands, matches, declinedKeys, nowMin);

    if (isEffectiveOffline) {
      setPendingQueue((prev) => [
        ...prev,
        {
          id: `q-${id}`,
          kind: 'demand',
          label: `${newDemand.buyerName} (${newDemand.quantityKg} kg)`,
          payload: newDemand,
          queuedAt: new Date().toISOString(),
        },
      ]);
      showToast(t.form.savedOfflineToast);
    } else {
      showToast(t.form.savedOnlineToast);
    }
    setActiveTab('matches');
  };

  // Problem Case 1: Stale listing confirmed by farmer -> returns to matching
  const handleConfirmStillAvailable = (supplyId: string) => {
    const nextSupplies = supplies.map((s) =>
      s.id === supplyId
        ? {
            ...s,
            status: s.sellByMin <= nowMin ? ('expired' as const) : ('active' as const),
            lastConfirmedMin: nowMin,
          }
        : s
    );
    setSupplies(nextSupplies);
    rerunMatching(nextSupplies, demands, matches, declinedKeys, nowMin);
    showToast(t.market.recheckClearedNote);
  };

  // Problem Case 2: Quantity changed -> recalculate matches and ask for confirmation again
  const handleUpdateSupplyQuantity = (supplyId: string, newKg: number) => {
    const nextSupplies = supplies.map((s) =>
      s.id === supplyId
        ? {
            ...s,
            quantityKg: newKg,
            revision: s.revision + 1,
            lastConfirmedMin: nowMin,
            status: s.sellByMin <= nowMin ? ('expired' as const) : ('active' as const),
          }
        : s
    );

    // Mark affected existing non-declined, non-completed matches for re-confirmation and drop stale allocation so matching recalculates cleanly
    const affectedKept = matches
      .filter((m) => !(m.supplyId === supplyId && m.status === 'proposed'))
      .map((m) => {
        if (m.supplyId === supplyId && m.status !== 'declined' && m.status !== 'pickup_done') {
          return { ...m, status: 'reconfirm_needed' as const };
        }
        return m;
      });

    setSupplies(nextSupplies);
    rerunMatching(nextSupplies, demands, affectedKept, declinedKeys, nowMin);
    showToast(t.market.qtyUpdatedNote);
  };

  // Problem Case 3: Match declined -> release quantity and suggest next eligible buyer
  const handleDeclineMatch = (matchId: string, by: UserRole) => {
    const target = matches.find((m) => m.id === matchId);
    if (!target) return;

    const nextDeclinedKeys = Array.from(
      new Set([...declinedKeys, pairKey(target.supplyId, target.demandId)])
    );
    const updatedExisting = matches.map((m) =>
      m.id === matchId ? { ...m, status: 'declined' as const, declinedBy: by } : m
    );

    setDeclinedKeys(nextDeclinedKeys);
    rerunMatching(supplies, demands, updatedExisting, nextDeclinedKeys, nowMin);
    showToast(t.matches.declineReleaseNote);
  };

  // Problem Case 4: Advance market clock -> expire overdue lots & mark stale >4h unconfirmed
  const handleAdvanceHour = () => {
    const nextNow = Math.min(22 * 60, nowMin + 60);
    const refreshed = refreshSupplyStatuses(supplies, nextNow, STALE_THRESHOLD_MIN);
    const invalidIds = new Set(
      refreshed.filter((s) => s.status !== 'active').map((s) => s.id)
    );
    const survivingMatches = matches.filter(
      (m) => m.status === 'pickup_done' || m.status === 'declined' || !invalidIds.has(m.supplyId)
    );

    setNowMin(nextNow);
    setSupplies(refreshed);
    rerunMatching(refreshed, demands, survivingMatches, declinedKeys, nextNow);
    showToast(t.market.expiredRemovedNote);
  };

  const handleConfirmMatch = (matchId: string, side: UserRole) => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m;
        if (m.status === 'proposed') {
          return {
            ...m,
            status: side === 'farmer' ? 'farmer_confirmed' : 'buyer_confirmed',
          };
        }
        if (m.status === 'farmer_confirmed' && side === 'buyer') {
          return { ...m, status: 'both_confirmed' };
        }
        if (m.status === 'buyer_confirmed' && side === 'farmer') {
          return { ...m, status: 'both_confirmed' };
        }
        return m;
      })
    );
  };

  const handleReconfirmMatch = (matchId: string) => {
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, status: 'proposed' } : m))
    );
  };

  const handleMarkPickupDone = (matchId: string) => {
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, status: 'pickup_done' } : m))
    );
  };

  const handleRunMatchingManual = () => {
    rerunMatching(supplies, demands, matches, declinedKeys, nowMin);
    setActiveTab('matches');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#1C1B18]">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        role={role}
        t={t}
        openMatchCount={openMatchCount}
      />

      <Toolbar
        role={role}
        onChangeRole={setRole}
        language={language}
        onChangeLanguage={setLanguage}
        isEffectiveOffline={isEffectiveOffline}
        simulatedOffline={simulatedOffline}
        onToggleSimulatedOffline={() => setSimulatedOffline((v) => !v)}
        pendingSyncCount={pendingQueue.length}
        isSyncing={isSyncing}
        onSyncNow={syncPendingItems}
        nowMin={nowMin}
        onAdvanceHour={handleAdvanceHour}
        t={t}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 md:pb-12">
        {activeTab === 'market' && (
          <MarketView
            supplies={supplies}
            demands={demands}
            remainingSupply={remainingSupply}
            remainingDemand={remainingDemand}
            nowMin={nowMin}
            language={language}
            role={role}
            t={t}
            onAddEntry={() => setActiveTab('add')}
            onRunMatching={handleRunMatchingManual}
            onConfirmStillAvailable={handleConfirmStillAvailable}
            onUpdateSupplyQuantity={handleUpdateSupplyQuantity}
          />
        )}

        {activeTab === 'add' && (
          <EntryFormView
            role={role}
            language={language}
            isEffectiveOffline={isEffectiveOffline}
            nowMin={nowMin}
            t={t}
            onSaveSupply={handleSaveSupply}
            onSaveDemand={handleSaveDemand}
          />
        )}

        {activeTab === 'matches' && (
          <MatchesView
            matches={matches}
            rejectedPairs={rejectedPairs}
            role={role}
            language={language}
            t={t}
            onRecalculate={handleRunMatchingManual}
            onConfirmMatch={handleConfirmMatch}
            onReconfirmMatch={handleReconfirmMatch}
            onMarkPickupDone={handleMarkPickupDone}
            onDeclineMatch={handleDeclineMatch}
          />
        )}

        {activeTab === 'evaluate' && <EvaluationView language={language} t={t} />}

        {activeTab === 'about' && <AboutView t={t} />}
      </main>

      <footer className="hidden md:block border-t border-[#E2DFD7] bg-[#FFFFFF] py-5">
        <div className="max-w-6xl mx-auto px-6 lg:px-8 flex items-center justify-between text-xs text-[#57554E]">
          <span>FreshMatch · Local tomato market prototype (synthetic data)</span>
          <button
            type="button"
            onClick={() => setActiveTab('about')}
            className="hover:text-[#1C1B18] underline underline-offset-2 cursor-pointer"
          >
            {t.nav.about}
          </button>
        </div>
      </footer>

      {/* Accessible toast banner */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-[calc(100%-2rem)] px-4 py-3 rounded-xl bg-[#1C1B18] text-white text-sm font-medium shadow-lg text-center"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
