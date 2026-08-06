import { useState } from "react";
import { Sparkles, ArrowRight, Loader2 } from "lucide-react";

export default function SyncSetup({ createCode, tryExistingCode, createWithCode }) {
  const [mode, setMode] = useState(null); // null | "join"
  const [codeInput, setCodeInput] = useState("");
  const [status, setStatus] = useState("idle"); // idle | checking | notFound | error
  const [errorMsg, setErrorMsg] = useState("");

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setStatus("checking");
    const result = await tryExistingCode(codeInput);
    if (result.ok) return; // App re-renders once accessCode is set
    if (result.error) {
      setStatus("error");
      setErrorMsg(result.error);
    } else {
      setStatus("notFound");
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-paper)] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-[var(--color-paper-2)]/90 backdrop-blur-xl rounded-2xl border border-[var(--border-highlight)] shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_30px_var(--glow-primary)] p-8">
        <div className="flex items-center gap-3 mb-6">
          <div
            style={{ backgroundColor: "var(--color-primary)", boxShadow: "0 0 20px var(--glow-primary)" }}
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          >
            <Sparkles size={18} className="text-slate-950" strokeWidth={2.5} />
          </div>
          <div className="font-display font-bold text-[20px] text-[var(--color-ink)]">Wealth &amp; Household Account</div>
        </div>

        {mode === null && (
          <>
            <h2 className="font-display font-bold text-xl text-[var(--color-ink)] mb-2">Sync this ledger across devices</h2>
            <p className="text-sm text-[var(--color-ink)]/80 font-body leading-relaxed mb-6">
              Your data is tied to a short access code instead of an account. Create one now, or enter a
              code you've already set up on another device.
            </p>
            <button
              onClick={createCode}
              className="w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-slate-950 font-body font-bold text-sm px-5 py-3 rounded-full
                         shadow-[0_0_20px_var(--glow-primary)] hover:brightness-110 transition-all cursor-pointer
                         flex items-center justify-center gap-2 mb-3"
            >
              Create a new ledger
              <ArrowRight size={15} />
            </button>
            <button
              onClick={() => setMode("join")}
              className="w-full border border-[var(--border-subtle)] hover:border-[var(--border-highlight)] text-[var(--color-ink)]/80 hover:text-[var(--color-ink)] font-body font-medium text-sm px-5 py-3 rounded-full transition-colors cursor-pointer bg-[var(--color-paper-3)]/40"
            >
              I already have a code
            </button>
          </>
        )}

        {mode === "join" && (
          <>
            <h2 className="font-display font-bold text-xl text-[var(--color-ink)] mb-2">Enter your access code</h2>
            <p className="text-sm text-[var(--color-ink)]/80 font-body leading-relaxed mb-5">
              This is the code shown when you first set up sync on another device.
            </p>
            <form onSubmit={handleJoin}>
              <input
                autoFocus
                value={codeInput}
                onChange={(e) => { setCodeInput(e.target.value); setStatus("idle"); }}
                placeholder="XXXX-XXXX-XXXX"
                className="w-full font-mono-tab text-center tracking-widest text-lg bg-[var(--color-paper)] border border-[var(--border-subtle)]
                           focus:border-[var(--color-primary)] focus:shadow-[0_0_15px_var(--glow-primary)] rounded-xl px-4 py-3 text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] mb-3 outline-none"
              />
              <button
                type="submit"
                disabled={status === "checking"}
                className="w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-slate-950 font-body font-bold text-sm px-5 py-3 rounded-full
                           shadow-[0_0_20px_var(--glow-primary)] hover:brightness-110 transition-all cursor-pointer
                           flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {status === "checking" ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
                Continue
              </button>
            </form>

            {status === "notFound" && (
              <div className="mt-4 text-sm font-body text-[var(--color-ink)]/90 bg-[var(--color-paper)] border border-[var(--border-subtle)] rounded-xl px-4 py-3">
                No ledger found for that code &mdash; double-check for typos.
                <button
                  onClick={() => createWithCode(codeInput)}
                  className="block mt-2 text-[var(--color-primary)] hover:brightness-110 font-semibold cursor-pointer"
                >
                  Or start a fresh ledger using this exact code &rarr;
                </button>
              </div>
            )}
            {status === "error" && (
              <div className="mt-4 text-sm font-body text-rose-400 bg-[var(--color-paper)] border border-rose-500/30 rounded-xl px-4 py-3">
                Couldn&rsquo;t reach the sync service: {errorMsg}
              </div>
            )}

            <button
              onClick={() => { setMode(null); setStatus("idle"); }}
              className="w-full text-center text-xs text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] font-body mt-4 cursor-pointer"
            >
              &larr; Back
            </button>
          </>
        )}
      </div>
    </div>
  );
}
