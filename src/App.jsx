import { useState } from "react";
import { useLedgerStore } from "./lib/storage";
import { exportWorkbook } from "./lib/exportExcel";
import { seedMonthly, seedExpenseFixed, seedExpenseMonthly, seedInsurance } from "./data/seed";
import Dashboard from "./pages/Dashboard";
import Insights from "./pages/Insights";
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
  { key: "insights", label: "Insights", roman: "II" },
  { key: "tracker", label: "Monthly Tracker", roman: "III" },
  { key: "expenses", label: "Expenses", roman: "IV" },
  { key: "insurance", label: "Insurance", roman: "V" },
];

export default function App() {
  const { state, update, resetAll } = useLedgerStore(DEFAULTS);
  const [tab, setTab] = useState("dashboard");

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-paper-3 bg-paper sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-7 pb-0">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.32em] text-brass font-body font-medium">Personal Ledger</div>
              <div className="font-display italic font-medium text-[26px] text-ink -mt-0.5 tracking-tight">Wealth &amp; Household Account</div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => exportWorkbook(state)}
                className="text-[11px] text-brass hover:text-brass-bright font-body font-semibold border border-brass/50 hover:border-brass rounded-sm px-3 py-1.5 transition-colors bg-surface cursor-pointer"
              >
                Export to Excel
              </button>
              <button
                onClick={() => { if (confirm("Reset all data back to the original sample? This clears anything you've typed.")) resetAll(); }}
                className="text-[11px] text-ink/40 hover:text-ink/70 font-body underline underline-offset-2 transition-colors cursor-pointer"
              >
                Reset to sample data
              </button>
            </div>
          </div>

          <nav className="flex gap-1 mt-6 -mb-px overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-4 py-3 text-sm font-body whitespace-nowrap border-b-2 transition-colors flex items-center gap-2 rounded-t-sm cursor-pointer
                  ${tab === t.key
                    ? "border-brass text-ink bg-paper-2/50 font-medium"
                    : "border-transparent text-ink/45 hover:text-ink/75"}`}
              >
                <span className="font-mono-tab text-[10px] text-brass/70">{t.roman}</span>
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-10">
        {tab === "dashboard" && <Dashboard state={state} />}
        {tab === "insights" && <Insights state={state} />}
        {tab === "tracker" && <MonthlyTracker state={state} update={update} />}
        {tab === "expenses" && <Expenses state={state} update={update} />}
        {tab === "insurance" && <Insurance state={state} update={update} />}
      </main>

      <footer className="max-w-7xl mx-auto px-4 md:px-8 pb-10 pt-4">
        <div className="stitch-rule w-full mb-3" />
        <p className="text-[11px] text-ink/35 font-body">
          Everything here is stored only in this browser (localStorage) &mdash; nothing is sent anywhere. Clearing browser data will clear the ledger.
        </p>
      </footer>
    </div>
  );
}
