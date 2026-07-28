// XIRR: solves for the annualized rate r such that the NPV of a series of
// dated cash flows is 0. Uses Newton-Raphson with a bisection fallback.
// cashFlows: [{ date: Date, amount: number }] - negative = money going out
// of your pocket (invested), positive = money coming back (current value).

const MS_PER_YEAR = 365 * 24 * 60 * 60 * 1000;

function npv(rate, flows, t0) {
  return flows.reduce((sum, cf) => {
    const years = (cf.date - t0) / MS_PER_YEAR;
    return sum + cf.amount / Math.pow(1 + rate, years);
  }, 0);
}

function dnpv(rate, flows, t0) {
  return flows.reduce((sum, cf) => {
    const years = (cf.date - t0) / MS_PER_YEAR;
    if (years === 0) return sum;
    return sum - (years * cf.amount) / Math.pow(1 + rate, years + 1);
  }, 0);
}

export function xirr(cashFlows) {
  const flows = cashFlows.filter((cf) => cf.date && Number.isFinite(cf.amount) && cf.amount !== 0);
  if (flows.length < 2) return null;

  const hasInflow = flows.some((cf) => cf.amount > 0);
  const hasOutflow = flows.some((cf) => cf.amount < 0);
  if (!hasInflow || !hasOutflow) return null;

  const t0 = flows.reduce((min, cf) => (cf.date < min ? cf.date : min), flows[0].date);
  const spanYears = (flows.reduce((max, cf) => (cf.date > max ? cf.date : max), flows[0].date) - t0) / MS_PER_YEAR;
  if (spanYears <= 0) return null; // all flows on the same date - no time value to solve for

  let rate = 0.12;
  let converged = false;
  for (let i = 0; i < 100; i++) {
    const f = npv(rate, flows, t0);
    const df = dnpv(rate, flows, t0);
    if (Math.abs(df) < 1e-9) break;
    const next = rate - f / df;
    if (!Number.isFinite(next) || next <= -0.999) break;
    if (Math.abs(next - rate) < 1e-7) {
      rate = next;
      converged = true;
      break;
    }
    rate = next;
  }

  if (!converged) {
    // Bisection fallback over a wide, sane range
    let lo = -0.9, hi = 10;
    let flo = npv(lo, flows, t0);
    let fhi = npv(hi, flows, t0);
    if (flo * fhi > 0) return null; // no sign change - can't bracket a root
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2;
      const fmid = npv(mid, flows, t0);
      if (Math.abs(fmid) < 1e-6) { rate = mid; converged = true; break; }
      if (flo * fmid < 0) { hi = mid; fhi = fmid; } else { lo = mid; flo = fmid; }
      rate = mid;
    }
  }

  if (!Number.isFinite(rate) || rate <= -0.999) return null;
  return rate;
}

const MONTH_MAP = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

/** Parses month labels like "Jul-26" or "Sep-25 (Open)" into a Date. Returns null if unparseable. */
export function parseMonthLabel(label) {
  if (!label) return null;
  const clean = String(label).replace(/\s*\(.*\)\s*$/, "").trim();
  const match = clean.match(/^([A-Za-z]{3})-(\d{2,4})$/);
  if (!match) return null;
  const month = MONTH_MAP[match[1].slice(0, 1).toUpperCase() + match[1].slice(1, 3).toLowerCase()];
  if (month === undefined) return null;
  let year = parseInt(match[2], 10);
  if (year < 100) year += 2000;
  return new Date(year, month, 1);
}

/**
 * Builds a cash-flow series for one asset from Monthly Tracker rows:
 * each month-over-month increase in the "invested" field becomes an outflow
 * on that month's date, and the latest "current value" becomes the terminal
 * inflow (as if redeemed today). Months without an invested figure are
 * skipped (not treated as zero).
 */
export function buildAssetCashFlows(monthly, investedKey, currentKey) {
  const flows = [];
  let prevInvested = null;
  for (const r of monthly) {
    const invested = r[investedKey];
    if (invested === null || invested === undefined || invested === "") continue;
    const date = parseMonthLabel(r.month);
    if (!date) continue;
    const base = prevInvested === null ? 0 : prevInvested;
    const delta = Number(invested) - base;
    if (delta !== 0) flows.push({ date, amount: -delta * 100000 });
    prevInvested = Number(invested);
  }
  const latest = monthly[monthly.length - 1];
  const currentVal = latest ? Number(latest[currentKey]) || 0 : 0;
  const latestDate = latest ? parseMonthLabel(latest.month) : null;
  if (currentVal > 0 && latestDate) {
    flows.push({ date: latestDate, amount: currentVal * 100000 });
  }
  return flows;
}

/**
 * Best-effort return for an asset: tries XIRR first (needs invested amounts
 * spread across at least two distinct dates), falls back to a simple
 * absolute return (current - invested) / invested using the latest month.
 */
export function assetReturn(monthly, investedKey, currentKey) {
  const flows = buildAssetCashFlows(monthly, investedKey, currentKey);
  const rate = xirr(flows);
  if (rate !== null) return { value: rate, method: "xirr" };

  const latest = monthly[monthly.length - 1];
  const invested = latest ? latest[investedKey] : null;
  const current = latest ? Number(latest[currentKey]) || 0 : 0;
  if (invested === null || invested === undefined || Number(invested) === 0) {
    return { value: null, method: null };
  }
  return { value: (current - Number(invested)) / Number(invested), method: "simple" };
}
