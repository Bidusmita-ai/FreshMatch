import { useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import { EVALUATION_SCENARIOS, SCENARIO_ORDER } from '../data/marketData';
import { runEvaluationScenario } from '../engine/matching';
import { Translations } from '../i18n/translations';
import { EvaluationScenarioId, Language, ScenarioRunResult } from '../types/freshmatch';

interface EvaluationViewProps {
  language: Language;
  t: Translations;
}

export function EvaluationView({ language, t }: EvaluationViewProps) {
  const [selectedId, setSelectedId] = useState<EvaluationScenarioId>('oversupply');
  const [runSeed, setRunSeed] = useState(0);

  // Recompute all 5 scenarios live whenever requested (never hard-coded!)
  const results = useMemo<ScenarioRunResult[]>(() => {
    void runSeed; // explicit trigger for fresh live timing measurement
    return EVALUATION_SCENARIOS.map((sc) => runEvaluationScenario(sc));
  }, [runSeed]);

  const activeResult = results.find((r) => r.scenarioId === selectedId) ?? results[0];

  const maxQuality = 100;
  const maxUnsold = Math.max(
    1,
    activeResult.freshmatch.unsoldKg,
    activeResult.baseline.unsoldKg,
    activeResult.freshmatch.totalSupplyKg * 0.6
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1C1B18]">
            {t.eval.title}
          </h1>
          <p className="mt-1 text-base text-[#57554E] leading-relaxed">{t.eval.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setRunSeed((n) => n + 1)}
          className="min-h-[44px] px-5 rounded-xl bg-[#C83226] hover:bg-[#A6261C] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
        >
          <Play className="w-4 h-4 fill-current" aria-hidden="true" />
          {t.eval.runAllBtn}
        </button>
      </div>

      {/* Explicit definitions on screen */}
      <section className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-[#1C1B18]">
          {t.eval.definitionsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <h3 className="text-sm font-bold text-[#1C1B18]">{t.eval.defUnsoldTitle}</h3>
            <p className="mt-1 text-xs sm:text-sm text-[#57554E] leading-relaxed">
              {t.eval.defUnsoldBody}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1C1B18]">{t.eval.defQualityTitle}</h3>
            <p className="mt-1 text-xs sm:text-sm text-[#57554E] leading-relaxed">
              {t.eval.defQualityBody}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1C1B18]">{t.eval.defTimeTitle}</h3>
            <p className="mt-1 text-xs sm:text-sm text-[#57554E] leading-relaxed">
              {t.eval.defTimeBody}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#1C1B18]">{t.eval.defUrgentTitle}</h3>
            <p className="mt-1 text-xs sm:text-sm text-[#57554E] leading-relaxed">
              {t.eval.defUrgentBody}
            </p>
          </div>
        </div>
        <p className="pt-3 border-t border-[#ECE9E2] text-xs sm:text-sm text-[#57554E]">
          <strong>{t.eval.baselineLabel}:</strong> {t.eval.baselineExplain} {t.eval.honestyNote}
        </p>
      </section>

      {/* Summary table across all 5 scenarios */}
      <section className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-[#E2DFD7] bg-[#FAF9F6] text-xs font-semibold text-[#57554E]">
                <th className="px-4 py-3">Scenario</th>
                <th className="px-4 py-3 text-right">{t.eval.colUnsold} (FM / Base)</th>
                <th className="px-4 py-3 text-right">{t.eval.colQuality} (FM / Base)</th>
                <th className="px-4 py-3 text-right">{t.eval.colUrgent} (FM / Base)</th>
                <th className="px-4 py-3 text-right">{t.eval.colComputeMs} (FM / Base)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE9E2] text-sm tabular-nums">
              {SCENARIO_ORDER.map((id) => {
                const res = results.find((r) => r.scenarioId === id)!;
                const isSelected = id === selectedId;
                return (
                  <tr
                    key={id}
                    onClick={() => setSelectedId(id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#FDF4F2]' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[#1C1B18]">
                        {t.eval.scenarios[id].name}
                      </div>
                      <div className="text-xs text-[#57554E]">
                        {t.eval.scenarios[id].summary}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <strong className="text-[#C83226]">{res.freshmatch.unsoldKg}</strong>
                      <span className="text-[#57554E]"> / {res.baseline.unsoldKg} kg</span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <strong className="text-[#1F633C]">{res.freshmatch.matchQualityScore}</strong>
                      <span className="text-[#57554E]"> / {res.baseline.matchQualityScore}</span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <strong className="text-[#1C1B18]">{res.freshmatch.urgentRescuedPct}%</strong>
                      <span className="text-[#57554E]"> / {res.baseline.urgentRescuedPct}%</span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap text-[#57554E] font-mono text-xs">
                      {res.freshmatch.computeTimeMs.toFixed(3)} / {res.baseline.computeTimeMs.toFixed(3)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Scenario Detail Comparison */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select scenario">
          {SCENARIO_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setSelectedId(id)}
              className={`min-h-[40px] px-4 rounded-lg text-sm font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                selectedId === id
                  ? 'bg-[#1C1B18] text-white'
                  : 'bg-[#FFFFFF] border border-[#D8D4C9] text-[#57554E] hover:text-[#1C1B18]'
              }`}
            >
              {t.eval.scenarios[id].name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Visual Bar Comparison */}
          <div className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1C1B18]">
                {t.eval.scenarios[selectedId].name}
              </h2>
              <p className="mt-1 text-sm text-[#57554E]">
                {t.eval.scenarios[selectedId].summary}
              </p>
            </div>

            {[
              {
                label: `${t.eval.colQuality} (0–100, higher better)`,
                fmVal: activeResult.freshmatch.matchQualityScore,
                baseVal: activeResult.baseline.matchQualityScore,
                max: maxQuality,
                unit: '',
              },
              {
                label: `${t.eval.colUrgent} (%, higher better)`,
                fmVal: activeResult.freshmatch.urgentRescuedPct,
                baseVal: activeResult.baseline.urgentRescuedPct,
                max: 100,
                unit: '%',
              },
              {
                label: `${t.eval.colUnsold} (kg, lower better)`,
                fmVal: activeResult.freshmatch.unsoldKg,
                baseVal: activeResult.baseline.unsoldKg,
                max: maxUnsold,
                unit: ' kg',
              },
            ].map((bar) => (
              <div key={bar.label} className="space-y-2">
                <div className="text-xs font-semibold text-[#57554E]">{bar.label}</div>
                <div className="space-y-1.5 tabular-nums text-sm">
                  <div className="grid grid-cols-[120px_1fr_64px] items-center gap-3">
                    <span className="font-semibold text-[#1C1B18]">{t.eval.freshmatchLabel}</span>
                    <div className="h-3 bg-[#F0EFEA] rounded overflow-hidden">
                      <div
                        className="h-full bg-[#C83226] rounded"
                        style={{ width: `${Math.min(100, (bar.fmVal / bar.max) * 100)}%` }}
                      />
                    </div>
                    <span className="text-right font-bold text-[#1C1B18]">
                      {bar.fmVal}{bar.unit}
                    </span>
                  </div>
                  <div className="grid grid-cols-[120px_1fr_64px] items-center gap-3">
                    <span className="text-[#57554E]">Baseline</span>
                    <div className="h-3 bg-[#F0EFEA] rounded overflow-hidden">
                      <div
                        className="h-full bg-[#8D897E] rounded"
                        style={{ width: `${Math.min(100, (bar.baseVal / bar.max) * 100)}%` }}
                      />
                    </div>
                    <span className="text-right font-medium text-[#57554E]">
                      {bar.baseVal}{bar.unit}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Detailed breakdown metrics */}
          <div className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl p-5 sm:p-6">
            <h3 className="font-display text-lg font-bold text-[#1C1B18] mb-4">
              Side-by-side breakdown
            </h3>
            <dl className="divide-y divide-[#ECE9E2] text-sm tabular-nums">
              {[
                { label: t.eval.colUnsold, fm: `${activeResult.freshmatch.unsoldKg} kg`, base: `${activeResult.baseline.unsoldKg} kg` },
                { label: 'Active unsold kg', fm: `${activeResult.freshmatch.unsoldActiveKg} kg`, base: `${activeResult.baseline.unsoldActiveKg} kg` },
                { label: t.eval.colStaleHeld, fm: `${activeResult.freshmatch.staleHeldKg} kg`, base: `${activeResult.baseline.staleHeldKg} kg` },
                { label: t.eval.colAvgDist, fm: `${activeResult.freshmatch.avgDistanceKm} km`, base: `${activeResult.baseline.avgDistanceKm} km` },
                { label: t.eval.colSavings, fm: `₹${activeResult.freshmatch.avgPriceSavingsPerKg}/kg`, base: `₹${activeResult.baseline.avgPriceSavingsPerKg}/kg` },
                { label: t.eval.colPartial, fm: String(activeResult.freshmatch.partialMatchesCount), base: String(activeResult.baseline.partialMatchesCount) },
                { label: 'Avg time to pickup slot', fm: `${activeResult.freshmatch.estPickupWaitMin} min`, base: `${activeResult.baseline.estPickupWaitMin} min` },
                { label: t.eval.colComputeMs, fm: `${activeResult.freshmatch.computeTimeMs.toFixed(3)} ms`, base: `${activeResult.baseline.computeTimeMs.toFixed(3)} ms` },
              ].map((row) => (
                <div key={row.label} className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-[#57554E]">{row.label}</dt>
                  <dd className="whitespace-nowrap">
                    <strong className="text-[#1C1B18]">{row.fm}</strong>
                    <span className="text-[#57554E] ml-2">vs {row.base}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Inspect allocations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[
            { title: `${t.eval.freshmatchLabel} · ${t.eval.inspectTitle}`, list: activeResult.freshmatchMatches },
            { title: `${t.eval.baselineLabel} · ${t.eval.inspectTitle}`, list: activeResult.baselineMatches },
          ].map((col) => (
            <div key={col.title} className="bg-[#FFFFFF] border border-[#E2DFD7] rounded-2xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#ECE9E2] bg-[#FAF9F6] font-display text-sm font-bold text-[#1C1B18]">
                {col.title} ({col.list.length})
              </div>
              <div className="divide-y divide-[#ECE9E2] text-sm">
                {col.list.map((m) => (
                  <div key={m.id} className="px-5 py-3 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1C1B18]">
                        {m.farmerName} → {m.buyerName}
                      </span>
                      <span className="font-bold text-[#1C1B18] tabular-nums">{m.quantityKg} kg</span>
                    </div>
                    <p className="text-xs text-[#57554E] tabular-nums">
                      Score {m.score} · {m.reason[language]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
