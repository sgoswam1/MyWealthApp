import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search, ArrowDownWideNarrow } from "lucide-react";
import PageHeader from "../components/PageHeader";
import EditBar from "../components/EditBar";
import ConfirmModal from "../components/ConfirmModal";
import MonthEntryDrawer from "../components/MonthEntryDrawer";
import { NumCell, TextCell } from "../components/Cell";
import { useEditableDraft } from "../lib/useEditableDraft";
import { totalAssets, netWorth, mfProfit, stocksProfit, fmtL, n } from "../lib/calc";
import { sortMonthsDesc, getLatestMonth, suggestNextMonth } from "../lib/months";

const ALL_COLS = [
  { key: "month", label: "Month", type: "text", sticky: true, groups: ["summary", "investments", "reserves", "income", "all"] },
  { key: "netWorth", label: "Net Worth", type: "computed", compute: netWorth, emphasize: true, groups: ["summary", "all"] },
  { key: "totalAssets", label: "Total Assets", type: "computed", compute: totalAssets, groups: ["summary", "all"] },
  { key: "loanOutstanding", label: "Loan", type: "number", groups: ["summary", "reserves", "all"] },
  { key: "mf", label: "Mutual Funds", type: "number", groups: ["summary", "investments", "all"] },
  { key: "mfInvested", label: "MF Invested", type: "number", groups: ["investments", "all"] },
  { key: "mfProfit", label: "MF Profit", type: "computed", compute: mfProfit, profit: true, groups: ["investments", "all"] },
  { key: "stocks", label: "Stocks", type: "number", groups: ["summary", "investments", "all"] },
  { key: "stocksInvested", label: "Stocks Invested", type: "number", groups: ["investments", "all"] },
  { key: "stocksProfit", label: "Stocks Profit", type: "computed", compute: stocksProfit, profit: true, groups: ["investments", "all"] },
  { key: "propertyTracked", label: "Property (Tracked)", type: "number", groups: ["reserves", "all"] },
  { key: "propertyOther", label: "Property (Other)", type: "number", groups: ["reserves", "all"] },
  { key: "ppf", label: "PPF", type: "number", groups: ["reserves", "all"] },
  { key: "epf", label: "EPF", type: "number", groups: ["reserves", "all"] },
  { key: "bankFd", label: "Bank FD", type: "number", groups: ["reserves", "all"] },
  { key: "emergencyFund", label: "Emergency Fund", type: "number", groups: ["reserves", "all"] },
  { key: "backupSalary", label: "Backup Salary", type: "number", groups: ["reserves", "all"] },
  { key: "salaryIncome", label: "Salary Income", type: "number", groups: ["summary", "income", "all"] },
  { key: "otherInflow", label: "Other Inflow", type: "number", groups: ["income", "all"] },
];

const VIEW_TABS = [
  { key: "summary", label: "Summary" },
  { key: "investments", label: "Investments" },
  { key: "reserves", label: "Assets & Debt" },
  { key: "income", label: "Income" },
  { key: "all", label: "All columns" },
];

function buildNewRow(existingRows) {
  const nextId = Math.max(0, ...existingRows.map((r) => r.id)) + 1;
  const latest = getLatestMonth(existingRows);
  return {
    id: nextId,
    month: suggestNextMonth(existingRows),
    propertyTracked: latest?.propertyTracked ?? 0,
    propertyOther: latest?.propertyOther ?? 0,
    mf: latest?.mf ?? 0,
    mfInvested: latest?.mfInvested ?? null,
    stocks: latest?.stocks ?? 0,
    stocksInvested: latest?.stocksInvested ?? null,
    ppf: latest?.ppf ?? 0,
    epf: latest?.epf ?? 0,
    bankFd: latest?.bankFd ?? 0,
    emergencyFund: latest?.emergencyFund ?? 0,
    backupSalary: latest?.backupSalary ?? 0,
    loanOutstanding: latest?.loanOutstanding ?? 0,
    salaryIncome: latest?.salaryIncome ?? null,
    otherInflow: null,
  };
}

export default function MonthlyTracker({ state, update, onNotify }) {
  const [view, setView] = useState("summary");
  const [query, setQuery] = useState("");
  const [drawerState, setDrawerState] = useState({ open: false, mode: "add", data: null });
  const [pendingDelete, setPendingDelete] = useState(null);

  const sortedCommitted = useMemo(() => sortMonthsDesc(state.monthly), [state.monthly]);

  const { editing, draft, setDraft, startEdit, reset, save } = useEditableDraft(
    sortedCommitted,
    (d) => {
      const next = sortMonthsDesc(d);
      update("monthly", next);
      onNotify?.("Monthly Tracker changes saved.");
    }
  );

  const cols = useMemo(
    () => ALL_COLS.filter((c) => c.groups.includes(view)),
    [view]
  );

  const displayRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    // Keep new/edited rows visible in descending order
    const ordered = sortMonthsDesc(draft);
    if (!q) return ordered;
    return ordered.filter((r) => String(r.month || "").toLowerCase().includes(q));
  }, [draft, query]);

  const latestRow = useMemo(() => getLatestMonth(draft), [draft]);

  const setField = (id, key, value) => {
    setDraft((rows) => rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  };

  const openAddDrawer = () => {
    const fresh = buildNewRow(draft);
    setDrawerState({ open: true, mode: "add", data: fresh });
  };

  const openEditDrawer = (row) => {
    setDrawerState({ open: true, mode: "edit", data: { ...row } });
  };

  const handleDrawerSave = (record) => {
    if (editing) {
      // Update active inline draft so nothing is lost
      setDraft((rows) => {
        const updated =
          drawerState.mode === "add"
            ? [record, ...rows]
            : rows.map((r) => (r.id === record.id ? record : r));
        return sortMonthsDesc(updated);
      });
    } else {
      const updated =
        drawerState.mode === "add"
          ? [record, ...state.monthly]
          : state.monthly.map((r) => (r.id === record.id ? record : r));
      update("monthly", sortMonthsDesc(updated));
    }
    setDrawerState({ open: false, mode: "add", data: null });
    onNotify?.(
      drawerState.mode === "add"
        ? `Added ${record.month} at the top of your tracker.`
        : `Updated ${record.month}.`
    );
  };

  const handleAddInlineRow = () => {
    const fresh = buildNewRow(draft);
    setDraft((rows) => [fresh, ...rows]);
    onNotify?.(`New row (${fresh.month}) added at the top.`);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    if (editing) {
      setDraft((rows) => rows.filter((r) => r.id !== pendingDelete.id));
    } else {
      update("monthly", state.monthly.filter((r) => r.id !== pendingDelete.id));
    }
    onNotify?.(`Removed ${pendingDelete.month}.`);
    setPendingDelete(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Newest month first"
        title="Monthly Tracker"
        description="Add or edit a month in the side panel without scrolling across columns, or switch views to edit inline like a spreadsheet. All values are in Rs Lakhs."
        actions={
          <button
            type="button"
            onClick={openAddDrawer}
            className="btn-primary flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus size={15} strokeWidth={2.5} />
            Add month
          </button>
        }
      />

      {/* Quick Summary Strip */}
      {latestRow && (
        <div
          className="surface-card rounded-xl px-5 py-3.5 mb-5 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm"
        >
          <div className="flex items-baseline gap-2">
            <span className="text-xs text-ink-muted">Latest</span>
            <span className="font-display font-semibold text-ink-primary">{latestRow.month}</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xs text-ink-muted">Net Worth</span>
            <span className="font-mono-tab font-bold text-accent">{fmtL(netWorth(latestRow))}</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xs text-ink-muted">Total Assets</span>
            <span className="font-mono-tab font-semibold text-ink-primary">{fmtL(totalAssets(latestRow))}</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xs text-ink-muted">Loan</span>
            <span className="font-mono-tab font-medium text-negative">{fmtL(n(latestRow.loanOutstanding))}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-ink-muted ml-auto">
            <ArrowDownWideNarrow size={13} />
            <span>{draft.length} month{draft.length === 1 ? "" : "s"} &middot; Descending</span>
          </div>
        </div>
      )}

      {/* Toolbar: Column Group Tabs + Search + Inline Edit */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
        <div
          className="flex items-center gap-1 p-1 rounded-lg border overflow-x-auto max-w-full"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
          }}
        >
          {VIEW_TABS.map((t) => {
            const active = view === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setView(t.key)}
                className="px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: active ? "var(--accent-soft)" : "transparent",
                  color: active ? "var(--accent)" : "var(--text-muted)",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter month..."
              aria-label="Filter months"
              className="theme-input rounded-lg pl-8 pr-3 py-2 text-xs w-40 sm:w-44"
            />
          </div>

          <EditBar
            editing={editing}
            onEdit={startEdit}
            onSave={save}
            onReset={reset}
            label="Inline edit"
            extra={
              editing && (
                <button
                  type="button"
                  onClick={handleAddInlineRow}
                  className="btn-secondary flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus size={13} />
                  Add top row
                </button>
              )
            }
          />
        </div>
      </div>

      {/* Data Table */}
      <div className="surface-card rounded-xl max-h-[68vh] overflow-auto">
        {displayRows.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-sm text-ink-muted mb-4">
              {query ? `No months match "${query}".` : "No months logged yet."}
            </p>
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="btn-secondary text-sm px-4 py-2 rounded-lg cursor-pointer"
              >
                Clear filter
              </button>
            ) : (
              <button
                type="button"
                onClick={openAddDrawer}
                className="btn-primary text-sm px-4 py-2 rounded-lg cursor-pointer"
              >
                Add your first month
              </button>
            )}
          </div>
        ) : (
          <table className={`text-[13px] border-separate border-spacing-0 ${view === "all" ? "min-w-max" : "w-full min-w-[680px]"}`}>
            <thead>
              <tr>
                {cols.map((c) => (
                  <th
                    key={c.key}
                    className={`font-body font-semibold text-xs px-3.5 py-3 whitespace-nowrap sticky top-0 border-b
                      ${c.sticky ? "left-0 z-30 text-left" : "z-20 text-right"}`}
                    style={{
                      backgroundColor: "var(--bg-surface-2)",
                      color: c.emphasize ? "var(--accent)" : "var(--text-muted)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    {c.label}
                  </th>
                ))}
                <th
                  className="px-3 py-3 sticky top-0 right-0 z-20 border-b text-right text-xs font-medium text-ink-muted whitespace-nowrap"
                  style={{
                    backgroundColor: "var(--bg-surface-2)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {displayRows.map((r, idx) => {
                const isLatest = latestRow && r.id === latestRow.id;
                const rowBg = idx % 2 ? "var(--bg-surface)" : "var(--bg-canvas)";
                return (
                  <tr key={r.id} className="group transition-colors">
                    {cols.map((c) => {
                      if (c.type === "computed") {
                        const val = c.compute(r);
                        const colorClass = c.emphasize
                          ? "text-accent font-bold"
                          : c.profit && val !== null
                          ? val >= 0
                            ? "text-positive font-medium"
                            : "text-negative font-medium"
                          : "text-ink-primary font-medium";
                        return (
                          <td
                            key={c.key}
                            className={`px-3.5 py-2.5 text-right font-mono-tab whitespace-nowrap border-b ${colorClass}`}
                            style={{
                              backgroundColor: rowBg,
                              borderColor: "var(--border-subtle)",
                            }}
                          >
                            {fmtL(val)}
                          </td>
                        );
                      }

                      if (c.sticky) {
                        return (
                          <td
                            key={c.key}
                            className="px-3 py-2 sticky left-0 z-10 border-b whitespace-nowrap"
                            style={{
                              backgroundColor: rowBg,
                              borderColor: "var(--border-subtle)",
                            }}
                          >
                            {editing ? (
                              <TextCell
                                value={r[c.key]}
                                onChange={(v) => setField(r.id, c.key, v)}
                                width="w-32"
                              />
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-ink-primary">{r.month}</span>
                                {isLatest && (
                                  <span className="text-[11px] text-accent font-medium">Latest</span>
                                )}
                              </div>
                            )}
                          </td>
                        );
                      }

                      return (
                        <td
                          key={c.key}
                          className="px-2 py-2 text-right border-b whitespace-nowrap"
                          style={{
                            backgroundColor: rowBg,
                            borderColor: "var(--border-subtle)",
                          }}
                        >
                          {editing ? (
                            <NumCell
                              value={r[c.key]}
                              onChange={(v) => setField(r.id, c.key, v)}
                              width="w-24"
                            />
                          ) : (
                            <span
                              className={`font-mono-tab px-1.5 ${
                                r[c.key] === null || r[c.key] === undefined
                                  ? "text-ink-muted"
                                  : c.key === "loanOutstanding" && n(r[c.key]) > 0
                                  ? "text-negative font-medium"
                                  : "text-ink-secondary"
                              }`}
                            >
                              {r[c.key] === null || r[c.key] === undefined
                                ? "\u2014"
                                : fmtL(r[c.key])}
                            </span>
                          )}
                        </td>
                      );
                    })}

                    <td
                      className="px-3 py-2 border-b text-right whitespace-nowrap"
                      style={{
                        backgroundColor: rowBg,
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditDrawer(r)}
                          aria-label={`Edit ${r.month}`}
                          title={`Edit ${r.month}`}
                          className="btn-ghost p-1.5 rounded-md cursor-pointer"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(r)}
                          aria-label={`Delete ${r.month}`}
                          title={`Delete ${r.month}`}
                          className="btn-ghost hover:text-negative p-1.5 rounded-md cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <MonthEntryDrawer
        open={drawerState.open}
        mode={drawerState.mode}
        initialData={drawerState.data}
        previousMonth={latestRow}
        existingRows={draft}
        onClose={() => setDrawerState({ open: false, mode: "add", data: null })}
        onSave={handleDrawerSave}
      />

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete month entry?"
        message={
          pendingDelete
            ? `Remove "${pendingDelete.month}" from your Monthly Tracker? This will update Dashboard charts, comparisons, and Insights.`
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
