export default function KpiCard({ label, value, tone = "ink", sub, summary }) {
  const toneClass = {
    ink: "text-ink",
    sage: "text-sage",
    rust: "text-rust",
    brass: "text-brass",
  }[tone];

  return (
    <div
      className="relative z-0 hover:z-40 group bg-surface rounded-md px-5 py-5 border border-surface-3 page-shadow
                 cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:border-brass/40"
    >
      <div className="text-[10.5px] uppercase tracking-[0.16em] font-body font-medium text-ink/50 mb-2">
        {label}
      </div>
      <div className={`font-display font-medium text-[26px] md:text-[30px] leading-none tracking-tight ${toneClass}`}>
        {value}
      </div>
      {sub && <div className="text-xs font-mono-tab text-ink/40 mt-2">{sub}</div>}

      {summary && (
        <div
          className="pointer-events-none absolute left-0 right-0 top-full mt-2 z-30
                     opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0
                     transition-all duration-150"
        >
          <div className="bg-surface-2 border border-surface-3 rounded-sm px-3.5 py-2.5 text-[12.5px] text-ink/75 font-body leading-relaxed shadow-xl">
            {summary}
          </div>
        </div>
      )}
    </div>
  );
}
