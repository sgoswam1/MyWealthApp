export default function InsightCard({ eyebrow, headline, tone = "ink", body, footnote }) {
  const toneClass = {
    ink: "text-[var(--color-ink)]",
    sage: "text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.4)]",
    rust: "text-rose-400 drop-shadow-[0_0_10px_rgba(244,63,94,0.3)]",
    brass: "text-[var(--color-primary)] drop-shadow-[0_0_10px_var(--glow-primary)]",
  }[tone];

  return (
    <div className="glass-card rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--border-highlight)] p-6 flex flex-col gap-2.5
                     cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(0,0,0,0.6),0_0_20px_var(--glow-primary)]">
      <div className="text-[10.5px] uppercase tracking-[0.2em] font-body font-semibold text-[var(--color-primary)]">{eyebrow}</div>
      <div className={`font-display font-bold text-[27px] leading-tight tracking-tight ${toneClass}`}>{headline}</div>
      {body && <p className="text-[13.5px] text-[var(--color-ink)]/85 font-body leading-relaxed">{body}</p>}
      {footnote && <p className="text-xs text-[var(--color-ink-muted)] font-body mt-0.5">{footnote}</p>}
    </div>
  );
}
