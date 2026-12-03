import { buildDengueDistrictSummaries, countBy } from '../src/lib/safetyData.ts';
import { convertDengueRow, writeJson } from './shared.ts';
import { conservativeSurveyNumber, readRetainedRefresh } from './refreshSafetySources.ts';

const headers = ['流水號', '日期', '縣市', '區別', '里別', '調查種類', '調查戶數', '陽性戶數', '調查積水容器數戶內', '調查積水容器數戶外', '調查積水容器數合計', '陽性容器數戶內', '陽性容器數戶外', '陽性容器數合計', '布氏指數', '布氏級數', '容器指數', '容器級數'];
const { rows, source } = await readRetainedRefresh('dengue-refresh', headers, process.argv[2]);
const numericFields = [
  ['surveyedHouseholds', '調查戶數', true], ['positiveHouseholds', '陽性戶數', true],
  ['inspectedContainersIndoor', '調查積水容器數戶內', true], ['inspectedContainersOutdoor', '調查積水容器數戶外', true],
  ['inspectedContainersTotal', '調查積水容器數合計', true], ['positiveContainersIndoor', '陽性容器數戶內', true],
  ['positiveContainersOutdoor', '陽性容器數戶外', true], ['positiveContainersTotal', '陽性容器數合計', true],
  ['breteauIndex', '布氏指數', false], ['breteauLevel', '布氏級數', true],
  ['containerIndex', '容器指數', false], ['containerLevel', '容器級數', true],
] as const;
let invalidNumericValues = 0;
let missingNumericValues = 0;
const records = rows.map((row, index) => {
  const record = { ...convertDengueRow(row, index), raw: row };
  for (const [field, header, integer] of numericFields) {
    record[field] = conservativeSurveyNumber(row[header], integer);
    if (record[field] === undefined) {
      if (!row[header].trim() || row[header].trim() === '-') missingNumericValues++;
      else invalidNumericValues++;
    }
  }
  return record;
});
const districtSummaries = buildDengueDistrictSummaries(records);

await writeJson('public/data/dengue-vector-density-records.json', records);
await writeJson('public/data/dengue-vector-density-summary.json', {
  latestSurveyMonth: records
    .filter((item) => item.surveyYear && item.surveyMonth)
    .map((item) => `${item.surveyYear}-${String(item.surveyMonth).padStart(2, '0')}`)
    .sort()
    .at(-1),
  totalRecords: records.length,
  surveyedHouseholds: records.reduce((sum, item) => sum + (item.surveyedHouseholds ?? 0), 0),
  positiveHouseholds: records.reduce((sum, item) => sum + (item.positiveHouseholds ?? 0), 0),
  inspectedContainersTotal: records.reduce((sum, item) => sum + (item.inspectedContainersTotal ?? 0), 0),
  positiveContainersTotal: records.reduce((sum, item) => sum + (item.positiveContainersTotal ?? 0), 0),
  bySurveyType: countBy(records, (item) => item.surveyType),
  districtSummaries,
  sourceEdition: source ?? null,
  quality: {
    dateParseWarnings: records.filter(record => !record.surveyDate).length,
    invalidNumericValues,
    missingNumericValues,
  },
});

console.log(`Converted ${records.length} dengue survey rows.`);
