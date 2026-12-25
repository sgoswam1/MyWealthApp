import { useState } from "react";
import { Info } from "lucide-react";

export default function KpiCard({ label, value, tone = "ink", sub, subTone, summary, sparkline }) {
  const [showInfo, setShowInfo] = useState(false);

  const toneClass = {
    ink: "text-ink-primary",
    sage: "text-positive",
    rust: "text-negative",
    brass: "text-accent",
  }[tone] || "text-ink-primary";

  const subToneClass = {
    muted: "text-ink-muted",
    sage: "text-positive",
    rust: "text-negative",
    brass: "text-accent",
  }[subTone] || "text-ink-muted";

  return (
    <div className="relative surface-card rounded-xl px-4 py-4 flex flex-col justify-between min-w-0">
      <div>
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <span className="text-xs font-medium text-ink-muted truncate">{label}</span>
          {summary && (
            <button
              type="button"
              onClick={() => setShowInfo((v) => !v)}
              onMouseEnter={() => setShowInfo(true)}
              onMouseLeave={() => setShowInfo(false)}
              onFocus={() => setShowInfo(true)}
              onBlur={() => setShowInfo(false)}
              aria-label={`About ${label}`}
              className="text-ink-muted hover:text-ink-primary transition-colors shrink-0 p-0.5 rounded cursor-pointer"
            >
              <Info size={13} />
            </button>
          )}
        </div>

        <div className={`font-mono-tab font-bold text-2xl leading-tight tracking-tight truncate ${toneClass}`}>
          {value}
        </div>

        {sub && (
          <div className={`text-xs mt-1 truncate ${subToneClass}`}>
            {sub}
          </div>
        )}
      </div>

      {sparkline}

      {summary && showInfo && (
        <div
          role="tooltip"
          className="absolute left-0 right-0 top-full mt-1.5 z-40 rounded-lg px-3 py-2.5 text-xs leading-relaxed text-ink-secondary shadow-xl border"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-strong)",
          }}
        >
          {summary}
        </div>
      )}
    </div>
  );
}
