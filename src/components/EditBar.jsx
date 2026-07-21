export default function EditBar({ editing, onEdit, onSave, onReset }) {
  return (
    <div className="flex items-center gap-2.5 mb-5">
      {!editing ? (
        <button
          onClick={onEdit}
          className="font-body text-sm gradient-bg text-white px-5 py-2.5 rounded-full font-semibold
                     shadow-[0_4px_14px_-4px_rgba(155,114,203,0.6)] hover:brightness-110 transition-all cursor-pointer"
        >
          Edit
        </button>
      ) : (
        <>
          <button
            onClick={onSave}
            className="font-body text-sm bg-sage hover:brightness-110 text-[#0e1a13] px-5 py-2.5 rounded-full font-semibold transition-all cursor-pointer"
          >
            Save changes
          </button>
          <button
            onClick={onReset}
            className="font-body text-sm bg-transparent border border-ink/20 hover:border-ink/40 text-ink/70 hover:text-ink px-5 py-2.5 rounded-full font-medium transition-colors cursor-pointer"
          >
            Reset to last saved
          </button>
          <span className="text-[11px] text-ink/45 font-body ml-1">Editing &mdash; changes aren&rsquo;t saved yet</span>
        </>
      )}
    </div>
  );
}
