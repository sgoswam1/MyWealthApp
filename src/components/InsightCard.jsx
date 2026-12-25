export default function InsightCard({ eyebrow, headline, tone = "ink", body, footnote }) {
  const toneClass = {
    ink: "text-ink-primary",
    sage: "text-positive",
    rust: "text-negative",
    brass: "text-accent",
  }[tone] || "text-ink-primary";

  return (
    <div className="surface-card rounded-xl p-5 flex flex-col gap-2 min-w-0">
      <div className="text-xs font-medium text-accent">{eyebrow}</div>
      <div className={`font-mono-tab font-bold text-2xl leading-tight tracking-tight ${toneClass}`}>
        {headline}
      </div>
      {body && (
        <p className="text-sm text-ink-secondary font-body leading-relaxed mt-0.5">
          {body}
        </p>
      )}
      {footnote && (
        <p
          className="text-xs text-ink-muted font-body mt-auto pt-3 border-t leading-relaxed"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          {footnote}
        </p>
      )}
    </div>
  );
}
