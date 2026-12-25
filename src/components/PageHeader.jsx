export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <div className="text-xs font-medium text-accent mb-1.5">
            {eyebrow}
          </div>
        )}
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink-primary tracking-tight text-balance">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-ink-muted font-body max-w-2xl leading-relaxed mt-1.5">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  );
}
