import PageHeader from "../components/PageHeader";
import { NumCell, TextCell } from "../components/Cell";
import { fmtRs, n } from "../lib/calc";

export default function Insurance({ state, update }) {
  const { insurance } = state;

  const setField = (id, key, value) =>
    update("insurance", (rows) => rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)));

  const addPolicy = () => {
    const nextId = Math.max(0, ...insurance.map((r) => r.id)) + 1;
    update("insurance", (rows) => [
      ...rows,
      { id: nextId, type: "New Policy", provider: "", sumAssured: null, premium: null, frequency: "Annual", nextDue: "", notes: "" },
    ]);
  };

  const removePolicy = (id) => update("insurance", (rows) => rows.filter((r) => r.id !== id));

  const totalPremium = insurance.reduce((s, p) => s + n(p.premium), 0);

  return (
    <div>
      <PageHeader
        eyebrow="Update on renewal"
        title="Insurance"
        description="Term, life, and health cover in one place. Update premium and sum assured whenever a policy renews or changes."
      />

      <div className="bg-paper/95 rounded-sm border border-paper-3/60 overflow-x-auto page-shadow">
        <table className="min-w-full text-[13px]">
          <thead>
            <tr className="border-b border-paper-3">
              <th className="text-left font-body font-semibold text-ink-text/70 px-3 py-2 text-[11px] uppercase tracking-wide">Policy Type</th>
              <th className="text-left font-body font-semibold text-ink-text/70 px-3 py-2 text-[11px] uppercase tracking-wide">Provider</th>
              <th className="text-right font-body font-semibold text-ink-text/70 px-3 py-2 text-[11px] uppercase tracking-wide">Sum Assured (Rs)</th>
              <th className="text-right font-body font-semibold text-ink-text/70 px-3 py-2 text-[11px] uppercase tracking-wide">Premium (Rs/yr)</th>
              <th className="text-left font-body font-semibold text-ink-text/70 px-3 py-2 text-[11px] uppercase tracking-wide">Frequency</th>
              <th className="text-left font-body font-semibold text-ink-text/70 px-3 py-2 text-[11px] uppercase tracking-wide">Next Due</th>
              <th className="text-left font-body font-semibold text-ink-text/70 px-3 py-2 text-[11px] uppercase tracking-wide">Notes</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {insurance.map((p, idx) => (
              <tr key={p.id} className={idx % 2 ? "bg-paper-2/50" : ""}>
                <td className="px-2 py-1"><TextCell value={p.type} onChange={(v) => setField(p.id, "type", v)} width="w-40" /></td>
                <td className="px-2 py-1"><TextCell value={p.provider} onChange={(v) => setField(p.id, "provider", v)} width="w-32" /></td>
                <td className="px-2 py-1"><NumCell value={p.sumAssured} onChange={(v) => setField(p.id, "sumAssured", v)} width="w-28" /></td>
                <td className="px-2 py-1"><NumCell value={p.premium} onChange={(v) => setField(p.id, "premium", v)} width="w-24" /></td>
                <td className="px-2 py-1"><TextCell value={p.frequency} onChange={(v) => setField(p.id, "frequency", v)} width="w-20" /></td>
                <td className="px-2 py-1"><TextCell value={p.nextDue} onChange={(v) => setField(p.id, "nextDue", v)} width="w-24" /></td>
                <td className="px-2 py-1"><TextCell value={p.notes} onChange={(v) => setField(p.id, "notes", v)} width="w-56" /></td>
                <td className="px-2 py-1">
                  <button onClick={() => removePolicy(p.id)} className="text-ink-text/30 hover:text-rust transition-colors px-1">&times;</button>
                </td>
              </tr>
            ))}
            <tr className="border-t border-paper-3 font-semibold">
              <td className="px-3 py-2">Total premium / yr</td>
              <td colSpan={2}></td>
              <td className="px-3 py-2 text-right font-mono-tab text-[color:var(--color-brass)]">{fmtRs(totalPremium)}</td>
              <td colSpan={4}></td>
            </tr>
          </tbody>
        </table>
      </div>
      <button onClick={addPolicy} className="mt-4 font-body text-sm bg-brass hover:bg-brass-bright text-ink px-4 py-2 rounded-sm font-medium transition-colors">
        + Add policy
      </button>

      <p className="text-xs text-paper/40 font-body mt-6 max-w-xl">
        Note: a combined premium of \u20b91,25,000/yr was given as a total across term, LIC, and medical \u2014 split it across the rows above once you have the individual figures.
      </p>
    </div>
  );
}
