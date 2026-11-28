/** Concentration units for a dye's stock and final concentration: the value
 *  stored and sent to the backend, the text in the unit menus, and the symbol
 *  shown after a number ("uM" is shown as "µM"). One list for every place
 *  that shows a unit, so the menus and the dye lists always agree. */

export interface ConcentrationUnit {
  /** Stored in DyeDefinition.stockUnit / finalUnit and sent to the backend. */
  value: string;
  /** Text in the unit menus. */
  label: string;
  /** Text after a number in a dye list. */
  symbol: string;
}

export const CONCENTRATION_UNITS: readonly ConcentrationUnit[] = [
  { value: 'nM', label: 'nM', symbol: 'nM' },
  { value: 'uM', label: 'µM', symbol: 'µM' },
  { value: 'mM', label: 'mM', symbol: 'mM' },
  { value: 'ng_per_ml', label: 'ng/mL', symbol: 'ng/mL' },
  { value: 'ug_per_ml', label: 'µg/mL', symbol: 'µg/mL' },
  { value: 'mg_per_ml', label: 'mg/mL', symbol: 'mg/mL' },
  { value: 'units_per_ml', label: 'units/mL', symbol: 'units/mL' },
  { value: 'X', label: 'X (fold)', symbol: 'X' },
];

/** The symbol to show after a number; a value not in the list shows as stored. */
export const concentrationUnitSymbol = (value: string): string =>
  CONCENTRATION_UNITS.find((unit) => unit.value === value)?.symbol ?? value;
