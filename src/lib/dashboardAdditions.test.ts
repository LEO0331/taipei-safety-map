import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { additionNumericFields, convertAdditionRow, parseOfficialCsv, parseOfficialNonnegative, parseOfficialRocMonth, selectAdditionRecords, summarizeAdditionMetric } from './dashboardAdditions';
import type { DashboardAdditionMetadata, DashboardAdditionRecord, DashboardAdditionSource } from '../types/dashboardAdditions';

const json = <T>(path: string): T => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')) as T;

describe('official dataset numeric and CSV parsing', () => {
  it('keeps unreported values unavailable and rejects malformed/negative/unsafe counts', () => {
    for (const value of ['', ' ', '-', ' — ', 'N/A', '-1', '+1', '2e2', '12,34', 'Infinity', '9007199254740992', '0x10', '1.5']) expect(parseOfficialNonnegative(value)).toBeNull();
    expect(parseOfficialNonnegative(' 0 ')).toBe(0);
    expect(parseOfficialNonnegative('1,234')).toBe(1234);
    expect(parseOfficialNonnegative('9.99', false)).toBe(9.99);
    expect(parseOfficialNonnegative('-0.5', false)).toBeNull();
    expect(parseOfficialNonnegative('1.0abc', false)).toBeNull();
  });
  it('converts only valid ROC months and never invents a day', () => {
    expect(parseOfficialRocMonth('11510')).toBe('2026-10');
    expect(parseOfficialRocMonth('115', '1')).toBe('2026-01');
    expect(parseOfficialRocMonth('115', '13')).toBeNull();
    expect(parseOfficialRocMonth('000', '10')).toBeNull();
    expect(parseOfficialRocMonth('2026', '10')).toBeNull();
    expect(parseOfficialRocMonth('11500')).toBeNull();
    expect(parseOfficialRocMonth('11510junk')).toBeNull();
  });
  it('retains spaces, quoted commas, quotes and line breaks while rejecting malformed CSV', () => {
    expect(parseOfficialCsv('\uFEFFname,value\r\n"hospital, branch"," 3 "\r\n"a""b","line1\nline2"\r\n').rows).toEqual([
      { name: 'hospital, branch', value: ' 3 ' }, { name: 'a"b', value: 'line1\nline2' },
    ]);
    for (const value of ['name,value\n"open,1', 'name,value\na,1,2', 'name,name\na,1', 'name,value\n"a"oops,1']) expect(() => parseOfficialCsv(value)).toThrow();
    expect(() => additionNumericFields('monthly-fire-statistics', ['民國年月', '行政區', 'renamed'])).toThrow();
  });
  it('keeps absent counts missing and excludes blank future-month cells from published rows', () => {
    const raw = { 民國年月: '11512', 行政區: '松山區', 火災統計數值: '' };
    const record = convertAdditionRow('monthly-fire-statistics', 'fire-overview', 'source', raw, 2, ['火災統計數值']);
    expect(record).toMatchObject({ month: '2026-12', published: false, metrics: { 火災統計數值: null }, raw });
    expect(selectAdditionRecords([record], 'fire-overview')).toEqual([]);
    expect(summarizeAdditionMetric([record], '火災統計數值')).toEqual({ sum: null, known: 0, missing: 1 });
  });
  it('does not assign a multi-campus hospital to one of multiple explicit districts', () => {
    const raw = { 機構名稱: 'Test', 地址: '臺北市內湖區成功路；臺北市中正區汀州路', 電話: '02', 加護病床: '0' };
    const record = convertAdditionRow('hospital-beds', 'beds', 'source', raw, 2, ['加護病床']);
    expect(record.district).toBeNull();
    expect(record.metrics['加護病床']).toBe(0);
  });
});

describe('retained December 2026 edition contracts', () => {
  const fire = json<DashboardAdditionRecord[]>('public/data/monthly-fire-statistics/records.json');
  const fireMetadata = json<DashboardAdditionMetadata>('public/data/monthly-fire-statistics/metadata.json');
  it('retains both complementary tables while counting the 862 published fires once', () => {
    expect(fire).toHaveLength(288);
    const overview = selectAdditionRecords(fire, 'fire-overview');
    const causes = selectAdditionRecords(fire, 'fire-causes');
    expect(overview).toHaveLength(120);
    expect(causes).toHaveLength(120);
    expect(summarizeAdditionMetric(overview, '火災統計數值')).toEqual({ sum: 862, known: 120, missing: 0 });
    expect(summarizeAdditionMetric(causes, '火災統計數值').sum).toBe(862);
    expect(new Set(overview.map(record => `${record.month}|${record.district}`)).size).toBe(120);
    expect(fireMetadata.reportingMonths).toHaveLength(10);
    expect(fireMetadata.reportingMonths.at(-1)).toBe('2026-10');
    expect(fireMetadata.quality.unpublishedRows).toBe(48);
    expect(selectAdditionRecords(fire, 'fire-overview', '2026-11')).toEqual([]);
    expect(fire[0].raw['火災統計數值']).toBe(' 11 ');
    expect(fire[0].metrics['火災分類_森林田野統計數值']).toBeNull();
    expect(fire[0].raw['火災分類_森林田野統計數值']).toBe(' - ');
  });
  it('keeps hospital source categories and the sole air observation independent', () => {
    const beds = json<DashboardAdditionRecord[]>('public/data/hospital-beds/records.json');
    const air = json<DashboardAdditionRecord[]>('public/data/monthly-air-quality/records.json');
    expect(beds).toHaveLength(36);
    expect(beds[0].metrics['急性精神病床數']).toBe(291);
    expect(beds[0].metrics['加護病床']).toBe(0);
    expect(beds.every(record => Object.keys(record.raw).length === 26 && Object.keys(record.metrics).length === 23)).toBe(true);
    expect(air).toHaveLength(1);
    expect(air[0].month).toBe('2026-10');
    expect(air[0].metrics['PM2.5數值（微克/立方公尺）']).toBe(9.99);
    expect(air[0].metrics['一氧化碳數值（ppm）']).toBe(0.4);
  });
  it('preserves every original source field and records the correct source row identity', () => {
    const sources = json<DashboardAdditionSource[]>('data/raw/dashboard-update-2026-12/sources.json');
    for (const kind of ['hospital-beds', 'monthly-fire-statistics', 'monthly-air-quality'] as const) {
      const metadata = json<DashboardAdditionMetadata>(`public/data/${kind}/metadata.json`);
      const records = json<DashboardAdditionRecord[]>(`public/data/${kind}/records.json`);
      expect(metadata.quality.invalidNumericValues).toBe(0);
      for (const source of sources.filter(item => item.key === kind)) {
        const bytes = readFileSync(new URL(`../../${source.path}`, import.meta.url));
        expect(createHash('sha256').update(bytes).digest('hex')).toBe(source.sha256);
        const original = parseOfficialCsv(new TextDecoder(source.encoding, { fatal: true }).decode(bytes));
        const converted = records.filter(record => record.sourceId === source.resourceId);
        expect(converted.map(record => record.raw)).toEqual(original.rows);
        expect(converted.map(record => record.sourceRow)).toEqual(original.rows.map((_, index) => index + 2));
        expect(metadata.sources.find(item => item.resourceId === source.resourceId)?.sha256).toBe(source.sha256);
      }
    }
  });
});
