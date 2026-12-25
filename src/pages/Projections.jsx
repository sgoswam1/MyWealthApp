import { useMemo } from "react";
import { Info, Plus, X } from "lucide-react";
import PageHeader from "../components/PageHeader";
import ChartCard from "../components/ChartCard";
import KpiCard from "../components/KpiCard";
import { NumCell, TextCell } from "../components/Cell";
import { ProjectionAreaChart } from "../components/charts/charts";
import { ASSET_DEFS, projectAsset, yearlySeries, normalizeProjectionSettings } from "../lib/projections";
import { fmtCompactL, fmtL, n } from "../lib/calc";
import { getLatestMonth } from "../lib/months";

function AssetProjectionCard({
  label, month, principalL, assumption, futureValue,
  onRateChange, onContributionChange,
  editableLabel, onLabelChange, editableStarting, onStartingChange,
  warning, onRemove,
}) {
  return (
    <div className="surface-card rounded-xl p-5 flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-4">
        {editableLabel ? (
          <TextCell value={label} onChange={onLabelChange} width="w-full" />
        ) : (
          <h3 className="font-display font-semibold text-base text-ink-primary truncate">
            {label}
          </h3>
        )}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-ink-muted">{month}</span>
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${label}`}
              className="btn-ghost hover:text-negative p-1 rounded-md cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 mb-2.5">
        <label className="text-xs text-ink-muted">Starting value</label>
        {editableStarting ? (
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-ink-muted font-mono-tab">&#8377;</span>
            <NumCell value={principalL} onChange={(v) => onStartingChange(v ?? 0)} width="w-20" />
            <span className="text-xs text-ink-muted font-mono-tab">L</span>
          </div>
        ) : (
          <span className="text-sm font-mono-tab text-ink-primary font-medium">{fmtL(principalL)}</span>
        )}
      </div>

      {warning && (
        <div
          className="flex items-start gap-2 text-xs text-warning rounded-lg px-3 py-2 mb-3 leading-relaxed border"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "rgba(251, 191, 36, 0.3)",
          }}
        >
          <Info size={13} className="shrink-0 mt-0.5" />
          <span>{warning}</span>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 mb-2.5">
        <label className="text-xs text-ink-muted">Expected annual return</label>
        <div className="flex items-center gap-1.5">
          <NumCell value={assumption.ratePct} onChange={(v) => onRateChange(v ?? 0)} width="w-16" />
          <span className="text-xs text-ink-muted font-mono-tab w-4">%</span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 mb-4">
        <label className="text-xs text-ink-muted">Monthly contribution</label>
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-ink-muted font-mono-tab">&#8377;</span>
          <NumCell value={assumption.monthlyContribution} onChange={(v) => onContributionChange(v ?? 0)} width="w-24" />
        </div>
      </div>

      <div className="border-t pt-3 mt-auto" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="text-xs text-ink-muted mb-0.5">Projected value</div>
        <div className="font-mono-tab font-bold text-xl text-accent tracking-tight">
          {fmtCompactL(futureValue / 100000)}
        </div>
      </div>
    </div>
  );
}

export default function Projections({ state, update }) {
  const { monthly, insurance } = state;
  const latest = getLatestMonth(monthly);
  const settings = normalizeProjectionSettings(state.projections);

  const licPolicies = useMemo(
    () => insurance.filter((p) => (p.type || "").toLowerCase().includes("lic")),
    [insurance]
  );
  const licCurrentValue = licPolicies.reduce((s, p) => s + n(p.currentValue), 0);
  const licHasSumAssuredOnly = licCurrentValue === 0 && licPolicies.some((p) => n(p.sumAssured) > 0);

  const startingValues = {};
  ASSET_DEFS.forEach((def) => {
    startingValues[def.key] = def.sourceField ? n(latest?.[def.sourceField]) : licCurrentValue / 100000;
  });

  const setHorizon = (years) =>
    update("projections", (p) => ({
      ...normalizeProjectionSettings(p),
      horizonYears: Math.max(1, Math.min(40, years)),
    }));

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
          { id, label: "New asset class", startingValueL: 0, ratePct: 8, monthlyContribution: 0 },
          ...np.customAssets,
        ],
      };
    });
  };

  const setCustomAsset = (id, field, value) =>
    update("projections", (p) => {
      const np = normalizeProjectionSettings(p);
      return {
        ...np,
        customAssets: np.customAssets.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
      };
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
            principal: (def.sourceField ? n(latest?.[def.sourceField]) : licCurrentValue / 100000) * 100000,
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
      perAsset.forEach((pa) => {
        row[pa.key] = pa.series[idx].value / 100000;
      });
      return row;
    });
  }, [settings, latest, licCurrentValue]);

  return (
    <div>
      <PageHeader
        eyebrow="What-if calculator"
        title="Projections"
        description={
          latest
            ? `Model future value starting from ${latest.month}'s balances. Adjust expected returns and monthly contributions below to test scenarios.`
            : "Add a month in Monthly Tracker to seed your starting balances."
        }
        actions={
          <div
            className="flex items-center gap-2 border rounded-lg px-3 py-1.5"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <span className="text-xs text-ink-muted whitespace-nowrap">Horizon</span>
            <input
              type="number"
              min={1}
              max={40}
              value={settings.horizonYears}
              onChange={(e) => setHorizon(Number(e.target.value) || 1)}
              aria-label="Projection horizon in years"
              className="theme-input w-14 font-mono-tab text-xs text-center rounded-md px-2 py-1"
            />
            <span className="text-xs text-ink-muted">yrs</span>
            <div className="hidden sm:flex items-center gap-1 pl-2 ml-1 border-l" style={{ borderColor: "var(--border-subtle)" }}>
              {[5, 10, 15, 20, 25].map((y) => {
                const active = settings.horizonYears === y;
                return (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setHorizon(y)}
                    className="text-xs font-mono-tab font-medium px-2 py-1 rounded-md transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--accent-soft)" : "transparent",
                      color: active ? "var(--accent)" : "var(--text-muted)",
                    }}
                  >
                    {y}y
                  </button>
                );
              })}
            </div>
          </div>
        }
      />

      {!anyContribution && (
        <div
          className="flex items-start gap-2.5 text-sm text-ink-secondary surface-card rounded-xl px-4 py-3 mb-6 max-w-2xl leading-relaxed"
        >
          <Info size={16} className="text-accent shrink-0 mt-0.5" />
          <span>
            No monthly contributions set yet — projecting current balances alone. Add a{" "}
            <strong className="text-ink-primary font-semibold">Monthly contribution</strong> on any card below to model ongoing SIPs or deposits.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Starting corpus"
          value={fmtCompactL(totalStarting)}
          summary={`Exact value: ${fmtL(totalStarting)}. Sum of current balances across every asset class below.`}
        />
        <KpiCard
          label={`Projected in ${settings.horizonYears}y`}
          value={fmtCompactL(totalFuture)}
          tone="brass"
          summary={`Exact value: ${fmtL(totalFuture)}. Starting corpus plus future contributions, compounded at your rates.`}
        />
        <KpiCard
          label="Future contributions"
          value={fmtCompactL(totalContributed)}
          summary={`Exact value: ${fmtL(totalContributed)}. Total monthly contributions entered across all asset cards over the full horizon.`}
        />
        <KpiCard
          label="Projected growth"
          value={fmtCompactL(totalGrowth)}
          tone="sage"
          summary={`Exact value: ${fmtL(totalGrowth)}. Investment growth only — projected total minus starting corpus and contributions.`}
        />
      </div>

      <ChartCard
        title="Projected growth by asset"
        note={`${settings.horizonYears}-year outlook`}
        className="mb-8"
      >
        <ProjectionAreaChart data={chartData} series={chartSeries} />
      </ChartCard>

      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <h2 className="font-display font-semibold text-lg text-ink-primary">
          Asset assumptions
        </h2>
        <button
          type="button"
          onClick={addCustomAsset}
          className="btn-secondary flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus size={14} />
          Add asset class
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {builtInResults.map((r) => (
          <AssetProjectionCard
            key={r.key}
            label={r.label}
            month={latest?.month || ""}
            principalL={r.principalL}
            assumption={r.assumption}
            futureValue={r.futureValue}
            onRateChange={(v) => setAssumption(r.key, "ratePct", v)}
            onContributionChange={(v) => setAssumption(r.key, "monthlyContribution", v)}
            warning={
              r.key === "lic" && licHasSumAssuredOnly
                ? "Sum Assured is entered, not Current Value. Add Current Value on the Insurance tab to project this."
                : r.key === "lic" && r.principalL === 0
                ? "No current value logged for LIC policies yet — add one on the Insurance tab."
                : undefined
            }
          />
        ))}
        {customResults.map((r) => (
          <AssetProjectionCard
            key={r.key}
            label={r.custom.label}
            month="Custom"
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

      <p className="text-xs text-ink-muted font-body mt-8 max-w-2xl leading-relaxed">
        This is a compounding calculator, not a forecast — actual returns vary year to year. Nothing here is investment advice; it simply runs the numbers on the assumptions you choose.
      </p>
    </div>
  );
}
