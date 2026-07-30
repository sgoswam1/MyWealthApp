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
      <div className="glass-card rounded-2xl border border-slate-800/80 p-5">
        <h3 className="font-display font-bold text-[18px] text-slate-100 tracking-tight mb-1 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
          {title}
        </h3>
        <p className="text-sm text-slate-400/70 font-body mt-3">Not enough history tracked yet to show this comparison.</p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl border border-slate-800/80 hover:border-emerald-500/40 transition-all p-5 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
      <div className="flex items-baseline justify-between mb-4">
        <h3 className="font-display font-bold text-[18px] text-slate-100 tracking-tight flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
          {title}
        </h3>
        <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-body font-semibold">
          {data.currentMonth} vs {data.priorMonth}
        </span>
      </div>
      <div className="overflow-x-auto">
      <table className="w-full text-[13px] min-w-[420px]">
        <thead>
          <tr className="border-b border-slate-800">
            <th className="text-left font-body font-semibold text-emerald-400/80 text-[10.5px] uppercase tracking-wider pb-2.5">Metric</th>
            <th className="text-right font-body font-semibold text-emerald-400/80 text-[10.5px] uppercase tracking-wider pb-2.5">{data.currentMonth}</th>
            <th className="text-right font-body font-semibold text-emerald-400/80 text-[10.5px] uppercase tracking-wider pb-2.5">{data.priorMonth}</th>
            <th className="text-right font-body font-semibold text-emerald-400/80 text-[10.5px] uppercase tracking-wider pb-2.5">Change</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/50">
          {data.rows.map((row) => {
            const positive = row.change !== null && row.change > 0;
            const negative = row.change !== null && row.change < 0;
            const toneClass = positive ? "text-emerald-400 neon-text-green" : negative ? "text-rose-400 drop-shadow-[0_0_6px_rgba(244,63,94,0.3)]" : "text-slate-400";
            return (
              <tr key={row.label} className="hover:bg-slate-800/40 transition-colors">
                <td className="py-2.5 font-body text-slate-200">{row.label}</td>
                <td className="py-2.5 text-right font-mono-tab text-slate-100 font-medium">{fmtValue(row.label, row.current)}</td>
                <td className="py-2.5 text-right font-mono-tab text-slate-400">{fmtValue(row.label, row.previous)}</td>
                <td className={`py-2.5 text-right font-mono-tab font-semibold ${toneClass}`}>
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
      {note && <p className="text-xs text-slate-400/70 font-body mt-3.5">{note}</p>}
    </div>
  );
}
