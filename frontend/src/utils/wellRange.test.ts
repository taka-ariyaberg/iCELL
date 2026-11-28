import { describe, it, expect } from 'vitest';
import { getWellRange } from './wellRange';

const sorted = (wells: Set<string>) => [...wells].sort();

describe('getWellRange', () => {
  it('returns the rectangle between two wells, dragged either way', () => {
    expect(sorted(getWellRange('A1', 'B2', '96'))).toEqual(['A1', 'A2', 'B1', 'B2']);
    expect(sorted(getWellRange('B2', 'A1', '96'))).toEqual(['A1', 'A2', 'B1', 'B2']);
  });

  it('stays inside the plate', () => {
    expect(sorted(getWellRange('B2', 'D4', '6'))).toEqual(['B2', 'B3']);
  });

  it('knows the 1536-well plate', () => {
    expect(sorted(getWellRange('AE47', 'AF48', '1536'))).toEqual(['AE47', 'AE48', 'AF47', 'AF48']);
  });

  it('includes rows after Z on tall custom plates', () => {
    expect(sorted(getWellRange('Z1', 'AA2', '27,2'))).toEqual(['AA1', 'AA2', 'Z1', 'Z2']);
  });
});
