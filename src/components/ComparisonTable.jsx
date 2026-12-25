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
      <div className="surface-card rounded-xl p-5">
        <h3 className="font-display font-semibold text-base text-ink-primary tracking-tight mb-1">
          {title}
        </h3>
        <p className="text-sm text-ink-muted font-body mt-2">
          Not enough history tracked yet to show this comparison.
        </p>
        {note && <p className="text-xs text-ink-muted font-body mt-1.5">{note}</p>}
      </div>
    );
  }

  return (
    <div className="surface-card rounded-xl p-5 min-w-0">
      <div className="flex items-baseline justify-between gap-2 mb-4 flex-wrap">
        <h3 className="font-display font-semibold text-base text-ink-primary tracking-tight">
          {title}
        </h3>
        <span className="text-xs text-ink-muted whitespace-nowrap">
          {data.currentMonth} vs {data.priorMonth}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-[13px] min-w-[420px]">
          <thead>
            <tr className="border-b" style={{ borderColor: "var(--border-subtle)" }}>
              <th className="text-left font-medium text-ink-muted text-xs pb-2.5 pr-3">Metric</th>
              <th className="text-right font-medium text-ink-muted text-xs pb-2.5 px-2">{data.currentMonth}</th>
              <th className="text-right font-medium text-ink-muted text-xs pb-2.5 px-2">{data.priorMonth}</th>
              <th className="text-right font-medium text-ink-muted text-xs pb-2.5 pl-2">Change</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => {
              const positive = row.change !== null && row.change > 0;
              const negative = row.change !== null && row.change < 0;
              const toneClass = positive
                ? "text-positive"
                : negative
                ? "text-negative"
                : "text-ink-muted";
              return (
                <tr
                  key={row.label}
                  className="border-b last:border-b-0 transition-colors"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <td className="py-2.5 pr-3 font-body text-ink-secondary">{row.label}</td>
                  <td className="py-2.5 px-2 text-right font-mono-tab text-ink-primary font-medium">
                    {fmtValue(row.label, row.current)}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono-tab text-ink-muted">
                    {fmtValue(row.label, row.previous)}
                  </td>
                  <td className={`py-2.5 pl-2 text-right font-mono-tab font-medium whitespace-nowrap ${toneClass}`}>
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
      {note && <p className="text-xs text-ink-muted font-body mt-3">{note}</p>}
    </div>
  );
}
