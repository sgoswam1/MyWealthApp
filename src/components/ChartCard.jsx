import { useState } from "react";
import { Info } from "lucide-react";

export default function ChartCard({ title, note, summary, action, height = 265, children, className = "" }) {
  const [showInfo, setShowInfo] = useState(false);

  return (
    <div className={`relative surface-card rounded-xl p-5 flex flex-col min-w-0 ${className}`}>
      <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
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
        <div className="flex items-center gap-2 shrink-0">
          {action}
          {note && !action && (
            <span className="text-xs text-ink-muted whitespace-nowrap">
              {note}
            </span>
          )}
        </div>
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

      <div style={{ height: `${height}px` }} className="min-w-0">
        {children}
      </div>
    </div>
  );
}
