import PageHeader from "../components/PageHeader";
import EditBar from "../components/EditBar";
import { NumCell, TextCell } from "../components/Cell";
import { useEditableDraft } from "../lib/useEditableDraft";
import { amortizedMonthly, monthlyExpenseTotal, fmtRs, n } from "../lib/calc";

export default function Expenses({ state, update }) {
  const committed = { fixed: state.expenseFixed, monthly: state.expenseMonthly };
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
        <h2 className="font-display text-xl text-ink mb-3">Annual / fixed items</h2>
        <div className="bg-surface rounded-2xl border border-surface-3 overflow-x-auto page-shadow">
          <table className="min-w-full text-[13px]">
            <thead>
              <tr className="border-b border-surface-3">
                <th className="text-left font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Item</th>
                <th className="text-right font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Annual (Rs)</th>
                <th className="text-right font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Monthly equiv.</th>
                <th className="text-left font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Notes</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {draft.fixed.map((item, idx) => (
                <tr key={item.id} className={idx % 2 ? "bg-surface-2/60" : ""}>
                  <td className="px-2 py-1"><TextCell value={item.name} onChange={(v) => setFixed(item.id, "name", v)} disabled={!editing} /></td>
                  <td className="px-2 py-1"><NumCell value={item.annualAmount} onChange={(v) => setFixed(item.id, "annualAmount", v)} width="w-28" disabled={!editing} /></td>
                  <td className="px-3 py-1 text-right font-mono-tab text-ink/70">{fmtRs(n(item.annualAmount) / 12)}</td>
                  <td className="px-2 py-1"><TextCell value={item.notes} onChange={(v) => setFixed(item.id, "notes", v)} disabled={!editing} /></td>
                  <td className="px-2 py-1">
                    {editing && <button onClick={() => removeFixed(item.id)} className="text-ink/30 hover:text-rust transition-colors px-1 cursor-pointer">&times;</button>}
                  </td>
                </tr>
              ))}
              <tr className="border-t border-surface-3 font-semibold">
                <td className="px-3 py-2">Total monthly equivalent</td>
                <td></td>
                <td className="px-3 py-2 text-right font-mono-tab text-[color:var(--color-brass)]">{fmtRs(amortized)}</td>
                <td colSpan={2}></td>
              </tr>
            </tbody>
          </table>
        </div>
        {editing && (
          <button onClick={addFixed} className="mt-3 font-body text-sm gradient-bg text-white px-5 py-2.5 rounded-full font-semibold shadow-[0_4px_14px_-4px_rgba(155,114,203,0.6)] hover:brightness-110 transition-colors cursor-pointer">
            + Add fixed item
          </button>
        )}
      </div>

      <div>
        <h2 className="font-display text-xl text-ink mb-3">Monthly expense log</h2>
        <div className="bg-surface rounded-2xl border border-surface-3 overflow-x-auto page-shadow">
          <table className="min-w-full text-[13px]">
            <thead>
              <tr className="border-b border-surface-3">
                <th className="text-left font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Month</th>
                <th className="text-right font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Rent</th>
                <th className="text-right font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">EMI</th>
                <th className="text-right font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Groceries + Travel + Other</th>
                <th className="text-right font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Amortised annual</th>
                <th className="text-right font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Total</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {draft.monthly.map((e, idx) => (
                <tr key={e.id} className={idx % 2 ? "bg-surface-2/60" : ""}>
                  <td className="px-2 py-1"><TextCell value={e.month} onChange={(v) => setMonthly(e.id, "month", v)} width="w-28" disabled={!editing} /></td>
                  <td className="px-2 py-1"><NumCell value={e.rent} onChange={(v) => setMonthly(e.id, "rent", v)} disabled={!editing} /></td>
                  <td className="px-2 py-1"><NumCell value={e.emi} onChange={(v) => setMonthly(e.id, "emi", v)} disabled={!editing} /></td>
                  <td className="px-2 py-1"><NumCell value={e.groceries} onChange={(v) => setMonthly(e.id, "groceries", v)} width="w-24" disabled={!editing} /></td>
                  <td className="px-3 py-1 text-right font-mono-tab text-ink/60">{fmtRs(amortized)}</td>
                  <td className="px-3 py-1 text-right font-mono-tab font-semibold text-[color:var(--color-brass)]">{fmtRs(monthlyExpenseTotal(e, draft.fixed))}</td>
                  <td className="px-2 py-1">
                    {editing && <button onClick={() => removeMonth(e.id)} className="text-ink/30 hover:text-rust transition-colors px-1 cursor-pointer">&times;</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {editing && (
          <button onClick={addMonth} className="mt-3 font-body text-sm gradient-bg text-white px-5 py-2.5 rounded-full font-semibold shadow-[0_4px_14px_-4px_rgba(155,114,203,0.6)] hover:brightness-110 transition-colors cursor-pointer">
            + Add month
          </button>
        )}
      </div>
    </div>
  );
}
