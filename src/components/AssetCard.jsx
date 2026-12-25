import { useState } from "react";
import { Info } from "lucide-react";

export default function AssetCard({ title, month, stats, children, summary }) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className="relative surface-card rounded-xl p-5 min-w-0">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="font-display font-semibold text-base text-ink-primary tracking-tight truncate">
            {title}
          </h3>
          {summary && (
            <button
              type="button"
              onClick={() => setShowInfo((v) => !v)}
              onMouseEnter={() => setShowInfo(true)}
              onMouseLeave={() => setShowInfo(false)}
              onFocus={() => setShowInfo(true)}
              onBlur={() => setShowInfo(false)}
              aria-label={`About ${title}`}
              className="text-ink-muted hover:text-ink-primary transition-colors shrink-0 p-0.5 rounded cursor-pointer"
            >
              <Info size={13} />
            </button>
          )}
        </div>
        {month && (
          <span className="text-xs text-ink-muted shrink-0 whitespace-nowrap">
            {month}
          </span>
        )}
      </div>

      {summary && showInfo && (
        <div
          role="tooltip"
          className="absolute left-5 right-5 top-12 z-40 rounded-lg px-3.5 py-2.5 text-xs leading-relaxed text-ink-secondary shadow-xl border"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-strong)",
          }}
        >
          {summary}
        </div>
      )}

      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-3 mb-4 pb-4 border-b"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        {stats.map((s) => {
          const valTone =
            s.toneClass === "text-sage"
              ? "text-positive"
              : s.toneClass === "text-rust"
              ? "text-negative"
              : s.toneClass === "text-brass"
              ? "text-accent"
              : "text-ink-primary";
          return (
            <div key={s.label} className="min-w-0">
              <div className="text-xs text-ink-muted mb-0.5 truncate">{s.label}</div>
              <div className={`font-mono-tab font-semibold text-base tracking-tight truncate ${valTone}`}>
                {s.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="h-[195px] min-w-0">{children}</div>
    </div>
  );
}
