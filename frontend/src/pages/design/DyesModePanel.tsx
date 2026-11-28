import { generateDyeColor } from '../../components/plate/PlateVisualization';
import { ChevronDownIcon, ChevronUpIcon, CloseIcon } from '../../components/icons/AppIcons';
import { DyeProgramDef } from './types';

interface DyesModePanelProps {
  selectedWellCount: number;
  isLoading: boolean;
  unassignedCount: number;

  savedPrograms: DyeProgramDef[];
  savedProgramNames: string[];
  /** Per-well program assignments — used to count wells per program in the cards. */
  dyePrograms: Record<string, string>;

  dyeProgramInput: string;
  setDyeProgramInput: (next: string) => void;
  showProgramDropdown: boolean;
  setShowProgramDropdown: React.Dispatch<React.SetStateAction<boolean>>;

  onOpenDyeModal: () => void;
  /** Direct apply (skips the unassigned-wells warning) — used by the
   *  saved-program card click. */
  onApplyDye: (programName: string) => void;
  /** Apply via the warning gate — used by the Apply button and Enter key
   *  when the typed name matches an existing program. */
  onSetDye: () => void;
  onManageProgram: (name: string) => void;
  onDeleteProgram: (name: string) => void;
}

/** Dyes-mode side panel: assign-dye action, custom combobox over the
 *  saved program names with floating dropdown, defined-programs list
 *  with edit/delete, and the unassigned-wells summary.
 */
export const DyesModePanel = ({
  selectedWellCount,
  isLoading,
  unassignedCount,
  savedPrograms,
  savedProgramNames,
  dyePrograms,
  dyeProgramInput,
  setDyeProgramInput,
  showProgramDropdown,
  setShowProgramDropdown,
  onOpenDyeModal,
  onApplyDye,
  onSetDye,
  onManageProgram,
  onDeleteProgram,
}: DyesModePanelProps) => {
  const trySubmit = () => {
    const prog = dyeProgramInput.trim();
    if (!prog || selectedWellCount === 0) return;
    setShowProgramDropdown(false);
    if (!savedProgramNames.includes(prog)) onOpenDyeModal();
    else onSetDye();
  };

  return (
    <>
      {selectedWellCount > 0 && (
        <div className="control-group">
          <button
            onClick={onOpenDyeModal}
            disabled={isLoading}
            className="action-btn large"
          >
            Assign Dye Program <span className="btn-shortcut">(⌘/Ctrl+P)</span>
          </button>
        </div>
      )}
      {selectedWellCount > 0 && (
        <div className="control-group">
          <label htmlFor="dye-program-input">Dye Program</label>
          {/* Custom combobox: plain input + embedded chevron + floating dropdown */}
          <div className="combo">
            <div className="combo-field">
              <input
                id="dye-program-input"
                type="text"
                value={dyeProgramInput}
                onChange={(e) => { setDyeProgramInput(e.target.value.toUpperCase()); setShowProgramDropdown(false); }}
                onFocus={(e) => e.target.select()}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (!dyeProgramInput.trim()) return;
                    trySubmit();
                  }
                  if (e.key === 'Escape') setShowProgramDropdown(false);
                  if (e.key === 'ArrowDown') { e.preventDefault(); setShowProgramDropdown(true); }
                }}
                onBlur={() => setTimeout(() => setShowProgramDropdown(false), 150)}
                placeholder="Type a program name…"
                disabled={isLoading}
                autoComplete="off"
                className={savedProgramNames.length > 0 ? 'has-toggle' : undefined}
              />
              {/* Chevron inside the input field — only shown when saved programs exist */}
              {savedProgramNames.length > 0 && (
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseDown={(e) => { e.preventDefault(); setShowProgramDropdown((v) => !v); }}
                  className={`combo-toggle${showProgramDropdown ? ' is-open' : ''}`}
                  disabled={isLoading}
                  title="Show saved programs"
                >{showProgramDropdown ? <ChevronUpIcon /> : <ChevronDownIcon />}</button>
              )}
              {/* Floating dropdown panel */}
              {showProgramDropdown && savedProgramNames.length > 0 && (
                <div className="combo-menu">
                  {savedProgramNames.map((name) => {
                    const c = generateDyeColor(name);
                    const isActive = dyeProgramInput === name;
                    return (
                      <div
                        key={name}
                        onMouseDown={(e) => { e.preventDefault(); setDyeProgramInput(name); setShowProgramDropdown(false); }}
                        className="combo-option"
                        style={{
                          borderLeftColor: isActive ? c : 'transparent',
                          background: isActive ? `${c}18` : 'transparent',
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = isActive ? `${c}18` : 'rgba(255,255,255,0.04)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = isActive ? `${c}18` : 'transparent'; }}
                      >
                        <span className="combo-dot" style={{ background: c, boxShadow: `0 0 4px ${c}` }} />
                        <span className="combo-name" style={isActive ? { color: c } : undefined}>{name}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <button
              onClick={trySubmit}
              disabled={!dyeProgramInput.trim() || selectedWellCount === 0 || isLoading}
              className="action-btn"
            >
              Apply
            </button>
          </div>
          {savedProgramNames.length === 0 && (
            <small className="field-hint">
              No saved programs yet. Type a name and click Apply to define it.
            </small>
          )}
        </div>
      )}

      {savedPrograms.length > 0 && (
        <div className="control-group">
          <label>Defined Programs:</label>
          <div className="group-list">
            {savedPrograms.map((prog) => {
              const color = generateDyeColor(prog.name);
              const wellCount = Object.values(dyePrograms).filter((p) => p === prog.name).length;
              const isSelected = dyeProgramInput === prog.name;
              const canAssign = selectedWellCount > 0 && !isLoading;
              return (
                <div
                  key={prog.name}
                  className="group-item dye-program-card"
                  onClick={() => {
                    setDyeProgramInput(prog.name);
                    if (canAssign) {
                      // apply directly — known program
                      onApplyDye(prog.name);
                    }
                  }}
                  style={{
                    cursor: canAssign ? 'pointer' : 'default',
                    borderColor: isSelected ? color : 'transparent',
                    background: isSelected ? `${color}14` : undefined,
                  }}
                  title={canAssign ? `Assign selected wells to ${prog.name}` : prog.name}
                >
                  <span className="program-dot" style={{ background: color, boxShadow: `0 0 6px ${color}88` }} />
                  <span className="program-name" style={isSelected ? { color } : undefined}>{prog.name}</span>
                  <span className="program-meta">
                    {prog.dyes.length} {prog.dyes.length === 1 ? 'dye' : 'dyes'}
                    {wellCount > 0 && <> · <span className="program-wells" style={{ color }}>{wellCount}w</span></>}
                  </span>
                  <button
                    className="dye-edit-btn"
                    onClick={(e) => { e.stopPropagation(); onManageProgram(prog.name); }}
                    title="Edit program"
                  >Edit</button>
                  <button
                    className="dye-delete-btn"
                    onClick={(e) => { e.stopPropagation(); onDeleteProgram(prog.name); }}
                    title="Delete program"
                    aria-label="Delete program"
                  ><CloseIcon size={14} /></button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {unassignedCount > 0 && (
        <div className="group-summary">
          <div className="group-row">
            <span className="group-label unassigned">Unassigned</span>
            <span className="group-count">{unassignedCount} wells</span>
          </div>
        </div>
      )}
    </>
  );
};