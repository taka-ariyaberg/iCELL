/** The layout behind the results on screen.
 *
 *  The Results page redraws its plates and rebuilds its downloads from this,
 *  so it is saved only once a run has succeeded: a failed run must not replace
 *  the layout of the results still on screen.
 */
import type { GroupDefinition } from '../store/plateStore';
import type { DyeProgramDef } from '../pages/design/types';

const GROUP_DEFINITIONS_KEY = 'lastProcessedGroupDefinitions';

export interface RunSnapshot {
  /** well → group name */
  wells: Record<string, string>;
  /** group name → its wells */
  groups: Record<string, string[]>;
  /** well → dye program */
  dyeAssignments: Record<string, string>;
  /** group name → density and cell details at the time of the run */
  groupDefinitions: Record<string, GroupDefinition>;
  /** saved dye program definitions, for dye runs */
  dyePrograms?: DyeProgramDef[];
}

export function saveRunSnapshot(snapshot: RunSnapshot): void {
  sessionStorage.setItem('lastProcessedWells', JSON.stringify(snapshot.wells));
  sessionStorage.setItem('lastProcessedGroups', JSON.stringify(snapshot.groups));
  sessionStorage.setItem('lastProcessedDyeAssignments', JSON.stringify(snapshot.dyeAssignments));
  sessionStorage.setItem(GROUP_DEFINITIONS_KEY, JSON.stringify(snapshot.groupDefinitions));
  if (snapshot.dyePrograms) {
    sessionStorage.setItem('dyePrograms', JSON.stringify(snapshot.dyePrograms));
  }
}

/** Group definitions of the last successful run, or null if none was saved. */
export function loadRunGroupDefinitions(): Record<string, GroupDefinition> | null {
  const stored = sessionStorage.getItem(GROUP_DEFINITIONS_KEY);
  return stored ? JSON.parse(stored) : null;
}
