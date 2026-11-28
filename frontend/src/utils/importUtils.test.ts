import { describe, it, expect } from 'vitest';
import { prepareImportSessionData } from './importUtils';

function importForm(config: object, cellLayout: string): FormData {
  const form = new FormData();
  form.append('config_file', new File([JSON.stringify(config)], 'config.json'));
  form.append('cell_layout', new File([cellLayout], 'cell_layout.csv'));
  return form;
}

describe('prepareImportSessionData', () => {
  it('reads wells and groups from the uploaded files', async () => {
    const session = await prepareImportSessionData(importForm(
      { project: { name: 'P', plate_id: 'U1' }, well_groups: { A1: 'Control', A2: 'Control' } },
      'row_name,1,2\nA,500,500\nB,,800\n',
    ));
    expect(session.wells).toEqual({ A1: 'Control', A2: 'Control', B2: '800 cells/well' });
    expect(session.groups).toEqual({ Control: ['A1', 'A2'], '800 cells/well': ['B2'] });
  });

  it('reads quoted CSV fields, as R and spreadsheet programs write them', async () => {
    const form = importForm(
      { project: { name: 'P', plate_id: 'U1' }, well_groups: { A1: 'Control' } },
      '"row_name","1","2"\n"A",500,\n',
    );
    form.append('dye_layout', new File(['row_name,1,2\nA,"CP_A, v2",\n'], 'dye_layout.csv'));
    const session = await prepareImportSessionData(form);
    expect(session.wells).toEqual({ A1: 'Control' });
    expect(session.dyePrograms).toEqual({ A1: 'CP_A, v2' });
  });

  it('keeps a quote inside an unquoted field as an ordinary character', async () => {
    const form = importForm(
      { project: { name: 'P', plate_id: 'U1' }, well_groups: { A1: 'Control', A2: 'Control' } },
      'row_name,1,2\nA,500,500\n',
    );
    form.append('dye_layout', new File(['row_name,1,2\nA,CP 5" plate,CP_B\n'], 'dye_layout.csv'));
    const session = await prepareImportSessionData(form);
    expect(session.dyePrograms).toEqual({ A1: 'CP 5" plate', A2: 'CP_B' });
  });

  it('gives a group whose wells differ in density no single density', async () => {
    const session = await prepareImportSessionData(importForm(
      { project: { name: 'P', plate_id: 'U1' }, well_groups: { A1: 'Control', A2: 'Control' } },
      'row_name,1,2\nA,500,800\n',
    ));
    expect(Number.isFinite(session.groupDefinitions.Control.density)).toBe(false);
  });

  it('shows a custom_<rows>x<cols> plate file at that size', async () => {
    const session = await prepareImportSessionData(importForm(
      { project: { name: 'P', plate_id: 'U1' }, plate_type: 'custom_5x24' },
      'row_name,1\nA,500\n',
    ));
    expect(session.config.plate_type).toBe('5,24');
  });

  it('keeps a named plate type as it is', async () => {
    const session = await prepareImportSessionData(importForm(
      { project: { name: 'P', plate_id: 'U1' }, plate_type: '1536_well' },
      'row_name,1\nA,500\n',
    ));
    expect(session.config.plate_type).toBe('1536_well');
  });

  it('gives each group its seeding density for the results-page figures', async () => {
    const session = await prepareImportSessionData(importForm(
      { project: { name: 'P', plate_id: 'U1' }, well_groups: { A1: 'Control' } },
      'row_name,1,2\nA,500,\nB,,800\n',
    ));
    expect(session.groupDefinitions).toEqual({
      Control: { name: 'Control', density: 500 },
      '800 cells/well': { name: '800 cells/well', density: 800 },
    });
  });
});
