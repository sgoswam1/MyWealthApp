export default function EditBar({ editing, onEdit, onSave, onReset }) {
  return (
    <div className="flex items-center gap-2.5 mb-5">
      {!editing ? (
        <button
          onClick={onEdit}
          className="font-body text-sm bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-5 py-2.5 rounded-full font-bold
                     shadow-[0_0_20px_rgba(16,185,129,0.5)] hover:shadow-[0_0_25px_rgba(16,185,129,0.7)] transition-all cursor-pointer"
        >
          Edit
        </button>
      ) : (
        <>
          <button
            onClick={onSave}
            className="font-body text-sm bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-5 py-2.5 rounded-full font-bold shadow-[0_0_15px_rgba(16,185,129,0.5)] transition-all cursor-pointer"
          >
            Save changes
          </button>
          <button
            onClick={onReset}
            className="font-body text-sm glass-card border border-slate-700 hover:border-emerald-500/50 text-slate-300 hover:text-white px-5 py-2.5 rounded-full font-medium transition-colors cursor-pointer"
          >
            Reset to last saved
          </button>
          <span className="text-[11px] text-emerald-400 font-body ml-1 font-semibold animate-pulse">Editing &mdash; changes aren&rsquo;t saved yet</span>
        </>
      )}
    </div>
  );
}
