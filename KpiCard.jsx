export default function EditBar({ editing, onEdit, onSave, onReset }) {
  return (
    <div className="flex items-center gap-2.5 mb-5">
      {!editing ? (
        <button
          onClick={onEdit}
          className="font-body text-sm bg-brass hover:bg-brass-bright text-[#1a1712] px-4 py-2 rounded-sm font-semibold transition-colors cursor-pointer"
        >
          Edit
        </button>
      ) : (
        <>
          <button
            onClick={onSave}
            className="font-body text-sm bg-sage hover:brightness-110 text-[#1a1712] px-4 py-2 rounded-sm font-semibold transition-colors cursor-pointer"
          >
            Save changes
          </button>
          <button
            onClick={onReset}
            className="font-body text-sm bg-transparent border border-ink/25 hover:border-ink/45 text-ink/70 hover:text-ink px-4 py-2 rounded-sm font-medium transition-colors cursor-pointer"
          >
            Reset to last saved
          </button>
          <span className="text-[11px] text-ink/45 font-body ml-1">Editing &mdash; changes aren&rsquo;t saved yet</span>
        </>
      )}
    </div>
  );
}
