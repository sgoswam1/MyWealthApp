// Future value of a starting corpus (principal) growing at annualRatePct,
// plus a monthly contribution (ordinary annuity, contributions at month-end),
// compounded monthly using the effective monthly rate derived from the annual rate.

export function projectAsset({ principal, monthlyContribution, annualRatePct, years }) {
  const p = Number(principal) || 0;
  const pmt = Number(monthlyContribution) || 0;
  const r = (Number(annualRatePct) || 0) / 100;
  const n = Math.max(0, Math.round((Number(years) || 0) * 12));
  const i = Math.pow(1 + r, 1 / 12) - 1;

  const fvPrincipal = p * Math.pow(1 + i, n);
  const fvContributions = i === 0 ? pmt * n : pmt * ((Math.pow(1 + i, n) - 1) / i);
  const totalContributed = pmt * n;
  const futureValue = fvPrincipal + fvContributions;
  const totalGrowth = futureValue - p - totalContributed;

  return { futureValue, fvPrincipal, fvContributions, totalContributed, totalGrowth };
}

// Year-by-year future value series, for charting (year 0 = today).
export function yearlySeries({ principal, monthlyContribution, annualRatePct, years }) {
  const out = [];
  for (let y = 0; y <= years; y++) {
    out.push({ year: y, value: projectAsset({ principal, monthlyContribution, annualRatePct, years: y }).futureValue });
  }
  return out;
}

// Built-in asset classes, auto-populated from Monthly Tracker / Insurance.
// sourceField: the Monthly Tracker column this pulls its starting value from.
// sourceField: null means the starting value is derived some other way (see Projections.jsx).
export const ASSET_DEFS = [
  { key: "mf", label: "Mutual Funds", defaultRate: 12, sourceField: "mf" },
  { key: "stocks", label: "Stocks", defaultRate: 12, sourceField: "stocks" },
  { key: "ppf", label: "PPF", defaultRate: 7.1, sourceField: "ppf" },
  { key: "epf", label: "EPF", defaultRate: 8.25, sourceField: "epf" },
  { key: "bankFd", label: "Bank FD", defaultRate: 7, sourceField: "bankFd" },
  { key: "emergencyFund", label: "Emergency Fund", defaultRate: 6, sourceField: "emergencyFund" },
  { key: "lic", label: "LIC / Insurance-linked", defaultRate: 5.5, sourceField: null },
];

export const DEFAULT_PROJECTION_SETTINGS = {
  horizonYears: 10,
  assumptions: Object.fromEntries(
    ASSET_DEFS.map((d) => [d.key, { ratePct: d.defaultRate, monthlyContribution: 0 }])
  ),
  // User-added asset classes beyond the built-in ones (e.g. Gold, Real Estate, NPS).
  // Each: { id, label, startingValueL (Rs Lakhs, entered manually), ratePct, monthlyContribution }
  customAssets: [],
};

// Defends against schema drift: if a person's saved data predates a newly
// added built-in asset class (or the whole `projections` key), backfill
// whatever's missing from the defaults rather than crashing on undefined.
export function normalizeProjectionSettings(raw) {
  const merged = { ...DEFAULT_PROJECTION_SETTINGS, ...(raw || {}) };
  merged.assumptions = { ...DEFAULT_PROJECTION_SETTINGS.assumptions, ...(raw && raw.assumptions ? raw.assumptions : {}) };
  merged.customAssets = raw && Array.isArray(raw.customAssets) ? raw.customAssets : [];
  return merged;
}
