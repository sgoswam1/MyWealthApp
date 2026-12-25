import { useState, useRef, useEffect } from "react";
import { Palette, Check } from "lucide-react";
import { useTheme } from "../lib/theme";

export default function ThemeSelector() {
  const { theme, themeId, setThemeId, themes } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="btn-secondary flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
        title="Choose theme"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <Palette size={14} style={{ color: theme.primary }} />
        <span className="hidden sm:inline">{theme.name}</span>
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Color theme"
          className="absolute right-0 mt-2 w-72 rounded-xl border p-2 shadow-2xl z-50"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-strong)",
          }}
        >
          <div
            className="flex items-center justify-between px-2.5 py-2 mb-1 border-b"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <span className="text-xs font-semibold text-ink-primary">Theme</span>
            <span className="text-xs text-ink-muted">{themes.length} options</span>
          </div>

          <div className="space-y-1 max-h-[340px] overflow-y-auto">
            {themes.map((t) => {
              const active = t.id === themeId;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setThemeId(t.id);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-lg transition-colors flex items-center justify-between gap-3 cursor-pointer border"
                  style={{
                    backgroundColor: active ? "var(--accent-soft)" : "transparent",
                    borderColor: active ? "var(--accent-border)" : "transparent",
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-ink-primary truncate">
                        {t.name}
                      </span>
                      <span className="text-[11px] text-ink-muted shrink-0">
                        {t.badge}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full overflow-hidden flex mt-1.5">
                      {t.chartColors.slice(0, 4).map((color, i) => (
                        <div key={i} className="h-full flex-1" style={{ backgroundColor: color }} />
                      ))}
                    </div>
                  </div>
                  {active && (
                    <Check size={14} style={{ color: t.primary }} className="shrink-0" strokeWidth={2.5} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
