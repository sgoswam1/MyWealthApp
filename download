const n = (v) => (v === null || v === undefined || v === "" ? 0 : Number(v));

export const ASSET_FIELDS = [
  { key: "propertyTracked", label: "Property (Tracked)" },
  { key: "propertyOther", label: "Property (Other)" },
  { key: "mf", label: "Mutual Funds" },
  { key: "stocks", label: "Stocks" },
  { key: "ppf", label: "PPF" },
  { key: "epf", label: "EPF" },
  { key: "bankFd", label: "Bank FD" },
  { key: "emergencyFund", label: "Emergency Fund" },
  { key: "backupSalary", label: "Backup Salary" },
];

export function totalAssets(rec) {
  return ASSET_FIELDS.reduce((sum, f) => sum + n(rec[f.key]), 0);
}

export function netWorth(rec) {
  return totalAssets(rec) - n(rec.loanOutstanding);
}

export function mfProfit(rec) {
  if (rec.mfInvested === null || rec.mfInvested === undefined || rec.mfInvested === "") return null;
  return n(rec.mf) - n(rec.mfInvested);
}

export function stocksProfit(rec) {
  if (rec.stocksInvested === null || rec.stocksInvested === undefined || rec.stocksInvested === "") return null;
  return n(rec.stocks) - n(rec.stocksInvested);
}

export function amortizedMonthly(fixedItems) {
  return fixedItems.reduce((s, i) => s + n(i.annualAmount), 0) / 12;
}

export function monthlyExpenseTotal(expRec, fixedItems) {
  if (!expRec) return 0;
  return n(expRec.rent) + n(expRec.emi) + n(expRec.groceries) + amortizedMonthly(fixedItems);
}

export function savingsForMonth(rec, expenseTotalRs) {
  const inflow = n(rec.salaryIncome) + n(rec.otherInflow); // Rs Lakhs
  const expenseL = expenseTotalRs / 100000;
  if (n(rec.salaryIncome) === 0 && n(rec.otherInflow) === 0) return null;
  return inflow - expenseL;
}

export function savingsRate(rec, expenseTotalRs) {
  const inflow = n(rec.salaryIncome) + n(rec.otherInflow);
  if (inflow === 0) return null;
  const s = savingsForMonth(rec, expenseTotalRs);
  return s === null ? null : s / inflow;
}

export function fmtL(v, digits = 2) {
  if (v === null || v === undefined || Number.isNaN(v)) return "\u2014";
  return `\u20b9${Number(v).toLocaleString("en-IN", { maximumFractionDigits: digits, minimumFractionDigits: digits })}L`;
}

export function fmtRs(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return "\u2014";
  return `\u20b9${Number(v).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

export function fmtPct(v, digits = 1) {
  if (v === null || v === undefined || Number.isNaN(v)) return "\u2014";
  return `${(v * 100).toFixed(digits)}%`;
}

export { n };
