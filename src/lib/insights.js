import { totalAssets, netWorth, monthlyExpenseTotal, n } from "./calc";
import { assetReturn } from "./xirr";
import { sortMonthsAsc } from "./months";

export function computeInsights(state) {
  const { monthly, expenseFixed, expenseMonthly, insurance } = state;
  const ordered = sortMonthsAsc(monthly);
  if (!ordered.length) return null;
  const rows = ordered.map((r) => ({ ...r, assets: totalAssets(r), net: netWorth(r) }));
  const first = rows[0];
  const latest = rows[rows.length - 1];

  // --- Portfolio mix (latest month, Rs Lakhs) ---
  const growth = n(latest.mf) + n(latest.stocks);
  const stable = n(latest.ppf) + n(latest.epf) + n(latest.bankFd) + n(latest.emergencyFund) + n(latest.backupSalary);
  const property = n(latest.propertyTracked) + n(latest.propertyOther);
  const investable = growth + stable; // excludes property
  const growthPct = investable > 0 ? growth / investable : null;
  const stablePct = investable > 0 ? stable / investable : null;

  // --- Expenses for latest month ---
  const latestExpRec = expenseMonthly.find((e) => e.month === latest.month);
  const expenseTotalRs = monthlyExpenseTotal(latestExpRec, expenseFixed);

  // --- Emergency fund coverage ---
  const liquidRs = (n(latest.bankFd) + n(latest.emergencyFund) + n(latest.backupSalary)) * 100000;
  const efMonths = expenseTotalRs > 0 ? liquidRs / expenseTotalRs : null;

  // --- Net worth growth since tracking began ---
  const totalChange = latest.net - first.net;
  const pctChange = first.net !== 0 ? totalChange / Math.abs(first.net) : null;
  const monthsTracked = rows.length - 1;
  const avgMonthlyChange = monthsTracked > 0 ? totalChange / monthsTracked : null;

  // --- Loan payoff estimate ---
  const emi = n(latestExpRec?.emi);
  const loanRs = n(latest.loanOutstanding) * 100000;
  const monthsToPayoff = emi > 0 && loanRs > 0 ? Math.ceil(loanRs / emi) : null;

  // --- MF vs Stocks return (XIRR where there's enough history, else simple) ---
  const mfReturn = assetReturn(monthly, "mfInvested", "mf");
  const stReturn = assetReturn(monthly, "stocksInvested", "stocks");
  const mfRet = mfReturn.value;
  const stRet = stReturn.value;
  const mfRetMethod = mfReturn.method;
  const stRetMethod = stReturn.method;

  // --- Insurance coverage vs annual expenses ---
  const totalSumAssured = insurance.reduce((s, p) => s + n(p.sumAssured), 0);
  const annualExpenses = expenseTotalRs * 12;
  const coverageMultiple = annualExpenses > 0 ? totalSumAssured / annualExpenses : null;

  // --- Savings rate (only if income logged) ---
  const inflow = n(latest.salaryIncome) + n(latest.otherInflow);
  const hasIncome = inflow > 0;
  const savingsL = hasIncome ? inflow - expenseTotalRs / 100000 : null;
  const savingsRatePct = hasIncome ? savingsL / inflow : null;

  return {
    latest, first, monthsTracked,
    growth, stable, property, investable, growthPct, stablePct,
    expenseTotalRs, efMonths,
    totalChange, pctChange, avgMonthlyChange,
    emi, loanRs, monthsToPayoff,
    mfRet, stRet, mfRetMethod, stRetMethod,
    totalSumAssured, annualExpenses, coverageMultiple,
    hasIncome, savingsRatePct,
  };
}
