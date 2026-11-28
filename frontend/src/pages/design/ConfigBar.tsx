import { NumberInput } from '../../components/inputs/NumberInput';
import { ArrowRightIcon } from '../../components/icons/AppIcons';

interface ConfigBarProps {
  projectName: string;
  setProjectName: (next: string) => void;
  plateId: string;
  setPlateId: (next: string) => void;
  seedingDate: string;
  setSeedingDate: (next: string) => void;
  setSeedingDateTouched: (next: boolean) => void;
  plateType: string;
  setPlateTypeState: (next: string) => void;
  customPlate: boolean;
  setCustomPlate: (next: boolean) => void;
  customRows: number;
  setCustomRows: (next: number) => void;
  customCols: number;
  setCustomCols: (next: number) => void;
  numPlates: number;
  setNumPlates: (next: number) => void;
  mode: 'no_dye' | 'dye';
  setMode: (next: 'no_dye' | 'dye') => void;
  setDesignMode: (next: 'cells' | 'dyes') => void;
  isLoading: boolean;
  onViewResults?: () => void;
}

/** Top compact config bar of the Design page: project metadata,
 *  plate setup, mode toggle, and the Results-page link.
 */
export const ConfigBar = ({
  projectName, setProjectName,
  plateId, setPlateId,
  seedingDate, setSeedingDate, setSeedingDateTouched,
  plateType, setPlateTypeState,
  customPlate, setCustomPlate,
  customRows, setCustomRows,
  customCols, setCustomCols,
  numPlates, setNumPlates,
  mode, setMode, setDesignMode,
  isLoading,
  onViewResults,
}: ConfigBarProps) => {
  const modeOptionClass = (m: 'no_dye' | 'dye') => `segmented-option${mode === m ? ' is-active' : ''}`;

  return (
    <div className="config-bar">
      <div className="config-bar-left">
        {/* Project info */}
        <div className="config-fields">
          <label className="config-field">
            <span className="config-label">Project</span>
            <input type="text" value={projectName} onChange={(e) => setProjectName(e.target.value)}
              onFocus={(e) => e.target.select()} disabled={isLoading} className="config-input--project" />
          </label>
          <label className="config-field">
            <span className="config-label">Plate ID</span>
            <input type="text" value={plateId} onChange={(e) => setPlateId(e.target.value)}
              onFocus={(e) => e.target.select()} disabled={isLoading} className="config-input--plate-id" />
          </label>
          <div className="config-sep" />
          <label className="config-field">
            <span className="config-label">Seeding Date</span>
            <input
              type="date"
              className="config-date-input config-input--date"
              value={seedingDate}
              onChange={(e) => {
                setSeedingDate(e.target.value);
                setSeedingDateTouched(true);
              }}
              disabled={isLoading}
            />
          </label>
        </div>

        <div className="config-sep" />

        {/* Plate setup */}
        <div className="config-fields">
          <label className="config-field">
            <span className="config-label">Plate Type</span>
            <select
              value={customPlate ? 'custom' : plateType}
              onChange={(e) => {
                if (e.target.value === 'custom') { setCustomPlate(true); }
                else { setCustomPlate(false); setPlateTypeState(e.target.value); }
              }}
              disabled={isLoading}
              className="config-input--plate-type"
            >
              <option value="6">6-well</option>
              <option value="12">12-well</option>
              <option value="24">24-well</option>
              <option value="48">48-well</option>
              <option value="96">96-well</option>
              <option value="384">384-well</option>
              <option value="custom">Custom…</option>
            </select>
          </label>
          {customPlate && (
            <>
              {/* Number fields get a sibling label: wrapping them would add the
                  stepper buttons' names to the field's name. */}
              <div className="config-field">
                <label className="config-label" htmlFor="config-rows">Rows</label>
                <NumberInput id="config-rows" min={1} max={32} value={customRows}
                  onChange={(e) => setCustomRows(parseInt(e.target.value) || 1)} disabled={isLoading}
                  onFocus={(e) => e.target.select()} style={{ width: '84px' }} />
              </div>
              <div className="config-field">
                <label className="config-label" htmlFor="config-cols">Cols</label>
                <NumberInput id="config-cols" min={1} max={48} value={customCols}
                  onChange={(e) => setCustomCols(parseInt(e.target.value) || 1)} disabled={isLoading}
                  onFocus={(e) => e.target.select()} style={{ width: '84px' }} />
              </div>
            </>
          )}
          <div className="config-field">
            <label className="config-label" htmlFor="config-num-plates"># Plates</label>
            <NumberInput id="config-num-plates" min={1} value={numPlates}
              onChange={(e) => setNumPlates(parseInt(e.target.value) || 1)} disabled={isLoading}
              onFocus={(e) => e.target.select()} style={{ width: '84px' }} />
          </div>
        </div>
      </div>

      <div className="config-bar-right">
        {/* Mode */}
        <div className="config-field">
          <span className="config-label">Mode</span>
          <div className="segmented" role="group" aria-label="Mode" data-active-index={mode === 'dye' ? 1 : 0}>
            <span className="segmented-thumb" aria-hidden="true" />
            <button type="button" onClick={() => { setMode('no_dye'); setDesignMode('cells'); }} disabled={isLoading}
              className={modeOptionClass('no_dye')} aria-pressed={mode === 'no_dye'}>
              Cells only
            </button>
            <button type="button" onClick={() => { setMode('dye'); setDesignMode('cells'); }} disabled={isLoading}
              className={modeOptionClass('dye')} aria-pressed={mode === 'dye'}>
              With Dye
            </button>
          </div>
        </div>

        {/* Spacer + Results */}
        <div className="config-spacer" />
        {onViewResults && (
          <button
            onClick={onViewResults}
            disabled={isLoading}
            className="secondary-btn"
          >
            Results <ArrowRightIcon />
          </button>
        )}
      </div>
    </div>
  );
};
