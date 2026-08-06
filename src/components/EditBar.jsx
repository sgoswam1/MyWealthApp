export default function EditBar({ editing, onEdit, onSave, onReset }) {
  return (
    <div className="flex items-center gap-2.5 mb-5">
      {!editing ? (
        <button
          onClick={onEdit}
          className="font-body text-sm bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-slate-950 px-5 py-2.5 rounded-full font-bold
                     shadow-[0_0_20px_var(--glow-primary)] hover:shadow-[0_0_25px_var(--glow-primary)] transition-all cursor-pointer"
        >
          Edit
        </button>
      ) : (
        <>
          <button
            onClick={onSave}
            className="font-body text-sm bg-[var(--color-primary-hover)] hover:brightness-110 text-slate-950 px-5 py-2.5 rounded-full font-bold shadow-[0_0_15px_var(--glow-primary)] transition-all cursor-pointer"
          >
            Save changes
          </button>
          <button
            onClick={onReset}
            className="font-body text-sm glass-card border border-[var(--border-subtle)] hover:border-[var(--border-highlight)] text-[var(--color-ink)]/80 hover:text-[var(--color-ink)] px-5 py-2.5 rounded-full font-medium transition-colors cursor-pointer"
          >
            Reset to last saved
          </button>
          <span className="text-[11px] text-[var(--color-primary)] font-body ml-1 font-semibold animate-pulse">Editing &mdash; changes aren&rsquo;t saved yet</span>
        </>
      )}
    </div>
  );
}
