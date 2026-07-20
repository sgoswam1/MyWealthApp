import { useMemo } from "react";
import PageHeader from "../components/PageHeader";
import KpiCard from "../components/KpiCard";
import ChartCard from "../components/ChartCard";
import {
  NetWorthTrendChart, AllocationPieChart, ExpensePieChart,
  SavingsRateTrendChart, ExpenseTrendChart, InvestedProfitBarChart, InsuranceBarChart,
} from "../components/charts/charts";
import {
  ASSET_FIELDS, totalAssets, netWorth, mfProfit, stocksProfit,
  monthlyExpenseTotal, savingsRate, fmtL, fmtRs, fmtPct, n,
} from "../lib/calc";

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

  const investedProfit = [
    { name: "Mutual Funds", invested: n(latest.mfInvested), profit: mfProfit(latest) ?? 0 },
    { name: "Stocks", invested: n(latest.stocksInvested), profit: stocksProfit(latest) ?? 0 },
  ];

  const insuranceData = insurance.map((p) => ({ name: p.type, value: n(p.sumAssured) }));

  return (
    <div>
      <PageHeader
        eyebrow={`Latest month tracked \u2014 ${latest.month}`}
        title="The Ledger"
        description="A running account of what you own, what you owe, and where it's going. Update Monthly Tracker each month and every figure here follows."
      />

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
        <KpiCard label="Net Worth" value={fmtL(latest.net)} tone="brass" />
        <KpiCard label="Total Assets" value={fmtL(latest.assets)} />
        <KpiCard label="Loan Outstanding" value={fmtL(latest.loanOutstanding)} tone="rust" />
        <KpiCard
          label="MoM Change"
          value={momChange === null ? "\u2014" : fmtL(momChange)}
          tone={momChange >= 0 ? "sage" : "rust"}
        />
        <KpiCard
          label="Savings Rate"
          value={fmtPct(latestSavingsRate)}
          sub={latestSavingsRate === null ? "add salary income" : undefined}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <ChartCard title="Net worth trend" note="Rs Lakhs" className="lg:col-span-2">
          <NetWorthTrendChart data={netWorthTrend} />
        </ChartCard>
        <ChartCard title="Current allocation" note={latest.month}>
          <AllocationPieChart data={allocation} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        <ChartCard title="Latest month expenses" note={latest.month}>
          <ExpensePieChart data={expenseSplit} />
        </ChartCard>
        <ChartCard title="Savings rate trend" note="% of inflow saved">
          <SavingsRateTrendChart data={savingsRateTrend} />
        </ChartCard>
        <ChartCard title="Monthly expenses trend" note="Rs">
          <ExpenseTrendChart data={expenseTrend} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title="MF & Stocks: invested vs profit" note={latest.month}>
          <InvestedProfitBarChart data={investedProfit} />
        </ChartCard>
        <ChartCard title="Insurance coverage" note="Sum assured">
          <InsuranceBarChart data={insuranceData} />
        </ChartCard>
      </div>
    </div>
  );
}
