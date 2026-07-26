import { useState } from "react";
import { Sparkles, LayoutDashboard, Lightbulb, Table2, Receipt, ShieldCheck, TrendingUp, Download, RotateCcw, Loader2 } from "lucide-react";
import { useLedgerStore } from "./lib/storage";
import { exportWorkbook } from "./lib/exportExcel";
import { seedMonthly, seedExpenseFixed, seedExpenseMonthly, seedInsurance } from "./data/seed";
import { DEFAULT_PROJECTION_SETTINGS } from "./lib/projections";
import SyncSetup from "./components/SyncSetup";
import SyncMenu from "./components/SyncMenu";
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
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "insights", label: "Insights", icon: Lightbulb },
  { key: "tracker", label: "Monthly Tracker", icon: Table2 },
  { key: "expenses", label: "Expenses", icon: Receipt },
  { key: "insurance", label: "Insurance", icon: ShieldCheck },
  { key: "projections", label: "Projections", icon: TrendingUp },
];

export default function App() {
  const {
    state, update, resetAll,
    cloud, phase, accessCode, syncStatus, syncError,
    createCode, tryExistingCode, createWithCode, changeCode,
  } = useLedgerStore(DEFAULTS);
  const [tab, setTab] = useState("dashboard");

  if (phase === "checking") {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-ink/50 font-body text-sm">
          <Loader2 size={16} className="animate-spin" />
          Loading your ledger&hellip;
        </div>
      </div>
    );
  }

  if (cloud && phase === "setup") {
    return <SyncSetup createCode={createCode} tryExistingCode={tryExistingCode} createWithCode={createWithCode} />;
  }

  if (cloud && phase === "loading") {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-ink/50 font-body text-sm">
          <Loader2 size={16} className="animate-spin" />
          Loading your ledger&hellip;
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-paper-3 bg-paper sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-0">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center shrink-0">
                <Sparkles size={16} className="text-white" strokeWidth={2.25} />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.28em] text-ink/45 font-body font-medium">Personal Ledger</div>
                <div className="font-display font-bold text-[19px] gradient-text -mt-0.5">Wealth &amp; Household Account</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {cloud && (
                <SyncMenu accessCode={accessCode} syncStatus={syncStatus} syncError={syncError} changeCode={changeCode} />
              )}
              <button
                onClick={() => exportWorkbook(state)}
                className="flex items-center gap-1.5 text-[12.5px] text-ink font-body font-semibold
                           bg-surface hover:bg-surface-2 border border-surface-3 rounded-full px-4 py-2 transition-colors cursor-pointer"
              >
                <Download size={13} />
                Export
              </button>
              <button
                onClick={() => { if (confirm("Reset all data back to the original sample? This clears anything you've typed.")) resetAll(); }}
                className="flex items-center gap-1.5 text-[12.5px] text-ink/45 hover:text-ink/75 font-body font-medium
                           px-3 py-2 rounded-full transition-colors cursor-pointer"
              >
                <RotateCcw size={12} />
                Reset
              </button>
            </div>
          </div>

          <nav className="flex gap-1 mt-5 pb-3 overflow-x-auto">
            <div className="flex gap-1 bg-surface border border-surface-3 rounded-full p-1">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = tab === t.key;
                return (
                  <button
                    key={t.key}
                    onClick={() => setTab(t.key)}
                    className={`px-4 py-2 text-[13px] font-body font-semibold whitespace-nowrap rounded-full
                                transition-all duration-150 flex items-center gap-1.5 cursor-pointer
                      ${active
                        ? "gradient-bg text-white shadow-[0_4px_14px_-4px_rgba(155,114,203,0.6)]"
                        : "text-ink/55 hover:text-ink hover:bg-surface-2"}`}
                  >
                    <Icon size={14} strokeWidth={2.25} />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        {tab === "dashboard" && <Dashboard state={state} />}
        {tab === "insights" && <Insights state={state} />}
        {tab === "tracker" && <MonthlyTracker state={state} update={update} />}
        {tab === "expenses" && <Expenses state={state} update={update} />}
        {tab === "insurance" && <Insurance state={state} update={update} />}
        {tab === "projections" && <Projections state={state} update={update} />}
      </main>

      <footer className="max-w-7xl mx-auto px-4 md:px-8 pb-10 pt-2">
        <div className="stitch-rule mb-4" />
        <p className="text-[11px] text-ink/35 font-body">
          {cloud
            ? "Synced to your access code via Supabase. Anyone with that code can see this ledger \u2014 keep it private."
            : "Everything here is stored only in this browser (localStorage) \u2014 nothing is sent anywhere. Add Supabase sync (see README) to share this ledger across devices."}
        </p>
      </footer>
    </div>
  );
}
