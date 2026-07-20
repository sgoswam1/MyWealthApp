@import "tailwindcss";

@theme {
  /* Page-level surfaces - warm, modest charcoal (not stark black/navy) */
  --color-paper: #1a1712;
  --color-paper-2: #241f17;
  --color-paper-3: #362e21;

  /* Card / table surfaces - lifted slightly above the page */
  --color-surface: #221d16;
  --color-surface-2: #2c2519;
  --color-surface-3: #3d3423;

  /* Text - warm ivory, not stark white */
  --color-ink: #ede4d3;

  /* Accents */
  --color-brass: #cc9c44;
  --color-brass-bright: #e3b862;
  --color-sage: #83a888;
  --color-rust: #cd8877;

  --font-display: "Fraunces", serif;
  --font-body: "Inter", sans-serif;
  --font-mono: "IBM Plex Mono", monospace;
}

html {
  background: var(--color-paper);
}

body {
  font-family: var(--font-body);
  background: var(--color-paper);
  color: var(--color-ink);
  -webkit-font-smoothing: antialiased;
  letter-spacing: 0.005em;
}

.font-display {
  font-family: var(--font-display);
  letter-spacing: -0.01em;
}

.font-mono-tab {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

.stitch-rule {
  background-image: repeating-linear-gradient(
    90deg,
    var(--color-brass) 0px,
    var(--color-brass) 5px,
    transparent 5px,
    transparent 11px
  );
  height: 1px;
  opacity: 0.4;
}

/* Card elevation - a soft lift off the page, with a faint top highlight */
.page-shadow {
  box-shadow:
    0 1px 0 rgba(255, 255, 255, 0.045) inset,
    0 1px 2px rgba(0, 0, 0, 0.3),
    0 16px 32px -18px rgba(0, 0, 0, 0.65);
}

::selection {
  background: var(--color-brass-bright);
  color: #1a1712;
}

:focus-visible {
  outline: 2px solid var(--color-brass-bright);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
