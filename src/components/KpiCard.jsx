export default function KpiCard({ label, value, tone = "ink", sub }) {
  const toneClass = {
    ink: "text-ink",
    sage: "text-sage",
    rust: "text-rust",
    brass: "text-brass",
  }[tone];

  return (
    <div className="bg-surface rounded-sm px-5 py-4 border border-surface-3 page-shadow">
      <div className="text-[11px] uppercase tracking-[0.14em] font-body text-ink/55 mb-1">
        {label}
      </div>
      <div className={`font-display text-2xl md:text-[28px] leading-none ${toneClass}`}>
        {value}
      </div>
      {sub && <div className="text-xs font-mono-tab text-ink/45 mt-1.5">{sub}</div>}
    </div>
  );
}
