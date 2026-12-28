import { useState } from 'react';
import { AlertTriangle, Check, Edit3, Sprout } from 'lucide-react';
import { getZoneName, minutesToLabel } from '../data/marketData';
import { Translations } from '../i18n/translations';
import { DemandRequest, Language, SupplyListing, UserRole } from '../types/freshmatch';

interface MarketViewProps {
  supplies: SupplyListing[];
  demands: DemandRequest[];
  remainingSupply: Record<string, number>;
  remainingDemand: Record<string, number>;
  nowMin: number;
  language: Language;
  role: UserRole;
  t: Translations;
  onAddEntry: () => void;
  onRunMatching: () => void;
  onConfirmStillAvailable: (supplyId: string) => void;
  onUpdateSupplyQuantity: (supplyId: string, newKg: number) => void;
}

const HERO_IMAGE = '/src/assets/images/fresh_tomatoes_crate_1798485299731.jpg';

export function MarketView({
  supplies,
  demands,
  remainingSupply,
  remainingDemand,
  nowMin,
  language,
  role,
  t,
  onAddEntry,
  onRunMatching,
  onConfirmStillAvailable,
  onUpdateSupplyQuantity,
}: MarketViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<string>('');
  const [imgFailed, setImgFailed] = useState(false);

  const activeSupplies = supplies.filter((s) => s.status === 'active');
  const activeSupplyKg = activeSupplies.reduce((sum, s) => sum + s.quantityKg, 0);
  const allocatedKg = activeSupplies.reduce(
    (sum, s) => sum + Math.max(0, s.quantityKg - (remainingSupply[s.id] ?? s.quantityKg)),
    0
  );
  const urgentKg = activeSupplies
    .filter((s) => s.sellByMin - nowMin <= 180)
    .reduce((sum, s) => sum + s.quantityKg, 0);
  const recheckCount = supplies.filter((s) => s.status === 'needs_recheck').length;

  const startEdit = (s: SupplyListing) => {
    setEditingId(s.id);
    setEditQty(String(s.quantityKg));
  };

  const commitEdit = (supplyId: string) => {
    const parsed = Number(editQty);
    if (Number.isFinite(parsed) && parsed > 0) {
      onUpdateSupplyQuantity(supplyId, Math.round(parsed));
    }
    setEditingId(null);
  };

  const renderSupplyStatusText = (s: SupplyListing) => {
    if (s.status === 'expired') {
      return <span className="font-semibold text-[#A6261C]">{t.market.statusExpired}</span>;
    }
    if (s.status === 'needs_recheck') {
      return (
        <span className="inline-flex items-center gap-1 font-semibold text-[#8C4E0B]">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {t.market.statusNeedsRecheck}
        </span>
      );
    }
    const rem = remainingSupply[s.id] ?? s.quantityKg;
    if (rem === 0 && s.quantityKg > 0) {
      return <span className="font-semibold text-[#1F633C]">{t.market.statusSoldOut}</span>;
    }
    return <span className="font-semibold text-[#1F633C]">{t.market.statusActive}</span>;
  };

  return (
    <div className="space-y-8">
      {/* Hero split: balanced 2-column with clean daylight photograph */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl overflow-hidden">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center gap-5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1B18] leading-[1.15] [text-wrap:balance]">
            {t.market.heroTitle}
          </h1>
          <p className="text-base text-[#57554E] max-w-[58ch] leading-relaxed">
            {t.market.heroSub}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onAddEntry}
              className="min-h-[48px] px-6 rounded-xl bg-[#C83226] hover:bg-[#A6261C] text-white text-base font-semibold transition-colors cursor-pointer active:scale-[0.98]"
            >
              {role === 'farmer' ? t.market.addSupplyCta : t.market.addDemandCta}
            </button>
            <button
              type="button"
              onClick={onRunMatching}
              className="min-h-[48px] px-5 rounded-xl bg-[#F0EFEA] hover:bg-[#E4E1D9] text-[#1C1B18] text-base font-semibold transition-colors cursor-pointer active:scale-[0.98]"
            >
              {t.market.runMatchCta}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-[260px] bg-[#E8E4DA]">
          {!imgFailed ? (
            <img
              src={HERO_IMAGE}
              alt="Fresh red tomatoes in a wooden crate at a morning farmers market"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#57554E] bg-[#EFEBE2] p-6">
              <Sprout className="w-10 h-10 text-[#C83226]" aria-hidden="true" />
              <span className="text-sm font-medium">{t.brand}</span>
            </div>
          )}
        </div>
      </section>

      {/* 4-column summary KPI strip directly below hero */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t.market.statActiveSupply, value: `${activeSupplyKg} kg`, tone: 'text-[#1C1B18]' },
          { label: t.market.statMatched, value: `${allocatedKg} kg`, tone: 'text-[#1F633C]' },
          { label: t.market.statUrgent, value: `${urgentKg} kg`, tone: urgentKg > 0 ? 'text-[#C83226]' : 'text-[#1C1B18]' },
          { label: t.market.statRecheck, value: String(recheckCount), tone: recheckCount > 0 ? 'text-[#8C4E0B]' : 'text-[#1C1B18]' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-xl px-5 py-4"
          >
            <div className="text-xs sm:text-sm font-medium text-[#57554E]">{stat.label}</div>
            <div className={`mt-1 font-display text-2xl sm:text-3xl font-bold tabular-nums ${stat.tone}`}>
              {stat.value}
            </div>
          </div>
        ))}
      </section>

      {/* Supply & Demand two-column board */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Tomato Supply column */}
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-display text-xl font-bold text-[#1C1B18]">
              {t.market.supplyHeading}
            </h2>
            <span className="text-sm text-[#57554E] tabular-nums">{supplies.length} lots</span>
          </div>

          {supplies.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-xl p-6 text-sm text-[#57554E]">
              {t.market.noSupply}
            </div>
          ) : (
            <div className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-xl divide-y divide-[#ECE9E2]">
              {supplies.map((s) => {
                const rem = remainingSupply[s.id] ?? (s.status === 'active' ? s.quantityKg : 0);
                const hrsLeft = (s.sellByMin - nowMin) / 60;
                const isUrgent = s.status === 'active' && hrsLeft <= 3;

                return (
                  <article
                    key={s.id}
                    className={`p-4 sm:p-5 space-y-2.5 ${s.status === 'expired' ? 'opacity-65 bg-[#FAF9F6]' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#1C1B18] truncate">
                          {s.farmerName}
                        </h3>
                        <p className="mt-0.5 text-sm text-[#57554E] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>{getZoneName(s.zoneId, language)}</span>
                          <span aria-hidden="true">·</span>
                          <span>Grade {s.grade}</span>
                          <span aria-hidden="true">·</span>
                          {renderSupplyStatusText(s)}
                          {s.syncStatus === 'pending_sync' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[#8C4E0B]">
                                {t.market.statusPendingSync}
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-lg font-bold text-[#1C1B18] tabular-nums">
                          {s.quantityKg} kg
                        </div>
                        <div className="text-sm font-medium text-[#57554E] tabular-nums">
                          ₹{s.pricePerKg}/kg
                        </div>
                      </div>
                    </div>

                    <div className="text-xs sm:text-sm text-[#57554E] flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                      <span>
                        {t.market.available} {minutesToLabel(s.availableFromMin)}–{minutesToLabel(s.availableUntilMin)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={isUrgent ? 'font-semibold text-[#C83226]' : ''}>
                        {t.market.sellBy} {minutesToLabel(s.sellByMin)}
                        {s.status === 'active' ? ` (${hrsLeft.toFixed(1)}h)` : ''}
                      </span>
                      {s.status === 'active' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{rem} kg left</span>
                        </>
                      )}
                    </div>

                    {/* Working problem-case controls */}
                    {s.status !== 'expired' && (
                      <div className="pt-1 flex flex-wrap items-center gap-2">
                        {s.status === 'needs_recheck' && (
                          <button
                            type="button"
                            onClick={() => onConfirmStillAvailable(s.id)}
                            className="min-h-[40px] px-3.5 rounded-lg bg-[#8C4E0B] hover:bg-[#733F08] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Check className="w-4 h-4" aria-hidden="true" />
                            {t.market.confirmStillAvail}
                          </button>
                        )}

                        {editingId === s.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={1}
                              max={50000}
                              value={editQty}
                              onChange={(e) => setEditQty(e.target.value)}
                              aria-label={t.form.qtyLabel}
                              className="w-24 min-h-[40px] px-3 rounded-lg border border-[#C9C4B8] bg-white text-sm font-medium tabular-nums"
                            />
                            <button
                              type="button"
                              onClick={() => commitEdit(s.id)}
                              className="min-h-[40px] px-3.5 rounded-lg bg-[#1F633C] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                            >
                              {t.market.saveQty}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="min-h-[40px] px-3 rounded-lg bg-[#F0EFEA] text-[#1C1B18] text-xs sm:text-sm font-medium cursor-pointer"
                            >
                              {t.market.cancel}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEdit(s)}
                            className="min-h-[40px] px-3 rounded-lg border border-[#D8D4C9] bg-[#FAF9F6] hover:bg-[#F0EFEA] text-[#1C1B18] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                            {t.market.updateQty}
                          </button>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Buyer Demand column */}
        <section>
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="font-display text-xl font-bold text-[#1C1B18]">
              {t.market.demandHeading}
            </h2>
            <span className="text-sm text-[#57554E] tabular-nums">{demands.length} orders</span>
          </div>

          {demands.length === 0 ? (
            <div className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-xl p-6 text-sm text-[#57554E]">
              {t.market.noDemand}
            </div>
          ) : (
            <div className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-xl divide-y divide-[#ECE9E2]">
              {demands.map((d) => {
                const rem = remainingDemand[d.id] ?? d.quantityKg;
                return (
                  <article key={d.id} className="p-4 sm:p-5 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#1C1B18] truncate">
                          {d.buyerName}
                        </h3>
                        <p className="mt-0.5 text-sm text-[#57554E] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span>{d.buyerType === 'kirana' ? t.market.kirana : t.market.restaurant}</span>
                          <span aria-hidden="true">·</span>
                          <span>{getZoneName(d.zoneId, language)}</span>
                          {d.syncStatus === 'pending_sync' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-[#8C4E0B]">
                                {t.market.statusPendingSync}
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-lg font-bold text-[#1C1B18] tabular-nums">
                          {d.quantityKg} kg
                        </div>
                        <div className="text-sm font-medium text-[#57554E] tabular-nums">
                          {t.market.maxPrice} ₹{d.maxPricePerKg}
                        </div>
                      </div>
                    </div>

                    <div className="text-xs sm:text-sm text-[#57554E] flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                      <span>{t.market.minGrade} {d.minGrade}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.market.neededBy} {minutesToLabel(d.neededByMin)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={rem === 0 ? 'font-semibold text-[#1F633C]' : ''}>
                        {rem === 0 ? t.market.statusSoldOut : `${rem} kg open`}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
