import { describe, it, expect } from 'vitest';
import { generateLayoutSVG, generateDyeSVG } from './svgExport';

const groups = { 'Group 1': { density: 500 } };

describe('plate figure row labels', () => {
  it('labels rows A, B, … on standard plates', () => {
    const svg = generateLayoutSVG({ plateType: '6', wells: { A1: 'Group 1' }, groups });
    expect(svg).toContain('>A</text>');
    expect(svg).toContain('>B</text>');
  });

  it('escapes & and < in group and dye program names, so the SVG stays valid', () => {
    const data = {
      plateType: '6',
      wells: { A1: 'DMSO & Taxol', A2: '<1% DMSO' },
      groups: { 'DMSO & Taxol': { density: 500 }, '<1% DMSO': { density: 500 } },
      dyePrograms: { A1: 'CP_A & B' },
    };
    const layout = generateLayoutSVG(data);
    const dye = generateDyeSVG(data);
    for (const svg of [layout, dye]) {
      expect(svg).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;)/);
      expect(svg).not.toContain('<1%');
    }
    expect(layout).toContain('DMSO &amp; Taxol');
    expect(dye).toContain('CP_A &amp; B');
  });

  it('labels rows after Z AA, AB, … on tall custom plates', () => {
    const data = { plateType: '27,1', wells: { AA1: 'Group 1' }, groups, dyePrograms: { AA1: 'CP_A' } };
    for (const svg of [generateLayoutSVG(data), generateDyeSVG(data)]) {
      expect(svg).toContain('>AA</text>');
      expect(svg).not.toContain('>[</text>');
    }
  });
});
