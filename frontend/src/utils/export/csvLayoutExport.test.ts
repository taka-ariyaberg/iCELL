import { describe, it, expect } from 'vitest';
import { generateCellLayout, generateDyeLayout, generateMetaDye } from './csvLayoutExport';

const groups = { 'Group 1': { density: 500 } };

describe('generateCellLayout', () => {
  it('writes one line per plate row with each well\'s seeding density', () => {
    const csv = generateCellLayout({ plateType: '6', wells: { A1: 'Group 1', B3: 'Group 1' }, groups });
    expect(csv).toBe('row_name,1,2,3\nA,500,,\nB,,,500\n');
  });

  it('names rows after Z AA, AB, … on tall custom plates', () => {
    const lines = generateCellLayout({ plateType: '27,1', wells: { AA1: 'Group 1' }, groups }).trim().split('\n');
    expect(lines).toHaveLength(28);
    expect(lines[26]).toBe('Z,');
    expect(lines[27]).toBe('AA,500');
  });
});

describe('generateDyeLayout', () => {
  it('writes each well\'s dye program', () => {
    const csv = generateDyeLayout({ plateType: '6', wells: {}, dyePrograms: { A2: 'CP_A' } });
    expect(csv).toBe('row_name,1,2,3\nA,,CP_A,\nB,,,\n');
  });

  it('names rows after Z AA, AB, … on tall custom plates', () => {
    const lines = generateDyeLayout({ plateType: '27,1', wells: {}, dyePrograms: { AA1: 'CP_A' } }).trim().split('\n');
    expect(lines[27]).toBe('AA,CP_A');
  });

  it('quotes a program name containing a comma', () => {
    const csv = generateDyeLayout({ plateType: '6', wells: {}, dyePrograms: { A2: 'CP_A, v2' } });
    expect(csv.split('\n')[1]).toBe('A,,"CP_A, v2",');
  });
});

describe('generateMetaDye', () => {
  const dye = (dyeName: string) => ({
    dyeName, stockConcentration: 10, stockUnit: 'mg_per_ml', finalConcentration: 5, finalUnit: 'ug_per_ml',
  });

  it('writes one line per dye under the engine header', () => {
    expect(generateMetaDye([{ name: 'CP_A', dyes: [dye('Hoechst_33342')] }])).toBe(
      'dye_program,dye_name,stock_concentration,stock_concentration_unit,final_concentration,final_concentration_unit\n'
      + 'CP_A,Hoechst_33342,10,mg_per_ml,5,ug_per_ml\n',
    );
  });

  it('quotes names containing a comma or a quote', () => {
    const lines = generateMetaDye([{ name: 'CP "A"', dyes: [dye('Phalloidin, AF568')] }]).split('\n');
    expect(lines[1]).toBe('"CP ""A""","Phalloidin, AF568",10,mg_per_ml,5,ug_per_ml');
  });
});
