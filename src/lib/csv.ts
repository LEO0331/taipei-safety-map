const formulaPrefix = /^[\s\u0000-\u001f]*[=+@＝＋＠－\t\r\n-]/u;
const signedNumber = /^[+-](?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/;

export function safeCsvCell(value: unknown): string {
  const text = String(value ?? '');
  // Keep plain signed numbers usable as numbers and mark formula-like text as text.
  const prefix = formulaPrefix.test(text) && !signedNumber.test(text) ? "'" : '';
  return `"${prefix}${text.replaceAll('"', '""')}"`;
}
