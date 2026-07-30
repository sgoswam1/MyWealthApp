export default function AssetCard({ title, month, stats, children, summary }) {
  return (
    <div
      className="relative z-0 hover:z-40 group glass-card rounded-2xl border border-slate-800/80 p-5
                 hover:border-emerald-500/40 cursor-pointer transition-all duration-200 hover:-translate-y-1 
                 hover:shadow-[0_10px_30px_rgba(0,0,0,0.6),0_0_20px_rgba(16,185,129,0.15)]"
    >
      <div className="flex items-baseline justify-between mb-4">
        <h3 className="font-display font-bold text-[18px] text-slate-100 tracking-tight flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
          {title}
        </h3>
        {month && <span className="text-[10px] uppercase tracking-wider text-emerald-400/80 font-body font-semibold">{month}</span>}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 bg-slate-900/60 border border-slate-800/80 rounded-lg p-3">
        {stats.map((s) => (
          <div key={s.label}>
            <div className="text-[10px] uppercase tracking-wider text-emerald-400/70 font-body font-medium mb-0.5">{s.label}</div>
            <div className={`font-display font-bold text-[16px] tracking-tight ${s.toneClass || "text-slate-100"}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="h-[190px]">{children}</div>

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
