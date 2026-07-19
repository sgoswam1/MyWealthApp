export function NumCell({ value, onChange, placeholder = "\u2014", width = "w-20" }) {
  return (
    <input
      type="number"
      step="any"
      value={value === null || value === undefined ? "" : value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
      className={`${width} bg-transparent font-mono-tab text-[13px] text-right px-1 py-1 rounded-sm
                  border border-transparent hover:border-brass/40 focus:border-brass focus:bg-white/40
                  text-ink-text placeholder:text-ink-text/30 transition-colors`}
    />
  );
}

export function TextCell({ value, onChange, placeholder = "\u2014", width = "w-full" }) {
  return (
    <input
      type="text"
      value={value ?? ""}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={`${width} bg-transparent font-body text-[13px] px-1 py-1 rounded-sm
                  border border-transparent hover:border-brass/40 focus:border-brass focus:bg-white/40
                  text-ink-text placeholder:text-ink-text/30 transition-colors`}
    />
  );
}
