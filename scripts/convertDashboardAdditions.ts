import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { additionNumericFields, convertAdditionRow, isMissingOfficialNumber, parseOfficialCsv } from '../src/lib/dashboardAdditions.ts';
import type { DashboardAdditionKind, DashboardAdditionMetadata, DashboardAdditionRecord, DashboardAdditionSource, DashboardAdditionTable } from '../src/types/dashboardAdditions.ts';

const sources = JSON.parse(await readFile('data/raw/dashboard-update-2026-12/sources.json', 'utf8')) as DashboardAdditionSource[];
const kinds: DashboardAdditionKind[] = ['hospital-beds', 'monthly-fire-statistics', 'monthly-air-quality'];
for (const kind of kinds) {
  const selected = sources.filter(source => source.key === kind);
  const expectedCount = kind === 'monthly-fire-statistics' ? 2 : 1;
  if (selected.length !== expectedCount) throw new Error(`Unexpected retained resource count: ${kind}`);
  const records: DashboardAdditionRecord[] = [], fields = new Set<string>(), numericFields = new Set<string>();
  const fieldsByTable: DashboardAdditionMetadata['fieldsByTable'] = {};
  let invalidNumericValues = 0, missingNumericValues = 0;
  for (const source of selected) {
    const bytes = await readFile(source.path);
    if (createHash('sha256').update(bytes).digest('hex') !== source.sha256) throw new Error(`Source hash mismatch: ${source.path}`);
    const decoded = new TextDecoder(source.encoding, { fatal: true }).decode(bytes);
    const { headers, rows } = parseOfficialCsv(decoded);
    const numbers = additionNumericFields(kind, headers);
    const table: DashboardAdditionTable = kind === 'hospital-beds' ? 'beds' : kind === 'monthly-air-quality' ? 'air'
      : source.resourceTitle.endsWith('_1') ? 'fire-overview' : source.resourceTitle.endsWith('_2') ? 'fire-causes' : (() => { throw new Error('Unknown fire table'); })();
    if (fieldsByTable[table]) throw new Error('Duplicate source table');
    fieldsByTable[table] = numbers;
    headers.forEach(field => fields.add(field)); numbers.forEach(field => numericFields.add(field));
    for (const [index, raw] of rows.entries()) {
      const record = convertAdditionRow(kind, table, source.resourceId, raw, index + 2, numbers);
      if (kind !== 'hospital-beds' && !record.month) throw new Error(`Invalid official month at ${source.resourceId}:${index + 2}`);
      if (kind === 'monthly-fire-statistics' && !record.district) throw new Error('Missing fire district');
      for (const field of numbers) {
        if (isMissingOfficialNumber(raw[field])) missingNumericValues++;
        else if (record.metrics[field] === null) invalidNumericValues++;
      }
      records.push(record);
    }
  }
  if (!records.length) throw new Error(`No data in ${kind}`);
  if (kind === 'monthly-fire-statistics') {
    const keys = new Set<string>();
    for (const record of records) {
      const key = `${record.table}|${record.month}|${record.district}`;
      if (keys.has(key)) throw new Error('Duplicate fire month/district within a source table');
      keys.add(key);
    }
    // Verify complementary identity and repeated totals without merging or counting twice.
    const overview = new Map(records.filter(record => record.table === 'fire-overview').map(record => [`${record.month}|${record.district}`, record]));
    for (const record of records.filter(record => record.table === 'fire-causes')) {
      const partner = overview.get(`${record.month}|${record.district}`);
      if (!partner || partner.published !== record.published || partner.metrics['火災統計數值'] !== record.metrics['火災統計數值']) throw new Error('Complementary fire tables disagree');
    }
    if (overview.size * 2 !== records.length) throw new Error('Incomplete complementary fire source tables');
  }
  const metadata: DashboardAdditionMetadata = {
    kind, title: selected[0].title, sources: selected, fields: [...fields], numericFields: [...numericFields], fieldsByTable,
    recordCount: records.length, publishedRecordCount: records.filter(record => record.published).length,
    reportingMonths: [...new Set(records.flatMap(record => record.published && record.month ? [record.month] : []))].sort(),
    quality: { missingNumericValues, invalidNumericValues, unpublishedRows: records.filter(record => !record.published).length },
    limitations: kind === 'hospital-beds' ? [
      'Published bed categories describe recorded capacity, not live vacancies, staffing, admission eligibility or emergency access.',
      'Bed categories may overlap; never sum categories into a hospital or citywide total.',
      'Some administrative rows list multiple campuses; address-derived district is unavailable when multiple districts are explicit. No coordinates are inferred.',
    ] : kind === 'monthly-fire-statistics' ? [
      'Complementary overview and cause tables repeat fire totals. Select one table at a time; never sum both tables.',
      'Blank future-month placeholders are retained but excluded from published observations and reporting months.',
      'A dash or blank is unavailable, not an assumed zero. Known-value sums disclose missing cells.',
      'These are historical district statistics, not incident locations, current warnings or fire-risk scores.',
    ] : [
      'The retained file contains one October 2026 observation; catalogue coverage is not an available time series.',
      'Monthly pollutant values have different units. Do not sum pollutants, calculate AQI or infer current exposure or health advice.',
      'There are no station identifiers or official coordinates; this module has no map.',
    ],
  };
  await mkdir(`public/data/${kind}`, { recursive: true });
  await writeFile(`public/data/${kind}/records.json`, JSON.stringify(records, null, 2) + '\n');
  await writeFile(`public/data/${kind}/metadata.json`, JSON.stringify(metadata, null, 2) + '\n');
  console.log(`${kind}: ${records.length} source rows, ${metadata.publishedRecordCount} published rows, ${metadata.reportingMonths.join(', ') || 'capacity directory'}`);
}
