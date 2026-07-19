import PageHeader from "../components/PageHeader";
import { NumCell, TextCell } from "../components/Cell";
import { totalAssets, netWorth, mfProfit, stocksProfit, fmtL } from "../lib/calc";

const COLS = [
  { key: "month", label: "Month", type: "text" },
  { key: "propertyTracked", label: "Property (Tracked)" },
  { key: "propertyOther", label: "Property (Other)" },
  { key: "mf", label: "Mutual Funds" },
  { key: "stocks", label: "Stocks" },
  { key: "ppf", label: "PPF" },
  { key: "epf", label: "EPF" },
  { key: "bankFd", label: "Bank FD" },
  { key: "emergencyFund", label: "Emergency Fund" },
  { key: "backupSalary", label: "Backup Salary" },
  { key: "loanOutstanding", label: "Loan Outstanding" },
  { key: "salaryIncome", label: "Salary Income" },
  { key: "otherInflow", label: "Other Inflow" },
  { key: "mfInvested", label: "MF Invested Amount" },
  { key: "stocksInvested", label: "Stocks Invested Amount" },
];

export default function MonthlyTracker({ state, update }) {
  const { monthly } = state;

  const setField = (id, key, value) => {
    update("monthly", (rows) => rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  };

  const addMonth = () => {
    const nextId = Math.max(0, ...monthly.map((r) => r.id)) + 1;
    const last = monthly[monthly.length - 1];
    update("monthly", (rows) => [
      ...rows,
      {
        id: nextId, month: "New Month",
        propertyTracked: last?.propertyTracked ?? 0, propertyOther: last?.propertyOther ?? 0,
        mf: 0, stocks: 0, ppf: last?.ppf ?? 0, epf: last?.epf ?? 0,
        bankFd: last?.bankFd ?? 0, emergencyFund: last?.emergencyFund ?? 0, backupSalary: last?.backupSalary ?? 0,
        loanOutstanding: last?.loanOutstanding ?? 0,
        salaryIncome: null, otherInflow: null, mfInvested: null, stocksInvested: null,
      },
    ]);
  };

  const removeMonth = (id) => {
    update("monthly", (rows) => rows.filter((r) => r.id !== id));
  };

  return (
    <div>
      <PageHeader
        eyebrow="Update monthly"
        title="Monthly Tracker"
        description="Type your asset balances, loan, income, and invested amounts here (mono figures). Total Assets, Net Worth, and Profit columns calculate themselves and feed the Ledger dashboard."
      />

      <div className="bg-paper/95 rounded-sm border border-paper-3/60 overflow-x-auto page-shadow">
        <table className="min-w-max text-[13px]">
          <thead>
            <tr className="border-b border-paper-3">
              {COLS.map((c) => (
                <th key={c.key} className="text-right font-body font-semibold text-ink-text/70 px-2 py-2 whitespace-nowrap text-[11px] uppercase tracking-wide">
                  {c.label}
                </th>
              ))}
              <th className="px-2 py-2 text-right text-[11px] uppercase tracking-wide text-ink-text/70">Total Assets</th>
              <th className="px-2 py-2 text-right text-[11px] uppercase tracking-wide text-ink-text/70">Net Worth</th>
              <th className="px-2 py-2 text-right text-[11px] uppercase tracking-wide text-ink-text/70">MF Profit</th>
              <th className="px-2 py-2 text-right text-[11px] uppercase tracking-wide text-ink-text/70">Stocks Profit</th>
              <th className="px-2 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {monthly.map((r, idx) => (
              <tr key={r.id} className={idx % 2 ? "bg-paper-2/50" : ""}>
                {COLS.map((c) => (
                  <td key={c.key} className="px-1 py-1">
                    {c.type === "text" ? (
                      <TextCell value={r[c.key]} onChange={(v) => setField(r.id, c.key, v)} width="w-32" />
                    ) : (
                      <NumCell value={r[c.key]} onChange={(v) => setField(r.id, c.key, v)} />
                    )}
                  </td>
                ))}
                <td className="px-2 py-1 text-right font-mono-tab text-ink-text/80 whitespace-nowrap">{fmtL(totalAssets(r))}</td>
                <td className="px-2 py-1 text-right font-mono-tab font-semibold text-[color:var(--color-brass)] whitespace-nowrap">{fmtL(netWorth(r))}</td>
                <td className="px-2 py-1 text-right font-mono-tab text-ink-text/70 whitespace-nowrap">{fmtL(mfProfit(r))}</td>
                <td className="px-2 py-1 text-right font-mono-tab text-ink-text/70 whitespace-nowrap">{fmtL(stocksProfit(r))}</td>
                <td className="px-2 py-1">
                  <button
                    onClick={() => removeMonth(r.id)}
                    aria-label={`Remove ${r.month}`}
                    className="text-ink-text/30 hover:text-rust transition-colors px-1"
                  >
                    &times;
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={addMonth}
        className="mt-4 font-body text-sm bg-brass hover:bg-brass-bright text-ink px-4 py-2 rounded-sm font-medium transition-colors"
      >
        + Add month
      </button>
    </div>
  );
}
