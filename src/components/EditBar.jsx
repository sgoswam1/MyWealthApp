export default function EditBar({ editing, onEdit, onSave, onReset }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      {!editing ? (
        <button
          onClick={onEdit}
          className="font-body text-sm bg-brass hover:bg-brass-bright text-ink px-4 py-2 rounded-sm font-medium transition-colors"
        >
          Edit
        </button>
      ) : (
        <>
          <button
            onClick={onSave}
            className="font-body text-sm bg-sage hover:brightness-110 text-paper px-4 py-2 rounded-sm font-medium transition-colors"
          >
            Save changes
          </button>
          <button
            onClick={onReset}
            className="font-body text-sm bg-transparent border border-paper/25 hover:border-paper/50 text-paper/70 hover:text-paper px-4 py-2 rounded-sm font-medium transition-colors"
          >
            Reset to last saved
          </button>
          <span className="text-[11px] text-paper/40 font-body ml-1">Editing &mdash; changes aren&rsquo;t saved yet</span>
        </>
      )}
    </div>
  );
}
