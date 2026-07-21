export default function PageHeader({ eyebrow, title, description }) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <div className="text-[11px] uppercase tracking-[0.22em] text-brass font-body font-medium mb-1.5">
          {eyebrow}
        </div>
      )}
      <h1 className="font-display font-medium text-3xl md:text-[38px] text-ink tracking-tight">{title}</h1>
      <div className="stitch-rule w-full mt-4 mb-3" />
      {description && (
        <p className="text-sm text-ink/55 font-body max-w-2xl leading-relaxed">{description}</p>
      )}
    </div>
  );
}
