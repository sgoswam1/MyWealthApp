import PageHeader from "../components/PageHeader";
import EditBar from "../components/EditBar";
import { NumCell, TextCell } from "../components/Cell";
import { useEditableDraft } from "../lib/useEditableDraft";
import { fmtRs, n } from "../lib/calc";

export default function Insurance({ state, update }) {
  const { editing, draft, setDraft, startEdit, reset, save } = useEditableDraft(
    state.insurance,
    (d) => update("insurance", d)
  );

  const setField = (id, key, value) =>
    setDraft((rows) => rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)));

  const addPolicy = () => {
    const nextId = Math.max(0, ...draft.map((r) => r.id)) + 1;
    setDraft((rows) => [
      ...rows,
      { id: nextId, type: "New Policy", provider: "", sumAssured: null, premium: null, currentValue: null, frequency: "Annual", nextDue: "", notes: "" },
    ]);
  };

  const removePolicy = (id) => setDraft((rows) => rows.filter((r) => r.id !== id));

  const totalPremium = draft.reduce((s, p) => s + n(p.premium), 0);

  return (
    <div>
      <PageHeader
        eyebrow="Update on renewal"
        title="Insurance"
        description="Term, life, and health cover in one place. Sum Assured is the payout on death/claim; Current Value is what an investment-linked policy (like LIC endowment or a ULIP) is actually worth today if you surrendered it — they're different numbers, and only Current Value feeds the Projections tab."
      />

      <EditBar editing={editing} onEdit={startEdit} onSave={save} onReset={reset} />

      <div className="glass-card rounded-2xl border border-[var(--border-subtle)]/80 overflow-x-auto shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
        <table className="min-w-full text-[13px]">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--color-paper-2)]">
              <th className="text-left font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Policy Type</th>
              <th className="text-left font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Provider</th>
              <th className="text-right font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Sum Assured (Rs)</th>
              <th className="text-right font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Current Value (Rs)</th>
              <th className="text-right font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Premium (Rs/yr)</th>
              <th className="text-left font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Frequency</th>
              <th className="text-left font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Next Due</th>
              <th className="text-left font-body font-bold text-[var(--color-primary)] px-3 py-3 text-[11px] uppercase tracking-wider">Notes</th>
              <th></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]/60">
            {draft.map((p, idx) => (
              <tr key={p.id} className={`${idx % 2 ? "bg-[var(--color-paper-2)]/60" : "bg-[var(--color-paper)]/60"} hover:bg-[var(--color-primary)]/10 transition-colors`}>
                <td className="px-2 py-1.5"><TextCell value={p.type} onChange={(v) => setField(p.id, "type", v)} width="w-40" disabled={!editing} /></td>
                <td className="px-2 py-1.5"><TextCell value={p.provider} onChange={(v) => setField(p.id, "provider", v)} width="w-32" disabled={!editing} /></td>
                <td className="px-2 py-1.5"><NumCell value={p.sumAssured} onChange={(v) => setField(p.id, "sumAssured", v)} width="w-28" disabled={!editing} /></td>
                <td className="px-2 py-1.5"><NumCell value={p.currentValue} onChange={(v) => setField(p.id, "currentValue", v)} width="w-28" disabled={!editing} /></td>
                <td className="px-2 py-1.5"><NumCell value={p.premium} onChange={(v) => setField(p.id, "premium", v)} width="w-24" disabled={!editing} /></td>
                <td className="px-2 py-1.5"><TextCell value={p.frequency} onChange={(v) => setField(p.id, "frequency", v)} width="w-20" disabled={!editing} /></td>
                <td className="px-2 py-1.5"><TextCell value={p.nextDue} onChange={(v) => setField(p.id, "nextDue", v)} width="w-24" disabled={!editing} /></td>
                <td className="px-2 py-1.5"><TextCell value={p.notes} onChange={(v) => setField(p.id, "notes", v)} width="w-56" disabled={!editing} /></td>
                <td className="px-2 py-1.5">
                  {editing && <button onClick={() => removePolicy(p.id)} className="text-rose-400/50 hover:text-rose-400 font-bold transition-colors px-1 cursor-pointer">&times;</button>}
                </td>
              </tr>
            ))}
            <tr className="border-t border-[var(--border-subtle)] bg-[var(--color-paper-2)] font-bold">
              <td className="px-3.5 py-3 text-[var(--color-ink)]">Total premium / yr</td>
              <td colSpan={3}></td>
              <td className="px-3.5 py-3 text-right font-mono-tab text-sm neon-text-green">{fmtRs(totalPremium)}</td>
              <td colSpan={4}></td>
            </tr>
          </tbody>
        </table>
      </div>
      {editing && (
        <button onClick={addPolicy} className="mt-4 font-body text-sm bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-slate-950 px-5 py-2.5 rounded-full font-bold shadow-[0_0_20px_var(--glow-primary)] transition-all cursor-pointer">
          + Add policy
        </button>
      )}

      <p className="text-xs text-[var(--color-ink-muted)]/70 font-body mt-6 max-w-xl">
        {"Note: a combined premium of \u20b91,25,000/yr was given as a total across term, LIC, and medical \u2014 split it across the rows above once you have the individual figures."}
      </p>
    </div>
  );
}
