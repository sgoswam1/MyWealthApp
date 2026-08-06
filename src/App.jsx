import { useState, useEffect, useRef } from "react";
import { Sparkles, LayoutDashboard, Lightbulb, Table2, Receipt, ShieldCheck, TrendingUp, Download, RotateCcw, Loader2 } from "lucide-react";
import { useLedgerStore } from "./lib/storage";
import { exportWorkbook } from "./lib/exportExcel";
import { seedMonthly, seedExpenseFixed, seedExpenseMonthly, seedInsurance } from "./data/seed";
import { DEFAULT_PROJECTION_SETTINGS } from "./lib/projections";
import { useTheme } from "./lib/theme";
import ThemeSelector from "./components/ThemeSelector";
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
  const { theme } = useTheme();
  const {
    state, update, resetAll,
    cloud, phase, accessCode, syncStatus, syncError,
    createCode, tryExistingCode, createWithCode, changeCode,
  } = useLedgerStore(DEFAULTS);
  const [tab, setTab] = useState("dashboard");
  const headerRef = useRef(null);

  // Measure the actual header height (it wraps to more lines on narrow
  // screens) and expose it as a CSS var so sticky table headers can sit
  // exactly below it, on any screen size or theme.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const setHeight = () => {
      document.documentElement.style.setProperty("--app-header-height", `${el.offsetHeight}px`);
    };
    setHeight();
    const observer = new ResizeObserver(setHeight);
    observer.observe(el);
    return () => observer.disconnect();
  }, [tab]);

  if (phase === "checking") {
    return (
      <div className="min-h-screen bg-[var(--color-paper)] flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-[var(--color-ink-muted)] font-body text-sm">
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
      <div className="min-h-screen bg-[var(--color-paper)] flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-[var(--color-ink-muted)] font-body text-sm">
          <Loader2 size={16} className="animate-spin" />
          Loading your ledger&hellip;
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] transition-colors duration-300">
      <header
        ref={headerRef}
        style={{
          backgroundColor: theme.isDark ? "rgba(10, 14, 26, 0.85)" : "rgba(255, 255, 255, 0.88)",
          borderColor: theme.isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
        }}
        className="border-b backdrop-blur-xl sticky top-0 z-50 transition-colors duration-300"
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-5 pb-0">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div
                style={{ backgroundColor: theme.primary, boxShadow: `0 0 20px ${theme.glow}` }}
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300"
              >
                <Sparkles size={18} className="text-slate-950" strokeWidth={2.5} />
              </div>
              <div>
                <div style={{ color: theme.primary }} className="text-[10px] uppercase tracking-[0.3em] font-body font-semibold">
                  Personal Ledger
                </div>
                <div className="font-display font-bold text-[20px] tracking-tight flex items-center gap-1.5" style={{ color: theme.textPrimary }}>
                  Wealth<span style={{ color: theme.primary }} className="neon-text-green">App</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <ThemeSelector />

              {cloud && (
                <SyncMenu accessCode={accessCode} syncStatus={syncStatus} syncError={syncError} changeCode={changeCode} />
              )}

              <button
                onClick={() => exportWorkbook(state)}
                style={{
                  color: theme.primary,
                  borderColor: `${theme.primary}40`,
                }}
                className="flex items-center gap-1.5 text-[12.5px] font-body font-semibold
                           glass-card border rounded-full px-4 py-2 
                           transition-all duration-200 hover:shadow-[0_0_15px_rgba(16,185,129,0.25)] cursor-pointer"
              >
                <Download size={13} />
                Export
              </button>

              <button
                onClick={() => { if (confirm("Reset all data back to the original sample? This clears anything you've typed.")) resetAll(); }}
                className="flex items-center gap-1.5 text-[12.5px] text-slate-400 hover:text-slate-200 font-body font-medium
                           px-3 py-2 rounded-full transition-colors cursor-pointer hover:bg-slate-800/40"
              >
                <RotateCcw size={12} />
                Reset
              </button>
            </div>
          </div>

          <nav className="flex gap-1 mt-5 pb-3 overflow-x-auto">
            <div className="flex gap-1.5 glass-card border rounded-full p-1.5 backdrop-blur-xl shadow-inner">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = tab === t.key;
                return (
                  <button
                    key={t.key}
                    onClick={() => setTab(t.key)}
                    style={
                      active
                        ? {
                            backgroundColor: theme.primary,
                            color: "#020617",
                            boxShadow: `0 0 18px ${theme.glow}`,
                          }
                        : {}
                    }
                    className={`px-4 py-2 text-[13px] font-body font-semibold whitespace-nowrap rounded-full
                                transition-all duration-200 flex items-center gap-2 cursor-pointer
                      ${active
                        ? "font-bold"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"}`}
                  >
                    <Icon size={14} strokeWidth={active ? 2.5 : 2} />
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
        <p className="text-[11px] text-slate-400/60 font-body">
          {cloud
            ? "Synced to your access code via Supabase. Anyone with that code can see this ledger \u2014 keep it private."
            : "Everything here is stored only in this browser (localStorage) \u2014 nothing is sent anywhere. Add Supabase sync (see README) to share this ledger across devices."}
        </p>
      </footer>
    </div>
  );
}

