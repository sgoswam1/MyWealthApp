import { useMemo, useState } from "react";
import { Plus, Award } from "lucide-react";
import PageHeader from "../components/PageHeader";
import KpiCard from "../components/KpiCard";
import ChartCard from "../components/ChartCard";
import AssetCard from "../components/AssetCard";
import {
  NetWorthTrendChart, MonthlyDeltaChart, WealthCompositionChart,
  AllocationPieChart, ExpensePieChart, SavingsRateTrendChart,
  ExpenseTrendChart, InsuranceBarChart, InvestedVsCurrentChart,
  AssetMoversChart, MiniSparkline,
} from "../components/charts/charts";
import {
  ASSET_FIELDS, totalAssets, netWorth, mfProfit, stocksProfit,
  monthlyExpenseTotal, savingsRate, fmtL, fmtCompactL, fmtRs, fmtPct, n,
} from "../lib/calc";
import { assetReturn } from "../lib/xirr";
import { sortMonthsAsc } from "../lib/months";

const TIMEFRAMES = [
  { key: "3m", label: "3M", count: 3 },
  { key: "6m", label: "6M", count: 6 },
  { key: "1y", label: "1Y", count: 12 },
  { key: "all", label: "All", count: null },
];

export default function Dashboard({ state, onNavigate }) {
  const { monthly, expenseFixed, expenseMonthly, insurance } = state;
  const [range, setRange] = useState("all");
  const [trendMode, setTrendMode] = useState("netWorth"); // "netWorth" | "assetsDebt"

  // Always compute chronologically ascending (oldest -> newest)
  const orderedMonthly = useMemo(() => sortMonthsAsc(monthly), [monthly]);
  const orderedExpenses = useMemo(() => sortMonthsAsc(expenseMonthly), [expenseMonthly]);

  const allRows = useMemo(
    () =>
      orderedMonthly.map((r, idx) => {
        const assets = totalAssets(r);
        const net = netWorth(r);
        const prevNet = idx > 0 ? netWorth(orderedMonthly[idx - 1]) : null;
        const delta = prevNet !== null ? net - prevNet : null;
        const deltaPct = prevNet !== null && prevNet !== 0 ? delta / Math.abs(prevNet) : null;
        return { ...r, assets, net, delta, deltaPct };
      }),
    [orderedMonthly]
  );

  // Sliced view based on selected timeframe
  const activeTimeframe = TIMEFRAMES.find((t) => t.key === range) || TIMEFRAMES[3];
  const visibleRows = useMemo(() => {
    if (!activeTimeframe.count || allRows.length <= activeTimeframe.count) return allRows;
    return allRows.slice(allRows.length - activeTimeframe.count);
  }, [allRows, activeTimeframe]);

  const visibleExpenses = useMemo(() => {
    const allowedMonths = new Set(visibleRows.map((r) => r.month));
    const filtered = orderedExpenses.filter((e) => allowedMonths.has(e.month));
    return filtered.length ? filtered : orderedExpenses;
  }, [orderedExpenses, visibleRows]);

  const assetMovers = useMemo(() => {
    if (visibleRows.length < 2) return [];
    const first = visibleRows[0];
    const last = visibleRows[visibleRows.length - 1];
    return ASSET_FIELDS
      .map((f) => {
        const startVal = n(first[f.key]);
        const endVal = n(last[f.key]);
        const delta = endVal - startVal;
        const pct = startVal > 0 ? delta / startVal : null;
        return { name: f.label, startVal, endVal, delta, pct };
      })
      .filter((d) => Math.abs(d.delta) > 0.001)
      .sort((a, b) => b.delta - a.delta);
  }, [visibleRows]);

  if (!allRows.length) {
    return (
      <div>
        <PageHeader
          eyebrow="Personal wealth"
          title="The Ledger"
          description="Track your net worth, investments, expenses, and insurance in one place."
        />
        <div className="surface-card rounded-xl p-10 text-center">
          <p className="text-sm text-ink-muted mb-4">
            No monthly snapshots logged yet. Add your first month in Tracker to populate your dashboard.
          </p>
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

  const latest = allRows[allRows.length - 1];
  const prev = allRows[allRows.length - 2];
  const periodStart = visibleRows[0];
  const periodChange = visibleRows.length > 1 ? latest.net - periodStart.net : null;
  const periodChangePct =
    periodChange !== null && periodStart.net !== 0
      ? periodChange / Math.abs(periodStart.net)
      : null;

  const momChange = prev ? latest.net - prev.net : null;
  const momChangePct = prev && prev.net !== 0 ? momChange / Math.abs(prev.net) : null;

  const deltasInRange = visibleRows
    .map((r) => r.delta)
    .filter((d) => d !== null && d !== undefined);
  const avgMonthlyDelta = deltasInRange.length
    ? deltasInRange.reduce((s, d) => s + d, 0) / deltasInRange.length
    : null;

  const latestExpenseRec = orderedExpenses.find((e) => e.month === latest.month);
  const latestExpenseTotalRs = monthlyExpenseTotal(latestExpenseRec, expenseFixed);
  const latestSavingsRate = savingsRate(latest, latestExpenseTotalRs);

  // Holdings breakdown
  const liquidHoldings = n(latest.mf) + n(latest.stocks) + n(latest.bankFd) + n(latest.emergencyFund) + n(latest.backupSalary);
  const cashReserves = n(latest.bankFd) + n(latest.emergencyFund) + n(latest.backupSalary);
  const propertyHoldings = n(latest.propertyTracked) + n(latest.propertyOther);
  const lockedHoldings = n(latest.ppf) + n(latest.epf);
  const liquidShare = latest.assets > 0 ? liquidHoldings / latest.assets : null;
  const debtRatio = latest.assets > 0 ? n(latest.loanOutstanding) / latest.assets : null;
  const emergencyRunwayMonths = latestExpenseTotalRs > 0 ? (cashReserves * 100000) / latestExpenseTotalRs : null;

  // Trend datasets (timeframe-filtered)
  const netWorthTrend = visibleRows.map((r) => ({
    month: r.month,
    netWorth: r.net,
    assets: r.assets,
    loan: n(r.loanOutstanding),
    delta: r.delta,
    deltaPct: r.deltaPct,
  }));

  const compositionTrend = visibleRows.map((r) => ({
    month: r.month,
    equity: n(r.mf) + n(r.stocks),
    property: n(r.propertyTracked) + n(r.propertyOther),
    stable: n(r.ppf) + n(r.epf) + n(r.bankFd) + n(r.emergencyFund) + n(r.backupSalary),
  }));

  const allocation = ASSET_FIELDS
    .map((f) => ({ name: f.label, value: n(latest[f.key]) }))
    .filter((d) => d.value > 0);

  const amortized = expenseFixed.reduce((s, i) => s + n(i.annualAmount), 0) / 12;
  const expenseSplit = latestExpenseRec
    ? [
        { name: "Rent", value: n(latestExpenseRec.rent) },
        { name: "EMI", value: n(latestExpenseRec.emi) },
        { name: "Groceries + Travel + Other", value: n(latestExpenseRec.groceries) },
        { name: "Amortised annual", value: amortized },
      ].filter((d) => d.value > 0)
    : [];

  const savingsRateTrend = visibleRows.map((r) => {
    const expRec = orderedExpenses.find((e) => e.month === r.month);
    const expTotal = monthlyExpenseTotal(expRec, expenseFixed);
    return { month: r.month, rate: savingsRate(r, expTotal) };
  });

  const expenseTrend = visibleExpenses.map((e) => ({
    month: e.month,
    rent: n(e.rent),
    emi: n(e.emi),
    groceries: n(e.groceries),
    amortized: e.rent || e.emi || e.groceries ? amortized : 0,
    total: monthlyExpenseTotal(e, expenseFixed),
  }));

  const mfTrend = visibleRows.map((r) => ({ month: r.month, invested: r.mfInvested, current: n(r.mf) }));
  const stocksTrend = visibleRows.map((r) => ({ month: r.month, invested: r.stocksInvested, current: n(r.stocks) }));

  const mfProfitVal = mfProfit(latest);
  const stocksProfitVal = stocksProfit(latest);
  const mfReturnInfo = assetReturn(orderedMonthly, "mfInvested", "mf");
  const stocksReturnInfo = assetReturn(orderedMonthly, "stocksInvested", "stocks");

  const insuranceData = insurance.map((p) => ({ name: p.type, value: n(p.sumAssured) }));
  const insuranceTotal = insuranceData.reduce((s, d) => s + d.value, 0);

  const portfolioCurrent = n(latest.mf) + n(latest.stocks);
  const portfolioInvested = n(latest.mfInvested) + n(latest.stocksInvested);
  const portfolioProfit = (mfProfitVal ?? 0) + (stocksProfitVal ?? 0);
  const portfolioReturnPct = portfolioInvested > 0 ? portfolioProfit / portfolioInvested : null;
  const portfolioSplit = [
    { name: "Mutual Funds", value: n(latest.mf) },
    { name: "Stocks", value: n(latest.stocks) },
  ].filter((d) => d.value > 0);

  const liquiditySplit = [
    { name: "Liquid", value: liquidHoldings },
    { name: "Property", value: propertyHoldings },
    { name: "Locked (PPF/EPF)", value: lockedHoldings },
  ].filter((d) => d.value > 0);

  const MILESTONE_STEP = 25;
  const milestone =
    prev && Math.floor(prev.net / MILESTONE_STEP) < Math.floor(latest.net / MILESTONE_STEP)
      ? Math.floor(latest.net / MILESTONE_STEP) * MILESTONE_STEP
      : null;

  const topAlloc = allocation.length ? [...allocation].sort((a, b) => b.value - a.value)[0] : null;
  const allocTotal = allocation.reduce((s, d) => s + d.value, 0);
  const expenseSplitTotal = expenseSplit.reduce((s, d) => s + d.value, 0);
  const hasSavingsHistory = savingsRateTrend.some((d) => d.rate !== null);

  return (
    <div>
      <PageHeader
        eyebrow={`Latest snapshot \u00b7 ${latest.month}`}
        title="The Ledger"
        description="Overview of net worth, allocation, cash flow, and investment performance."
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Timeframe Selector */}
            <div
              className="flex items-center gap-0.5 p-1 rounded-lg border"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
              role="group"
              aria-label="Chart timeframe"
            >
              {TIMEFRAMES.map((t) => {
                const active = range === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setRange(t.key)}
                    className="px-2.5 py-1 text-xs font-mono-tab font-medium rounded-md transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--accent-soft)" : "transparent",
                      color: active ? "var(--accent)" : "var(--text-muted)",
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onNavigate?.("tracker")}
              className="btn-primary flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus size={15} strokeWidth={2.5} />
              Log month
            </button>
          </div>
        }
      />

      {milestone && (
        <div
          className="flex items-center gap-3 mb-6 rounded-xl px-4 py-3 border text-sm"
          style={{
            backgroundColor: "var(--accent-soft)",
            borderColor: "var(--accent-border)",
          }}
        >
          <Award size={17} className="text-accent shrink-0" />
          <span className="font-medium text-ink-primary">
            Milestone reached — net worth crossed <span className="font-mono-tab font-bold text-accent">{fmtCompactL(milestone)}</span> in {latest.month}.
          </span>
        </div>
      )}

      {/* Primary KPI Row (6 focused cards with sparklines & subtext) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5 mb-7">
        <KpiCard
          label="Net Worth"
          value={fmtCompactL(latest.net)}
          tone="brass"
          sub={
            periodChange !== null
              ? `${periodChange >= 0 ? "+" : ""}${fmtCompactL(periodChange)} (${activeTimeframe.label})`
              : undefined
          }
          subTone={periodChange === null ? "muted" : periodChange >= 0 ? "sage" : "rust"}
          summary={`Total assets (${fmtL(latest.assets)}) minus loan (${fmtL(n(latest.loanOutstanding))}) as of ${latest.month}. ${periodChangePct !== null ? `Moved ${fmtPct(periodChangePct)} since ${periodStart.month}.` : ""}`}
          sparkline={<MiniSparkline values={visibleRows.map((r) => r.net)} />}
        />
        <KpiCard
          label="Total Assets"
          value={fmtCompactL(latest.assets)}
          sub={liquidShare !== null ? `${fmtPct(liquidShare, 0)} liquid` : undefined}
          summary={`Property (${fmtCompactL(propertyHoldings)}), Liquid (${fmtCompactL(liquidHoldings)}), Locked PPF/EPF (${fmtCompactL(lockedHoldings)}).`}
          sparkline={<MiniSparkline values={visibleRows.map((r) => r.assets)} color="#38bdf8" />}
        />
        <KpiCard
          label="MoM Change"
          value={momChange === null ? "\u2014" : `${momChange >= 0 ? "+" : ""}${fmtCompactL(momChange)}`}
          tone={momChange === null ? "ink" : momChange >= 0 ? "sage" : "rust"}
          sub={
            momChangePct !== null
              ? `${momChangePct >= 0 ? "+" : ""}${fmtPct(momChangePct)} vs ${prev.month}`
              : avgMonthlyDelta !== null
              ? `Avg ${avgMonthlyDelta >= 0 ? "+" : ""}${fmtCompactL(avgMonthlyDelta)}/mo`
              : undefined
          }
          summary={
            prev
              ? `Net worth moved from ${fmtL(prev.net)} (${prev.month}) to ${fmtL(latest.net)} (${latest.month}). Average monthly move in ${activeTimeframe.label}: ${avgMonthlyDelta !== null ? fmtL(avgMonthlyDelta) : "\u2014"}.`
              : "Add another month in Tracker to see monthly change."
          }
        />
        <KpiCard
          label="Loan Outstanding"
          value={fmtCompactL(n(latest.loanOutstanding))}
          tone={n(latest.loanOutstanding) > 0 ? "rust" : "ink"}
          sub={debtRatio !== null ? `${fmtPct(debtRatio, 1)} of assets` : undefined}
          summary={`Remaining loan balance owed as of ${latest.month}. Debt-to-asset ratio is ${debtRatio !== null ? fmtPct(debtRatio, 1) : "\u2014"}.`}
        />
        <KpiCard
          label="Cash Runway"
          value={emergencyRunwayMonths === null ? "\u2014" : `${emergencyRunwayMonths.toFixed(1)} mo`}
          tone={emergencyRunwayMonths === null ? "ink" : emergencyRunwayMonths >= 6 ? "sage" : emergencyRunwayMonths >= 3 ? "brass" : "rust"}
          sub={latestExpenseTotalRs > 0 ? `${fmtCompactL(cashReserves)} reserve` : "Log expenses"}
          summary="How many months Bank FD + Emergency Fund + Backup Salary cover your latest monthly expense total. Target is typically 6+ months."
        />
        <KpiCard
          label="Savings Rate"
          value={fmtPct(latestSavingsRate)}
          tone={latestSavingsRate === null ? "ink" : latestSavingsRate >= 0.2 ? "sage" : "brass"}
          sub={latestSavingsRate === null ? "Add salary in Tracker" : "Target 20%+"}
          summary={
            latestSavingsRate === null
              ? "Add Salary Income (and Other Inflow) in Tracker to calculate savings rate."
              : `Saved ${fmtPct(latestSavingsRate)} of ${fmtL(n(latest.salaryIncome) + n(latest.otherInflow))} inflow after ${fmtRs(latestExpenseTotalRs)} of expenses.`
          }
        />
      </div>

      {/* Row 1: Net Worth Trajectory (with view toggle) + Current Allocation Split Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <ChartCard
          title={trendMode === "netWorth" ? "Net worth trend" : "Assets vs debt"}
          className="lg:col-span-2"
          height={290}
          summary={
            trendMode === "netWorth"
              ? `Net worth progression from ${visibleRows[0].month} to ${latest.month} (${visibleRows.length} month${visibleRows.length === 1 ? "" : "s"}). Hover any point for the monthly change.`
              : "Compares total gross assets, outstanding loans, and net worth side by side."
          }
          action={
            <div
              className="flex items-center gap-0.5 p-0.5 rounded-md border"
              style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-subtle)" }}
            >
              {[
                { key: "netWorth", label: "Net Worth" },
                { key: "assetsDebt", label: "Assets & Debt" },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setTrendMode(m.key)}
                  className="px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: trendMode === m.key ? "var(--bg-surface-2)" : "transparent",
                    color: trendMode === m.key ? "var(--text-primary)" : "var(--text-muted)",
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          }
        >
          <NetWorthTrendChart data={netWorthTrend} mode={trendMode} />
        </ChartCard>

        <ChartCard
          title="Current allocation"
          note={latest.month}
          height={290}
          summary={
            topAlloc
              ? `${topAlloc.name} is your largest holding at ${fmtCompactL(topAlloc.value)} (${fmtPct(topAlloc.value / allocTotal, 0)} of assets). Hover any slice or row to highlight.`
              : "Add asset values in Tracker to see this breakdown."
          }
        >
          <AllocationPieChart data={allocation} />
        </ChartCard>
      </div>

      {/* Row 2 (NEW!): Monthly Net Worth Change + Wealth Composition Over Time */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <ChartCard
          title="Monthly net worth change"
          note={avgMonthlyDelta !== null ? `Avg ${avgMonthlyDelta >= 0 ? "+" : ""}${fmtCompactL(avgMonthlyDelta)}/mo` : "Rs Lakhs"}
          height={255}
          summary="Month-over-month gain or dip in Net Worth. Green bars mark positive months, rose bars mark dips. The dashed line is the average monthly change for the selected timeframe."
        >
          <MonthlyDeltaChart data={netWorthTrend} average={avgMonthlyDelta} />
        </ChartCard>

        <ChartCard
          title="Wealth composition"
          note="Equity · Property · Fixed"
          height={255}
          summary="Shows how your gross wealth is split across Equity (Mutual Funds + Stocks), Property, and Fixed & Locked assets (PPF, EPF, Bank FD, Emergency Fund, Backup Salary) over time."
        >
          <WealthCompositionChart data={compositionTrend} />
        </ChartCard>
      </div>

      {/* Row 3 (NEW!): Asset Movers + Liquid vs Property */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        <ChartCard
          title={`Asset movers (${visibleRows[0].month} → ${latest.month})`}
          note="Net change"
          height={255}
          summary="Ranks each asset category by its rupee change over the selected timeframe so you can immediately see what drove your net worth movement."
        >
          <AssetMoversChart data={assetMovers} />
        </ChartCard>

        <AssetCard
          title="Liquidity breakdown"
          month={latest.month}
          stats={[
            { label: "Liquid Holdings", value: fmtCompactL(liquidHoldings), toneClass: "text-sage" },
            { label: "Property", value: fmtCompactL(propertyHoldings), toneClass: "text-brass" },
            { label: "Locked (PPF/EPF)", value: fmtCompactL(lockedHoldings) },
            { label: "Liquid Share", value: fmtPct(liquidShare) },
          ]}
          summary="Liquid Holdings = Mutual Funds + Stocks + Bank FD + Emergency Fund + Backup Salary. PPF/EPF and Property are shown separately."
        >
          <AllocationPieChart data={liquiditySplit} />
        </AssetCard>
      </div>

      {/* Row 4: Expenses & Savings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <ChartCard
          title="Latest month expenses"
          note={latest.month}
          height={250}
          summary={
            expenseSplit.length
              ? `Total logged spend for ${latest.month}: ${fmtRs(expenseSplitTotal)}.`
              : "Log Rent, EMI, or Groceries in Expenses to see this split."
          }
        >
          <ExpensePieChart data={expenseSplit} />
        </ChartCard>
        <ChartCard
          title="Monthly expenses trend"
          note="Stacked breakdown"
          height={250}
          summary="Total monthly spend broken into Rent, EMI, Groceries/Other, and amortised annual costs. The dashed line shows average monthly spend."
        >
          <ExpenseTrendChart data={expenseTrend} />
        </ChartCard>
        <ChartCard
          title="Savings rate trend"
          note="% of inflow saved"
          height={250}
          summary={
            hasSavingsHistory
              ? "Tracks the share of income saved each month compared against a 20% benchmark line."
              : "Add Salary Income for any month in Tracker to start this trend."
          }
        >
          <SavingsRateTrendChart data={savingsRateTrend} />
        </ChartCard>
      </div>

      {/* Row 5: Combined Portfolio */}
      <div className="mb-5">
        <AssetCard
          title="Equity portfolio: MF + Stocks"
          month={latest.month}
          stats={[
            { label: "Current", value: fmtCompactL(portfolioCurrent) },
            { label: "Invested", value: fmtCompactL(portfolioInvested) },
            { label: "Unrealised Profit", value: `${portfolioProfit >= 0 ? "+" : ""}${fmtCompactL(portfolioProfit)}`, toneClass: portfolioProfit >= 0 ? "text-sage" : "text-rust" },
            { label: "Blended Return", value: fmtPct(portfolioReturnPct), toneClass: portfolioReturnPct >= 0 ? "text-sage" : "text-rust" },
          ]}
          summary={`Combined Mutual Funds and Stocks: ${fmtL(portfolioCurrent)} current on ${fmtL(portfolioInvested)} invested as of ${latest.month}.`}
        >
          <AllocationPieChart data={portfolioSplit} />
        </AssetCard>
      </div>

      {/* Row 6: Mutual Funds, Stocks & Insurance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <AssetCard
          title="Mutual Funds"
          month={latest.month}
          stats={[
            { label: "Current", value: fmtCompactL(n(latest.mf)) },
            { label: "Invested", value: fmtCompactL(n(latest.mfInvested)) },
            { label: "Profit", value: mfProfitVal === null ? "\u2014" : `${mfProfitVal >= 0 ? "+" : ""}${fmtCompactL(mfProfitVal)}`, toneClass: mfProfitVal >= 0 ? "text-sage" : "text-rust" },
            { label: mfReturnInfo.method === "xirr" ? "XIRR" : "Return", value: fmtPct(mfReturnInfo.value), toneClass: mfReturnInfo.value >= 0 ? "text-sage" : "text-rust" },
          ]}
          summary={
            latest.mfInvested
              ? `${fmtL(n(latest.mf))} current on ${fmtL(n(latest.mfInvested))} invested (${fmtPct(mfReturnInfo.value)} ${mfReturnInfo.method === "xirr" ? "XIRR" : "return"}).`
              : "Add MF Invested in Tracker to calculate profit and return."
          }
        >
          <InvestedVsCurrentChart data={mfTrend} />
        </AssetCard>

        <AssetCard
          title="Stocks"
          month={latest.month}
          stats={[
            { label: "Current", value: fmtCompactL(n(latest.stocks)) },
            { label: "Invested", value: fmtCompactL(n(latest.stocksInvested)) },
            { label: "Profit", value: stocksProfitVal === null ? "\u2014" : `${stocksProfitVal >= 0 ? "+" : ""}${fmtCompactL(stocksProfitVal)}`, toneClass: stocksProfitVal >= 0 ? "text-sage" : "text-rust" },
            { label: stocksReturnInfo.method === "xirr" ? "XIRR" : "Return", value: fmtPct(stocksReturnInfo.value), toneClass: stocksReturnInfo.value >= 0 ? "text-sage" : "text-rust" },
          ]}
          summary={
            latest.stocksInvested
              ? `${fmtL(n(latest.stocks))} current on ${fmtL(n(latest.stocksInvested))} invested (${fmtPct(stocksReturnInfo.value)} ${stocksReturnInfo.method === "xirr" ? "XIRR" : "return"}).`
              : "Add Stocks Invested in Tracker to calculate profit and return."
          }
        >
          <InvestedVsCurrentChart data={stocksTrend} />
        </AssetCard>

        <ChartCard
          title="Insurance coverage"
          note="Sum assured"
          height={290}
          summary={`Total sum assured across ${insurance.length} polic${insurance.length === 1 ? "y" : "ies"}: ${fmtRs(insuranceTotal)}.`}
        >
          <InsuranceBarChart data={insuranceData} />
        </ChartCard>
      </div>
    </div>
  );
}
