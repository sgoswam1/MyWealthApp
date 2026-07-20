export default function InsightCard({ eyebrow, headline, tone = "ink", body, footnote }) {
  const toneClass = {
    ink: "text-ink",
    sage: "text-sage",
    rust: "text-rust",
    brass: "text-brass",
  }[tone];

  return (
    <div className="bg-surface rounded-sm border border-surface-3 page-shadow p-5 flex flex-col gap-2">
      <div className="text-[11px] uppercase tracking-[0.14em] font-body text-ink/50">{eyebrow}</div>
      <div className={`font-display text-[26px] leading-tight ${toneClass}`}>{headline}</div>
      {body && <p className="text-sm text-ink/70 font-body leading-relaxed">{body}</p>}
      {footnote && <p className="text-xs text-ink/40 font-body mt-1">{footnote}</p>}
    </div>
  );
}
