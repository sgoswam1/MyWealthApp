import { useState } from "react";
import { useLedgerStore } from "./lib/storage";
import { exportWorkbook } from "./lib/exportExcel";
import { seedMonthly, seedExpenseFixed, seedExpenseMonthly, seedInsurance } from "./data/seed";
import Dashboard from "./pages/Dashboard";
import MonthlyTracker from "./pages/MonthlyTracker";
import Expenses from "./pages/Expenses";
import Insurance from "./pages/Insurance";

const DEFAULTS = {
  monthly: seedMonthly,
  expenseFixed: seedExpenseFixed,
  expenseMonthly: seedExpenseMonthly,
  insurance: seedInsurance,
};

const TABS = [
  { key: "dashboard", label: "Dashboard", roman: "I" },
  { key: "tracker", label: "Monthly Tracker", roman: "II" },
  { key: "expenses", label: "Expenses", roman: "III" },
  { key: "insurance", label: "Insurance", roman: "IV" },
];

export default function App() {
  const { state, update, resetAll } = useLedgerStore(DEFAULTS);
  const [tab, setTab] = useState("dashboard");

  return (
    <div className="min-h-screen bg-ink">
      <header className="border-b border-ink-3 bg-ink sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 pb-0">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.3em] text-brass-bright/70 font-body">Personal Ledger</div>
              <div className="font-display italic text-2xl text-paper -mt-0.5">Wealth &amp; Household Account</div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => exportWorkbook(state)}
                className="text-[11px] text-brass-bright/90 hover:text-brass-bright font-body font-medium border border-brass/40 hover:border-brass/70 rounded-sm px-3 py-1.5 transition-colors"
              >
                Export to Excel
              </button>
              <button
                onClick={() => { if (confirm("Reset all data back to the original sample? This clears anything you've typed.")) resetAll(); }}
                className="text-[11px] text-paper/40 hover:text-paper/70 font-body underline underline-offset-2 transition-colors"
              >
                Reset to sample data
              </button>
            </div>
          </div>

          <nav className="flex gap-1 mt-5 -mb-px overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-4 py-2.5 text-sm font-body whitespace-nowrap border-b-2 transition-colors flex items-center gap-2
                  ${tab === t.key
                    ? "border-brass text-paper bg-ink-2/60"
                    : "border-transparent text-paper/45 hover:text-paper/80"}`}
              >
                <span className="font-mono-tab text-[10px] text-brass-bright/60">{t.roman}</span>
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {tab === "dashboard" && <Dashboard state={state} />}
        {tab === "tracker" && <MonthlyTracker state={state} update={update} />}
        {tab === "expenses" && <Expenses state={state} update={update} />}
        {tab === "insurance" && <Insurance state={state} update={update} />}
      </main>

      <footer className="max-w-7xl mx-auto px-4 md:px-8 pb-10 pt-4">
        <div className="stitch-rule w-full mb-3" />
        <p className="text-[11px] text-paper/30 font-body">
          Everything here is stored only in this browser (localStorage) &mdash; nothing is sent anywhere. Clearing browser data will clear the ledger.
        </p>
      </footer>
    </div>
  );
}
