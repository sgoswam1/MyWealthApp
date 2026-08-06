import { useState } from "react";
import { Cloud, CloudOff, Loader2, Copy, Check, RefreshCw } from "lucide-react";

const STATUS_META = {
  synced: { icon: Cloud, label: "Synced", className: "text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.4)]" },
  syncing: { icon: Loader2, label: "Syncing\u2026", className: "text-[var(--color-secondary)] drop-shadow-[0_0_6px_var(--glow-primary)]", spin: true },
  error: { icon: CloudOff, label: "Sync error", className: "text-rose-400 drop-shadow-[0_0_6px_rgba(244,63,94,0.4)]" },
  local: { icon: Cloud, label: "Synced", className: "text-emerald-400 drop-shadow-[0_0_6px_rgba(16,185,129,0.4)]" },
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
                    glass-card border border-[var(--border-subtle)] hover:border-[var(--border-highlight)] rounded-full px-3.5 py-2 transition-all cursor-pointer shadow-[0_0_10px_rgba(0,0,0,0.4)]`}
      >
        <Icon size={13} className={meta.spin ? "animate-spin" : ""} />
        {meta.label}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 z-50 w-72 bg-[var(--color-paper-2)]/95 backdrop-blur-xl border border-[var(--border-highlight)] rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_25px_var(--glow-primary)] p-4">
            <div className="text-[10.5px] uppercase tracking-[0.2em] text-[var(--color-secondary)]/80 font-body font-semibold mb-2">
              Your access code
            </div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex-1 font-mono-tab text-sm tracking-wider bg-[var(--color-paper)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-[var(--color-ink)]">
                {accessCode}
              </div>
              <button
                onClick={copyCode}
                className="shrink-0 w-9 h-9 flex items-center justify-center rounded-lg bg-[var(--color-paper)] hover:bg-[var(--color-secondary)]/20 border border-[var(--border-subtle)] text-[var(--color-secondary)] cursor-pointer transition-colors"
                aria-label="Copy access code"
              >
                {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
              </button>
            </div>
            <p className="text-xs text-[var(--color-ink)]/85 font-body leading-relaxed mb-3">
              Enter this same code on another device to see the same ledger there. Anyone with this code can
              view and edit it, so keep it as private as a password.
            </p>
            {syncStatus === "error" && syncError && (
              <p className="text-xs text-rose-400 font-body mb-3">Last error: {syncError}</p>
            )}
            <button
              onClick={() => { setOpen(false); changeCode(); }}
              className="w-full flex items-center justify-center gap-1.5 text-xs font-body font-semibold text-[var(--color-secondary)] hover:brightness-110
                         border border-[var(--color-secondary)]/30 hover:border-[var(--color-secondary)]/60 rounded-full py-2 transition-all cursor-pointer bg-[var(--color-surface)]"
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
