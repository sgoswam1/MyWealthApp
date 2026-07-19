export default function ChartCard({ title, note, children, className = "" }) {
  return (
    <div className={`bg-paper/95 rounded-sm border border-paper-3/60 p-4 flex flex-col ${className}`}>
      <div className="flex items-baseline justify-between mb-2">
        <h3 className="font-display text-lg text-ink-text">{title}</h3>
        {note && <span className="text-[10px] uppercase tracking-wide text-ink-text/40 font-body">{note}</span>}
      </div>
      <div className="flex-1 min-h-[220px]">{children}</div>
    </div>
  );
}
