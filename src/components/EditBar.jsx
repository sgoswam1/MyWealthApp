import { Pencil, Check, X } from "lucide-react";

export default function EditBar({ editing, onEdit, onSave, onReset, label = "Edit table", extra }) {
  return (
    <div className="flex items-center gap-2.5 flex-wrap">
      {!editing ? (
        <button
          type="button"
          onClick={onEdit}
          className="btn-secondary flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
        >
          <Pencil size={14} />
          {label}
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={onSave}
            className="btn-primary flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <Check size={14} />
            Save changes
          </button>
          <button
            type="button"
            onClick={onReset}
            className="btn-secondary flex items-center gap-1.5 text-sm px-4 py-2 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
          >
            <X size={14} />
            Cancel
          </button>
          <span className="text-xs text-accent font-medium ml-1 whitespace-nowrap">
            Unsaved edits
          </span>
        </>
      )}
      {extra}
    </div>
  );
}
