export default function PageHeader({ eyebrow, title, description }) {
  return (
    <div className="mb-9">
      {eyebrow && (
        <div className="text-[11px] uppercase tracking-[0.25em] text-[var(--color-primary)] font-body font-bold mb-2 drop-shadow-[0_0_8px_var(--glow-primary)]">
          {eyebrow}
        </div>
      )}
      <h1 className="font-display font-extrabold text-3xl md:text-[38px] text-[var(--color-ink)] tracking-tight">{title}</h1>
      <div className="stitch-rule mt-4 mb-3" />
      {description && (
        <p className="text-sm text-[var(--color-ink)]/80 font-body max-w-2xl leading-relaxed font-medium">{description}</p>
      )}
    </div>
  );
}
