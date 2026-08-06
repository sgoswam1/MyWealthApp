export function NumCell({ value, onChange, placeholder = "\u2014", width = "w-20", disabled = false }) {
  return (
    <input
      type="number"
      step="any"
      value={value === null || value === undefined ? "" : value}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
      className={`${width} font-mono-tab text-[13px] text-right px-2.5 py-1.5 rounded-lg
                  border border-[var(--border-subtle)] transition-all duration-200
                  text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]
                  ${disabled
                    ? "bg-transparent cursor-default opacity-70 border-transparent"
                    : "bg-[var(--color-paper-2)]/80 hover:border-[var(--border-highlight)] focus:border-[var(--color-primary)] focus:bg-[var(--color-paper-2)] focus:shadow-[0_0_12px_var(--glow-primary)] outline-none"}`}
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
      className={`${width} font-body text-[13px] px-2.5 py-1.5 rounded-lg
                  border border-[var(--border-subtle)] transition-all duration-200
                  text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]
                  ${disabled
                    ? "bg-transparent cursor-default opacity-70 border-transparent"
                    : "bg-[var(--color-paper-2)]/80 hover:border-[var(--border-highlight)] focus:border-[var(--color-primary)] focus:bg-[var(--color-paper-2)] focus:shadow-[0_0_12px_var(--glow-primary)] outline-none"}`}
    />
  );
}
