export default function ChartCard({ title, note, summary, children, className = "" }) {
  return (
    <div
      className={`relative z-0 hover:z-40 group bg-surface rounded-md border border-surface-3 page-shadow p-5 flex flex-col
                  cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:border-brass/40 ${className}`}
    >
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="font-display font-medium text-[19px] text-ink tracking-tight">{title}</h3>
        {note && <span className="text-[10px] uppercase tracking-wide text-ink/40 font-body">{note}</span>}
      </div>
      <div className="flex-1 min-h-[220px]">{children}</div>

      {summary && (
        <div
          className="pointer-events-none absolute left-0 right-0 top-full mt-2 z-30
                     opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0
                     transition-all duration-150"
        >
          <div className="bg-surface-2 border border-surface-3 rounded-sm px-3.5 py-2.5 text-[12.5px] text-ink/75 font-body leading-relaxed shadow-xl">
            {summary}
          </div>
        </div>
      )}
    </div>
  );
}
