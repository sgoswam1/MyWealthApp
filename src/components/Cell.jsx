export function NumCell({ value, onChange, placeholder = "\u2014", width = "w-20", disabled = false }) {
  return (
    <input
      type="number"
      step="any"
      value={value === null || value === undefined ? "" : value}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
      className={`${width} font-mono-tab text-[13px] text-right px-1 py-1 rounded-sm
                  border border-transparent transition-colors
                  text-ink-text placeholder:text-ink-text/30
                  ${disabled
                    ? "bg-transparent cursor-default opacity-70"
                    : "bg-transparent hover:border-brass/40 focus:border-brass focus:bg-white/40"}`}
    />
  );
}

export function TextCell({ value, onChange, placeholder = "\u2014", width = "w-full", disabled = false }) {
  return (
    <input
      type="text"
      value={value ?? ""}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={`${width} font-body text-[13px] px-1 py-1 rounded-sm
                  border border-transparent transition-colors
                  text-ink-text placeholder:text-ink-text/30
                  ${disabled
                    ? "bg-transparent cursor-default opacity-70"
                    : "bg-transparent hover:border-brass/40 focus:border-brass focus:bg-white/40"}`}
    />
  );
}
