import { describe, it, expect } from 'vitest';
import { formatErrorDetail } from './apiClient';

describe('formatErrorDetail', () => {
  it('keeps the backend\'s own error messages as they are', () => {
    expect(formatErrorDetail("Plate type '6,9' not found")).toBe("Plate type '6,9' not found");
  });

  it('turns a request validation error list into readable text', () => {
    expect(formatErrorDetail([
      { loc: ['body', 'config', 'stock_cell_concentration'], msg: 'Input should be a valid integer', type: 'int_type' },
      { loc: ['body', 'config', 'overage_fraction'], msg: 'Input should be a valid number', type: 'float_type' },
    ])).toBe(
      'config.stock_cell_concentration: Input should be a valid integer; '
      + 'config.overage_fraction: Input should be a valid number',
    );
  });

  it('always returns text, whatever the backend sends', () => {
    expect(typeof formatErrorDetail({ unexpected: true })).toBe('string');
    expect(typeof formatErrorDetail([{ unexpected: true }])).toBe('string');
  });
});
