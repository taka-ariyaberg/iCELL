import { describe, it, expect } from 'vitest';
import { normalizeProtocolInstructions, splitProtocolDetail } from './protocolInstructions';

describe('splitProtocolDetail', () => {
  it('splits an engine "label: value" line', () => {
    expect(splitProtocolDetail('Target cell suspension concentration: 12,500 cells/mL'))
      .toEqual({ label: 'Target cell suspension concentration', value: '12,500 cells/mL' });
  });

  it('keeps a colon inside a dye name', () => {
    expect(splitProtocolDetail('- Phalloidin 1:500: mastermix target concentration 5 ug_per_ml'))
      .toEqual({ label: '- Phalloidin 1:500', value: 'mastermix target concentration 5 ug_per_ml' });
  });

  it('returns null for a line without a label and value', () => {
    expect(splitProtocolDetail('Mix:')).toBeNull();
    expect(splitProtocolDetail('Mix well and dispense')).toBeNull();
  });
});

describe('normalizeProtocolInstructions', () => {
  it('shows volumes in µL on screen', () => {
    expect(normalizeProtocolInstructions('Add 12.5 uL media (100.0 uL total)', 1))
      .toBe('Add 12.5 µL media (100.0 µL total)');
    expect(normalizeProtocolInstructions('P1-A1: 40.0 uL', 2)).toBe('P1-A1: 40.0 µL');
  });

  it('leaves "uL" that is not a volume alone', () => {
    expect(normalizeProtocolInstructions('Dye uLtra in A1', 1)).toBe('Dye uLtra in A1');
  });
});
