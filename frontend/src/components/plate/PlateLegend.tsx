/** Legend block rendered below the plate grid in `PlateVisualization`: what each
 *  colour on the plate means.
 *
 * Two visual modes:
 *   - Cells design mode: groups + unassigned summary.
 *   - Dyes design mode: nested groups → dyes summary, plus "empty" footer.
 *
 * The mouse and keyboard shortcuts live in the toolbar's Interactions panel
 * (`InteractionsPopover`).
 */

interface PlateLegendProps {
  rows: number;
  cols: number;
  wells: Record<string, string>;
  dyePrograms: Record<string, string>;
  groups: Record<string, unknown>;
  groupColors: Record<string, string>;
  dyeProgramColors: Record<string, string>;
  designMode: 'cells' | 'dyes';
}

export const PlateLegend = ({
  rows,
  cols,
  wells,
  dyePrograms,
  groups,
  groupColors,
  dyeProgramColors,
  designMode,
}: PlateLegendProps) => {
  const definedGroupNames = groups ? Object.keys(groups) : [];
  const totalWells = rows * cols;

  return (
    <div className="plate-legend">
      {designMode === 'cells' ? (
        <div className="legend-section">
          <h4>Groups</h4>
          <div className="legend-items">
            {definedGroupNames.map((group) => {
              const wellCount = Object.values(wells).filter((g) => g === group).length;
              return (
                <div key={group} className="legend-item">
                  <span className="legend-swatch" style={{ backgroundColor: groupColors[group] }} />
                  <span>{group}</span>
                  <span className="legend-count">({wellCount}w)</span>
                </div>
              );
            })}
            {(() => {
              const assignedCount = Object.keys(wells).length;
              const unassignedCount = totalWells - assignedCount;
              if (unassignedCount <= 0) return null;
              return (
                <div className="legend-item">
                  <span className="legend-swatch legend-swatch--empty" />
                  <span>Unassigned</span>
                  <span className="legend-count">({unassignedCount}w)</span>
                </div>
              );
            })()}
          </div>
        </div>
      ) : (
        <div className="legend-section">
          <h4>Groups & Dye Programs</h4>
          <div className="legend-items">
            {definedGroupNames.length === 0 ? (
              <p className="legend-empty-note">No groups defined</p>
            ) : (
              definedGroupNames.map((group) => {
                const wellsInGroup = Object.entries(wells).filter(([, g]) => g === group);
                const dyesForGroup = new Set(wellsInGroup.map(([well]) => dyePrograms[well]).filter((d) => d));
                const unassignedDye = wellsInGroup.filter(([well]) => !dyePrograms[well]).length;

                return (
                  <div key={group} className="legend-group">
                    <div className="legend-group-head">
                      <span className="legend-swatch" style={{ backgroundColor: groupColors[group] }} />
                      <strong>{group}</strong>
                      <span className="legend-count">({wellsInGroup.length}w)</span>
                    </div>
                    <div className="legend-dye-list">
                      {Array.from(dyesForGroup).map((dye) => {
                        const dyeWellCount = wellsInGroup.filter(([well]) => dyePrograms[well] === dye).length;
                        return (
                          <div key={dye} className="legend-dye">
                            <span className="legend-dye-swatch" style={{ backgroundColor: dyeProgramColors[dye] }} />
                            <span>{dye}</span>
                            <span className="legend-count">({dyeWellCount}w)</span>
                          </div>
                        );
                      })}
                      {unassignedDye > 0 && (
                        <div className="legend-dye legend-dye--none">
                          <span className="legend-dye-swatch legend-swatch--empty" />
                          <span>No dye</span>
                          <span>({unassignedDye}w)</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            {(() => {
              const assignedToGroupCount = Object.keys(wells).length;
              const emptyWells = totalWells - assignedToGroupCount;
              if (emptyWells <= 0) return null;
              return (
                <div className="legend-group">
                  <div className="legend-group-head legend-group-head--empty">
                    <span className="legend-swatch legend-swatch--empty" />
                    <strong>Empty (no cells)</strong>
                    <span>({emptyWells}w)</span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
