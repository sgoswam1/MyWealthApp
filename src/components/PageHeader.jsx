export default function PageHeader({ eyebrow, title, description }) {
  return (
    <div className="mb-6">
      {eyebrow && (
        <div className="text-[11px] uppercase tracking-[0.2em] text-brass font-body mb-1">
          {eyebrow}
        </div>
      )}
      <h1 className="font-display text-3xl md:text-4xl text-ink">{title}</h1>
      <div className="stitch-rule w-full mt-3 mb-2" />
      {description && (
        <p className="text-sm text-ink/55 font-body max-w-2xl">{description}</p>
      )}
    </div>
  );
}
