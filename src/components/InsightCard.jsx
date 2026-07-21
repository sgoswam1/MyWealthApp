export default function InsightCard({ eyebrow, headline, tone = "ink", body, footnote }) {
  const toneClass = {
    ink: "text-ink",
    sage: "text-sage",
    rust: "text-rust",
    brass: "text-brass",
  }[tone];

  return (
    <div className="bg-surface rounded-md border border-surface-3 page-shadow p-6 flex flex-col gap-2.5
                     cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:border-brass/40">
      <div className="text-[10.5px] uppercase tracking-[0.16em] font-body font-medium text-ink/50">{eyebrow}</div>
      <div className={`font-display font-medium text-[27px] leading-tight tracking-tight ${toneClass}`}>{headline}</div>
      {body && <p className="text-[13.5px] text-ink/65 font-body leading-relaxed">{body}</p>}
      {footnote && <p className="text-xs text-ink/40 font-body mt-0.5">{footnote}</p>}
    </div>
  );
}
