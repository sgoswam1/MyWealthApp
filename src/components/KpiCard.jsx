export default function KpiCard({ label, value, tone = "ink", sub }) {
  const toneClass = {
    ink: "text-[color:var(--color-ink-text)]",
    sage: "text-[color:var(--color-sage)]",
    rust: "text-[color:var(--color-rust)]",
    brass: "text-[color:var(--color-brass)]",
  }[tone];

  return (
    <div className="bg-paper/95 rounded-sm px-5 py-4 border border-paper-3/60">
      <div className="text-[11px] uppercase tracking-[0.14em] font-body text-ink-text/60 mb-1">
        {label}
      </div>
      <div className={`font-display text-2xl md:text-[28px] leading-none ${toneClass}`}>
        {value}
      </div>
      {sub && <div className="text-xs font-mono-tab text-ink-text/50 mt-1.5">{sub}</div>}
    </div>
  );
}
