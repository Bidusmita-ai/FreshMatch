import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Clock, RefreshCw, X } from 'lucide-react';
import { getZoneName } from '../data/marketData';
import { Translations } from '../i18n/translations';
import { Language, MatchRecord, RejectedPair, UserRole } from '../types/freshmatch';

interface MatchesViewProps {
  matches: MatchRecord[];
  rejectedPairs: RejectedPair[];
  role: UserRole;
  language: Language;
  t: Translations;
  onRecalculate: () => void;
  onConfirmMatch: (matchId: string, side: UserRole) => void;
  onReconfirmMatch: (matchId: string) => void;
  onMarkPickupDone: (matchId: string) => void;
  onDeclineMatch: (matchId: string, by: UserRole) => void;
}

type MatchFilter = 'all' | 'open' | 'done' | 'declined';

export function MatchesView({
  matches,
  rejectedPairs,
  role,
  language,
  t,
  onRecalculate,
  onConfirmMatch,
  onReconfirmMatch,
  onMarkPickupDone,
  onDeclineMatch,
}: MatchesViewProps) {
  const [filter, setFilter] = useState<MatchFilter>('all');
  const [showRejected, setShowRejected] = useState(false);

  const filtered = matches.filter((m) => {
    if (filter === 'open') return m.status !== 'pickup_done' && m.status !== 'declined';
    if (filter === 'done') return m.status === 'pickup_done';
    if (filter === 'declined') return m.status === 'declined';
    return true;
  });

  const statusMeta = (status: MatchRecord['status']) => {
    switch (status) {
      case 'proposed':
        return { label: t.matches.statusProposed, cls: 'text-[#57554E]' };
      case 'farmer_confirmed':
        return { label: t.matches.statusFarmerConfirmed, cls: 'text-[#1F633C]' };
      case 'buyer_confirmed':
        return { label: t.matches.statusBuyerConfirmed, cls: 'text-[#1F633C]' };
      case 'both_confirmed':
        return { label: t.matches.statusBothConfirmed, cls: 'text-[#1F633C]' };
      case 'pickup_done':
        return { label: t.matches.statusPickupDone, cls: 'text-[#1F633C]' };
      case 'declined':
        return { label: t.matches.statusDeclined, cls: 'text-[#A6261C]' };
      case 'reconfirm_needed':
        return { label: t.matches.statusReconfirm, cls: 'text-[#8C4E0B]' };
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1B18]">
            {t.matches.title}
          </h1>
          <p className="mt-1 text-base text-[#57554E]">{t.matches.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onRecalculate}
          className="min-h-[44px] px-4 rounded-xl bg-[#1C1B18] hover:bg-[#33312C] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          {t.matches.recalculateBtn}
        </button>
      </div>

      {/* Filter bar + clear completion rule */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 bg-[#E4E1D9] rounded-lg" role="group">
          {(
            [
              ['all', t.matches.filterAll],
              ['open', t.matches.filterOpen],
              ['done', t.matches.filterDone],
              ['declined', t.matches.filterDeclined],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`min-h-[38px] px-3.5 rounded-md text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                filter === id
                  ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-xs'
                  : 'text-[#57554E] hover:text-[#1C1B18]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <p className="text-xs sm:text-sm text-[#57554E]">{t.matches.completeRuleNote}</p>
      </div>

      {/* Match cards */}
      {filtered.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl p-8 text-center space-y-2">
          <h2 className="font-display text-lg font-bold text-[#1C1B18]">{t.matches.emptyTitle}</h2>
          <p className="text-sm text-[#57554E]">{t.matches.emptyBody}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((m) => {
            const st = statusMeta(m.status);
            const canFarmerConfirm = m.status === 'proposed' || m.status === 'buyer_confirmed';
            const canBuyerConfirm = m.status === 'proposed' || m.status === 'farmer_confirmed';
            const canPickup = m.status === 'both_confirmed';
            const canDecline = m.status !== 'pickup_done' && m.status !== 'declined';

            return (
              <article
                key={m.id}
                className={`bg-[#FFFFFF] border rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                  m.status === 'reconfirm_needed'
                    ? 'border-[#DFB472]'
                    : m.status === 'both_confirmed' || m.status === 'pickup_done'
                      ? 'border-[#B6D5C1]'
                      : 'border-[#E2DFD7]'
                } ${m.status === 'declined' ? 'opacity-70' : ''}`}
              >
                <div className="space-y-3">
                  {/* Top unboxed metadata line */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-lg font-bold text-[#1C1B18] leading-snug">
                        {m.farmerName} → {m.buyerName}
                      </h2>
                      <p className="mt-0.5 text-sm text-[#57554E] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className={`font-semibold inline-flex items-center gap-1 ${st.cls}`}>
                          {m.status === 'reconfirm_needed' && (
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {(m.status === 'both_confirmed' || m.status === 'pickup_done') && (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {st.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {getZoneName(m.supplyZoneId, language)} → {getZoneName(m.demandZoneId, language)}
                        </span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-display text-xl font-bold text-[#1C1B18] tabular-nums">
                        {m.quantityKg} kg
                      </div>
                      <div className="text-sm font-medium text-[#57554E] tabular-nums">
                        ₹{m.pricePerKg}/kg · Grade {m.grade}
                      </div>
                    </div>
                  </div>

                  {/* One-line transparent match reason */}
                  <p className="text-sm text-[#1C1B18] bg-[#F7F7F5] rounded-xl px-3.5 py-2.5 leading-snug">
                    <span className="font-semibold text-[#57554E]">{t.matches.reasonLabel}: </span>
                    {m.reason[language]}
                  </p>

                  {/* Pickup slot + Score breakdown */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                    <div className="flex items-center gap-2 text-[#1C1B18] tabular-nums">
                      <Clock className="w-4 h-4 text-[#57554E] shrink-0" aria-hidden="true" />
                      <span>
                        <span className="text-[#57554E]">{t.matches.pickupSlotLabel}: </span>
                        <strong>{m.pickupSlot}</strong>
                      </span>
                    </div>
                    <div className="sm:text-right text-[#57554E] tabular-nums">
                      <span>{t.matches.scoreLabel}: </span>
                      <strong className="text-[#1C1B18]">{m.score}/100</strong>
                      <span className="ml-2">
                        ({t.matches.distanceScore} {m.scoreBreakdown.distance} · {t.matches.priceScore}{' '}
                        {m.scoreBreakdown.price} · {t.matches.urgencyScore} {m.scoreBreakdown.urgency})
                      </span>
                    </div>
                  </div>

                  {/* Compact progress bar */}
                  <div className="h-1.5 rounded-full bg-[#EFECE5] overflow-hidden" aria-hidden="true">
                    <div
                      className="h-full bg-[#C83226] rounded-full transition-all"
                      style={{ width: `${m.score}%` }}
                    />
                  </div>
                </div>

                {/* Action buttons (large >=44px touch targets) */}
                {m.status !== 'declined' && m.status !== 'pickup_done' && (
                  <div className="pt-2 border-t border-[#ECE9E2] flex flex-wrap items-center gap-2">
                    {m.status === 'reconfirm_needed' && (
                      <button
                        type="button"
                        onClick={() => onReconfirmMatch(m.id)}
                        className="min-h-[44px] px-4 rounded-xl bg-[#8C4E0B] hover:bg-[#733F08] text-white text-sm font-semibold cursor-pointer transition-colors"
                      >
                        {t.matches.reconfirmBtn}
                      </button>
                    )}

                    {canFarmerConfirm && (
                      <button
                        type="button"
                        onClick={() => onConfirmMatch(m.id, 'farmer')}
                        className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
                          role === 'farmer'
                            ? 'bg-[#1F633C] hover:bg-[#174E2F] text-white'
                            : 'bg-[#EBF4EE] hover:bg-[#DCECE2] text-[#1F633C]'
                        }`}
                      >
                        {t.matches.confirmAsFarmer}
                      </button>
                    )}

                    {canBuyerConfirm && (
                      <button
                        type="button"
                        onClick={() => onConfirmMatch(m.id, 'buyer')}
                        className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
                          role === 'buyer'
                            ? 'bg-[#1F633C] hover:bg-[#174E2F] text-white'
                            : 'bg-[#EBF4EE] hover:bg-[#DCECE2] text-[#1F633C]'
                        }`}
                      >
                        {t.matches.confirmAsBuyer}
                      </button>
                    )}

                    {canPickup && (
                      <button
                        type="button"
                        onClick={() => onMarkPickupDone(m.id)}
                        className="min-h-[44px] px-4 rounded-xl bg-[#1F633C] hover:bg-[#174E2F] text-white text-sm font-semibold cursor-pointer transition-colors"
                      >
                        {t.matches.markPickupDone}
                      </button>
                    )}

                    {canDecline && (
                      <button
                        type="button"
                        onClick={() => onDeclineMatch(m.id, role)}
                        className="min-h-[44px] px-3.5 rounded-xl border border-[#DFD8CC] bg-[#FAF9F6] hover:bg-[#FDF0EE] hover:text-[#A6261C] text-[#57554E] text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ml-auto"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                        {t.matches.declineBtn}
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Expandable rejected pairs audit */}
      <section className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowRejected((v) => !v)}
          className="w-full min-h-[52px] px-5 flex items-center justify-between text-left cursor-pointer hover:bg-[#FAF9F6] transition-colors"
        >
          <span className="font-display text-base font-bold text-[#1C1B18] tabular-nums">
            {t.matches.rejectedTitle} ({rejectedPairs.length})
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-[#57554E]">
            {showRejected ? t.matches.rejectedToggleHide : t.matches.rejectedToggleShow}
            {showRejected ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {showRejected && (
          <div className="border-t border-[#ECE9E2] divide-y divide-[#ECE9E2] max-h-80 overflow-y-auto">
            {rejectedPairs.length === 0 ? (
              <p className="p-5 text-sm text-[#57554E]">{t.matches.rejectedEmpty}</p>
            ) : (
              rejectedPairs.slice(0, 40).map((r, idx) => (
                <div
                  key={`${r.supplyId}-${r.demandId}-${idx}`}
                  className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <span className="font-medium text-[#1C1B18]">
                    {r.farmerName} × {r.buyerName}
                  </span>
                  <span className="text-[#57554E]">
                    <span className="font-semibold text-[#8C4E0B] capitalize">{r.reasonKey}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{r.detail}</span>
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </section>
    </div>
  );
}
