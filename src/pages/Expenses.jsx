import { useMemo, useState } from "react";
import { Plus, Trash2, ArrowDownWideNarrow } from "lucide-react";
import PageHeader from "../components/PageHeader";
import EditBar from "../components/EditBar";
import KpiCard from "../components/KpiCard";
import ConfirmModal from "../components/ConfirmModal";
import { NumCell, TextCell } from "../components/Cell";
import { useEditableDraft } from "../lib/useEditableDraft";
import { amortizedMonthly, monthlyExpenseTotal, fmtRs, n } from "../lib/calc";
import { sortMonthsDesc, getLatestMonth, suggestNextMonth } from "../lib/months";

export default function Expenses({ state, update, onNotify }) {
  const [pendingDelete, setPendingDelete] = useState(null);

  const committed = useMemo(
    () => ({
      fixed: state.expenseFixed,
      monthly: sortMonthsDesc(state.expenseMonthly),
    }),
    [state.expenseFixed, state.expenseMonthly]
  );

  const { editing, draft, setDraft, startEdit, reset, save } = useEditableDraft(committed, (d) => {
    update("expenseFixed", d.fixed);
    update("expenseMonthly", sortMonthsDesc(d.monthly));
    onNotify?.("Expenses saved.");
  });

  const amortized = amortizedMonthly(draft.fixed);
  const totalAnnualFixed = draft.fixed.reduce((s, i) => s + n(i.annualAmount), 0);
  const orderedMonthly = useMemo(() => sortMonthsDesc(draft.monthly), [draft.monthly]);
  const latestExpense = useMemo(() => getLatestMonth(draft.monthly), [draft.monthly]);
  const latestTotal = latestExpense ? monthlyExpenseTotal(latestExpense, draft.fixed) : 0;

  const setFixed = (id, key, value) =>
    setDraft((d) => ({ ...d, fixed: d.fixed.map((r) => (r.id === id ? { ...r, [key]: value } : r)) }));

  const addFixed = () => {
    if (!editing) startEdit();
    const nextId = Math.max(0, ...draft.fixed.map((r) => r.id)) + 1;
    setDraft((d) => ({
      ...d,
      fixed: [{ id: nextId, name: "New fixed item", annualAmount: 0, notes: "" }, ...d.fixed],
    }));
  };

  const removeFixed = (id) => setDraft((d) => ({ ...d, fixed: d.fixed.filter((r) => r.id !== id) }));

  const setMonthly = (id, key, value) =>
    setDraft((d) => ({ ...d, monthly: d.monthly.map((r) => (r.id === id ? { ...r, [key]: value } : r)) }));

  const addMonth = () => {
    if (!editing) startEdit();
    const nextId = Math.max(0, ...draft.monthly.map((r) => r.id)) + 1;
    const latest = getLatestMonth(draft.monthly);
    const suggestedMonth = suggestNextMonth(draft.monthly);
    setDraft((d) => ({
      ...d,
      monthly: [
        {
          id: nextId,
          month: suggestedMonth,
          rent: latest?.rent ?? null,
          emi: latest?.emi ?? null,
          groceries: latest?.groceries ?? null,
        },
        ...d.monthly,
      ],
    }));
    onNotify?.(`Added ${suggestedMonth} at the top — edit values and Save changes.`);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    if (pendingDelete.kind === "fixed") {
      if (editing) {
        removeFixed(pendingDelete.item.id);
      } else {
        update("expenseFixed", state.expenseFixed.filter((r) => r.id !== pendingDelete.item.id));
      }
      onNotify?.(`Removed ${pendingDelete.item.name}.`);
    } else {
      if (editing) {
        setDraft((d) => ({ ...d, monthly: d.monthly.filter((r) => r.id !== pendingDelete.item.id) }));
      } else {
        update("expenseMonthly", state.expenseMonthly.filter((r) => r.id !== pendingDelete.item.id));
      }
      onNotify?.(`Removed ${pendingDelete.item.month}.`);
    }
    setPendingDelete(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Monthly and annual spend"
        title="Expenses"
        description="Annual items are amortised into a monthly equivalent automatically. New months appear at the top in descending order."
        actions={
          <EditBar editing={editing} onEdit={startEdit} onSave={save} onReset={reset} label="Edit expenses" />
        }
      />

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <KpiCard
          label={latestExpense ? `Total spend (${latestExpense.month})` : "Latest month total"}
          value={latestExpense ? fmtRs(latestTotal) : "\u2014"}
          tone="brass"
          summary="Sum of Rent, EMI, Groceries + Travel + Other, plus the monthly equivalent of your annual fixed items."
        />
        <KpiCard
          label="Amortised annual / month"
          value={fmtRs(amortized)}
          summary="One-twelfth of all annual/fixed items below, added to every month's total expense."
        />
        <KpiCard
          label="Total annual fixed items"
          value={fmtRs(totalAnnualFixed)}
          sub={`${draft.fixed.length} item${draft.fixed.length === 1 ? "" : "s"}`}
        />
      </div>

      {/* Monthly expense log (newest first — put above annual items for faster monthly workflow!) */}
      <div className="mb-10">
        <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
          <div className="flex items-center gap-3">
            <h2 className="font-display font-semibold text-lg text-ink-primary">
              Monthly expense log
            </h2>
            <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
              <ArrowDownWideNarrow size={13} />
              Descending
            </span>
          </div>
          <button
            type="button"
            onClick={addMonth}
            className="btn-primary flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus size={14} strokeWidth={2.5} />
            Add month
          </button>
        </div>

        <div className="surface-card rounded-xl max-h-[60vh] overflow-auto">
          <table className="w-full min-w-[720px] text-[13px] border-separate border-spacing-0">
            <thead>
              <tr>
                <th
                  className="text-left font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 left-0 z-30 border-b whitespace-nowrap"
                  style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}
                >
                  Month
                </th>
                <th
                  className="text-right font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b whitespace-nowrap"
                  style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}
                >
                  Rent (&#8377;)
                </th>
                <th
                  className="text-right font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b whitespace-nowrap"
                  style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}
                >
                  EMI (&#8377;)
                </th>
                <th
                  className="text-right font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b whitespace-nowrap"
                  style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}
                >
                  Groceries + Travel + Other (&#8377;)
                </th>
                <th
                  className="text-right font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b whitespace-nowrap"
                  style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}
                >
                  Amortised / mo
                </th>
                <th
                  className="text-right font-body font-semibold text-xs text-accent px-3.5 py-3 sticky top-0 z-20 border-b whitespace-nowrap"
                  style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}
                >
                  Total
                </th>
                <th
                  className="px-3 py-3 sticky top-0 z-20 border-b text-right text-xs font-medium text-ink-muted"
                  style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {orderedMonthly.map((e, idx) => {
                const rowBg = idx % 2 ? "var(--bg-surface)" : "var(--bg-canvas)";
                const isLatest = latestExpense && e.id === latestExpense.id;
                return (
                  <tr key={e.id}>
                    <td
                      className="px-3 py-2 sticky left-0 z-10 border-b whitespace-nowrap"
                      style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}
                    >
                      {editing ? (
                        <TextCell value={e.month} onChange={(v) => setMonthly(e.id, "month", v)} width="w-32" />
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-ink-primary">{e.month}</span>
                          {isLatest && <span className="text-[11px] text-accent font-medium">Latest</span>}
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-2 text-right border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                      {editing ? (
                        <NumCell value={e.rent} onChange={(v) => setMonthly(e.id, "rent", v)} width="w-28" />
                      ) : (
                        <span className="font-mono-tab text-ink-secondary px-1.5">
                          {e.rent === null || e.rent === undefined ? "\u2014" : fmtRs(e.rent)}
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-2 text-right border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                      {editing ? (
                        <NumCell value={e.emi} onChange={(v) => setMonthly(e.id, "emi", v)} width="w-28" />
                      ) : (
                        <span className="font-mono-tab text-ink-secondary px-1.5">
                          {e.emi === null || e.emi === undefined ? "\u2014" : fmtRs(e.emi)}
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-2 text-right border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                      {editing ? (
                        <NumCell value={e.groceries} onChange={(v) => setMonthly(e.id, "groceries", v)} width="w-28" />
                      ) : (
                        <span className="font-mono-tab text-ink-secondary px-1.5">
                          {e.groceries === null || e.groceries === undefined ? "\u2014" : fmtRs(e.groceries)}
                        </span>
                      )}
                    </td>
                    <td className="px-3.5 py-2 text-right font-mono-tab text-ink-muted border-b whitespace-nowrap" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                      {fmtRs(amortized)}
                    </td>
                    <td className="px-3.5 py-2 text-right font-mono-tab font-bold text-accent border-b whitespace-nowrap" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                      {fmtRs(monthlyExpenseTotal(e, draft.fixed))}
                    </td>
                    <td className="px-3 py-2 text-right border-b whitespace-nowrap" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                      <button
                        type="button"
                        onClick={() => setPendingDelete({ kind: "monthly", item: e })}
                        aria-label={`Delete ${e.month}`}
                        className="btn-ghost hover:text-negative p-1.5 rounded-md cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Annual / fixed items */}
      <div>
        <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
          <h2 className="font-display font-semibold text-lg text-ink-primary">
            Annual / fixed items
          </h2>
          <button
            type="button"
            onClick={addFixed}
            className="btn-secondary flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus size={14} />
            Add fixed item
          </button>
        </div>

        <div className="surface-card rounded-xl max-h-[55vh] overflow-auto">
          <table className="w-full min-w-[640px] text-[13px] border-separate border-spacing-0">
            <thead>
              <tr>
                <th className="text-left font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Item</th>
                <th className="text-right font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Annual (&#8377;)</th>
                <th className="text-right font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Monthly equiv.</th>
                <th className="text-left font-body font-semibold text-xs text-ink-muted px-3.5 py-3 sticky top-0 z-20 border-b" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Notes</th>
                <th className="px-3 py-3 sticky top-0 z-20 border-b text-right text-xs font-medium text-ink-muted" style={{ backgroundColor: "var(--bg-surface-2)", borderColor: "var(--border-subtle)" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {draft.fixed.map((item, idx) => {
                const rowBg = idx % 2 ? "var(--bg-surface)" : "var(--bg-canvas)";
                return (
                  <tr key={item.id}>
                    <td className="px-3 py-2 border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                      {editing ? (
                        <TextCell value={item.name} onChange={(v) => setFixed(item.id, "name", v)} />
                      ) : (
                        <span className="font-medium text-ink-primary">{item.name}</span>
                      )}
                    </td>
                    <td className="px-2 py-2 text-right border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                      {editing ? (
                        <NumCell value={item.annualAmount} onChange={(v) => setFixed(item.id, "annualAmount", v)} width="w-28" />
                      ) : (
                        <span className="font-mono-tab text-ink-secondary px-1.5">{fmtRs(item.annualAmount)}</span>
                      )}
                    </td>
                    <td className="px-3.5 py-2 text-right font-mono-tab text-ink-primary font-medium border-b whitespace-nowrap" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                      {fmtRs(n(item.annualAmount) / 12)}
                    </td>
                    <td className="px-3 py-2 border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                      {editing ? (
                        <TextCell value={item.notes} onChange={(v) => setFixed(item.id, "notes", v)} />
                      ) : (
                        <span className="text-ink-muted text-xs">{item.notes || "\u2014"}</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right border-b" style={{ backgroundColor: rowBg, borderColor: "var(--border-subtle)" }}>
                      <button
                        type="button"
                        onClick={() => setPendingDelete({ kind: "fixed", item })}
                        aria-label={`Delete ${item.name}`}
                        className="btn-ghost hover:text-negative p-1.5 rounded-md cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              <tr style={{ backgroundColor: "var(--bg-surface-2)" }}>
                <td className="px-3.5 py-3 font-semibold text-ink-primary">Total monthly equivalent</td>
                <td className="px-3.5 py-3 text-right font-mono-tab text-ink-secondary font-medium">{fmtRs(totalAnnualFixed)}</td>
                <td className="px-3.5 py-3 text-right font-mono-tab font-bold text-accent">{fmtRs(amortized)}</td>
                <td colSpan={2}></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title={pendingDelete?.kind === "fixed" ? "Delete fixed item?" : "Delete expense month?"}
        message={
          pendingDelete
            ? pendingDelete.kind === "fixed"
              ? `Remove "${pendingDelete.item.name}"? This updates the amortised monthly amount across all months.`
              : `Remove "${pendingDelete.item.month}" from your expense log?`
            : ""
        }
        confirmLabel="Delete"
        destructive
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
