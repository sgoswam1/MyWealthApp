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

export const ASSET_DEFS = [
  { key: "mf", label: "Mutual Funds", defaultRate: 12 },
  { key: "stocks", label: "Stocks", defaultRate: 12 },
  { key: "ppf", label: "PPF", defaultRate: 7.1 },
  { key: "epf", label: "EPF", defaultRate: 8.25 },
  { key: "lic", label: "LIC / Insurance-linked", defaultRate: 5.5 },
];

export const DEFAULT_PROJECTION_SETTINGS = {
  horizonYears: 10,
  assumptions: {
    mf: { ratePct: 12, monthlyContribution: 0 },
    stocks: { ratePct: 12, monthlyContribution: 0 },
    ppf: { ratePct: 7.1, monthlyContribution: 0 },
    epf: { ratePct: 8.25, monthlyContribution: 0 },
    lic: { ratePct: 5.5, monthlyContribution: 0 },
  },
};
