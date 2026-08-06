import { useMemo } from "react";
import { Sparkles } from "lucide-react";
import PageHeader from "../components/PageHeader";
import KpiCard from "../components/KpiCard";
import ChartCard from "../components/ChartCard";
import AssetCard from "../components/AssetCard";
import {
  NetWorthTrendChart, AllocationPieChart, ExpensePieChart,
  SavingsRateTrendChart, ExpenseTrendChart, InsuranceBarChart, InvestedVsCurrentChart,
} from "../components/charts/charts";
import {
  ASSET_FIELDS, totalAssets, netWorth, mfProfit, stocksProfit,
  monthlyExpenseTotal, savingsRate, fmtL, fmtRs, fmtPct, n,
} from "../lib/calc";
import { assetReturn } from "../lib/xirr";

export default function Dashboard({ state }) {
  const { monthly, expenseFixed, expenseMonthly, insurance } = state;

  const rows = useMemo(
    () => monthly.map((r) => ({ ...r, assets: totalAssets(r), net: netWorth(r) })),
    [monthly]
  );
  const latest = rows[rows.length - 1];
  const prev = rows[rows.length - 2];
  const momChange = prev ? latest.net - prev.net : null;

  const latestExpenseRec = expenseMonthly.find((e) => e.month === latest.month);
  const latestExpenseTotalRs = monthlyExpenseTotal(latestExpenseRec, expenseFixed);
  const latestSavingsRate = savingsRate(latest, latestExpenseTotalRs);

  const netWorthTrend = rows.map((r) => ({ month: r.month, netWorth: r.net }));

  const allocation = ASSET_FIELDS
    .map((f) => ({ name: f.label, value: n(latest[f.key]) }))
    .filter((d) => d.value !== 0);

  const amortized = expenseFixed.reduce((s, i) => s + n(i.annualAmount), 0) / 12;
  const expenseSplit = latestExpenseRec
    ? [
        { name: "Rent", value: n(latestExpenseRec.rent) },
        { name: "EMI", value: n(latestExpenseRec.emi) },
        { name: "Groceries + Travel + Other", value: n(latestExpenseRec.groceries) },
        { name: "Amortised annual (Car/Insurance/Education)", value: amortized },
      ].filter((d) => d.value > 0)
    : [];

  const savingsRateTrend = monthly.map((r) => {
    const expRec = expenseMonthly.find((e) => e.month === r.month);
    const expTotal = monthlyExpenseTotal(expRec, expenseFixed);
    return { month: r.month, rate: savingsRate(r, expTotal) };
  });

  const expenseTrend = expenseMonthly.map((e) => ({
    month: e.month,
    total: monthlyExpenseTotal(e, expenseFixed),
  }));

  const mfTrend = monthly.map((r) => ({ month: r.month, invested: r.mfInvested, current: n(r.mf) }));
  const stocksTrend = monthly.map((r) => ({ month: r.month, invested: r.stocksInvested, current: n(r.stocks) }));

  const mfProfitVal = mfProfit(latest);
  const stocksProfitVal = stocksProfit(latest);
  const mfReturnInfo = assetReturn(monthly, "mfInvested", "mf");
  const stocksReturnInfo = assetReturn(monthly, "stocksInvested", "stocks");
  const mfReturnPct = mfReturnInfo.value;
  const stocksReturnPct = stocksReturnInfo.value;

  const insuranceData = insurance.map((p) => ({ name: p.type, value: n(p.sumAssured) }));

  const portfolioCurrent = n(latest.mf) + n(latest.stocks);
  const portfolioInvested = n(latest.mfInvested) + n(latest.stocksInvested);
  const portfolioProfit = (mfProfitVal ?? 0) + (stocksProfitVal ?? 0);
  const portfolioReturnPct = portfolioInvested > 0 ? portfolioProfit / portfolioInvested : null;
  const portfolioSplit = [
    { name: "Mutual Funds", value: n(latest.mf) },
    { name: "Stocks", value: n(latest.stocks) },
  ].filter((d) => d.value > 0);

  const liquidHoldings = n(latest.mf) + n(latest.stocks) + n(latest.bankFd) + n(latest.emergencyFund) + n(latest.backupSalary);
  const propertyHoldings = n(latest.propertyTracked) + n(latest.propertyOther);
  const lockedHoldings = n(latest.ppf) + n(latest.epf);
  const liquidShare = latest.assets > 0 ? liquidHoldings / latest.assets : null;
  const liquiditySplit = [
    { name: "Liquid", value: liquidHoldings },
    { name: "Property", value: propertyHoldings },
    { name: "Locked (PPF/EPF)", value: lockedHoldings },
  ].filter((d) => d.value > 0);

  const MILESTONE_STEP = 25; // Rs Lakhs
  const milestone =
    prev && Math.floor(prev.net / MILESTONE_STEP) < Math.floor(latest.net / MILESTONE_STEP)
      ? Math.floor(latest.net / MILESTONE_STEP) * MILESTONE_STEP
      : null;

  const topAlloc = allocation.length ? [...allocation].sort((a, b) => b.value - a.value)[0] : null;
  const allocTotal = allocation.reduce((s, d) => s + d.value, 0);
  const expenseSplitTotal = expenseSplit.reduce((s, d) => s + d.value, 0);
  const hasSavingsHistory = savingsRateTrend.some((d) => d.rate !== null);
  const insuranceTotal = insuranceData.reduce((s, d) => s + d.value, 0);

  return (
    <div>
      <PageHeader
        eyebrow={`Latest month tracked \u2014 ${latest.month}`}
        title="The Ledger"
        description="A running account of what you own, what you owe, and where it's going. Update Monthly Tracker each month and every figure here follows."
      />

      {milestone && (
        <div className="flex items-center gap-3 mb-6 bg-emerald-500 rounded-2xl px-5 py-3.5 shadow-[0_0_25px_rgba(16,185,129,0.5)] border border-emerald-400/50">
          <Sparkles size={18} className="text-slate-950 shrink-0" strokeWidth={2.5} />
          <span className="text-sm font-body font-bold text-slate-950">
            {`Milestone reached \u2014 net worth crossed ${fmtL(milestone)} this month.`}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 mb-10">
        <KpiCard
          label="Net Worth"
          value={fmtL(latest.net)}
          tone="brass"
          summary={`Total assets (${fmtL(latest.assets)}) minus loan outstanding (${fmtL(n(latest.loanOutstanding))}), as of ${latest.month}.`}
        />
        <KpiCard
          label="Total Assets"
          value={fmtL(latest.assets)}
          summary="Everything you own added up: property, Mutual Funds, Stocks, PPF, EPF, Bank FD, Emergency Fund, and Backup Salary."
        />
        <KpiCard
          label="Loan Outstanding"
          value={fmtL(latest.loanOutstanding)}
          tone="rust"
          summary={`Remaining balance still owed as of ${latest.month}.`}
        />
        <KpiCard
          label="MoM Change"
          value={momChange === null ? "\u2014" : fmtL(momChange)}
          tone={momChange >= 0 ? "sage" : "rust"}
          summary={
            prev
              ? `Net worth moved from ${fmtL(prev.net)} to ${fmtL(latest.net)} versus ${prev.month}.`
              : "Add another month in Monthly Tracker to see how net worth is moving."
          }
        />
        <KpiCard
          label="Savings Rate"
          value={fmtPct(latestSavingsRate)}
          sub={latestSavingsRate === null ? "add salary income" : undefined}
          summary={
            latestSavingsRate === null
              ? "Add Salary Income (and Other Inflow, if any) in Monthly Tracker to see this."
              : `You saved ${fmtPct(latestSavingsRate)} of ${fmtL(n(latest.salaryIncome) + n(latest.otherInflow))} of inflow after ${fmtRs(latestExpenseTotalRs)} of expenses this month.`
          }
        />
      </div>

      <div className="mb-5">
        <AssetCard
          title="Liquid vs Property Holdings"
          month={latest.month}
          stats={[
            { label: "Liquid Holdings", value: fmtL(liquidHoldings), toneClass: "text-emerald-400" },
            { label: "Property Holdings", value: fmtL(propertyHoldings), toneClass: "text-[var(--color-primary)]" },
            { label: "Locked (PPF/EPF)", value: fmtL(lockedHoldings) },
            { label: "Liquid Share", value: fmtPct(liquidShare) },
          ]}
          summary={`Liquid Holdings = Mutual Funds + Stocks + Bank FD + Emergency Fund + Backup Salary \u2014 what you could realistically turn into cash within days or weeks. PPF/EPF are shown separately since they're locked until maturity, and Property is shown separately since it takes time to sell.`}
        >
          <AllocationPieChart data={liquiditySplit} />
        </AssetCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <ChartCard
          title="Net worth trend"
          note="Rs Lakhs"
          className="lg:col-span-2"
          summary={`Every month you've logged, from ${rows[0].month} to ${latest.month} \u2014 ${rows.length} data point${rows.length === 1 ? "" : "s"} in total.`}
        >
          <NetWorthTrendChart data={netWorthTrend} />
        </ChartCard>
        <ChartCard
          title="Current allocation"
          note={latest.month}
          summary={
            topAlloc
              ? `${topAlloc.name} is your largest holding at ${fmtL(topAlloc.value)}, about ${fmtPct(topAlloc.value / allocTotal, 0)} of tracked assets.`
              : "Add asset values in Monthly Tracker to see this breakdown."
          }
        >
          <AllocationPieChart data={allocation} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <ChartCard
          title="Latest month expenses"
          note={latest.month}
          summary={
            expenseSplit.length
              ? `Total logged spend for ${latest.month}: ${fmtRs(expenseSplitTotal)}.`
              : "Log Rent, EMI, or Groceries in Expenses to see this."
          }
        >
          <ExpensePieChart data={expenseSplit} />
        </ChartCard>
        <ChartCard
          title="Savings rate trend"
          note="% of inflow saved"
          summary={
            hasSavingsHistory
              ? "Tracks the share of income saved each month, wherever Salary Income is logged."
              : "Add Salary Income for any month in Monthly Tracker to start this trend."
          }
        >
          <SavingsRateTrendChart data={savingsRateTrend} />
        </ChartCard>
        <ChartCard
          title="Monthly expenses trend"
          note="Rs"
          summary="Total monthly spend, including Rent, EMI, Groceries, and amortised annual costs (Car Maintenance, Insurance, Education)."
        >
          <ExpenseTrendChart data={expenseTrend} />
        </ChartCard>
      </div>

      <div className="mb-5">
        <AssetCard
          title="Portfolio: MF + Stocks"
          month={latest.month}
          stats={[
            { label: "Current", value: fmtL(portfolioCurrent) },
            { label: "Invested", value: fmtL(portfolioInvested) },
            { label: "Profit", value: fmtL(portfolioProfit), toneClass: portfolioProfit >= 0 ? "text-emerald-400" : "text-rose-400" },
            { label: "Blended Return", value: fmtPct(portfolioReturnPct), toneClass: portfolioReturnPct >= 0 ? "text-emerald-400" : "text-rose-400" },
          ]}
          summary={`Combined view of Mutual Funds and Stocks: ${fmtL(portfolioCurrent)} current on ${fmtL(portfolioInvested)} invested, as of ${latest.month}.`}
        >
          <AllocationPieChart data={portfolioSplit} />
        </AssetCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <AssetCard
          title="Mutual Funds"
          month={latest.month}
          stats={[
            { label: "Current", value: fmtL(n(latest.mf)) },
            { label: "Invested", value: fmtL(n(latest.mfInvested)) },
            { label: "Profit", value: fmtL(mfProfitVal), toneClass: mfProfitVal >= 0 ? "text-emerald-400" : "text-rose-400" },
            { label: mfReturnInfo.method === "xirr" ? "XIRR" : "Return", value: fmtPct(mfReturnPct), toneClass: mfReturnPct >= 0 ? "text-emerald-400" : "text-rose-400" },
          ]}
          summary={
            latest.mfInvested
              ? `${fmtL(n(latest.mf))} current on ${fmtL(n(latest.mfInvested))} invested \u2014 ${fmtPct(mfReturnPct)} ${mfReturnInfo.method === "xirr" ? "XIRR" : "return"} as of ${latest.month}.`
              : "Add an MF Invested Amount in Monthly Tracker to see profit and return here."
          }
        >
          <InvestedVsCurrentChart data={mfTrend} />
        </AssetCard>

        <AssetCard
          title="Stocks"
          month={latest.month}
          stats={[
            { label: "Current", value: fmtL(n(latest.stocks)) },
            { label: "Invested", value: fmtL(n(latest.stocksInvested)) },
            { label: "Profit", value: fmtL(stocksProfitVal), toneClass: stocksProfitVal >= 0 ? "text-emerald-400" : "text-rose-400" },
            { label: stocksReturnInfo.method === "xirr" ? "XIRR" : "Return", value: fmtPct(stocksReturnPct), toneClass: stocksReturnPct >= 0 ? "text-emerald-400" : "text-rose-400" },
          ]}
          summary={
            latest.stocksInvested
              ? `${fmtL(n(latest.stocks))} current on ${fmtL(n(latest.stocksInvested))} invested \u2014 ${fmtPct(stocksReturnPct)} ${stocksReturnInfo.method === "xirr" ? "XIRR" : "return"} as of ${latest.month}.`
              : "Add a Stocks Invested Amount in Monthly Tracker to see profit and return here."
          }
        >
          <InvestedVsCurrentChart data={stocksTrend} />
        </AssetCard>

        <ChartCard
          title="Insurance coverage"
          note="Sum assured"
          summary={`Total sum assured across ${insurance.length} polic${insurance.length === 1 ? "y" : "ies"}: ${fmtRs(insuranceTotal)}.`}
        >
          <InsuranceBarChart data={insuranceData} />
        </ChartCard>
      </div>
    </div>
  );
}
