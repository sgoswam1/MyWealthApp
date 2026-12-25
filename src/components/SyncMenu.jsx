import { useState } from "react";
import { Cloud, CloudOff, Loader2, Copy, Check, RefreshCw } from "lucide-react";

const STATUS_META = {
  synced: { icon: Cloud, label: "Synced", className: "text-positive" },
  syncing: { icon: Loader2, label: "Syncing...", className: "text-accent", spin: true },
  error: { icon: CloudOff, label: "Sync error", className: "text-negative" },
  local: { icon: Cloud, label: "Synced", className: "text-positive" },
};

export default function SyncMenu({ accessCode, syncStatus, syncError, changeCode }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const meta = STATUS_META[syncStatus] || STATUS_META.synced;
  const Icon = meta.icon;

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(accessCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`btn-secondary flex items-center gap-1.5 text-xs font-medium ${meta.className} rounded-lg px-3 py-2 cursor-pointer whitespace-nowrap shrink-0`}
      >
        <Icon size={13} className={meta.spin ? "animate-spin" : ""} />
        <span className="hidden sm:inline">{meta.label}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 top-full mt-2 z-50 w-72 border rounded-xl shadow-2xl p-4"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-strong)",
            }}
          >
            <div className="text-xs font-medium text-ink-muted mb-2">
              Access code
            </div>
            <div className="flex items-center gap-2 mb-3">
              <div
                className="flex-1 font-mono-tab text-sm tracking-wider border rounded-lg px-3 py-2 text-ink-primary"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                {accessCode}
              </div>
              <button
                type="button"
                onClick={copyCode}
                className="btn-secondary shrink-0 w-9 h-9 flex items-center justify-center rounded-lg cursor-pointer"
                aria-label="Copy access code"
              >
                {copied ? <Check size={14} className="text-positive" /> : <Copy size={14} />}
              </button>
            </div>
            <p className="text-xs text-ink-muted font-body leading-relaxed mb-3">
              Enter this code on another device to access the same ledger. Keep it private.
            </p>
            {syncStatus === "error" && syncError && (
              <p className="text-xs text-negative font-body mb-3">Last error: {syncError}</p>
            )}
            <button
              type="button"
              onClick={() => { setOpen(false); changeCode(); }}
              className="btn-secondary w-full flex items-center justify-center gap-1.5 text-xs rounded-lg py-2 cursor-pointer"
            >
              <RefreshCw size={12} />
              Use a different code
            </button>
          </div>
        </>
      )}
    </div>
  );
}
