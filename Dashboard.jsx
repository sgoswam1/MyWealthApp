import { useState, useEffect } from "react";

const KEY = "ledger:v1";

function loadAll(defaults) {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

export function useLedgerStore(defaults) {
  const [state, setState] = useState(() => loadAll(defaults));

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const update = (key, updater) => {
    setState((prev) => ({
      ...prev,
      [key]: typeof updater === "function" ? updater(prev[key]) : updater,
    }));
  };

  const resetAll = () => {
    localStorage.removeItem(KEY);
    setState(defaults);
  };

  return { state, update, resetAll };
}
