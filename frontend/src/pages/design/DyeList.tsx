/** The dyes of one program as a small table (dye, stock and final
 *  concentration) with a remove button per row. Shared by the "Assign … to
 *  Dye Program" and "Edit Program" dialogs. */

import { CloseIcon } from '../../components/icons/AppIcons';
import { concentrationUnitSymbol } from './concentrationUnits';
import type { DyeDefinition } from './types';

interface DyeListProps {
  dyes: DyeDefinition[];
  onRemove: (index: number) => void;
}

export const DyeList = ({ dyes, onRemove }: DyeListProps) => (
  <div className="dye-table-wrap">
    <table className="dye-table">
      <thead>
        <tr>
          <th>Dye</th>
          <th>Stock</th>
          <th>Final</th>
          <th><span className="visually-hidden">Remove</span></th>
        </tr>
      </thead>
      <tbody>
        {dyes.map((dye, idx) => (
          <tr key={idx}>
            <td className="dye-table-name">{dye.dyeName}</td>
            <td className="dye-table-value">{dye.stockConcentration} {concentrationUnitSymbol(dye.stockUnit)}</td>
            <td className="dye-table-value">{dye.finalConcentration} {concentrationUnitSymbol(dye.finalUnit)}</td>
            <td className="dye-table-action">
              <button
                type="button"
                className="dye-delete-btn"
                onClick={() => onRemove(idx)}
                title="Remove"
                aria-label={`Remove ${dye.dyeName}`}
              >
                <CloseIcon size={14} />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
