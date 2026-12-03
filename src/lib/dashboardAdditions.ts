import type { DashboardAdditionKind, DashboardAdditionRecord, DashboardAdditionTable } from '../types/dashboardAdditions';

export function isMissingOfficialNumber(value: string): boolean {
  return /^(?:|[-—–]|N\/A)$/i.test(value.trim());
}

/** Published dashes are unavailable without an edition-specific coding dictionary. */
export function parseOfficialNonnegative(value: string, integer = true): number | null {
  const text = value.trim();
  if (isMissingOfficialNumber(text)) return null;
  const pattern = integer ? /^(?:\d+|\d{1,3}(?:,\d{3})+)$/ : /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/;
  if (!pattern.test(text)) return null;
  const number = Number(text.replaceAll(',', ''));
  return Number.isFinite(number) && number <= Number.MAX_SAFE_INTEGER && (!integer || Number.isSafeInteger(number)) ? number : null;
}

export function parseOfficialRocMonth(year: string, month?: string): string | null {
  const compact = year.trim();
  let yearText = compact;
  let monthText = month?.trim();
  if (monthText === undefined) {
    const match = compact.match(/^(\d{1,3})(\d{2})$/);
    if (!match) return null;
    [, yearText, monthText] = match;
  }
  if (!/^\d{1,3}$/.test(yearText) || !/^\d{1,2}$/.test(monthText)) return null;
  const rocYear = Number(yearText), monthNumber = Number(monthText);
  if (rocYear < 1 || monthNumber < 1 || monthNumber > 12) return null;
  return `${rocYear + 1911}-${String(monthNumber).padStart(2, '0')}`;
}

/** Strict CSV decoding that preserves source cell strings, including surrounding spaces. */
export function parseOfficialCsv(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const csv = text.replace(/^\uFEFF/, '');
  const parsed: string[][] = [];
  let row: string[] = [], cell = '', state: 'start' | 'plain' | 'quoted' | 'closed' = 'start';
  const finishRow = () => { row.push(cell); if (row.some(value => value.trim())) parsed.push(row); row = []; cell = ''; state = 'start'; };
  for (let index = 0; index < csv.length; index++) {
    const char = csv[index];
    if (state === 'quoted') {
      if (char === '"') {
        if (csv[index + 1] === '"') { cell += '"'; index++; }
        else state = 'closed';
      } else cell += char;
    } else if (char === ',') { row.push(cell); cell = ''; state = 'start'; }
    else if (char === '\r' || char === '\n') { if (char === '\r' && csv[index + 1] === '\n') index++; finishRow(); }
    else if (char === '"') { if (state !== 'start') throw new Error('Malformed CSV quote placement'); state = 'quoted'; }
    else { if (state === 'closed') throw new Error('Malformed CSV quoted suffix'); cell += char; state = 'plain'; }
  }
  if (state === 'quoted') throw new Error('Unclosed CSV quotation');
  if (cell || row.length) finishRow();
  const [headers, ...values] = parsed;
  if (!headers?.length || headers.some(header => !header.trim()) || new Set(headers).size !== headers.length) throw new Error('Missing or duplicate CSV headers');
  return { headers, rows: values.map((cells, index) => {
    if (cells.length !== headers.length) throw new Error(`CSV row ${index + 2} has a different width`);
    return Object.fromEntries(headers.map((header, column) => [header, cells[column]]));
  }) };
}

const districts = new Set(['中正區', '大同區', '中山區', '松山區', '大安區', '萬華區', '信義區', '士林區', '北投區', '內湖區', '南港區', '文山區']);

export function additionNumericFields(kind: DashboardAdditionKind, headers: string[]): string[] {
  const dimensions = kind === 'hospital-beds' ? ['機構名稱', '地址', '電話'] : kind === 'monthly-fire-statistics' ? ['民國年月', '行政區'] : ['年度', '月'];
  if (dimensions.some(header => !headers.includes(header))) throw new Error('Official dimension columns changed');
  const fields = headers.filter(header => !dimensions.includes(header));
  if (!fields.length) throw new Error('No numeric source columns');
  if (kind === 'monthly-fire-statistics' && !fields.includes('火災統計數值')) throw new Error('Official fire total column changed');
  return fields;
}

export function convertAdditionRow(kind: DashboardAdditionKind, table: DashboardAdditionTable, sourceId: string, raw: Record<string, string>, sourceRow: number, numericFields: string[]): DashboardAdditionRecord {
  const metrics = Object.fromEntries(numericFields.map(field => [field, parseOfficialNonnegative(raw[field], kind !== 'monthly-air-quality' && field !== '財物損失金額（千元）')]));
  const address = raw['地址']?.trim() || null;
  const addressDistricts = address ? [...new Set([...address.matchAll(/(?:臺北市|台北市)([\u4e00-\u9fff]{2}區)/g)].map(match => match[1]).filter(value => districts.has(value)))] : [];
  const district = kind === 'monthly-fire-statistics' ? raw['行政區'].trim() || null : addressDistricts.length === 1 ? addressDistricts[0] : null;
  return {
    id: `${sourceId}-r${sourceRow}`, sourceId, sourceRow, table,
    name: raw['機構名稱']?.trim() || null, address, phone: raw['電話']?.trim() || null, district,
    month: kind === 'monthly-fire-statistics' ? parseOfficialRocMonth(raw['民國年月']) : kind === 'monthly-air-quality' ? parseOfficialRocMonth(raw['年度'], raw['月']) : null,
    published: numericFields.some(field => raw[field].trim() !== ''), metrics, raw,
  };
}

/** Count one published table at a time; complementary fire tables repeat totals. */
export function selectAdditionRecords(records: DashboardAdditionRecord[], table: DashboardAdditionTable, month = 'all', district = 'all', query = ''): DashboardAdditionRecord[] {
  const term = query.trim().toLocaleLowerCase();
  return records.filter(record => record.table === table && record.published && (month === 'all' || record.month === month)
    && (district === 'all' || record.district === district) && (!term || Object.values(record.raw).some(value => value.toLocaleLowerCase().includes(term))));
}

export function summarizeAdditionMetric(records: DashboardAdditionRecord[], field: string): { sum: number | null; known: number; missing: number } {
  const known = records.flatMap(record => record.metrics[field] == null ? [] : [record.metrics[field]]);
  return { sum: known.length ? known.reduce((sum, value) => sum + value, 0) : null, known: known.length, missing: records.length - known.length };
}
