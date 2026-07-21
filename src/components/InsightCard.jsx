export default function InsightCard({ eyebrow, headline, tone = "ink", body, footnote }) {
  const toneClass = {
    ink: "text-ink",
    sage: "text-sage",
    rust: "text-rust",
    brass: "gradient-text",
  }[tone];

  return (
    <div className="bg-surface rounded-2xl border border-surface-3 page-shadow gradient-ring p-6 flex flex-col gap-2.5
                     cursor-pointer transition-all duration-200 hover:-translate-y-0.5">
      <div className="text-[10.5px] uppercase tracking-[0.16em] font-body font-semibold text-ink/45">{eyebrow}</div>
      <div className={`font-display font-bold text-[27px] leading-tight tracking-tight ${toneClass}`}>{headline}</div>
      {body && <p className="text-[13.5px] text-ink/65 font-body leading-relaxed">{body}</p>}
      {footnote && <p className="text-xs text-ink/40 font-body mt-0.5">{footnote}</p>}
    </div>
  );
}
