import PageHeader from "../components/PageHeader";
import EditBar from "../components/EditBar";
import { NumCell, TextCell } from "../components/Cell";
import { useEditableDraft } from "../lib/useEditableDraft";
import { totalAssets, netWorth, mfProfit, stocksProfit, fmtL } from "../lib/calc";

// Ordered so Mutual Funds / Invested / Profit sit together, and Stocks / Invested / Profit sit together.
const COLS = [
  { key: "month", label: "Month", type: "text", sticky: true },
  { key: "propertyTracked", label: "Property (Tracked)", type: "number" },
  { key: "propertyOther", label: "Property (Other)", type: "number" },
  { key: "mf", label: "Mutual Funds", type: "number" },
  { key: "mfInvested", label: "MF Invested", type: "number" },
  { key: "mfProfit", label: "MF Profit", type: "computed", compute: mfProfit },
  { key: "stocks", label: "Stocks", type: "number" },
  { key: "stocksInvested", label: "Stocks Invested", type: "number" },
  { key: "stocksProfit", label: "Stocks Profit", type: "computed", compute: stocksProfit },
  { key: "ppf", label: "PPF", type: "number" },
  { key: "epf", label: "EPF", type: "number" },
  { key: "bankFd", label: "Bank FD", type: "number" },
  { key: "emergencyFund", label: "Emergency Fund", type: "number" },
  { key: "backupSalary", label: "Backup Salary", type: "number" },
  { key: "loanOutstanding", label: "Loan Outstanding", type: "number" },
  { key: "salaryIncome", label: "Salary Income", type: "number" },
  { key: "otherInflow", label: "Other Inflow", type: "number" },
  { key: "totalAssets", label: "Total Assets", type: "computed", compute: totalAssets },
  { key: "netWorth", label: "Net Worth", type: "computed", compute: netWorth, emphasize: true },
];

export default function MonthlyTracker({ state, update }) {
  const { editing, draft, setDraft, startEdit, reset, save } = useEditableDraft(
    state.monthly,
    (d) => update("monthly", d)
  );

  const setField = (id, key, value) => {
    setDraft((rows) => rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  };

  const addMonth = () => {
    const nextId = Math.max(0, ...draft.map((r) => r.id)) + 1;
    const last = draft[draft.length - 1];
    setDraft((rows) => [
      ...rows,
      {
        id: nextId, month: "New Month",
        propertyTracked: last?.propertyTracked ?? 0, propertyOther: last?.propertyOther ?? 0,
        mf: 0, stocks: 0, ppf: last?.ppf ?? 0, epf: last?.epf ?? 0,
        bankFd: last?.bankFd ?? 0, emergencyFund: last?.emergencyFund ?? 0, backupSalary: last?.backupSalary ?? 0,
        loanOutstanding: last?.loanOutstanding ?? 0,
        salaryIncome: null, otherInflow: null, mfInvested: null, stocksInvested: null,
      },
    ]);
  };

  const removeMonth = (id) => setDraft((rows) => rows.filter((r) => r.id !== id));

  return (
    <div>
      <PageHeader
        eyebrow="Update monthly"
        title="Monthly Tracker"
        description="Hit Edit to unlock the table, type your figures, then Save. Profit, Total Assets, and Net Worth calculate themselves."
      />

      <EditBar editing={editing} onEdit={startEdit} onSave={save} onReset={reset} />

      <div className="glass-card rounded-2xl border border-[var(--border-subtle)] overflow-x-auto overflow-y-visible shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <table className="min-w-max text-[13px] border-separate border-spacing-0">
          <thead>
            <tr>
              {COLS.map((c) => (
                <th
                  key={c.key}
                  className={`text-right font-body font-bold text-[var(--color-primary)] px-3 py-3 whitespace-nowrap text-[11px] uppercase tracking-wider
                    bg-[var(--color-paper-2)] border-b border-[var(--border-subtle)] sticky shadow-[0_4px_12px_rgba(0,0,0,0.35)]
                    ${c.sticky ? "left-0 z-40 text-left shadow-[2px_0_10px_rgba(0,0,0,0.5)]" : "z-30"}`}
                  style={{ top: "var(--app-header-height)" }}
                >
                  {c.label}
                </th>
              ))}
              <th
                className="px-2 py-2 bg-[var(--color-paper-2)] border-b border-[var(--border-subtle)] sticky z-30 shadow-[0_4px_12px_rgba(0,0,0,0.35)]"
                style={{ top: "var(--app-header-height)" }}
              ></th>
            </tr>
          </thead>
          <tbody>
            {draft.map((r, idx) => {
              const rowBg = idx % 2 ? "bg-[var(--color-paper-2)]/60" : "bg-[var(--color-paper)]/60";
              const stickyBg = idx % 2 ? "bg-[var(--color-paper-2)]" : "bg-[var(--color-paper)]";
              return (
                <tr key={r.id} className="hover:bg-[var(--color-primary)]/10 transition-colors">
                  {COLS.map((c) => {
                    if (c.type === "computed") {
                      const val = c.compute(r);
                      return (
                        <td
                          key={c.key}
                          className={`px-3 py-2 text-right font-mono-tab whitespace-nowrap ${rowBg}
                            ${c.emphasize ? "font-extrabold neon-text-green" : "text-[var(--color-ink)]/90 font-medium"}`}
                        >
                          {fmtL(val)}
                        </td>
                      );
                    }
                    return (
                      <td
                        key={c.key}
                        className={`px-1 py-1.5 ${c.sticky ? `sticky left-0 z-10 ${stickyBg} shadow-[2px_0_10px_rgba(0,0,0,0.5)]` : rowBg}`}
                      >
                        {c.type === "text" ? (
                          <TextCell value={r[c.key]} onChange={(v) => setField(r.id, c.key, v)} width="w-32" disabled={!editing} />
                        ) : (
                          <NumCell value={r[c.key]} onChange={(v) => setField(r.id, c.key, v)} disabled={!editing} />
                        )}
                      </td>
                    );
                  })}
                  <td className={`px-2 py-1 ${rowBg}`}>
                    {editing && (
                      <button
                        onClick={() => removeMonth(r.id)}
                        aria-label={`Remove ${r.month}`}
                        className="text-rose-400/60 hover:text-rose-400 font-bold transition-colors px-1 cursor-pointer"
                      >
                        &times;
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {editing && (
        <button
          onClick={addMonth}
          className="mt-4 font-body text-sm bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-slate-950 px-5 py-2.5 rounded-full font-bold shadow-[0_0_20px_var(--glow-primary)] transition-all cursor-pointer"
        >
          + Add month
        </button>
      )}
    </div>
  );
}
