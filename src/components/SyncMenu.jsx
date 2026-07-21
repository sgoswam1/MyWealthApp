import { useState } from "react";
import { Cloud, CloudOff, Loader2, Copy, Check, RefreshCw } from "lucide-react";

const STATUS_META = {
  synced: { icon: Cloud, label: "Synced", className: "text-sage" },
  syncing: { icon: Loader2, label: "Syncing\u2026", className: "text-brass", spin: true },
  error: { icon: CloudOff, label: "Sync error", className: "text-rust" },
  local: { icon: Cloud, label: "Synced", className: "text-sage" },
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
      // clipboard API unavailable - silently ignore
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 text-[12.5px] font-body font-semibold ${meta.className}
                    bg-surface hover:bg-surface-2 border border-surface-3 rounded-full px-3.5 py-2 transition-colors cursor-pointer`}
      >
        <Icon size={13} className={meta.spin ? "animate-spin" : ""} />
        {meta.label}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 z-50 w-72 bg-surface border border-surface-3 rounded-2xl page-shadow p-4">
            <div className="text-[10.5px] uppercase tracking-[0.14em] text-ink/45 font-body font-semibold mb-2">
              Your access code
            </div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 font-mono-tab text-sm tracking-wider bg-surface-2 border border-surface-3 rounded-lg px-3 py-2 text-ink">
                {accessCode}
              </div>
              <button
                onClick={copyCode}
                className="shrink-0 w-9 h-9 flex items-center justify-center rounded-lg bg-surface-2 hover:bg-surface-3 border border-surface-3 text-ink/70 cursor-pointer transition-colors"
                aria-label="Copy access code"
              >
                {copied ? <Check size={14} className="text-sage" /> : <Copy size={14} />}
              </button>
            </div>
            <p className="text-xs text-ink/50 font-body leading-relaxed mb-3">
              Enter this same code on another device to see the same ledger there. Anyone with this code can
              view and edit it, so keep it as private as a password.
            </p>
            {syncStatus === "error" && syncError && (
              <p className="text-xs text-rust font-body mb-3">Last error: {syncError}</p>
            )}
            <button
              onClick={() => { setOpen(false); changeCode(); }}
              className="w-full flex items-center justify-center gap-1.5 text-xs font-body font-medium text-ink/60 hover:text-ink
                         border border-surface-3 hover:border-brass/40 rounded-full py-2 transition-colors cursor-pointer"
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
