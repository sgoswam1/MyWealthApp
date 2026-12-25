import { useMemo } from "react";
import { Plus } from "lucide-react";
import PageHeader from "../components/PageHeader";
import InsightCard from "../components/InsightCard";
import ComparisonTable from "../components/ComparisonTable";
import { computeInsights } from "../lib/insights";
import { getMoMComparison, getYoYComparison } from "../lib/comparisons";
import { totalAssets, fmtL, fmtCompactL, fmtRs, fmtPct, n } from "../lib/calc";

function BenchmarkBar({ label, currentLabel, targetLabel, ratio, tone = "sage", hint }) {
  const clamped = ratio === null || Number.isNaN(ratio) ? 0 : Math.max(0, Math.min(1, ratio));
  const barColor =
    tone === "sage"
      ? "#10b981"
      : tone === "rust"
      ? "#f43f5e"
      : tone === "brass"
      ? "#fbbf24"
      : "var(--text-muted)";

  const textTone =
    tone === "sage"
      ? "text-positive"
      : tone === "rust"
      ? "text-negative"
      : tone === "brass"
      ? "text-warning"
      : "text-ink-muted";

  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2 mb-1.5">
        <span className="text-xs font-medium text-ink-secondary truncate">{label}</span>
        <span className={`font-mono-tab text-xs font-semibold whitespace-nowrap ${textTone}`}>
          {currentLabel}
        </span>
      </div>
      <div
        className="h-2 rounded-full overflow-hidden"
        style={{ backgroundColor: "var(--bg-canvas)" }}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${Math.round(clamped * 100)}%`, backgroundColor: barColor }}
        />
      </div>
      <div className="flex items-center justify-between gap-2 mt-1 text-[11px] text-ink-muted">
        <span>{hint}</span>
        <span className="whitespace-nowrap">{targetLabel}</span>
      </div>
    </div>
  );
}

export default function Insights({ state, onNavigate }) {
  const ins = useMemo(() => computeInsights(state), [state]);
  const mom = useMemo(
    () => getMoMComparison(state.monthly, state.expenseMonthly, state.expenseFixed),
    [state.monthly, state.expenseMonthly, state.expenseFixed]
  );
  const yoy = useMemo(
    () => getYoYComparison(state.monthly, state.expenseMonthly, state.expenseFixed),
    [state.monthly, state.expenseMonthly, state.expenseFixed]
  );

  if (!ins) {
    return (
      <div>
        <PageHeader
          eyebrow="Read on the numbers"
          title="Insights"
          description="Plain-language analysis built automatically from your Tracker, Expenses, and Insurance data."
        />
        <div className="surface-card rounded-xl p-10 text-center">
          <p className="text-sm text-ink-muted mb-4">Add at least one month in Tracker to generate insights.</p>
          <button
            type="button"
            onClick={() => onNavigate?.("tracker")}
            className="btn-primary inline-flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg cursor-pointer"
          >
            <Plus size={15} />
            Go to Tracker
          </button>
        </div>
      </div>
    );
  }

  const {
    latest, monthsTracked, property, growthPct, stablePct,
    efMonths, expenseTotalRs, totalChange, pctChange, avgMonthlyChange,
    emi, monthsToPayoff, mfRet, stRet, mfRetMethod, stRetMethod, totalSumAssured, coverageMultiple,
    hasIncome, savingsRatePct,
  } = ins;

  const grossAssets = totalAssets(latest);
  const debtRatio = grossAssets > 0 ? n(latest.loanOutstanding) / grossAssets : null;

  const mixTone = growthPct !== null && growthPct > 0.75 ? "rust" : "sage";
  const efTone = efMonths === null ? "ink" : efMonths >= 6 ? "sage" : efMonths >= 3 ? "brass" : "rust";
  const growthTone = totalChange >= 0 ? "sage" : "rust";
  const perfLeader = mfRet !== null && stRet !== null ? (mfRet >= stRet ? "Mutual Funds" : "Stocks") : null;
  const coverageTone = coverageMultiple === null ? "ink" : coverageMultiple >= 10 ? "sage" : coverageMultiple >= 5 ? "brass" : "rust";
  const debtTone = debtRatio === null ? "ink" : debtRatio <= 0.1 ? "sage" : debtRatio <= 0.25 ? "brass" : "rust";
  const savingsTone = !hasIncome ? "ink" : savingsRatePct >= 0.2 ? "sage" : savingsRatePct >= 0.1 ? "brass" : "rust";

  return (
    <div>
      <PageHeader
        eyebrow={`Analysis as of ${latest.month}`}
        title="Insights"
        description="Calculated ratios, benchmarks, and period comparisons built from your logged data."
      />

      {/* Financial Health Benchmarks */}
      <div className="surface-card rounded-xl p-5 mb-7">
        <div className="flex items-baseline justify-between gap-2 mb-4 flex-wrap">
          <h2 className="font-display font-semibold text-base text-ink-primary">
            Benchmark checkpoints
          </h2>
          <span className="text-xs text-ink-muted">
            Common reference points, not advice
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <BenchmarkBar
            label="Emergency runway"
            currentLabel={efMonths === null ? "\u2014" : `${efMonths.toFixed(1)} mo`}
            targetLabel="Target: 6 mo"
            ratio={efMonths === null ? 0 : efMonths / 6}
            tone={efTone}
            hint={efMonths === null ? "Log expenses" : efMonths >= 6 ? "On track" : "Building"}
          />
          <BenchmarkBar
            label="Debt-to-asset ratio"
            currentLabel={debtRatio === null ? "\u2014" : fmtPct(debtRatio, 1)}
            targetLabel="Lower is better"
            ratio={debtRatio === null ? 0 : debtRatio / 0.5}
            tone={debtTone}
            hint={debtRatio === null ? "No assets" : `${fmtCompactL(n(latest.loanOutstanding))} loan`}
          />
          <BenchmarkBar
            label="Insurance coverage"
            currentLabel={coverageMultiple === null ? "\u2014" : `${coverageMultiple.toFixed(1)}\u00d7`}
            targetLabel="Ref: 10\u00d7 annual exp."
            ratio={coverageMultiple === null ? 0 : coverageMultiple / 10}
            tone={coverageTone}
            hint={coverageMultiple === null ? "Log expenses" : coverageMultiple >= 10 ? "Covered" : "Below 10\u00d7"}
          />
          <BenchmarkBar
            label="Savings rate"
            currentLabel={hasIncome ? fmtPct(savingsRatePct) : "\u2014"}
            targetLabel="Ref: 20%"
            ratio={hasIncome ? savingsRatePct / 0.2 : 0}
            tone={savingsTone}
            hint={hasIncome ? (savingsRatePct >= 0.2 ? "Strong" : "Under 20%") : "Add salary"}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <InsightCard
          eyebrow="Portfolio mix"
          headline={growthPct === null ? "\u2014" : `${Math.round(growthPct * 100)}% growth`}
          tone={mixTone}
          body={
            growthPct === null
              ? "Add Mutual Funds, Stocks, or stable assets (PPF/EPF/FD) to see your growth-vs-stable split."
              : `Of your investable assets (excluding property), ${fmtPct(growthPct, 0)} sits in Mutual Funds + Stocks and ${fmtPct(stablePct, 0)} in PPF, EPF, FD, Emergency Fund, and Backup Salary. Property adds ${fmtL(property)}.`
          }
          footnote={growthPct !== null && growthPct > 0.75 ? "A high growth-asset share means more volatility if markets fall." : undefined}
        />

        <InsightCard
          eyebrow="Emergency fund coverage"
          headline={efMonths === null ? "\u2014" : `${efMonths.toFixed(1)} months`}
          tone={efTone}
          body={
            efMonths === null
              ? "Log a monthly expense figure to see how many months your liquid reserves (Bank FD + Emergency Fund + Backup Salary) would cover."
              : `Your Bank FD, Emergency Fund, and Backup Salary cover about ${efMonths.toFixed(1)} months of your ${fmtRs(expenseTotalRs)}/month expenses.`
          }
          footnote={efMonths !== null && efMonths < 6 ? "A common rule of thumb is 6+ months of expenses in reserve." : undefined}
        />

        <InsightCard
          eyebrow="Net worth growth"
          headline={`${totalChange >= 0 ? "+" : ""}${fmtCompactL(totalChange)}`}
          tone={growthTone}
          body={
            monthsTracked === 0
              ? "Add another month to Tracker to start seeing a growth trend."
              : `Over ${monthsTracked} month${monthsTracked === 1 ? "" : "s"}, net worth moved ${fmtL(totalChange)} (${fmtPct(pctChange)}) — averaging ${fmtL(avgMonthlyChange)} per month.`
          }
        />

        <InsightCard
          eyebrow="Loan payoff estimate"
          headline={
            latest.loanOutstanding === 0
              ? "Debt free"
              : monthsToPayoff === null
              ? "\u2014"
              : `${monthsToPayoff} month${monthsToPayoff === 1 ? "" : "s"}`
          }
          tone="brass"
          body={
            latest.loanOutstanding === 0
              ? "No outstanding loan logged for this month."
              : monthsToPayoff === null
              ? `${fmtL(latest.loanOutstanding)} outstanding — log an EMI in Expenses to estimate payoff time.`
              : `At ${fmtRs(emi)}/month EMI against ${fmtL(latest.loanOutstanding)} outstanding, payoff is roughly ${monthsToPayoff} month${monthsToPayoff === 1 ? "" : "s"} (excluding interest changes).`
          }
        />

        <InsightCard
          eyebrow="MF vs Stocks performance"
          headline={mfRet === null && stRet === null ? "\u2014" : perfLeader ? `${perfLeader} ahead` : "Add both to compare"}
          tone="brass"
          body={
            mfRet === null && stRet === null
              ? "Add Invested Amounts for MF and Stocks in Tracker to compare returns."
              : `Mutual Funds: ${fmtPct(mfRet)}${mfRetMethod === "xirr" ? " (XIRR)" : mfRetMethod === "simple" ? " (simple)" : ""}. Stocks: ${fmtPct(stRet)}${stRetMethod === "xirr" ? " (XIRR)" : stRetMethod === "simple" ? " (simple)" : ""}.${perfLeader ? ` ${perfLeader} is currently ahead.` : ""}`
          }
          footnote={
            mfRetMethod === "simple" || stRetMethod === "simple"
              ? "XIRR needs Invested Amount logged across at least two months; showing simple return until then."
              : mfRetMethod === "xirr" || stRetMethod === "xirr"
              ? "XIRR accounts for the timing of each contribution."
              : undefined
          }
        />

        <InsightCard
          eyebrow="Insurance coverage"
          headline={coverageMultiple === null ? fmtRs(totalSumAssured) : `${coverageMultiple.toFixed(1)}\u00d7 expenses`}
          tone={coverageTone}
          body={
            coverageMultiple === null
              ? `Total sum assured: ${fmtRs(totalSumAssured)}. Log a monthly expense figure to express this as a multiple of annual expenses.`
              : `Total cover of ${fmtRs(totalSumAssured)} is about ${coverageMultiple.toFixed(1)}\u00d7 your current annual expenses.`
          }
          footnote="A common reference point some households use is 10–15× annual expenses."
        />

        <InsightCard
          eyebrow="Savings rate"
          headline={hasIncome ? fmtPct(savingsRatePct) : "No income logged"}
          tone={savingsTone}
          body={
            hasIncome
              ? `On ${fmtL(latest.salaryIncome ?? 0)} salary + ${fmtL(latest.otherInflow ?? 0)} other inflow, you saved ${fmtPct(savingsRatePct)} after expenses.`
              : "Add Salary Income (and Other Inflow) in Tracker to see your savings rate here and on the Dashboard."
          }
        />
      </div>

      <h2 className="font-display font-semibold text-lg text-ink-primary mt-10 mb-4">
        Comparisons
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ComparisonTable title="Month over month" data={mom} />
        <ComparisonTable
          title="Year over year"
          data={yoy}
          note={!yoy ? "Appears once you have a tracked month from the same calendar month a year earlier." : undefined}
        />
      </div>
    </div>
  );
}
