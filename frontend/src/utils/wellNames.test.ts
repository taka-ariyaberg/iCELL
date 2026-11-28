import { describe, it, expect } from 'vitest';
import { rowLabel, parseWell, wellName } from './wellNames';

describe('rowLabel', () => {
  it('names the first 26 rows A to Z', () => {
    expect(rowLabel(0)).toBe('A');
    expect(rowLabel(7)).toBe('H');
    expect(rowLabel(15)).toBe('P');
    expect(rowLabel(25)).toBe('Z');
  });

  it('continues AA, AB, … after Z, like the engine plate files', () => {
    expect(rowLabel(26)).toBe('AA');
    expect(rowLabel(27)).toBe('AB');
    expect(rowLabel(31)).toBe('AF');
  });
});

describe('parseWell', () => {
  it('reads one-letter rows', () => {
    expect(parseWell('A1')).toEqual({ rowIndex: 0, colIndex: 0 });
    expect(parseWell('P24')).toEqual({ rowIndex: 15, colIndex: 23 });
  });

  it('reads two-letter rows', () => {
    expect(parseWell('AA1')).toEqual({ rowIndex: 26, colIndex: 0 });
    expect(parseWell('AF48')).toEqual({ rowIndex: 31, colIndex: 47 });
  });

  it('gives NaN for something that is not a well name', () => {
    expect(parseWell('')).toEqual({ rowIndex: NaN, colIndex: NaN });
  });
});

describe('wellName', () => {
  it('round-trips with parseWell for every row of a 32-row plate', () => {
    for (let r = 0; r < 32; r++) {
      const name = wellName(r, 4);
      expect(name).toBe(`${rowLabel(r)}5`);
      expect(parseWell(name)).toEqual({ rowIndex: r, colIndex: 4 });
    }
  });
});
