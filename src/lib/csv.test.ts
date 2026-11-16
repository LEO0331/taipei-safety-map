import { describe, expect, it } from 'vitest';
import { safeCsvCell } from './csv';

describe('safeCsvCell', () => {
  it.each(['=label', '+label', '-label', '@label', '  =label', '\tlabel', ' \rlabel', '\nlabel', '＝label', '＋label', '－label', '＠label'])(
    'marks formula-like input as text (%j)',
    (value) => expect(safeCsvCell(value)).toBe(`"'${value}"`),
  );

  it.each([-12.5, 0, '+12.5', '-.25', '-1e-3', '台北'])('preserves an ordinary cell (%j)', (value) => {
    expect(safeCsvCell(value)).toBe(`"${value}"`);
  });

  it('keeps delimiters, quotes and line breaks inside one cell', () => {
    expect(safeCsvCell('台北,"大安"\n中正')).toBe('"台北,""大安""\n中正"');
    expect(safeCsvCell('=label,"大安"')).toBe('"\'=label,""大安"""');
    expect(safeCsvCell(null)).toBe('""');
  });
});
