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
    <div className="min-h-screen bg-paper flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-surface rounded-2xl border border-surface-3 page-shadow p-8">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-full gradient-bg flex items-center justify-center shrink-0">
            <Sparkles size={17} className="text-white" strokeWidth={2.25} />
          </div>
          <div className="font-display font-bold text-[19px] gradient-text">Wealth &amp; Household Account</div>
        </div>

        {mode === null && (
          <>
            <h2 className="font-display font-bold text-xl text-ink mb-2">Sync this ledger across devices</h2>
            <p className="text-sm text-ink/60 font-body leading-relaxed mb-6">
              Your data is tied to a short access code instead of an account. Create one now, or enter a
              code you've already set up on another device.
            </p>
            <button
              onClick={createCode}
              className="w-full gradient-bg text-white font-body font-semibold text-sm px-5 py-3 rounded-full
                         shadow-[0_4px_14px_-4px_rgba(155,114,203,0.6)] hover:brightness-110 transition-all cursor-pointer
                         flex items-center justify-center gap-2 mb-3"
            >
              Create a new ledger
              <ArrowRight size={15} />
            </button>
            <button
              onClick={() => setMode("join")}
              className="w-full border border-surface-3 hover:border-brass/40 text-ink/75 hover:text-ink font-body font-medium text-sm px-5 py-3 rounded-full transition-colors cursor-pointer"
            >
              I already have a code
            </button>
          </>
        )}

        {mode === "join" && (
          <>
            <h2 className="font-display font-bold text-xl text-ink mb-2">Enter your access code</h2>
            <p className="text-sm text-ink/60 font-body leading-relaxed mb-5">
              This is the code shown when you first set up sync on another device.
            </p>
            <form onSubmit={handleJoin}>
              <input
                autoFocus
                value={codeInput}
                onChange={(e) => { setCodeInput(e.target.value); setStatus("idle"); }}
                placeholder="XXXX-XXXX-XXXX"
                className="w-full font-mono-tab text-center tracking-widest text-lg bg-surface-2 border border-surface-3
                           focus:border-brass rounded-xl px-4 py-3 text-ink placeholder:text-ink/25 mb-3 outline-none"
              />
              <button
                type="submit"
                disabled={status === "checking"}
                className="w-full gradient-bg text-white font-body font-semibold text-sm px-5 py-3 rounded-full
                           shadow-[0_4px_14px_-4px_rgba(155,114,203,0.6)] hover:brightness-110 transition-all cursor-pointer
                           flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {status === "checking" ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
                Continue
              </button>
            </form>

            {status === "notFound" && (
              <div className="mt-4 text-sm font-body text-ink/70 bg-surface-2 border border-surface-3 rounded-xl px-4 py-3">
                No ledger found for that code &mdash; double-check for typos.
                <button
                  onClick={() => createWithCode(codeInput)}
                  className="block mt-2 text-brass hover:text-brass-bright font-semibold cursor-pointer"
                >
                  Or start a fresh ledger using this exact code &rarr;
                </button>
              </div>
            )}
            {status === "error" && (
              <div className="mt-4 text-sm font-body text-rust bg-surface-2 border border-surface-3 rounded-xl px-4 py-3">
                Couldn&rsquo;t reach the sync service: {errorMsg}
              </div>
            )}

            <button
              onClick={() => { setMode(null); setStatus("idle"); }}
              className="w-full text-center text-xs text-ink/40 hover:text-ink/65 font-body mt-4 cursor-pointer"
            >
              &larr; Back
            </button>
          </>
        )}
      </div>
    </div>
  );
}
