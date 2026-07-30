export default function ChartCard({ title, note, summary, children, className = "" }) {
  return (
    <div
      className={`relative z-0 hover:z-40 group glass-card rounded-2xl border border-slate-800/80 
                  hover:border-emerald-500/40 p-5 flex flex-col cursor-pointer transition-all duration-200 
                  hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(0,0,0,0.6),0_0_20px_rgba(16,185,129,0.15)] ${className}`}
    >
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="font-display font-bold text-[18px] text-slate-100 tracking-tight flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
          {title}
        </h3>
        {note && <span className="text-[10px] uppercase tracking-wider text-emerald-400/80 font-body font-semibold">{note}</span>}
      </div>
      <div className="h-[280px]">{children}</div>

      {summary && (
        <div
          className="pointer-events-none absolute left-0 right-0 top-full mt-2 z-30
                     opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0
                     transition-all duration-200"
        >
          <div className="bg-[#0f172a] border border-emerald-500/30 rounded-xl px-4 py-3 text-[12.5px] text-slate-200 font-body leading-relaxed shadow-[0_10px_30px_rgba(0,0,0,0.8),0_0_15px_rgba(16,185,129,0.15)]">
            {summary}
          </div>
        </div>
      )}
    </div>
  );
}
