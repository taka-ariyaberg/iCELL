import { AddDyeForm } from './AddDyeForm';
import { DyeList } from './DyeList';
import { BLANK_DYE, DyeDefinition, DyeProgramDef, SAVED_PROGRAMS_KEY } from './types';

interface ManageDyeProgramModalProps {
  /** The program being edited. Component is only rendered when non-null. */
  programName: string;
  savedPrograms: DyeProgramDef[];
  setSavedPrograms: (next: DyeProgramDef[]) => void;
  draft: DyeDefinition;
  setDraft: (next: DyeDefinition) => void;
  onClose: () => void;
}

/** Modal for editing an existing dye program — list its current dyes
 *  and append new ones. Persists every change to localStorage.
 */
export const ManageDyeProgramModal = ({
  programName,
  savedPrograms,
  setSavedPrograms,
  draft,
  setDraft,
  onClose,
}: ManageDyeProgramModalProps) => {
  const prog = savedPrograms.find((p) => p.name === programName);
  if (!prog) {
    onClose();
    return null;
  }

  const canAddDye =
    draft.dyeName.trim() !== '' &&
    draft.stockConcentration > 0 &&
    draft.finalConcentration > 0;

  const addDye = () => {
    if (!canAddDye) return;
    const updated = savedPrograms.map((p) =>
      p.name === programName ? { ...p, dyes: [...p.dyes, draft] } : p,
    );
    setSavedPrograms(updated);
    localStorage.setItem(SAVED_PROGRAMS_KEY, JSON.stringify(updated));
    setDraft(BLANK_DYE);
  };

  const removeDye = (idx: number) => {
    const updated = savedPrograms.map((p) =>
      p.name === programName ? { ...p, dyes: p.dyes.filter((_, i) => i !== idx) } : p,
    );
    setSavedPrograms(updated);
    localStorage.setItem(SAVED_PROGRAMS_KEY, JSON.stringify(updated));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content modal-content--wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-program-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="edit-program-title">Edit Program: {programName}</h3>
        <div className="modal-form">
          {/* Current dyes */}
          {prog.dyes.length > 0 ? (
            <div className="dye-composition-current">
              <p className="dye-composition-title">Dyes in this program</p>
              <DyeList dyes={prog.dyes} onRemove={removeDye} />
            </div>
          ) : (
            <p className="dye-list-empty">No dyes defined yet.</p>
          )}

          <AddDyeForm
            targetProgramName={programName}
            draft={draft}
            setDraft={setDraft}
            onAdd={addDye}
          />
        </div>
        <div className="modal-actions">
          <button type="button" onClick={onClose} className="secondary-btn">Cancel</button>
          <button type="button" onClick={onClose} className="action-btn">Done</button>
        </div>
      </div>
    </div>
  );
};