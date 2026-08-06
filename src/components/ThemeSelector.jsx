import React, { useState, useRef, useEffect } from "react";
import { Palette, Check, Sparkles } from "lucide-react";
import { useTheme } from "../lib/theme";

export default function ThemeSelector() {
  const { theme, themeId, setThemeId, themes } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-[12.5px] font-body font-semibold px-3.5 py-2 rounded-full
                   glass-card border border-[var(--border-subtle)] hover:border-[var(--border-highlight)] hover:bg-[var(--color-paper-2)]
                   transition-all duration-200 cursor-pointer shadow-sm text-[var(--color-ink)]"
        title="Choose Application Theme"
      >
        <Palette size={14} style={{ color: theme.primary }} />
        <span className="hidden sm:inline-block font-medium">{theme.name}</span>
        <span
          className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]"
          style={{ backgroundColor: theme.primary, color: theme.primary }}
        />
      </button>

      {isOpen && (
        <div
          style={{
            backgroundColor: theme.isDark ? "rgba(15, 23, 42, 0.95)" : "rgba(255, 255, 255, 0.98)",
            borderColor: theme.isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.12)",
          }}
          className="absolute right-0 mt-2.5 w-80 rounded-2xl border p-3 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-50 animate-in fade-in slide-in-from-top-2 duration-150"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--border-subtle)] px-2">
            <div className="flex items-center gap-1.5 font-display font-bold text-sm text-[var(--color-ink)]">
              <Sparkles size={14} style={{ color: theme.primary }} />
              <span>Select UI Theme</span>
            </div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-[var(--color-ink-muted)]">{themes.length} Palettes</span>
          </div>

          <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
            {themes.map((t) => {
              const active = t.id === themeId;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setThemeId(t.id);
                    setIsOpen(false);
                  }}
                  style={{
                    backgroundColor: active
                      ? (theme.isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.05)")
                      : "transparent",
                    borderColor: active ? `${t.primary}66` : undefined,
                  }}
                  className={`w-full text-left p-2.5 rounded-xl transition-all duration-150 flex items-start justify-between gap-3 group hover:bg-[var(--color-paper-2)]/60 cursor-pointer border ${
                    active ? "shadow-sm" : "border-transparent"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-display font-semibold text-xs text-[var(--color-ink)]">
                        {t.name}
                      </span>
                      {t.badge && (
                        <span
                          style={{
                            backgroundColor: `${t.primary}20`,
                            color: t.primary,
                            borderColor: `${t.primary}40`,
                          }}
                          className="text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded-md border"
                        >
                          {t.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--color-ink-muted)] leading-tight line-clamp-2 mb-2 font-body">
                      {t.desc}
                    </p>
                    
                    {/* Color Gradient Swatch */}
                    <div className="flex items-center gap-1.5">
                      <div className="h-2 flex-1 rounded-full bg-[var(--color-paper-3)] overflow-hidden flex">
                        {t.chartColors.slice(0, 5).map((color, i) => (
                          <div key={i} className="h-full flex-1" style={{ backgroundColor: color }} />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-1">
                    {active ? (
                      <div
                        style={{ backgroundColor: t.primary, color: "#000" }}
                        className="w-5 h-5 rounded-full flex items-center justify-center shadow-md shrink-0"
                      >
                        <Check size={12} strokeWidth={3} />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full border border-[var(--border-subtle)] shrink-0 group-hover:border-[var(--border-highlight)]" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
