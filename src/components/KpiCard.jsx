export default function KpiCard({ label, value, tone = "ink", sub }) {
  const toneClass = {
    ink: "text-ink",
    sage: "text-sage",
    rust: "text-rust",
    brass: "text-brass",
  }[tone];

  return (
    <div className="bg-surface rounded-md px-5 py-5 border border-surface-3 page-shadow">
      <div className="text-[10.5px] uppercase tracking-[0.16em] font-body font-medium text-ink/50 mb-2">
        {label}
      </div>
      <div className={`font-display font-medium text-[26px] md:text-[30px] leading-none tracking-tight ${toneClass}`}>
        {value}
      </div>
      {sub && <div className="text-xs font-mono-tab text-ink/40 mt-2">{sub}</div>}
    </div>
  );
}
