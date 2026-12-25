import { useState, useCallback, useEffect, useRef } from "react";
import { Download, RotateCcw, Loader2, CheckCircle2 } from "lucide-react";
import { useLedgerStore } from "./lib/storage";
import { exportWorkbook } from "./lib/exportExcel";
import { seedMonthly, seedExpenseFixed, seedExpenseMonthly, seedInsurance } from "./data/seed";
import { DEFAULT_PROJECTION_SETTINGS } from "./lib/projections";
import ThemeSelector from "./components/ThemeSelector";
import SyncMenu from "./components/SyncMenu";
import SyncSetup from "./components/SyncSetup";
import ConfirmModal from "./components/ConfirmModal";
import Dashboard from "./pages/Dashboard";
import Insights from "./pages/Insights";
import MonthlyTracker from "./pages/MonthlyTracker";
import Expenses from "./pages/Expenses";
import Insurance from "./pages/Insurance";
import Projections from "./pages/Projections";

const DEFAULTS = {
  monthly: seedMonthly,
  expenseFixed: seedExpenseFixed,
  expenseMonthly: seedExpenseMonthly,
  insurance: seedInsurance,
  projections: DEFAULT_PROJECTION_SETTINGS,
};

const TABS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "insights", label: "Insights" },
  { key: "tracker", label: "Tracker" },
  { key: "expenses", label: "Expenses" },
  { key: "insurance", label: "Insurance" },
  { key: "projections", label: "Projections" },
];

export default function App() {
  const {
    state, update, resetAll,
    cloud, phase, accessCode, syncStatus, syncError,
    createCode, tryExistingCode, createWithCode, changeCode,
  } = useLedgerStore(DEFAULTS);

  const [tab, setTab] = useState("dashboard");
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const notify = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const handleExport = () => {
    exportWorkbook(state);
    notify("Excel workbook exported.");
  };

  const handleConfirmReset = () => {
    resetAll();
    setConfirmReset(false);
    notify("Ledger reset to sample data.");
  };

  if (phase === "checking" || (cloud && phase === "loading")) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "var(--bg-canvas)" }}>
        <div className="flex items-center gap-2.5 text-ink-muted font-body text-sm">
          <Loader2 size={16} className="animate-spin text-accent" />
          Loading your ledger...
        </div>
      </div>
    );
  }

  if (cloud && phase === "setup") {
    return <SyncSetup createCode={createCode} tryExistingCode={tryExistingCode} createWithCode={createWithCode} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Compact single-row desktop header, gentle horizontal scroll nav on mobile */}
      <header className="surface-header sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="h-14 flex items-center justify-between gap-4 md:gap-8">
            {/* Zone 1: Brand wordmark */}
            <button
              type="button"
              onClick={() => setTab("dashboard")}
              className="font-display font-bold text-lg text-ink-primary tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
            >
              Wealth<span className="text-accent">App</span>
            </button>

            {/* Zone 2: Desktop primary navigation */}
            <nav aria-label="Primary" className="hidden md:flex items-center gap-1 lg:gap-2 min-w-0">
              {TABS.map((t) => {
                const active = tab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTab(t.key)}
                    className={`relative px-3 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active ? "text-ink-primary" : "text-ink-muted hover:text-ink-primary"
                    }`}
                  >
                    {t.label}
                    {active && (
                      <span
                        className="absolute left-3 right-3 -bottom-[14px] h-[2px] rounded-full"
                        style={{ backgroundColor: "var(--accent)" }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <ThemeSelector />
              {cloud && (
                <SyncMenu
                  accessCode={accessCode}
                  syncStatus={syncStatus}
                  syncError={syncError}
                  changeCode={changeCode}
                />
              )}
              <button
                type="button"
                onClick={handleExport}
                title="Export to Excel"
                className="btn-secondary flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download size={14} />
                <span className="hidden sm:inline">Export</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                title="Reset to sample data"
                aria-label="Reset data"
                className="btn-ghost p-2 rounded-lg cursor-pointer shrink-0"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          {/* Mobile tab strip */}
          <nav
            aria-label="Mobile sections"
            className="flex md:hidden items-center gap-1 overflow-x-auto pb-2 -mx-4 px-4"
          >
            {TABS.map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? "var(--accent-soft)" : "transparent",
                    color: active ? "var(--accent)" : "var(--text-muted)",
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-8">
        {tab === "dashboard" && <Dashboard state={state} onNavigate={setTab} />}
        {tab === "insights" && <Insights state={state} onNavigate={setTab} />}
        {tab === "tracker" && <MonthlyTracker state={state} update={update} onNotify={notify} />}
        {tab === "expenses" && <Expenses state={state} update={update} onNotify={notify} />}
        {tab === "insurance" && <Insurance state={state} update={update} onNotify={notify} />}
        {tab === "projections" && <Projections state={state} update={update} />}
      </main>

      <footer className="max-w-7xl w-full mx-auto px-4 md:px-8 pb-8 pt-4">
        <div className="border-t pt-4" style={{ borderColor: "var(--border-subtle)" }}>
          <p className="text-xs text-ink-muted font-body">
            {cloud
              ? "Synced across devices using your private access code."
              : "Stored locally in this browser. Use Export anytime to back up your data to Excel."}
          </p>
        </div>
      </footer>

      <ConfirmModal
        open={confirmReset}
        title="Reset all data?"
        message="This will restore all tabs back to the original sample ledger and erase any entries you have added."
        confirmLabel="Reset ledger"
        destructive
        onConfirm={handleConfirmReset}
        onCancel={() => setConfirmReset(false)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[110] flex items-center gap-2 px-4 py-2.5 rounded-lg border shadow-xl text-sm font-medium text-ink-primary animate-toast-in"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--accent-border)",
          }}
        >
          <CheckCircle2 size={15} className="text-accent shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
