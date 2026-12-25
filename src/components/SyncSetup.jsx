import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";

export default function SyncSetup({ createCode, tryExistingCode, createWithCode }) {
  const [mode, setMode] = useState(null);
  const [codeInput, setCodeInput] = useState("");
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    setStatus("checking");
    const result = await tryExistingCode(codeInput);
    if (result.ok) return;
    if (result.error) {
      setStatus("error");
      setErrorMsg(result.error);
    } else {
      setStatus("notFound");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: "var(--bg-canvas)" }}>
      <div className="w-full max-w-md surface-card rounded-xl shadow-2xl p-8">
        <div className="font-display font-bold text-xl text-ink-primary tracking-tight mb-6">
          Wealth<span className="text-accent">App</span>
        </div>

        {mode === null && (
          <>
            <h2 className="font-display font-semibold text-lg text-ink-primary mb-2">
              Sync this ledger across devices
            </h2>
            <p className="text-sm text-ink-muted font-body leading-relaxed mb-6">
              Your data is tied to a short access code instead of an account. Create one now, or enter an existing code from another device.
            </p>
            <button
              type="button"
              onClick={createCode}
              className="btn-primary w-full text-sm px-5 py-2.5 rounded-lg cursor-pointer flex items-center justify-center gap-2 mb-3"
            >
              Create a new ledger
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => setMode("join")}
              className="btn-secondary w-full text-sm px-5 py-2.5 rounded-lg cursor-pointer"
            >
              I already have a code
            </button>
          </>
        )}

        {mode === "join" && (
          <>
            <h2 className="font-display font-semibold text-lg text-ink-primary mb-2">
              Enter your access code
            </h2>
            <p className="text-sm text-ink-muted font-body leading-relaxed mb-5">
              This is the code shown when you first set up sync on another device.
            </p>
            <form onSubmit={handleJoin}>
              <input
                autoFocus
                value={codeInput}
                onChange={(e) => { setCodeInput(e.target.value); setStatus("idle"); }}
                placeholder="XXXX-XXXX-XXXX"
                className="theme-input w-full font-mono-tab text-center tracking-widest text-base rounded-lg px-4 py-2.5 mb-3"
              />
              <button
                type="submit"
                disabled={status === "checking"}
                className="btn-primary w-full text-sm px-5 py-2.5 rounded-lg cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {status === "checking" ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} />}
                Continue
              </button>
            </form>

            {status === "notFound" && (
              <div
                className="mt-4 text-sm font-body text-ink-secondary border rounded-lg px-4 py-3"
                style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--border-subtle)" }}
              >
                No ledger found for that code — double-check for typos.
                <button
                  type="button"
                  onClick={() => createWithCode(codeInput)}
                  className="block mt-2 text-accent hover:underline font-medium cursor-pointer"
                >
                  Start a fresh ledger using this code &rarr;
                </button>
              </div>
            )}
            {status === "error" && (
              <div
                className="mt-4 text-sm font-body text-negative border rounded-lg px-4 py-3"
                style={{ backgroundColor: "var(--bg-canvas)", borderColor: "var(--negative)" }}
              >
                Couldn&rsquo;t reach the sync service: {errorMsg}
              </div>
            )}

            <button
              type="button"
              onClick={() => { setMode(null); setStatus("idle"); }}
              className="btn-ghost w-full text-center text-xs font-body mt-4 py-2 rounded-lg cursor-pointer"
            >
              &larr; Back
            </button>
          </>
        )}
      </div>
    </div>
  );
}
