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

      <div className="bg-surface rounded-2xl border border-surface-3 overflow-x-auto page-shadow">
        <table className="min-w-full text-[13px]">
          <thead>
            <tr className="border-b border-surface-3">
              <th className="text-left font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Policy Type</th>
              <th className="text-left font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Provider</th>
              <th className="text-right font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Sum Assured (Rs)</th>
              <th className="text-right font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Current Value (Rs)</th>
              <th className="text-right font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Premium (Rs/yr)</th>
              <th className="text-left font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Frequency</th>
              <th className="text-left font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Next Due</th>
              <th className="text-left font-body font-semibold text-ink/70 px-3 py-2 text-[11px] uppercase tracking-wide">Notes</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {draft.map((p, idx) => (
              <tr key={p.id} className={idx % 2 ? "bg-surface-2/60" : ""}>
                <td className="px-2 py-1"><TextCell value={p.type} onChange={(v) => setField(p.id, "type", v)} width="w-40" disabled={!editing} /></td>
                <td className="px-2 py-1"><TextCell value={p.provider} onChange={(v) => setField(p.id, "provider", v)} width="w-32" disabled={!editing} /></td>
                <td className="px-2 py-1"><NumCell value={p.sumAssured} onChange={(v) => setField(p.id, "sumAssured", v)} width="w-28" disabled={!editing} /></td>
                <td className="px-2 py-1"><NumCell value={p.currentValue} onChange={(v) => setField(p.id, "currentValue", v)} width="w-28" disabled={!editing} /></td>
                <td className="px-2 py-1"><NumCell value={p.premium} onChange={(v) => setField(p.id, "premium", v)} width="w-24" disabled={!editing} /></td>
                <td className="px-2 py-1"><TextCell value={p.frequency} onChange={(v) => setField(p.id, "frequency", v)} width="w-20" disabled={!editing} /></td>
                <td className="px-2 py-1"><TextCell value={p.nextDue} onChange={(v) => setField(p.id, "nextDue", v)} width="w-24" disabled={!editing} /></td>
                <td className="px-2 py-1"><TextCell value={p.notes} onChange={(v) => setField(p.id, "notes", v)} width="w-56" disabled={!editing} /></td>
                <td className="px-2 py-1">
                  {editing && <button onClick={() => removePolicy(p.id)} className="text-ink/30 hover:text-rust transition-colors px-1 cursor-pointer">&times;</button>}
                </td>
              </tr>
            ))}
            <tr className="border-t border-surface-3 font-semibold">
              <td className="px-3 py-2">Total premium / yr</td>
              <td colSpan={3}></td>
              <td className="px-3 py-2 text-right font-mono-tab text-[color:var(--color-brass)]">{fmtRs(totalPremium)}</td>
              <td colSpan={4}></td>
            </tr>
          </tbody>
        </table>
      </div>
      {editing && (
        <button onClick={addPolicy} className="mt-4 font-body text-sm gradient-bg text-white px-5 py-2.5 rounded-full font-semibold shadow-[0_4px_14px_-4px_rgba(155,114,203,0.6)] hover:brightness-110 transition-colors cursor-pointer">
          + Add policy
        </button>
      )}

      <p className="text-xs text-ink/40 font-body mt-6 max-w-xl">
        {"Note: a combined premium of \u20b91,25,000/yr was given as a total across term, LIC, and medical \u2014 split it across the rows above once you have the individual figures."}
      </p>
    </div>
  );
}
