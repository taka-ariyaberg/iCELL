/** Warning modal shown when the user tries to assign a dye program to a
 * selection that includes wells outside any cell group. The user can
 * either back out (Cancel) or proceed but only on the wells already
 * inside a group (Skip empty).
 */

import { AlertTriangleIcon } from '../../components/icons/AppIcons';

interface DyeWarningModalProps {
  unassignedCount: number;
  totalSelectedCount: number;
  /** Cancel: close modal AND clear the current selection. */
  onCancel: () => void;
  /** Skip-empty: assign the dye to the grouped wells only. */
  onSkipEmpty: () => void;
}

export const DyeWarningModal = ({
  unassignedCount,
  totalSelectedCount,
  onCancel,
  onSkipEmpty,
}: DyeWarningModalProps) => {
  const groupedCount = totalSelectedCount - unassignedCount;
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div
        className="modal-content"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dye-warning-title"
        aria-describedby="dye-warning-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="dye-warning-title" className="modal-title-warning">
          <AlertTriangleIcon size={20} />
          Unassigned Wells Detected
        </h3>
        <div className="modal-form">
          <div className="callout callout--warning">
            <p id="dye-warning-desc" className="callout-lead">
              <strong>{unassignedCount} well{unassignedCount === 1 ? '' : 's'} {unassignedCount === 1 ? 'is' : 'are'} not assigned to any group.</strong>
            </p>
            <p>
              Dye programs should be assigned to wells within specific groups. Unassigned wells may cause issues during processing.
            </p>
          </div>
          <div className="callout">
            <p className="callout-title">Selected wells breakdown:</p>
            <ul className="callout-list">
              <li>Total selected: {totalSelectedCount}</li>
              <li>In groups: {groupedCount}</li>
              <li>Unassigned: {unassignedCount}</li>
            </ul>
          </div>
        </div>
        <div className="modal-actions">
          <button onClick={onCancel} className="secondary-btn">Cancel</button>
          <button onClick={onSkipEmpty} className="action-btn">
            Skip empty, assign to {groupedCount} grouped well{groupedCount === 1 ? '' : 's'}
          </button>
        </div>
      </div>
    </div>
  );
};
