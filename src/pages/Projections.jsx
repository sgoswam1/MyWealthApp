import { useMemo } from "react";
import { TrendingUp, Info, Plus, X } from "lucide-react";
import PageHeader from "../components/PageHeader";
import ChartCard from "../components/ChartCard";
import KpiCard from "../components/KpiCard";
import { NumCell, TextCell } from "../components/Cell";
import { ProjectionAreaChart } from "../components/charts/charts";
import { ASSET_DEFS, projectAsset, yearlySeries, normalizeProjectionSettings } from "../lib/projections";
import { fmtL, n } from "../lib/calc";

function AssetProjectionCard({
  label, month, principalL, assumption, futureValue,
  onRateChange, onContributionChange,
  editableLabel, onLabelChange, editableStarting, onStartingChange,
  warning, onRemove,
}) {
  return (
    <div className="glass-card rounded-xl border border-[var(--border-subtle)] hover:border-[var(--border-highlight)] transition-all p-5 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
      <div className="flex items-baseline justify-between mb-4 gap-2">
        {editableLabel ? (
          <TextCell value={label} onChange={onLabelChange} width="w-full" />
        ) : (
          <h3 className="font-display font-bold text-[17px] text-[var(--color-ink)] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[var(--color-secondary)] shadow-[0_0_8px_var(--glow-primary)]" />
            {label}
          </h3>
        )}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[10px] uppercase tracking-wider text-[var(--color-secondary)]/70 font-body font-semibold">{month}</span>
          {onRemove && (
            <button onClick={onRemove} className="text-rose-400/60 hover:text-rose-400 transition-colors cursor-pointer">
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 mb-2.5">
        <label className="text-xs font-body text-[var(--color-ink)]/80">Starting value</label>
        {editableStarting ? (
          <div className="flex items-center gap-1">
            <span className="text-xs text-[var(--color-ink-muted)] font-mono-tab">L</span>
            <NumCell value={principalL} onChange={(v) => onStartingChange(v ?? 0)} width="w-20" />
          </div>
        ) : (
          <span className="text-xs font-mono-tab text-[var(--color-ink)] font-medium">{fmtL(principalL)}</span>
        )}
      </div>

      {warning && (
        <div className="flex items-start gap-1.5 text-[11.5px] text-[var(--color-secondary)] bg-[var(--color-paper-2)] border border-[var(--color-secondary)]/40 rounded-lg px-2.5 py-2 mb-3 leading-snug">
          <Info size={13} className="shrink-0 mt-[1px]" />
          {warning}
        </div>
      )}

      <div className="flex items-center justify-between gap-3 mb-2.5">
        <label className="text-xs font-body text-[var(--color-ink)]/80">Expected annual return</label>
        <div className="flex items-center gap-1">
          <NumCell value={assumption.ratePct} onChange={(v) => onRateChange(v ?? 0)} width="w-16" />
          <span className="text-xs text-[var(--color-ink-muted)] font-mono-tab">%</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 mb-4">
        <label className="text-xs font-body text-[var(--color-ink)]/80">Monthly contribution</label>
        <div className="flex items-center gap-1">
          <span className="text-xs text-[var(--color-ink-muted)] font-mono-tab">{"\u20b9"}</span>
          <NumCell value={assumption.monthlyContribution} onChange={(v) => onContributionChange(v ?? 0)} width="w-20" />
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] pt-3">
        <div className="text-[10.5px] uppercase tracking-[0.16em] text-[var(--color-secondary)]/80 font-body font-semibold mb-1">
          Projected value
        </div>
        <div className="font-display font-extrabold text-2xl neon-text-green tracking-tight">
          {fmtL(futureValue / 100000)}
        </div>
      </div>
    </div>
  );
}

export default function Projections({ state, update }) {
  const { monthly, insurance } = state;
  const latest = monthly[monthly.length - 1];
  const settings = normalizeProjectionSettings(state.projections);

  const licPolicies = useMemo(
    () => insurance.filter((p) => (p.type || "").toLowerCase().includes("lic")),
    [insurance]
  );
  const licCurrentValue = licPolicies.reduce((s, p) => s + n(p.currentValue), 0);
  const licHasSumAssuredOnly = licCurrentValue === 0 && licPolicies.some((p) => n(p.sumAssured) > 0);

  const startingValues = {};
  ASSET_DEFS.forEach((def) => {
    startingValues[def.key] = def.sourceField ? n(latest[def.sourceField]) : licCurrentValue / 100000;
  });

  const setHorizon = (years) => update("projections", (p) => ({ ...normalizeProjectionSettings(p), horizonYears: Math.max(1, Math.min(40, years)) }));

  const setAssumption = (key, field, value) =>
    update("projections", (p) => {
      const np = normalizeProjectionSettings(p);
      return {
        ...np,
        assumptions: { ...np.assumptions, [key]: { ...np.assumptions[key], [field]: value } },
      };
    });

  const addCustomAsset = () => {
    const id = Date.now();
    update("projections", (p) => {
      const np = normalizeProjectionSettings(p);
      return {
        ...np,
        customAssets: [
          ...np.customAssets,
          { id, label: "New asset class", startingValueL: 0, ratePct: 8, monthlyContribution: 0 },
        ],
      };
    });
  };

  const setCustomAsset = (id, field, value) =>
    update("projections", (p) => {
      const np = normalizeProjectionSettings(p);
      return { ...np, customAssets: np.customAssets.map((c) => (c.id === id ? { ...c, [field]: value } : c)) };
    });

  const removeCustomAsset = (id) =>
    update("projections", (p) => {
      const np = normalizeProjectionSettings(p);
      return { ...np, customAssets: np.customAssets.filter((c) => c.id !== id) };
    });

  const builtInResults = ASSET_DEFS.map((def) => {
    const a = settings.assumptions[def.key];
    const principalL = startingValues[def.key];
    const r = projectAsset({
      principal: principalL * 100000,
      monthlyContribution: n(a.monthlyContribution),
      annualRatePct: n(a.ratePct),
      years: settings.horizonYears,
    });
    return { ...def, principalL, assumption: a, ...r };
  });

  const customResults = (settings.customAssets || []).map((c) => {
    const principalL = n(c.startingValueL);
    const r = projectAsset({
      principal: principalL * 100000,
      monthlyContribution: n(c.monthlyContribution),
      annualRatePct: n(c.ratePct),
      years: settings.horizonYears,
    });
    return { key: `custom-${c.id}`, custom: c, principalL, assumption: c, ...r };
  });

  const allResults = [...builtInResults, ...customResults];
  const totalStarting = allResults.reduce((s, r) => s + r.principalL, 0);
  const totalFuture = allResults.reduce((s, r) => s + r.futureValue, 0) / 100000;
  const totalContributed = allResults.reduce((s, r) => s + r.totalContributed, 0) / 100000;
  const totalGrowth = allResults.reduce((s, r) => s + r.totalGrowth, 0) / 100000;
  const anyContribution = allResults.some((r) => n(r.assumption.monthlyContribution) > 0);

  const chartSeries = [
    ...ASSET_DEFS.map((def) => ({ key: def.key, label: def.label })),
    ...(settings.customAssets || []).map((c) => ({ key: `custom-${c.id}`, label: c.label })),
  ];

  const chartData = useMemo(() => {
    const perAsset = [
      ...ASSET_DEFS.map((def) => {
        const a = settings.assumptions[def.key];
        return {
          key: def.key,
          series: yearlySeries({
            principal: startingValues[def.key] * 100000,
            monthlyContribution: n(a.monthlyContribution),
            annualRatePct: n(a.ratePct),
            years: settings.horizonYears,
          }),
        };
      }),
      ...(settings.customAssets || []).map((c) => ({
        key: `custom-${c.id}`,
        series: yearlySeries({
          principal: n(c.startingValueL) * 100000,
          monthlyContribution: n(c.monthlyContribution),
          annualRatePct: n(c.ratePct),
          years: settings.horizonYears,
        }),
      })),
    ];
    const years = perAsset[0]?.series.map((p) => p.year) || [];
    return years.map((year, idx) => {
      const row = { year };
      perAsset.forEach((pa) => { row[pa.key] = pa.series[idx].value / 100000; });
      return row;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.projections, latest.mf, latest.stocks, latest.ppf, latest.epf, latest.bankFd, latest.emergencyFund, licCurrentValue]);

  return (
    <div>
      <PageHeader
        eyebrow="What-if calculator"
        title="Projections"
        description={`Future value of ${latest.month}'s balances across your asset classes, assuming the growth rates and monthly contributions you set below. These are your assumptions, not predictions \u2014 change any number to see the outcome shift.`}
      />

      <div className="flex items-center gap-3 mb-6 glass-card rounded-2xl border border-[var(--border-subtle)] shadow-[0_8px_32px_rgba(0,0,0,0.4)] px-5 py-4 w-fit flex-wrap">
        <TrendingUp size={16} className="text-emerald-400 neon-text-green" />
        <span className="text-sm font-body font-medium text-[var(--color-ink)]">Projection horizon</span>
        <input
          type="number"
          min={1}
          max={40}
          value={settings.horizonYears}
          onChange={(e) => setHorizon(Number(e.target.value) || 1)}
          className="w-16 font-mono-tab text-sm text-center bg-[var(--color-paper-2)] border border-[var(--border-subtle)] focus:border-[var(--color-primary)] focus:shadow-[0_0_10px_var(--glow-primary)] rounded-lg px-2 py-1.5 text-[var(--color-ink)] outline-none"
        />
        <span className="text-sm font-body text-[var(--color-ink-muted)]">years</span>
        <div className="flex gap-1.5 ml-2">
          {[5, 10, 15, 20, 25].map((y) => (
            <button
              key={y}
              onClick={() => setHorizon(y)}
              className={`text-xs font-body font-bold px-3 py-1 rounded-full transition-all cursor-pointer
                ${settings.horizonYears === y ? "bg-[var(--color-primary)] text-slate-950 shadow-[0_0_12px_var(--glow-primary)]" : "bg-[var(--color-paper-2)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[var(--color-paper-3)]"}`}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      {!anyContribution && (
        <div className="flex items-start gap-2.5 text-[13px] text-[var(--color-ink)] glass-card border border-[var(--border-subtle)] rounded-2xl px-4 py-3 mb-6 max-w-2xl leading-relaxed shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
          <Info size={15} className="text-[var(--color-primary)] shrink-0 mt-[1px]" />
          <span>
            No monthly contributions set yet, so everything below is projecting on your current balances alone.
            Add a <strong className="text-[var(--color-primary)] font-semibold">Monthly contribution</strong> to any asset card further down to model ongoing SIPs,
            PPF/EPF deposits, or LIC premiums.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <KpiCard label="Starting corpus" value={fmtL(totalStarting)} summary="Sum of current values across every asset class below (Mutual Funds, Stocks, PPF, EPF, Bank FD, Emergency Fund, LIC, and any custom classes you've added)." />
        <KpiCard label={`Projected in ${settings.horizonYears}y`} value={fmtL(totalFuture)} tone="brass" summary="Starting corpus plus future contributions, both grown at the rates you set below." />
        <KpiCard label="Future contributions" value={fmtL(totalContributed)} summary="Total of all monthly contributions entered across every asset card below, over the full horizon. Set one on any card to change this." />
        <KpiCard label="Projected growth" value={fmtL(totalGrowth)} tone="sage" summary={"Investment growth only \u2014 the projected total minus your starting corpus and total contributions."} />
      </div>

      <ChartCard title="Projected growth by asset" note={`${settings.horizonYears}-year outlook, Rs Lakhs`} className="mb-8">
        <ProjectionAreaChart data={chartData} series={chartSeries} />
      </ChartCard>

      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-bold text-xl text-[var(--color-ink)] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] shadow-[0_0_8px_var(--glow-primary)]" />
          Asset classes
        </h2>
        <button
          onClick={addCustomAsset}
          className="flex items-center gap-1.5 text-xs font-body font-bold text-[var(--color-primary)] hover:brightness-110
                     border border-[var(--color-primary)]/30 hover:border-[var(--color-primary)]/60 rounded-full px-3.5 py-2 transition-all cursor-pointer glass-card shadow-[0_0_10px_rgba(0,0,0,0.3)]"
        >
          <Plus size={13} />
          Add asset class
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {builtInResults.map((r) => (
          <AssetProjectionCard
            key={r.key}
            label={r.label}
            month={latest.month}
            principalL={r.principalL}
            assumption={r.assumption}
            futureValue={r.futureValue}
            onRateChange={(v) => setAssumption(r.key, "ratePct", v)}
            onContributionChange={(v) => setAssumption(r.key, "monthlyContribution", v)}
            warning={
              r.key === "lic" && licHasSumAssuredOnly
                ? "You've entered Sum Assured for your LIC polic(ies) but not Current Value. Sum Assured is the death benefit, not the accumulated value \u2014 add Current Value on the Insurance tab to project this."
                : r.key === "lic" && r.principalL === 0
                ? "No current value logged for LIC policies yet \u2014 add one on the Insurance tab."
                : undefined
            }
          />
        ))}
        {customResults.map((r) => (
          <AssetProjectionCard
            key={r.key}
            label={r.custom.label}
            month="custom"
            principalL={r.principalL}
            assumption={r.assumption}
            futureValue={r.futureValue}
            editableLabel
            onLabelChange={(v) => setCustomAsset(r.custom.id, "label", v)}
            editableStarting
            onStartingChange={(v) => setCustomAsset(r.custom.id, "startingValueL", v)}
            onRateChange={(v) => setCustomAsset(r.custom.id, "ratePct", v)}
            onContributionChange={(v) => setCustomAsset(r.custom.id, "monthlyContribution", v)}
            onRemove={() => removeCustomAsset(r.custom.id)}
          />
        ))}
      </div>

      <p className="text-xs text-[var(--color-ink-muted)]/80 font-body mt-8 max-w-2xl leading-relaxed">
        {"This is a compounding calculator, not a forecast \u2014 actual returns for market-linked assets (Mutual Funds, Stocks) vary year to year and can be negative in some years. PPF and EPF rates are set by the government and change periodically. Nothing here is investment advice; it simply runs the numbers on the assumptions you choose."}
      </p>
    </div>
  );
}
