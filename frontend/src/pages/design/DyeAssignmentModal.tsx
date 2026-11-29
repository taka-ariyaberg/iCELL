import { AddDyeForm } from './AddDyeForm';
import { DyeList } from './DyeList';
import { ProgramNameField } from './ProgramNameField';
import { BLANK_DYE, DyeDefinition, DyeProgramDef, SAVED_PROGRAMS_KEY } from './types';

interface DyeAssignmentModalProps {
  selectedWellCount: number;
  dyeProgramInput: string;
  /** The setter is wrapped so the caller can reset modalNewDye on change. */
  setDyeProgramInput: (next: string) => void;
  savedPrograms: DyeProgramDef[];
  setSavedPrograms: (next: DyeProgramDef[]) => void;
  savedProgramNames: string[];
  setSavedProgramNames: (next: string[]) => void;
  draft: DyeDefinition;
  setDraft: (next: DyeDefinition) => void;
  /** Close the modal AND advance to the actual assignment step. */
  onAssign: () => void;
  onClose: () => void;
}

/** "Assign N wells to Dye Program" modal, with inline composition editor.
 *
 *  The user can pick an existing program from the name field's list or the button row,
 *  or type a new program name and define its dyes via `AddDyeForm`.
 *  Submit advances through the unassigned-wells warning if needed.
 */
export const DyeAssignmentModal = ({
  selectedWellCount,
  dyeProgramInput,
  setDyeProgramInput,
  savedPrograms,
  setSavedPrograms,
  savedProgramNames,
  setSavedProgramNames,
  draft,
  setDraft,
  onAssign,
  onClose,
}: DyeAssignmentModalProps) => {
  // Programs are saved under the trimmed name, the name the wells get (see DesignPage.handleSetDye).
  const programName = dyeProgramInput.trim();

  const currentDyes = savedPrograms.find((p) => p.name === programName)?.dyes || [];

  const addDyeToProgram = () => {
    const canAdd =
      draft.dyeName.trim() !== '' &&
      draft.stockConcentration > 0 &&
      draft.finalConcentration > 0;
    if (!canAdd || !programName) return;
    const updated = savedPrograms.some((p) => p.name === programName)
      ? savedPrograms.map((p) => p.name === programName ? { ...p, dyes: [...p.dyes, draft] } : p)
      : [...savedPrograms, { name: programName, dyes: [draft] }];
    setSavedPrograms(updated);
    setSavedProgramNames(updated.map((p) => p.name));
    localStorage.setItem(SAVED_PROGRAMS_KEY, JSON.stringify(updated));
    setDraft(BLANK_DYE);
  };

  const removeDyeFromProgram = (idx: number) => {
    const updated = savedPrograms.map((p) =>
      p.name === programName ? { ...p, dyes: p.dyes.filter((_, i) => i !== idx) } : p,
    );
    setSavedPrograms(updated);
    localStorage.setItem(SAVED_PROGRAMS_KEY, JSON.stringify(updated));
  };

  // A picked program (from the name field's list or a program button) keeps its
  // saved name; only typed names are upper-cased.
  const selectProgram = (name: string) => {
    setDyeProgramInput(name);
    setDraft(BLANK_DYE);
  };

  const handleAssignDye = () => {
    // Ensure the program exists in savedPrograms (even with no dyes yet).
    if (programName && !savedPrograms.some((p) => p.name === programName)) {
      const updated = [...savedPrograms, { name: programName, dyes: [] }];
      setSavedPrograms(updated);
      setSavedProgramNames(updated.map((p) => p.name));
      localStorage.setItem(SAVED_PROGRAMS_KEY, JSON.stringify(updated));
    }
    onAssign();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form
        className="modal-content modal-content--wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dye-assign-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => { e.preventDefault(); if (dyeProgramInput.trim()) handleAssignDye(); }}
      >
        <h3 id="dye-assign-title">Assign {selectedWellCount} Well{selectedWellCount === 1 ? '' : 's'} to Dye Program</h3>
        <div className="modal-form">
          {/* Program name */}
          <div className="form-group">
            <label htmlFor="dye-modal-input">New Program</label>
            <ProgramNameField
              id="dye-modal-input"
              value={dyeProgramInput}
              savedProgramNames={savedProgramNames}
              placeholder="e.g., CP_A, NUCLEAR, CYTO"
              onChange={(text) => { setDyeProgramInput(text.toUpperCase()); setDraft(BLANK_DYE); }}
              onPick={selectProgram}
            />
          </div>

          {/* Existing program picker */}
          {savedProgramNames.length > 0 && (
            <div className="existing-groups">
              <p><small>Or select existing program:</small></p>
              <div className="group-buttons">
                {savedProgramNames.map((prog) => (
                  <button key={prog} type="button" className={`group-option${dyeProgramInput === prog ? ' is-selected' : ''}`}
                    aria-pressed={dyeProgramInput === prog}
                    onClick={() => selectProgram(prog)}
                  >
                    {prog}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Define program dyes */}
          {dyeProgramInput.trim() && (
            <div className="dye-composition">
              <p className="dye-composition-title">Dyes in {dyeProgramInput.trim()}</p>

              {/* Existing dyes */}
              {currentDyes.length > 0 && (
                <DyeList dyes={currentDyes} onRemove={removeDyeFromProgram} />
              )}

              <AddDyeForm
                targetProgramName={dyeProgramInput}
                draft={draft}
                setDraft={setDraft}
                onAdd={addDyeToProgram}
                enterToSubmit
              />
            </div>
          )}
        </div>

        <div className="modal-actions">
          <button type="button" onClick={onClose} className="secondary-btn">Cancel</button>
          <button type="submit" disabled={!dyeProgramInput.trim()} className="action-btn">
            Assign {selectedWellCount} well{selectedWellCount === 1 ? '' : 's'} to "{dyeProgramInput.trim() || '…'}"
          </button>
        </div>
      </form>
    </div>
  );
};