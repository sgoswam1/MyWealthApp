import { useMemo } from "react";
import PageHeader from "../components/PageHeader";
import InsightCard from "../components/InsightCard";
import ComparisonTable from "../components/ComparisonTable";
import { computeInsights } from "../lib/insights";
import { getMoMComparison, getYoYComparison } from "../lib/comparisons";
import { fmtL, fmtRs, fmtPct } from "../lib/calc";

export default function Insights({ state }) {
  const ins = useMemo(() => computeInsights(state), [state]);
  const mom = useMemo(
    () => getMoMComparison(state.monthly, state.expenseMonthly, state.expenseFixed),
    [state.monthly, state.expenseMonthly, state.expenseFixed]
  );
  const yoy = useMemo(
    () => getYoYComparison(state.monthly, state.expenseMonthly, state.expenseFixed),
    [state.monthly, state.expenseMonthly, state.expenseFixed]
  );

  const {
    latest, monthsTracked, growth, stable, property, growthPct, stablePct,
    efMonths, expenseTotalRs, totalChange, pctChange, avgMonthlyChange,
    emi, monthsToPayoff, mfRet, stRet, mfRetMethod, stRetMethod, totalSumAssured, coverageMultiple,
    hasIncome, savingsRatePct,
  } = ins;

  const mixTone = growthPct !== null && growthPct > 0.75 ? "rust" : "sage";
  const efTone = efMonths === null ? "ink" : efMonths >= 6 ? "sage" : efMonths >= 3 ? "brass" : "rust";
  const growthTone = totalChange >= 0 ? "sage" : "rust";
  const perfLeader = mfRet !== null && stRet !== null ? (mfRet >= stRet ? "Mutual Funds" : "Stocks") : null;
  const coverageTone = coverageMultiple === null ? "ink" : coverageMultiple >= 10 ? "sage" : coverageMultiple >= 5 ? "brass" : "rust";

  return (
    <div>
      <PageHeader
        eyebrow="Read on the numbers"
        title="Insights"
        description={`A plain-language read on your ${latest.month} position, built from what's already in Monthly Tracker, Expenses, and Insurance \u2014 no extra data entry needed.`}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <InsightCard
          eyebrow="Portfolio mix"
          headline={growthPct === null ? "\u2014" : `${Math.round(growthPct * 100)}% growth`}
          tone={mixTone}
          body={
            growthPct === null
              ? "Add Mutual Funds, Stocks, or stable assets (PPF/EPF/FD) to see your growth-vs-stable split."
              : `Of your investable assets (excluding property), ${fmtPct(growthPct, 0)} sits in Mutual Funds + Stocks and ${fmtPct(stablePct, 0)} in PPF/EPF/FD/Emergency Fund/Backup Salary. Property adds a further ${fmtL(property)} outside this split.`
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
              : `Your Bank FD, Emergency Fund, and Backup Salary together would cover about ${efMonths.toFixed(1)} months of your ${fmtRs(expenseTotalRs)}/month expenses.`
          }
          footnote={efMonths !== null && efMonths < 6 ? "A common rule of thumb is 6+ months of expenses in reserve." : undefined}
        />

        <InsightCard
          eyebrow="Net worth growth"
          headline={fmtL(totalChange)}
          tone={growthTone}
          body={
            monthsTracked === 0
              ? "Add another month to Monthly Tracker to start seeing a growth trend."
              : `Since you started tracking (${monthsTracked} month${monthsTracked === 1 ? "" : "s"} ago), net worth has moved ${fmtL(totalChange)} (${fmtPct(pctChange)}) \u2014 an average of ${fmtL(avgMonthlyChange)} a month.`
          }
        />

        <InsightCard
          eyebrow="Loan payoff estimate"
          headline={
            latest.loanOutstanding === 0
              ? "No loan"
              : monthsToPayoff === null
              ? "\u2014"
              : `${monthsToPayoff} month${monthsToPayoff === 1 ? "" : "s"}`
          }
          tone="brass"
          body={
            latest.loanOutstanding === 0
              ? "No outstanding loan logged for this month."
              : monthsToPayoff === null
              ? `${fmtL(latest.loanOutstanding)} outstanding \u2014 log an EMI amount in Expenses to estimate a payoff timeline.`
              : `At your current EMI of ${fmtRs(emi)}/month against ${fmtL(latest.loanOutstanding)} outstanding, the loan clears in roughly ${monthsToPayoff} month${monthsToPayoff === 1 ? "" : "s"} (all else equal).`
          }
        />

        <InsightCard
          eyebrow="MF vs Stocks performance"
          headline={mfRet === null && stRet === null ? "\u2014" : perfLeader ? `${perfLeader} ahead` : "Add both to compare"}
          tone="brass"
          body={
            mfRet === null && stRet === null
              ? "Add Invested Amounts for MF and Stocks in Monthly Tracker to compare returns."
              : `Mutual Funds: ${fmtPct(mfRet)}${mfRetMethod === "xirr" ? " (XIRR)" : mfRetMethod === "simple" ? " (simple)" : ""}. Stocks: ${fmtPct(stRet)}${stRetMethod === "xirr" ? " (XIRR)" : stRetMethod === "simple" ? " (simple)" : ""}.${perfLeader ? ` ${perfLeader} is outperforming the other.` : ""}`
          }
          footnote={
            mfRetMethod === "simple" || stRetMethod === "simple"
              ? "XIRR needs Invested Amount logged across at least two different months; showing a simple return until then."
              : (mfRetMethod === "xirr" || stRetMethod === "xirr")
              ? "XIRR accounts for when each contribution went in, not just the totals."
              : undefined
          }
        />

        <InsightCard
          eyebrow="Insurance coverage"
          headline={coverageMultiple === null ? fmtRs(totalSumAssured) : `${coverageMultiple.toFixed(1)}\u00d7 expenses`}
          tone={coverageTone}
          body={
            coverageMultiple === null
              ? `Total sum assured across policies: ${fmtRs(totalSumAssured)}. Log a monthly expense figure to see this as a multiple of annual expenses.`
              : `Total cover of ${fmtRs(totalSumAssured)} works out to about ${coverageMultiple.toFixed(1)}\u00d7 your current annual expenses.`
          }
          footnote={"A common (non-prescriptive) reference point some households use is 10–15× annual expenses or income."}
        />

        <InsightCard
          eyebrow="Savings rate"
          headline={hasIncome ? fmtPct(savingsRatePct) : "No income logged"}
          tone={hasIncome ? (savingsRatePct >= 0.2 ? "sage" : "brass") : "ink"}
          body={
            hasIncome
              ? `On ${fmtL(latest.salaryIncome ?? 0)} + ${fmtL(latest.otherInflow ?? 0)} of inflow this month, you saved ${fmtPct(savingsRatePct)} after expenses.`
              : "Add Salary Income (and Other Inflow, if any) in Monthly Tracker to see your savings rate here and on the Dashboard."
          }
        />
      </div>

      <h2 className="font-display font-bold text-xl text-[var(--color-ink)] flex items-center gap-2 mt-10 mb-4">
        <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] shadow-[0_0_8px_var(--glow-primary)]" />
        Comparisons
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ComparisonTable title="Month over month" data={mom} />
        <ComparisonTable
          title="Year over year"
          data={yoy}
          note={!yoy ? "Shows once you have a tracked month from the same calendar month a year earlier." : undefined}
        />
      </div>
    </div>
  );
}
