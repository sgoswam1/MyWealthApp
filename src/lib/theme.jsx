import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from "react";

export const THEMES = [
  {
    id: "emerald",
    name: "Cyber Emerald",
    badge: "Default",
    desc: "Futuristic dark glass with neon emerald and bright cyan accents.",
    isDark: true,
    bg: "#020617",
    primary: "#10b981",
    primaryHover: "#34d399",
    secondary: "#00f0ff",
    accent: "#a855f7",
    cardBg: "rgba(15, 23, 42, 0.65)",
    textPrimary: "#f8fafc",
    textMuted: "#94a3b8",
    chartColors: ["#10b981", "#00f0ff", "#a855f7", "#34d399", "#f59e0b", "#f43f5e", "#3b82f6", "#ec4899", "#8b5cf6"],
    tooltipBg: "rgba(15, 23, 42, 0.95)",
    tooltipBorder: "rgba(16, 185, 129, 0.35)",
    glow: "rgba(16, 185, 129, 0.5)",
  },
  {
    id: "gold",
    name: "Obsidian Gold",
    badge: "Luxury",
    desc: "Midnight onyx obsidian canvas paired with warm champagne gold accents.",
    isDark: true,
    bg: "#08090d",
    primary: "#f59e0b",
    primaryHover: "#fbbf24",
    secondary: "#fef08a",
    accent: "#d97706",
    cardBg: "rgba(18, 20, 29, 0.75)",
    textPrimary: "#fef08a",
    textMuted: "#a1a1aa",
    chartColors: ["#f59e0b", "#fbbf24", "#d97706", "#fef08a", "#10b981", "#3b82f6", "#ec4899", "#a855f7", "#64748b"],
    tooltipBg: "rgba(18, 20, 29, 0.95)",
    tooltipBorder: "rgba(245, 158, 11, 0.4)",
    glow: "rgba(245, 158, 11, 0.5)",
  },
  {
    id: "aurora",
    name: "Nordic Aurora",
    badge: "Cool Tech",
    desc: "Deep sapphire night sky with electric cyan teal and neon violet glow.",
    isDark: true,
    bg: "#0b0f19",
    primary: "#06b6d4",
    primaryHover: "#22d3ee",
    secondary: "#a855f7",
    accent: "#3b82f6",
    cardBg: "rgba(17, 24, 39, 0.75)",
    textPrimary: "#f8fafc",
    textMuted: "#94a3b8",
    chartColors: ["#06b6d4", "#a855f7", "#3b82f6", "#22d3ee", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#f43f5e"],
    tooltipBg: "rgba(17, 24, 39, 0.95)",
    tooltipBorder: "rgba(6, 182, 212, 0.4)",
    glow: "rgba(6, 182, 212, 0.5)",
  },
  {
    id: "crimson",
    name: "Bloomberg Crimson",
    badge: "Wall Street",
    desc: "Bloomberg terminal-inspired deep charcoal with ruby red and rose gold highlights.",
    isDark: true,
    bg: "#0d090b",
    primary: "#f43f5e",
    primaryHover: "#fb7185",
    secondary: "#fbbf24",
    accent: "#e11d48",
    cardBg: "rgba(24, 15, 18, 0.75)",
    textPrimary: "#fff1f2",
    textMuted: "#fda4af",
    chartColors: ["#f43f5e", "#fbbf24", "#e11d48", "#38bdf8", "#10b981", "#a855f7", "#f97316", "#ec4899"],
    tooltipBg: "rgba(24, 15, 18, 0.95)",
    tooltipBorder: "rgba(244, 63, 94, 0.4)",
    glow: "rgba(244, 63, 94, 0.5)",
  },
  {
    id: "titanium",
    name: "Titanium Ice",
    badge: "Precision",
    desc: "Monochrome slate steel canvas with electric cobalt blue and ice-white accents.",
    isDark: true,
    bg: "#0a0e17",
    primary: "#3b82f6",
    primaryHover: "#60a5fa",
    secondary: "#38bdf8",
    accent: "#6366f1",
    cardBg: "rgba(15, 23, 42, 0.75)",
    textPrimary: "#f1f5f9",
    textMuted: "#94a3b8",
    chartColors: ["#3b82f6", "#38bdf8", "#6366f1", "#10b981", "#f59e0b", "#a855f7", "#ec4899", "#64748b"],
    tooltipBg: "rgba(15, 23, 42, 0.95)",
    tooltipBorder: "rgba(59, 130, 246, 0.4)",
    glow: "rgba(59, 130, 246, 0.5)",
  },
  {
    id: "synthwave",
    name: "Synthwave Neon",
    badge: "Cyberpunk",
    desc: "Deep space midnight violet dark canvas with hot pink, cyan, and neon violet glows.",
    isDark: true,
    bg: "#0f081d",
    primary: "#ec4899",
    primaryHover: "#f472b6",
    secondary: "#00f0ff",
    accent: "#a855f7",
    cardBg: "rgba(25, 15, 45, 0.75)",
    textPrimary: "#fdf4ff",
    textMuted: "#f0abfc",
    chartColors: ["#ec4899", "#00f0ff", "#a855f7", "#f43f5e", "#10b981", "#f59e0b", "#3b82f6"],
    tooltipBg: "rgba(25, 15, 45, 0.95)",
    tooltipBorder: "rgba(236, 72, 153, 0.4)",
    glow: "rgba(236, 72, 153, 0.5)",
  }
];

const ThemeContext = createContext({
  themeId: "emerald",
  theme: THEMES[0],
  setThemeId: () => {},
  themes: THEMES,
});

export function ThemeProvider({ children }) {
  const [themeId, setThemeIdState] = useState(() => {
    try {
      const saved = localStorage.getItem("wealth_app_theme");
      // Fallback to emerald if light or invalid theme is stored
      if (!saved || saved === "light" || !THEMES.some((t) => t.id === saved)) {
        return "emerald";
      }
      return saved;
    } catch {
      return "emerald";
    }
  });

  const activeTheme = useMemo(
    () => THEMES.find((t) => t.id === themeId) || THEMES[0],
    [themeId]
  );

  const setThemeId = useCallback((id) => {
    setThemeIdState(id);
    try {
      localStorage.setItem("wealth_app_theme", id);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", activeTheme.id);
  }, [activeTheme.id]);

  const value = useMemo(
    () => ({ themeId: activeTheme.id, theme: activeTheme, setThemeId, themes: THEMES }),
    [activeTheme, setThemeId]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
