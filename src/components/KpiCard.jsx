export default function KpiCard({ label, value, tone = "ink", sub, summary }) {
  const toneClass = {
    ink: "text-[var(--color-ink)]",
    sage: "text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.4)]",
    rust: "text-rose-400 drop-shadow-[0_0_10px_rgba(244,63,94,0.3)]",
    brass: "text-[var(--color-primary)] drop-shadow-[0_0_10px_var(--glow-primary)]",
  }[tone];

  return (
    <div
      className="relative z-0 hover:z-40 group glass-card rounded-2xl px-5 py-5 border border-[var(--border-subtle)]
                 hover:border-[var(--border-highlight)] cursor-pointer transition-all duration-200 hover:-translate-y-1
                 hover:shadow-[0_10px_30px_rgba(0,0,0,0.6),0_0_20px_var(--glow-primary)]"
    >
      <div className="text-[10.5px] uppercase tracking-[0.2em] font-body font-semibold text-[var(--color-ink-muted)] mb-2">
        {label}
      </div>
      <div className={`font-display font-bold text-[26px] md:text-[30px] leading-none tracking-tight ${toneClass}`}>
        {value}
      </div>
      {sub && <div className="text-xs font-mono-tab text-[var(--color-ink-muted)] mt-2 font-medium">{sub}</div>}

      {summary && (
        <div
          className="pointer-events-none absolute left-0 right-0 top-full mt-2 z-30
                     opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0
                     transition-all duration-200"
        >
          <div className="bg-[var(--color-paper-2)] border border-[var(--border-highlight)] rounded-xl px-4 py-3 text-[12.5px] text-[var(--color-ink)] font-body leading-relaxed shadow-[0_10px_30px_rgba(0,0,0,0.8),0_0_15px_var(--glow-primary)]">
            {summary}
          </div>
        </div>
      )}
    </div>
  );
}
