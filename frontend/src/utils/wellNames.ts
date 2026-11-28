/** Row and well names for the plate views, exports and range selection.
 *
 *  Rows run A–Z, then AA, AB, … — the same scheme as the engine's plate files
 *  (config/plate_type/1536_well.json) and the backend's custom plate types.
 */

const LETTER_A = 65;
const ALPHABET_SIZE = 26;

/** Row label for a 0-based row index: 0 → "A", 25 → "Z", 26 → "AA". */
export function rowLabel(rowIndex: number): string {
  let label = '';
  for (let n = rowIndex + 1; n > 0; n = Math.floor((n - 1) / ALPHABET_SIZE)) {
    label = String.fromCharCode(LETTER_A + ((n - 1) % ALPHABET_SIZE)) + label;
  }
  return label;
}

/** Well name for 0-based row and column indexes: (26, 4) → "AA5". */
export function wellName(rowIndex: number, colIndex: number): string {
  return `${rowLabel(rowIndex)}${colIndex + 1}`;
}

/** 0-based row and column indexes of a well name ("AA5" → 26, 4); NaN for both if it isn't one. */
export function parseWell(well: string): { rowIndex: number; colIndex: number } {
  const match = /^([A-Z]+)(\d+)$/.exec(well);
  if (!match) return { rowIndex: NaN, colIndex: NaN };

  let rowNumber = 0;
  for (const letter of match[1]) {
    rowNumber = rowNumber * ALPHABET_SIZE + (letter.charCodeAt(0) - LETTER_A + 1);
  }
  return { rowIndex: rowNumber - 1, colIndex: parseInt(match[2], 10) - 1 };
}
