import { useEffect, useRef, useState } from "react";

const LOCAL_KEY = "ledger:v1";
const CODE_KEY = "ledger:access-code";
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid mix-ups

function loadLocal(defaults) {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

function randomCode() {
  const group = () =>
    Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");
  return `${group()}-${group()}-${group()}`;
}

async function apiGet(code) {
  const res = await fetch(`/api/ledger?code=${encodeURIComponent(code)}`);
  if (res.status === 404) return { found: false };
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  const body = await res.json();
  return { found: true, data: body.data };
}

async function apiSave(code, data) {
  const res = await fetch("/api/ledger", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, data }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
}

/**
 * Local-first store with optional cross-device sync via a Neon-backed
 * serverless API (/api/ledger, /api/health).
 *
 * If no database is configured server-side (checked via /api/health), or the
 * API is unreachable at all (e.g. plain `npm run dev`, which doesn't run
 * Vercel functions), this behaves exactly like a localStorage-only store.
 *
 * If a database is configured, the person sets up (or enters) a short access
 * code once per device. All reads/writes for that code hit the same Postgres
 * row, so every device using the same code sees the same data.
 */
export function useLedgerStore(defaults) {
  const [state, setState] = useState(() => loadLocal(defaults));
  const [cloud, setCloud] = useState(false);
  const [phase, setPhase] = useState("checking"); // checking | local-only | setup | loading | ready
  const [accessCode, setAccessCodeState] = useState(() => localStorage.getItem(CODE_KEY) || "");
  const [syncStatus, setSyncStatus] = useState("local"); // local | syncing | synced | error
  const [syncError, setSyncError] = useState("");

  const pushTimer = useRef(null);
  const skipNextPush = useRef(false);
  const bootstrapped = useRef(false);

  // Always keep a local cache, regardless of cloud mode.
  useEffect(() => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  }, [state]);

  // On first mount, check whether a database is configured & reachable at all.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/health");
        const body = res.ok ? await res.json() : { configured: false };
        if (cancelled) return;
        setCloud(Boolean(body.configured));
        if (!body.configured) setPhase("local-only");
      } catch {
        if (!cancelled) {
          setCloud(false);
          setPhase("local-only");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Cloud bootstrap: runs once cloud is confirmed on, and whenever the code changes.
  useEffect(() => {
    if (!cloud) return;
    if (!accessCode) {
      setPhase("setup");
      return;
    }
    let cancelled = false;
    bootstrapped.current = false;
    setPhase("loading");
    setSyncError("");

    (async () => {
      try {
        const result = await apiGet(accessCode);
        if (cancelled) return;
        if (result.found) {
          skipNextPush.current = true;
          setState({ ...defaults, ...result.data });
          setSyncStatus("synced");
        } else {
          await apiSave(accessCode, state);
          setSyncStatus("synced");
        }
        bootstrapped.current = true;
        setPhase("ready");
      } catch (err) {
        if (cancelled) return;
        setSyncError(err.message);
        setSyncStatus("error");
        setPhase("ready");
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cloud, accessCode]);

  // Debounced push whenever state changes, once bootstrapped.
  useEffect(() => {
    if (!cloud || phase !== "ready" || !accessCode || !bootstrapped.current) return;
    if (skipNextPush.current) {
      skipNextPush.current = false;
      return;
    }
    setSyncStatus("syncing");
    clearTimeout(pushTimer.current);
    pushTimer.current = setTimeout(async () => {
      try {
        await apiSave(accessCode, state);
        setSyncStatus("synced");
      } catch (err) {
        setSyncStatus("error");
        setSyncError(err.message);
      }
    }, 800);
    return () => clearTimeout(pushTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const update = (key, updater) => {
    setState((prev) => ({
      ...prev,
      [key]: typeof updater === "function" ? updater(prev[key]) : updater,
    }));
  };

  const resetAll = () => {
    localStorage.removeItem(LOCAL_KEY);
    setState(defaults);
  };

  // --- Cloud/code management ---

  const createCode = () => {
    const code = randomCode();
    localStorage.setItem(CODE_KEY, code);
    setAccessCodeState(code);
  };

  /** Try to load an existing code. Returns {ok, notFound, error?}. */
  const tryExistingCode = async (rawCode) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return { ok: false, notFound: false };
    try {
      const result = await apiGet(code);
      if (!result.found) return { ok: false, notFound: true };
      localStorage.setItem(CODE_KEY, code);
      setAccessCodeState(code);
      return { ok: true, notFound: false };
    } catch (err) {
      return { ok: false, notFound: false, error: err.message };
    }
  };

  /** Force-create a fresh ledger under a specific (typed) code. */
  const createWithCode = async (rawCode) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) return;
    localStorage.setItem(CODE_KEY, code);
    setAccessCodeState(code);
  };

  const changeCode = () => {
    localStorage.removeItem(CODE_KEY);
    setAccessCodeState("");
    setPhase("setup");
  };

  return {
    state, update, resetAll,
    cloud, phase, accessCode, syncStatus, syncError,
    createCode, tryExistingCode, createWithCode, changeCode,
  };
}
