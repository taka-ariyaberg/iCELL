import { useId } from 'react';
import { NumberInput } from '../../components/inputs/NumberInput';
import { PlusIcon } from '../../components/icons/AppIcons';
import { CONCENTRATION_UNITS } from './concentrationUnits';
import { DyeDefinition } from './types';

/** Concentration-unit `<option>` set used by both Stock and Final selects below. */
const UNIT_OPTIONS = CONCENTRATION_UNITS.map((unit) => (
  <option key={unit.value} value={unit.value}>{unit.label}</option>
));

interface AddDyeFormProps {
  /** Name of the program the dye is being added to — labels the submit button. */
  targetProgramName: string;
  draft: DyeDefinition;
  setDraft: (next: DyeDefinition) => void;
  onAdd: () => void;
  /** When true, also commit on Enter inside the dye-name input. */
  enterToSubmit?: boolean;
}

/** Small sub-form used inside both `DyeAssignmentModal` and
 *  `ManageDyeProgramModal` to add a new dye row to a program: the dye's name,
 *  then its stock and final concentration (each a number and a unit) side by
 *  side, then the add button. Field order is name, stock, stock unit, final,
 *  final unit.
 */
export const AddDyeForm = ({
  targetProgramName,
  draft,
  setDraft,
  onAdd,
  enterToSubmit = false,
}: AddDyeFormProps) => {
  const nameId = useId();
  const stockId = useId();
  const stockUnitId = useId();
  const finalId = useId();
  const finalUnitId = useId();
  const canAdd =
    draft.dyeName.trim() !== '' &&
    draft.stockConcentration > 0 &&
    draft.finalConcentration > 0;

  return (
    <div className="add-dye">
      <p className="add-dye-title">New dye</p>
      <div className="add-dye-field">
        <label className="add-dye-label" htmlFor={nameId}>Dye name</label>
        <input
          id={nameId}
          type="text"
          placeholder="e.g., Hoechst_33342"
          value={draft.dyeName}
          onChange={(e) => setDraft({ ...draft, dyeName: e.target.value })}
          onKeyDown={
            enterToSubmit
              ? (e) => { if (e.key === 'Enter') { e.preventDefault(); if (canAdd) onAdd(); } }
              : undefined
          }
        />
      </div>
      <div className="add-dye-concentrations">
        <div className="add-dye-field">
          <label className="add-dye-label" htmlFor={stockId}>Stock concentration</label>
          <div className="add-dye-amount">
            <NumberInput
              id={stockId}
              value={draft.stockConcentration || ''}
              onChange={(e) => setDraft({ ...draft, stockConcentration: parseFloat(e.target.value) || 0 })}
              onFocus={(e) => e.target.select()}
            />
            <label className="visually-hidden" htmlFor={stockUnitId}>Stock unit</label>
            <select
              id={stockUnitId}
              value={draft.stockUnit}
              onChange={(e) => setDraft({ ...draft, stockUnit: e.target.value })}
            >
              {UNIT_OPTIONS}
            </select>
          </div>
        </div>
        <div className="add-dye-field">
          <label className="add-dye-label" htmlFor={finalId}>Final concentration</label>
          <div className="add-dye-amount">
            <NumberInput
              id={finalId}
              value={draft.finalConcentration || ''}
              onChange={(e) => setDraft({ ...draft, finalConcentration: parseFloat(e.target.value) || 0 })}
              onFocus={(e) => e.target.select()}
            />
            <label className="visually-hidden" htmlFor={finalUnitId}>Final unit</label>
            <select
              id={finalUnitId}
              value={draft.finalUnit}
              onChange={(e) => setDraft({ ...draft, finalUnit: e.target.value })}
            >
              {UNIT_OPTIONS}
            </select>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={onAdd}
        disabled={!canAdd}
        className="secondary-btn add-dye-btn"
      >
        <PlusIcon /> Add Dye to "{targetProgramName}"
      </button>
    </div>
  );
};
