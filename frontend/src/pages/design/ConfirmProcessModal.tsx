import { useMemo } from 'react';
import { AlertTriangleIcon } from '../../components/icons/AppIcons';
import { DyeProgramDef } from './types';
import type { GroupDefinition } from '../../store/plateStore';
import { computeConfirmWarnings, formatConcentration } from './confirmSummary';

interface ConfirmProcessModalProps {
  projectName: string;
  plateId: string;
  /** Human-friendly plate type (e.g. "96-well" or "16×24"). */
  plateTypeLabel: string;
  mode: 'no_dye' | 'dye';
  numPlates: number;
  /** Total wells on the plate (grid capacity). */
  plateSize: number;
  /** Wells that have a group assigned. */
  assignedWellCount: number;
  seedingDate: string;
  stockCellConcentration: number;
  overagePct: number;
  finalWellVolumeUl: number;
  deadVolumeCellsUl: number;
  deadVolumeDyeUl: number;
  groups: Record<string, GroupDefinition>;
  groupCounts: Record<string, number>;
  /** All saved dye programs (used to label rows). */
  savedPrograms: DyeProgramDef[];
  /** Per-well program assignments — used to count wells per program. */
  dyePrograms: Record<string, string>;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Pre-submit preview modal shown when the user clicks "Process".
 *
 * A focused pre-flight check: project identity, any actionable warnings, the run
 * scope and the seeding parameters being submitted, plus the Groups table (and
 * Dye Programmes table when in use) so the user can sanity-check before the
 * backend call.
 */
export const ConfirmProcessModal = ({
  projectName,
  plateId,
  plateTypeLabel,
  mode,
  numPlates,
  plateSize,
  assignedWellCount,
  seedingDate,
  stockCellConcentration,
  overagePct,
  finalWellVolumeUl,
  deadVolumeCellsUl,
  deadVolumeDyeUl,
  groups,
  groupCounts,
  savedPrograms,
  dyePrograms,
  onCancel,
  onConfirm,
}: ConfirmProcessModalProps) => {
  const groupRows = useMemo(
    () => Object.entries(groups).sort(([a], [b]) => a.localeCompare(b)),
    [groups],
  );
  // Dye data is only sent in dye mode (App.handleProcess), so only list programmes then.
  const dyeRows = useMemo(
    () => mode !== 'dye' ? [] : savedPrograms
      .map((prog) => ({
        name: prog.name,
        wells: Object.values(dyePrograms).filter((p) => p === prog.name).length,
      }))
      .filter((row) => row.wells > 0),
    [savedPrograms, dyePrograms, mode],
  );
  const warnings = useMemo(
    () => computeConfirmWarnings({
      groups, groupCounts, mode,
      finalWellVolumeUl, stockCellConcentration,
    }),
    [groups, groupCounts, mode, finalWellVolumeUl, stockCellConcentration],
  );

  const groupCount = groupRows.length;
  const deadVolume = mode === 'dye'
    ? `${deadVolumeCellsUl} / ${deadVolumeDyeUl} µL`
    : `${deadVolumeCellsUl} µL`;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal-content modal-content--confirm" role="dialog" aria-modal="true" aria-labelledby="confirm-process-title" onClick={(e) => e.stopPropagation()}>
        <h3 id="confirm-process-title">Confirm Process</h3>
        <div className="modal-form">
          <div className="confirm-summary">
            <div className="confirm-identity">
              <span className="confirm-project">{projectName}</span>
              {' · '}{plateId}{' · '}{plateTypeLabel}{' · '}{mode === 'dye' ? 'cells + dye' : 'cells only'}
            </div>
            {warnings.length > 0 && (
              <div className="callout callout--warning">
                {warnings.map((w, i) => (
                  <div key={i} className="confirm-warning">
                    <AlertTriangleIcon size={14} />
                    <span>{w}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="confirm-facts">
              <span className="confirm-label">Plates</span><span className="confirm-value">{numPlates}</span>
              <span className="confirm-label">Wells</span><span className="confirm-value">{assignedWellCount} / {plateSize} assigned</span>
              <span className="confirm-label">Groups</span><span className="confirm-value">{groupCount}</span>
              <div className="confirm-divider" />
              <span className="confirm-label">Stock conc</span><span className="confirm-value">{formatConcentration(stockCellConcentration)}</span>
              <span className="confirm-label">Overage</span><span className="confirm-value">{overagePct}%</span>
              <span className="confirm-label">Well volume</span><span className="confirm-value">{finalWellVolumeUl} µL</span>
              <span className="confirm-label">Dead volume</span><span className="confirm-value">{deadVolume}</span>
              <span className="confirm-label">Seeding date</span><span className="confirm-value">{seedingDate || 'Not set'}</span>
            </div>
          </div>
          <div>
            <div className="confirm-section-title">Groups</div>
            {groupRows.length === 0 ? (
              <div className="confirm-empty">(none)</div>
            ) : (
              <table className="confirm-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th className="is-num">cells/well</th>
                    <th className="is-num">wells</th>
                  </tr>
                </thead>
                <tbody>
                  {groupRows.map(([name, def]) => (
                    <tr key={name}>
                      <td>{name}</td>
                      <td className="is-num">{def.density}</td>
                      <td className="is-num">{groupCounts[name] || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {dyeRows.length > 0 && (
            <div>
              <div className="confirm-section-title">Dye programmes</div>
              <table className="confirm-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th className="is-num">wells</th>
                  </tr>
                </thead>
                <tbody>
                  {dyeRows.map((row) => (
                    <tr key={row.name}>
                      <td>{row.name}</td>
                      <td className="is-num">{row.wells}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="modal-actions">
          <button onClick={onCancel} className="secondary-btn">Cancel</button>
          <button onClick={onConfirm} className="action-btn">Confirm &amp; Process</button>
        </div>
      </div>
    </div>
  );
};