import { useEffect, useState } from "react";
import { X, Copy, Check, AlertCircle } from "lucide-react";
import { totalAssets, netWorth, mfProfit, stocksProfit, fmtL, n } from "../lib/calc";
import { labelToMonthInput, monthInputToLabel, hasMonthLabel } from "../lib/months";

function Field({ label, value, onChange, hint, placeholder = "0.00", computed }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-medium text-ink-secondary">{label}</label>
        {computed !== undefined && (
          <span
            className={`text-xs font-mono-tab font-medium ${
              computed === null
                ? "text-ink-muted"
                : computed >= 0
                ? "text-positive"
                : "text-negative"
            }`}
          >
            {computed === null ? "\u2014" : `Profit: ${fmtL(computed)}`}
          </span>
        )}
      </div>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-ink-muted font-mono-tab pointer-events-none">
          &#8377;
        </span>
        <input
          type="number"
          step="any"
          value={value === null || value === undefined ? "" : value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
          className="theme-input w-full rounded-lg pl-7 pr-8 py-2 text-sm font-mono-tab text-right"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-muted font-mono-tab pointer-events-none">
          L
        </span>
      </div>
      {hint && <span className="text-[11px] text-ink-muted">{hint}</span>}
    </div>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <div
      className="pb-5 mb-5 border-b last:border-b-0 last:mb-0 last:pb-0"
      style={{ borderColor: "var(--border-subtle)" }}
    >
      <div className="mb-3">
        <h3 className="font-display font-semibold text-sm text-ink-primary">{title}</h3>
        {subtitle && <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">{children}</div>
    </div>
  );
}

export default function MonthEntryDrawer({
  open,
  mode, // "add" | "edit"
  initialData,
  previousMonth,
  existingRows,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(initialData || {});

  useEffect(() => {
    if (open && initialData) {
      setForm(initialData);
    }
  }, [open, initialData]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const copyAllFromPrevious = () => {
    if (!previousMonth) return;
    setForm((prev) => ({
      ...prev,
      propertyTracked: previousMonth.propertyTracked,
      propertyOther: previousMonth.propertyOther,
      mf: previousMonth.mf,
      mfInvested: previousMonth.mfInvested,
      stocks: previousMonth.stocks,
      stocksInvested: previousMonth.stocksInvested,
      ppf: previousMonth.ppf,
      epf: previousMonth.epf,
      bankFd: previousMonth.bankFd,
      emergencyFund: previousMonth.emergencyFund,
      backupSalary: previousMonth.backupSalary,
      loanOutstanding: previousMonth.loanOutstanding,
      salaryIncome: previousMonth.salaryIncome,
      otherInflow: previousMonth.otherInflow,
    }));
  };

  const monthTrimmed = String(form.month || "").trim();
  const isDuplicate = hasMonthLabel(existingRows, monthTrimmed, mode === "edit" ? form.id : null);
  const canSave = monthTrimmed.length > 0;

  const liveAssets = totalAssets(form);
  const liveNet = netWorth(form);
  const liveMfProfit = mfProfit(form);
  const liveStocksProfit = stocksProfit(form);
  const prevNet = previousMonth ? netWorth(previousMonth) : null;
  const deltaNet = prevNet !== null ? liveNet - prevNet : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canSave) return;
    onSave({ ...form, month: monthTrimmed });
  };

  return (
    <div className="fixed inset-0 z-[90] flex justify-end" role="dialog" aria-modal="true" aria-labelledby="month-drawer-title">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-xl h-full flex flex-col border-l shadow-2xl animate-drawer-in"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-strong)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-4 px-6 py-4 border-b shrink-0"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="min-w-0">
            <h2 id="month-drawer-title" className="font-display font-bold text-lg text-ink-primary">
              {mode === "add" ? "Add monthly snapshot" : `Edit ${initialData?.month || "month"}`}
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              All values in &#8377; Lakhs. Leave optional fields blank if not tracked this month.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="btn-ghost p-1.5 rounded-lg cursor-pointer shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {/* Month Selection & Quick Fill */}
          <div
            className="pb-5 mb-5 border-b"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
              <label className="text-sm font-display font-semibold text-ink-primary">
                Month
              </label>
              {previousMonth && (
                <button
                  type="button"
                  onClick={copyAllFromPrevious}
                  className="btn-secondary flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  <Copy size={12} />
                  Copy all from {previousMonth.month}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-ink-muted">Label (shown in tables & charts)</span>
                <input
                  type="text"
                  autoFocus={mode === "add"}
                  value={form.month ?? ""}
                  onChange={(e) => setField("month", e.target.value)}
                  placeholder="e.g. Aug-26"
                  className="theme-input rounded-lg px-3 py-2 text-sm font-medium"
                  required
                />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-ink-muted">Or pick from calendar</span>
                <input
                  type="month"
                  value={labelToMonthInput(form.month)}
                  onChange={(e) => {
                    if (e.target.value) {
                      setField("month", monthInputToLabel(e.target.value));
                    }
                  }}
                  className="theme-input rounded-lg px-3 py-2 text-sm font-mono-tab"
                />
              </div>
            </div>

            {isDuplicate && (
              <div className="flex items-center gap-2 mt-2.5 text-xs text-warning">
                <AlertCircle size={13} className="shrink-0" />
                <span>A row named &ldquo;{monthTrimmed}&rdquo; already exists. Consider a distinct label.</span>
              </div>
            )}
          </div>

          <Section
            title="Investments"
            subtitle="Enter current value and total invested amount to compute profit automatically."
          >
            <Field
              label="Mutual Funds (Current)"
              value={form.mf}
              onChange={(v) => setField("mf", v)}
              computed={liveMfProfit}
            />
            <Field
              label="MF Invested"
              value={form.mfInvested}
              onChange={(v) => setField("mfInvested", v)}
            />
            <Field
              label="Stocks (Current)"
              value={form.stocks}
              onChange={(v) => setField("stocks", v)}
              computed={liveStocksProfit}
            />
            <Field
              label="Stocks Invested"
              value={form.stocksInvested}
              onChange={(v) => setField("stocksInvested", v)}
            />
          </Section>

          <Section title="Property">
            <Field
              label="Property (Tracked)"
              value={form.propertyTracked}
              onChange={(v) => setField("propertyTracked", v)}
            />
            <Field
              label="Property (Other)"
              value={form.propertyOther}
              onChange={(v) => setField("propertyOther", v)}
            />
          </Section>

          <Section title="Retirement & Liquid Reserves">
            <Field label="PPF" value={form.ppf} onChange={(v) => setField("ppf", v)} />
            <Field label="EPF" value={form.epf} onChange={(v) => setField("epf", v)} />
            <Field label="Bank FD" value={form.bankFd} onChange={(v) => setField("bankFd", v)} />
            <Field
              label="Emergency Fund"
              value={form.emergencyFund}
              onChange={(v) => setField("emergencyFund", v)}
            />
            <Field
              label="Backup Salary"
              value={form.backupSalary}
              onChange={(v) => setField("backupSalary", v)}
            />
          </Section>

          <Section title="Liabilities & Monthly Income">
            <Field
              label="Loan Outstanding"
              value={form.loanOutstanding}
              onChange={(v) => setField("loanOutstanding", v)}
              hint="Subtracted from Total Assets to get Net Worth."
            />
            <div className="hidden sm:block" />
            <Field
              label="Salary Income"
              value={form.salaryIncome}
              onChange={(v) => setField("salaryIncome", v)}
              hint="Used to calculate your monthly savings rate."
            />
            <Field
              label="Other Inflow"
              value={form.otherInflow}
              onChange={(v) => setField("otherInflow", v)}
            />
          </Section>
        </div>

        {/* Sticky Live Summary + Save Footer */}
        <div
          className="px-6 py-4 border-t shrink-0"
          style={{
            backgroundColor: "var(--bg-surface-2)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div>
              <div className="text-[11px] text-ink-muted">Total Assets</div>
              <div className="font-mono-tab font-semibold text-sm text-ink-primary">
                {fmtL(liveAssets)}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-ink-muted">Loan</div>
              <div className="font-mono-tab font-semibold text-sm text-negative">
                {fmtL(n(form.loanOutstanding))}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-ink-muted">Net Worth</div>
              <div className="font-mono-tab font-bold text-sm text-accent">
                {fmtL(liveNet)}
                {deltaNet !== null && mode === "add" && (
                  <span className={`ml-1.5 text-[11px] font-medium ${deltaNet >= 0 ? "text-positive" : "text-negative"}`}>
                    {deltaNet >= 0 ? "+" : ""}
                    {fmtL(deltaNet)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary text-sm px-4 py-2 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSave}
              className="btn-primary flex items-center gap-1.5 text-sm px-5 py-2 rounded-lg cursor-pointer disabled:opacity-50"
            >
              <Check size={15} />
              {mode === "add" ? "Add month" : "Save month"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
