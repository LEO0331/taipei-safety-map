import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { parseCsv } from './shared.ts';

export type RefreshSource = {
  key: string; datasetId: string; resourceId: string; title: string; resourceTitle: string;
  publisher: string; catalogueUrl: string; resourceUrl: string; encoding: string;
  resourceUpdatedAt: string; catalogueUpdatedAt: string; coverageStart: string; coverageEnd: string;
  originalFilename: string; license: string; acquiredAt: string; path: string; bytes: number; sha256: string;
};

export async function retainedRefreshSource(key: string): Promise<RefreshSource> {
  const manifest = JSON.parse(await readFile('data/raw/dashboard-update-2026-12/sources.json', 'utf8')) as RefreshSource[];
  const matches = manifest.filter(source => source.key === key);
  if (matches.length !== 1) throw new Error(`Expected exactly one retained ${key} source`);
  return matches[0];
}

/** Reject structural drift before a converter can silently truncate or rename official fields. */
export function strictRefreshRows(bytes: Uint8Array, encoding: string, expected: readonly string[]): Record<string, string>[] {
  const text = new TextDecoder(encoding, { fatal: true }).decode(bytes).replace(/^\uFEFF/, '');
  let state: 'start' | 'plain' | 'quoted' | 'closed' = 'start';
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (state === 'quoted') {
      if (char === '"' && text[index + 1] === '"') index++;
      else if (char === '"') state = 'closed';
    } else if (char === ',' || char === '\r' || char === '\n') state = 'start';
    else if (char === '"') {
      if (state !== 'start') throw new Error('Invalid CSV quote placement');
      state = 'quoted';
    } else {
      if (state === 'closed') throw new Error('Invalid CSV quoted suffix');
      state = 'plain';
    }
  }
  if (state === 'quoted') throw new Error('Unclosed CSV quoted field');
  const [header, ...rows] = parseCsv(text);
  if (!header || JSON.stringify(header) !== JSON.stringify(expected)) throw new Error('Official source schema changed');
  return rows.filter(row => row.some(value => value.trim())).map((values, index) => {
    if (values.length !== header.length) throw new Error(`CSV width mismatch at data row ${index + 1}`);
    return Object.fromEntries(header.map((field, column) => [field, values[column]]));
  });
}

export async function readRetainedRefresh(key: string, expected: readonly string[], pathOverride?: string) {
  const source = await retainedRefreshSource(key);
  const path = pathOverride ?? source.path;
  const bytes = await readFile(path);
  const hash = createHash('sha256').update(bytes).digest('hex');
  if (!pathOverride && (hash !== source.sha256 || bytes.length !== source.bytes)) throw new Error(`Retained ${key} source hash mismatch`);
  const rows = strictRefreshRows(bytes, source.encoding, expected);
  return { path, rows, source: hash === source.sha256 ? source : undefined };
}

/** Missing and invalid values stay absent; no Number('') => 0 or negative/fractional count coercion. */
export function conservativeSurveyNumber(raw: string, integer: boolean): number | undefined {
  const text = raw.trim();
  if (!(integer ? /^\d+$/ : /^(?:\d+(?:\.\d+)?|\.\d+)$/).test(text)) return undefined;
  const value = Number(text);
  return Number.isFinite(value) && (!integer || Number.isSafeInteger(value)) ? value : undefined;
}
