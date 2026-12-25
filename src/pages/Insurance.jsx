import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import PageHeader from "../components/PageHeader";
import EditBar from "../components/EditBar";
import KpiCard from "../components/KpiCard";
import ConfirmModal from "../components/ConfirmModal";
import { NumCell, TextCell } from "../components/Cell";
import { useEditableDraft } from "../lib/useEditableDraft";
import { fmtRs, fmtL, n } from "../lib/calc";

const FREQUENCIES = ["Annual", "Half-Yearly", "Quarterly", "Monthly"];

export default function Insurance({ state, update, onNotify }) {
  const [pendingDelete, setPendingDelete] = useState(null);

  const { editing, draft, setDraft, startEdit, reset, save } = useEditableDraft(
    state.insurance,
    (d) => {
      update("insurance", d);
      onNotify?.("Insurance policies saved.");
    }
  );

  const setField = (id, key, value) =>
    setDraft((rows) => rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)));

  const addPolicy = () => {
    if (!editing) startEdit();
    const nextId = Math.max(0, ...draft.map((r) => r.id)) + 1;
    setDraft((rows) => [
      {
        id: nextId,
        type: "New Policy",
        provider: "",
        sumAssured: null,
        premium: null,
        currentValue: null,
        frequency: "Annual",
        nextDue: "",
        notes: "",
      },
      ...rows,
    ]);
    onNotify?.("New policy added at the top — fill in details and Save changes.");
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    if (editing) {
      setDraft((rows) => rows.filter((r) => r.id !== pendingDelete.id));
    } else {
      update("insurance", state.insurance.filter((r) => r.id !== pendingDelete.id));
    }
    onNotify?.(`Removed ${pendingDelete.type}.`);
    setPendingDelete(null);
  };

  const totalPremium = draft.reduce((s, p) => s + n(p.premium), 0);
  const totalSumAssured = draft.reduce((s, p) => s + n(p.sumAssured), 0);
  const totalCurrentValue = draft.reduce((s, p) => s + n(p.currentValue), 0);

  return (
    <div>
      <PageHeader
        eyebrow="Coverage and renewals"
        title="Insurance"
        description="Track term, life, and health policies in one place. Sum Assured is the claim payout; Current Value is the surrender value for investment-linked policies (used by Projections)."
        actions={
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={addPolicy}
              className="btn-primary flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus size={15} strokeWidth={2.5} />
              Add policy
            </button>
            <EditBar editing={editing} onEdit={startEdit} onSave={save} onReset={reset} label="Edit policies" />
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard label="Total sum assured" value={fmtL(totalSumAssured / 100000)} tone="brass" />
        <KpiCard label="Current policy value" value={fmtL(totalCurrentValue / 100000)} summary="Used as the starting value for LIC in the Projections tab." />
        <KpiCard label="Total premium / year" value={fmtRs(totalPremium)} />
        <KpiCard label="Active policies" value={String(draft.length)} />
      </div>

      <div className="surface-card rounded-xl max-h-[65vh] overflow-auto">
        <table className="min-w-[960px] w-full text-[13px] border-separate border-spacing-0">
          <thead>
            <tr>
              <th className="text-left font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 left-0 z-30 border-b whitespace-nowrap" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Policy Type</th>
              <th className="text-left font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b whitespace-nowrap" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Provider</th>
              <th className="text-right font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b whitespace-nowrap" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Sum Assured (&#8377;)</th>
              <th className="text-right font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b whitespace-nowrap" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Current Value (&#8377;)</th>
              <th className="text-right font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b whitespace-nowrap" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Premium (&#8377;/yr)</th>
              <th className="text-left font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b whitespace-nowrap" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Frequency</th>
              <th className="text-left font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b whitespace-nowrap" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Next Due</th>
              <th className="text-left font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b whitespace-nowrap" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Notes</th>
              <th className="px-3 py-3 sticky top-0 z-20 border-b text-right text-xs font-medium text-ink-muted" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {draft.map((p, idx) => {
              const rowBg = idx % 2 ? "var(--bg-surface)" : "var(--bg-canvas)";
              return (
                <tr key={p.id}>
                  <td className="px-3 py-2 sticky left-0 z-10 border-b whitespace-nowrap" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                    {editing ? (
                      <TextCell value={p.type} onChange={(v) => setField(p.id, "type", v)} width="w-40" />
                    ) : (
                      <span className="font-medium text-ink-primary">{p.type}</span>
                    )}
                  </td>
                  <td className="px-2 py-2 border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                    {editing ? (
                      <TextCell value={p.provider} onChange={(v) => setField(p.id, "provider", v)} width="w-32" />
                    ) : (
                      <span className="text-ink-secondary">{p.provider || "\u2014"}</span>
                    )}
                  </td>
                  <td className="px-2 py-2 text-right border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                    {editing ? (
                      <NumCell value={p.sumAssured} onChange={(v) => setField(p.id, "sumAssured", v)} width="w-28" />
                    ) : (
                      <span className="font-mono-tab text-ink-primary px-1.5">
                        {p.sumAssured === null || p.sumAssured === undefined ? "\u2014" : fmtRs(p.sumAssured)}
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2 text-right border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                    {editing ? (
                      <NumCell value={p.currentValue} onChange={(v) => setField(p.id, "currentValue", v)} width="w-28" />
                    ) : (
                      <span className="font-mono-tab text-ink-secondary px-1.5">
                        {p.currentValue === null || p.currentValue === undefined ? "\u2014" : fmtRs(p.currentValue)}
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2 text-right border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                    {editing ? (
                      <NumCell value={p.premium} onChange={(v) => setField(p.id, "premium", v)} width="w-24" />
                    ) : (
                      <span className="font-mono-tab text-ink-primary px-1.5">
                        {p.premium === null || p.premium === undefined ? "\u2014" : fmtRs(p.premium)}
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2 border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                    {editing ? (
                      <select
                        value={p.frequency || "Annual"}
                        onChange={(e) => setField(p.id, "frequency", e.target.value)}
                        className="theme-input rounded-lg px-2 py-1.5 text-xs"
                      >
                        {FREQUENCIES.map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-ink-secondary">{p.frequency || "\u2014"}</span>
                    )}
                  </td>
                  <td className="px-2 py-2 border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                    {editing ? (
                      <TextCell value={p.nextDue} onChange={(v) => setField(p.id, "nextDue", v)} width="w-24" placeholder="e.g. Mar 2027" />
                    ) : (
                      <span className="text-ink-secondary">{p.nextDue || "\u2014"}</span>
                    )}
                  </td>
                  <td className="px-2 py-2 border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                    {editing ? (
                      <TextCell value={p.notes} onChange={(v) => setField(p.id, "notes", v)} width="w-52" />
                    ) : (
                      <span className="text-xs text-ink-muted">{p.notes || "\u2014"}</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right border-b whitespace-nowrap" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(p)}
                      aria-label={`Delete ${p.type}`}
                      className="btn-ghost hover:text-negative p-1.5 rounded-md cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
            <tr style={{ backgroundColor: "var(--bg-surface-2)" }}>
              <td className="px-3.5 py-3 font-semibold text-ink-primary sticky left-0 z-10" style={{ backgroundColor: "var(--bg-surface-2)" }}>
                Total
              </td>
              <td></td>
              <td className="px-3.5 py-3 text-right font-mono-tab font-semibold text-ink-primary">{fmtRs(totalSumAssured)}</td>
              <td className="px-3.5 py-3 text-right font-mono-tab font-semibold text-ink-secondary">{fmtRs(totalCurrentValue)}</td>
              <td className="px-3.5 py-3 text-right font-mono-tab font-bold text-accent">{fmtRs(totalPremium)}</td>
              <td colSpan={4}></td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="text-xs text-ink-muted font-body mt-5 max-w-2xl leading-relaxed">
        Note: a combined premium of &#8377;1,25,000/yr was entered as a total across term, LIC, and medical — split it across the rows above once you have the individual figures.
      </p>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete policy?"
        message={pendingDelete ? `Remove "${pendingDelete.type}" from your insurance list?` : ""}
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
