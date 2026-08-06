import { useMemo } from "react";
import PageHeader from "../components/PageHeader";
import EditBar from "../components/EditBar";
import { NumCell, TextCell } from "../components/Cell";
import { useEditableDraft } from "../lib/useEditableDraft";
import { amortizedMonthly, monthlyExpenseTotal, fmtRs, n } from "../lib/calc";

export default function Expenses({ state, update }) {
  const committed = useMemo(
    () => ({ fixed: state.expenseFixed, monthly: state.expenseMonthly }),
    [state.expenseFixed, state.expenseMonthly]
  );
  const { editing, draft, setDraft, startEdit, reset, save } = useEditableDraft(committed, (d) => {
    update("expenseFixed", d.fixed);
    update("expenseMonthly", d.monthly);
  });

  const amortized = amortizedMonthly(draft.fixed);

  const setFixed = (id, key, value) =>
    setDraft((d) => ({ ...d, fixed: d.fixed.map((r) => (r.id === id ? { ...r, [key]: value } : r)) }));

  const addFixed = () => {
    const nextId = Math.max(0, ...draft.fixed.map((r) => r.id)) + 1;
    setDraft((d) => ({ ...d, fixed: [...d.fixed, { id: nextId, name: "New item", annualAmount: 0, notes: "" }] }));
  };

  const removeFixed = (id) => setDraft((d) => ({ ...d, fixed: d.fixed.filter((r) => r.id !== id) }));

  const setMonthly = (id, key, value) =>
    setDraft((d) => ({ ...d, monthly: d.monthly.map((r) => (r.id === id ? { ...r, [key]: value } : r)) }));

  const addMonth = () => {
    const nextId = Math.max(0, ...draft.monthly.map((r) => r.id)) + 1;
    setDraft((d) => ({ ...d, monthly: [...d.monthly, { id: nextId, month: "New Month", rent: null, emi: null, groceries: null }] }));
  };

  const removeMonth = (id) => setDraft((d) => ({ ...d, monthly: d.monthly.filter((r) => r.id !== id) }));

  return (
    <div>
      <PageHeader
        eyebrow="Update monthly / annually"
        title="Expenses"
        description="Annual items are amortised into a monthly equivalent automatically. Rent, EMI, and Groceries are logged month by month."
      />

      <EditBar editing={editing} onEdit={startEdit} onSave={save} onReset={reset} />

      <div className="mb-8">
        <h2 className="font-display font-bold text-xl text-[var(--color-ink)] mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] shadow-[0_0_8px_var(--glow-primary)]" />
          Annual / fixed items
        </h2>
        <div className="glass-card rounded-2xl border border-[var(--border-subtle)]/80 overflow-x-auto shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
          <table className="min-w-full text-[13px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--color-paper-2)]">
                <th className="text-left font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Item</th>
                <th className="text-right font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Annual (Rs)</th>
                <th className="text-right font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Monthly equiv.</th>
                <th className="text-left font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Notes</th>
                <th></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]/60">
              {draft.fixed.map((item, idx) => (
                <tr key={item.id} className={`${idx % 2 ? "bg-[var(--color-paper-2)]/60" : "bg-[var(--color-paper)]/60"} hover:bg-[var(--color-primary)]/10 transition-colors`}>
                  <td className="px-2 py-1.5"><TextCell value={item.name} onChange={(v) => setFixed(item.id, "name", v)} disabled={!editing} /></td>
                  <td className="px-2 py-1.5"><NumCell value={item.annualAmount} onChange={(v) => setFixed(item.id, "annualAmount", v)} width="w-28" disabled={!editing} /></td>
                  <td className="px-3 py-1.5 text-right font-mono-tab text-[var(--color-ink)]/90 font-medium">{fmtRs(n(item.annualAmount) / 12)}</td>
                  <td className="px-2 py-1.5"><TextCell value={item.notes} onChange={(v) => setFixed(item.id, "notes", v)} disabled={!editing} /></td>
                  <td className="px-2 py-1.5">
                    {editing && <button onClick={() => removeFixed(item.id)} className="text-rose-400/50 hover:text-rose-400 font-bold transition-colors px-1 cursor-pointer">&times;</button>}
                  </td>
                </tr>
              ))}
              <tr className="border-t border-[var(--border-subtle)] bg-[var(--color-paper-2)] font-bold">
                <td className="px-3.5 py-3 text-[var(--color-ink)]">Total monthly equivalent</td>
                <td></td>
                <td className="px-3.5 py-3 text-right font-mono-tab text-sm neon-text-green">{fmtRs(amortized)}</td>
                <td colSpan={2}></td>
              </tr>
            </tbody>
          </table>
        </div>
        {editing && (
          <button onClick={addFixed} className="mt-3 font-body text-sm bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-slate-950 px-5 py-2.5 rounded-full font-bold shadow-[0_0_20px_var(--glow-primary)] transition-all cursor-pointer">
            + Add fixed item
          </button>
        )}
      </div>

      <div>
        <h2 className="font-display font-bold text-xl text-[var(--color-ink)] mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--color-primary)] shadow-[0_0_8px_var(--glow-primary)]" />
          Monthly expense log
        </h2>
        <div className="glass-card rounded-2xl border border-[var(--border-subtle)]/80 overflow-x-auto shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
          <table className="min-w-full text-[13px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--color-paper-2)]">
                <th className="text-left font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Month</th>
                <th className="text-right font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Rent</th>
                <th className="text-right font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">EMI</th>
                <th className="text-right font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Groceries + Travel + Other</th>
                <th className="text-right font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Amortised annual</th>
                <th className="text-right font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]/60">
              {draft.monthly.map((e, idx) => (
                <tr key={e.id} className={`${idx % 2 ? "bg-[var(--color-paper-2)]/60" : "bg-[var(--color-paper)]/60"} hover:bg-[var(--color-primary)]/10 transition-colors`}>
                  <td className="px-2 py-1.5"><TextCell value={e.month} onChange={(v) => setMonthly(e.id, "month", v)} width="w-28" disabled={!editing} /></td>
                  <td className="px-2 py-1.5"><NumCell value={e.rent} onChange={(v) => setMonthly(e.id, "rent", v)} disabled={!editing} /></td>
                  <td className="px-2 py-1.5"><NumCell value={e.emi} onChange={(v) => setMonthly(e.id, "emi", v)} disabled={!editing} /></td>
                  <td className="px-2 py-1.5"><NumCell value={e.groceries} onChange={(v) => setMonthly(e.id, "groceries", v)} width="w-24" disabled={!editing} /></td>
                  <td className="px-3 py-1.5 text-right font-mono-tab text-[var(--color-ink-muted)]">{fmtRs(amortized)}</td>
                  <td className="px-3 py-1.5 text-right font-mono-tab font-extrabold neon-text-green">{fmtRs(monthlyExpenseTotal(e, draft.fixed))}</td>
                  <td className="px-2 py-1.5">
                    {editing && <button onClick={() => removeMonth(e.id)} className="text-rose-400/50 hover:text-rose-400 font-bold transition-colors px-1 cursor-pointer">&times;</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {editing && (
          <button onClick={addMonth} className="mt-3 font-body text-sm bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-slate-950 px-5 py-2.5 rounded-full font-bold shadow-[0_0_20px_var(--glow-primary)] transition-all cursor-pointer">
            + Add month
          </button>
        )}
      </div>
    </div>
  );
}
