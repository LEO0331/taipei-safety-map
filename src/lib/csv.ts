const formulaPrefix = /^[\s\u0000-\u001f]*[=+@＝＋＠－\t\r\n-]/u;
const signedNumber = /^[+-](?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/;

function encodeCsvCell(value: unknown, policyText: boolean): string {
  const text = String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
  // Keep plain signed numbers usable as numbers and mark formula-like text as text.
  const prefix = formulaPrefix.test(text) && (policyText || !signedNumber.test(text)) ? "'" : '';
  return `"${prefix}${text.replaceAll('"', '""')}"`;
}

export function safeCsvCell(value: unknown): string { return encodeCsvCell(value, false); }
export function safePolicyCsvCell(value: unknown): string { return encodeCsvCell(value, true); }
