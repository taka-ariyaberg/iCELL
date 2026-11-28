import { describe, it, expect } from 'vitest';
import { splitProtocolDetail } from './protocolInstructions';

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
