import { totalAssets, netWorth, monthlyExpenseTotal, savingsRate, n } from "./calc";
import { parseMonthLabel, sortMonthsAsc } from "./months";

function computeRow(rec) {
  return { ...rec, assets: totalAssets(rec), net: netWorth(rec) };
}

function metricSet(rec, expenseMonthly, expenseFixed) {
  const expRec = expenseMonthly.find((e) => e.month === rec.month);
  const expenseTotalRs = monthlyExpenseTotal(expRec, expenseFixed);
  const rate = savingsRate(rec, expenseTotalRs);
  return {
    "Net Worth": rec.net,
    "Total Assets": rec.assets,
    "Mutual Funds": n(rec.mf),
    Stocks: n(rec.stocks),
    "Total Expenses (Rs L)": expenseTotalRs / 100000,
    "Savings Rate": rate === null ? null : rate * 100,
  };
}

/** Compares the latest tracked month against the month immediately before it. */
export function getMoMComparison(monthly, expenseMonthly, expenseFixed) {
  if (monthly.length < 2) return null;
  const rows = sortMonthsAsc(monthly).map(computeRow);
  const latest = rows[rows.length - 1];
  const prev = rows[rows.length - 2];
  return buildComparison(latest, prev, expenseMonthly, expenseFixed);
}

/**
 * Compares the latest tracked month against the same calendar month one year
 * earlier, if that month exists in the data. Returns null if there's not
 * enough history yet.
 */
export function getYoYComparison(monthly, expenseMonthly, expenseFixed) {
  if (monthly.length < 2) return null;
  const rows = sortMonthsAsc(monthly).map(computeRow);
  const latest = rows[rows.length - 1];
  const latestDate = parseMonthLabel(latest.month);
  if (!latestDate) return null;

  const target = rows.find((r) => {
    const d = parseMonthLabel(r.month);
    return d && d.getFullYear() === latestDate.getFullYear() - 1 && d.getMonth() === latestDate.getMonth();
  });
  if (!target) return null;

  return buildComparison(latest, target, expenseMonthly, expenseFixed);
}

function buildComparison(current, prior, expenseMonthly, expenseFixed) {
  const a = metricSet(current, expenseMonthly, expenseFixed);
  const b = metricSet(prior, expenseMonthly, expenseFixed);
  const rows = Object.keys(a).map((label) => {
    const curr = a[label];
    const prevVal = b[label];
    const change = curr !== null && prevVal !== null ? curr - prevVal : null;
    const changePct = change !== null && prevVal ? change / Math.abs(prevVal) : null;
    return { label, current: curr, previous: prevVal, change, changePct };
  });
  return { currentMonth: current.month, priorMonth: prior.month, rows };
}
