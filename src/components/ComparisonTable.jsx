import { fmtL, fmtPct } from "../lib/calc";

const PCT_ROWS = new Set(["Savings Rate"]);

function fmtValue(label, value) {
  if (value === null || value === undefined) return "\u2014";
  if (PCT_ROWS.has(label)) return `${value.toFixed(1)}%`;
  return fmtL(value);
}

export default function ComparisonTable({ title, note, data }) {
  if (!data) {
    return (
      <div className="bg-surface rounded-2xl border border-surface-3 page-shadow p-5">
        <h3 className="font-display font-bold text-[18px] text-ink tracking-tight mb-1">{title}</h3>
        <p className="text-sm text-ink/50 font-body mt-3">Not enough history tracked yet to show this comparison.</p>
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-2xl border border-surface-3 page-shadow p-5">
      <div className="flex items-baseline justify-between mb-4">
        <h3 className="font-display font-bold text-[18px] text-ink tracking-tight">{title}</h3>
        <span className="text-[10px] uppercase tracking-wide text-ink/40 font-body font-medium">
          {data.currentMonth} vs {data.priorMonth}
        </span>
      </div>
      <div className="overflow-x-auto">
      <table className="w-full text-[13px] min-w-[420px]">
        <thead>
          <tr className="border-b border-surface-3">
            <th className="text-left font-body font-semibold text-ink/50 text-[10.5px] uppercase tracking-wide pb-2">Metric</th>
            <th className="text-right font-body font-semibold text-ink/50 text-[10.5px] uppercase tracking-wide pb-2">{data.currentMonth}</th>
            <th className="text-right font-body font-semibold text-ink/50 text-[10.5px] uppercase tracking-wide pb-2">{data.priorMonth}</th>
            <th className="text-right font-body font-semibold text-ink/50 text-[10.5px] uppercase tracking-wide pb-2">Change</th>
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => {
            const positive = row.change !== null && row.change > 0;
            const negative = row.change !== null && row.change < 0;
            const toneClass = positive ? "text-sage" : negative ? "text-rust" : "text-ink/50";
            return (
              <tr key={row.label} className="border-b border-surface-3/60 last:border-0">
                <td className="py-2 font-body text-ink/75">{row.label}</td>
                <td className="py-2 text-right font-mono-tab text-ink/85">{fmtValue(row.label, row.current)}</td>
                <td className="py-2 text-right font-mono-tab text-ink/50">{fmtValue(row.label, row.previous)}</td>
                <td className={`py-2 text-right font-mono-tab font-semibold ${toneClass}`}>
                  {row.change === null
                    ? "\u2014"
                    : `${positive ? "+" : ""}${fmtValue(row.label, row.change)}${
                        row.changePct !== null ? ` (${fmtPct(row.changePct, 1)})` : ""
                      }`}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
      {note && <p className="text-xs text-ink/35 font-body mt-3">{note}</p>}
    </div>
  );
}
