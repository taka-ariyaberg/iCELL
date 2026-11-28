import { describe, it, expect, beforeEach } from 'vitest';
import { saveRunSnapshot, loadRunGroupDefinitions } from './runSnapshot';

/** Minimal in-memory stand-in for the browser's sessionStorage. */
class MemoryStorage {
  private items = new Map<string, string>();
  getItem(key: string) { return this.items.get(key) ?? null; }
  setItem(key: string, value: string) { this.items.set(key, value); }
  removeItem(key: string) { this.items.delete(key); }
  clear() { this.items.clear(); }
}

const snapshot = {
  wells: { A1: 'Control', B1: 'Treated' },
  groups: { Control: ['A1'], Treated: ['B1'] },
  dyeAssignments: { A1: 'CP_A' },
  groupDefinitions: {
    Control: { name: 'Control', density: 500, cellLine: 'HeLa' },
    Treated: { name: 'Treated', density: 1000 },
  },
};

describe('run snapshot', () => {
  beforeEach(() => {
    globalThis.sessionStorage = new MemoryStorage() as unknown as Storage;
  });

  it('stores the layout under the keys the results page reads', () => {
    saveRunSnapshot(snapshot);
    expect(JSON.parse(sessionStorage.getItem('lastProcessedWells')!)).toEqual(snapshot.wells);
    expect(JSON.parse(sessionStorage.getItem('lastProcessedGroups')!)).toEqual(snapshot.groups);
    expect(JSON.parse(sessionStorage.getItem('lastProcessedDyeAssignments')!)).toEqual(snapshot.dyeAssignments);
    expect(loadRunGroupDefinitions()).toEqual(snapshot.groupDefinitions);
  });

  it('writes dye program definitions only when the run has them', () => {
    sessionStorage.setItem('dyePrograms', '["earlier"]');
    saveRunSnapshot(snapshot);
    expect(sessionStorage.getItem('dyePrograms')).toBe('["earlier"]');

    const programs = [{ name: 'CP_A', dyes: [] }];
    saveRunSnapshot({ ...snapshot, dyePrograms: programs });
    expect(JSON.parse(sessionStorage.getItem('dyePrograms')!)).toEqual(programs);
  });

  it('has no group definitions before a run is saved', () => {
    expect(loadRunGroupDefinitions()).toBeNull();
  });
});
