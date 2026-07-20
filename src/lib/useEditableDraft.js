import { useEffect, useState } from "react";

/**
 * Manages a local "draft" copy of one or more state slices so edits only
 * commit to the shared store (and localStorage) when the person hits Save.
 *
 * committed: the current value from the store (kept in sync while not editing)
 * onSave: called with the draft value when Save is pressed
 */
export function useEditableDraft(committed, onSave) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(committed);

  // Stay in sync with the store while not editing (e.g. after a global reset)
  useEffect(() => {
    if (!editing) setDraft(committed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [committed, editing]);

  const startEdit = () => {
    setDraft(committed);
    setEditing(true);
  };

  const reset = () => {
    setDraft(committed);
    setEditing(false);
  };

  const save = () => {
    onSave(draft);
    setEditing(false);
  };

  return { editing, draft, setDraft, startEdit, reset, save };
}
