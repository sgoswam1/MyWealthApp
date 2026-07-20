export default function ChartCard({ title, note, children, className = "" }) {
  return (
    <div className={`bg-surface rounded-md border border-surface-3 page-shadow p-5 flex flex-col ${className}`}>
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="font-display font-medium text-[19px] text-ink tracking-tight">{title}</h3>
        {note && <span className="text-[10px] uppercase tracking-wide text-ink/40 font-body">{note}</span>}
      </div>
      <div className="flex-1 min-h-[220px]">{children}</div>
    </div>
  );
}
