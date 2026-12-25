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

/** Formats Rs Lakhs compactly, switching to Crores at >= 100L (e.g. 156.3L -> ₹1.56Cr). */
export function fmtCompactL(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return "\u2014";
  const num = Number(v);
  const sign = num < 0 ? "-" : "";
  const abs = Math.abs(num);
  if (abs >= 100) {
    return `${sign}\u20b9${(abs / 100).toFixed(abs >= 1000 ? 1 : 2)}Cr`;
  }
  return `${sign}\u20b9${abs.toFixed(abs >= 10 ? 1 : 2)}L`;
}

/** Formats Rs Lakhs concisely for chart axes. */
export function fmtAxisL(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return "";
  const num = Number(v);
  const sign = num < 0 ? "-" : "";
  const abs = Math.abs(num);
  if (abs === 0) return "0";
  if (abs >= 100) {
    return `${sign}${(abs / 100).toFixed(abs >= 1000 ? 0 : 1)}Cr`;
  }
  return `${sign}${abs >= 10 ? Math.round(abs) : abs.toFixed(1)}L`;
}

/** Formats raw Rupees concisely for chart axes (e.g. 50000 -> ₹50k, 150000 -> ₹1.5L, 15000000 -> ₹1.5Cr). */
export function fmtAxisRs(v) {
  if (v === null || v === undefined || Number.isNaN(v)) return "";
  const num = Number(v);
  const sign = num < 0 ? "-" : "";
  const abs = Math.abs(num);
  if (abs === 0) return "0";
  if (abs >= 10000000) return `${sign}\u20b9${(abs / 10000000).toFixed(abs >= 100000000 ? 0 : 1)}Cr`;
  if (abs >= 100000) return `${sign}\u20b9${(abs / 100000).toFixed(abs >= 1000000 ? 0 : 1)}L`;
  if (abs >= 1000) return `${sign}\u20b9${Math.round(abs / 1000)}k`;
  return `${sign}\u20b9${Math.round(abs)}`;
}

export { n };
