export function NumCell({ value, onChange, placeholder = "\u2014", width = "w-24", disabled = false }) {
  return (
    <input
      type="number"
      step="any"
      value={value === null || value === undefined ? "" : value}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
      className={`${width} font-mono-tab text-[13px] text-right px-2.5 py-1.5 rounded-lg outline-none
                  ${disabled
                    ? "bg-transparent border border-transparent text-ink-primary cursor-default"
                    : "theme-input"}`}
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
      className={`${width} font-body text-[13px] px-2.5 py-1.5 rounded-lg outline-none
                  ${disabled
                    ? "bg-transparent border border-transparent text-ink-primary cursor-default"
                    : "theme-input"}`}
    />
  );
}
