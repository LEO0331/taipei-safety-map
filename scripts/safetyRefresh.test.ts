import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { conservativeSurveyNumber, strictRefreshRows, type RefreshSource } from './refreshSafetySources';
import { refreshedDashboardSummary, refreshedConversionReport } from './refreshDashboardSummaries';

const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const manifest = json('data/raw/dashboard-update-2026-12/sources.json') as RefreshSource[];

describe('conservative safety refresh conversion', () => {
  it('keeps missing, malformed and negative observations absent instead of coercing them to zero', () => {
    for (const raw of ['', ' ', '-', '-1', '1x', 'Infinity', 'NaN', '1e3', '+3']) {
      expect(conservativeSurveyNumber(raw, false)).toBeUndefined();
      expect(conservativeSurveyNumber(raw, true)).toBeUndefined();
    }
    expect(conservativeSurveyNumber('0', true)).toBe(0);
    expect(conservativeSurveyNumber('0.25', true)).toBeUndefined();
    expect(conservativeSurveyNumber('0.25', false)).toBe(0.25);
    expect(conservativeSurveyNumber('9007199254740992', true)).toBeUndefined();
  });

  it('rejects schema, row-width, encoding and quoting drift while preserving official text', () => {
    const bytes = (text: string) => new TextEncoder().encode(text);
    expect(strictRefreshRows(bytes('A,B\n" official, text ","a""b"\n'), 'utf-8', ['A', 'B']))
      .toEqual([{ A: ' official, text ', B: 'a"b' }]);
    for (const text of ['A,C\n1,2\n', 'A,B\n1,2,3\n', 'A,B\n"broken,2\n', 'A,B\na"b,2\n', 'A,B\n"a"x,2\n']) {
      expect(() => strictRefreshRows(bytes(text), 'utf-8', ['A', 'B'])).toThrow();
    }
    expect(() => strictRefreshRows(new Uint8Array([0xff]), 'utf-8', ['A'])).toThrow();
  });

  it('retains the exact October dengue edition and synchronizes district summaries', () => {
    const source = manifest.find(item => item.key === 'dengue-refresh')!;
    const bytes = readFileSync(source.path);
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(source.sha256);
    const records = json('public/data/dengue-vector-density-records.json');
    const summary = json('public/data/dengue-vector-density-summary.json');
    expect(records).toHaveLength(263);
    expect(summary.totalRecords).toBe(records.length);
    expect(summary.latestSurveyMonth).toBe('2026-10');
    expect(records.every((record: { surveyDate: string }) => record.surveyDate?.startsWith('2026-10-'))).toBe(true);
    expect(records[0].raw).toEqual({ 流水號: '1', 日期: '20261001', 縣市: '臺北市', 區別: '中正區', 里別: '螢圃里', 調查種類: '住宅', 調查戶數: '50', 陽性戶數: '0', 調查積水容器數戶內: '0', 調查積水容器數戶外: '2', 調查積水容器數合計: '2', 陽性容器數戶內: '0', 陽性容器數戶外: '0', 陽性容器數合計: '0', 布氏指數: '0', 布氏級數: '0', 容器指數: '', 容器級數: '' });
    expect(records[0].containerIndex).toBeUndefined();
    expect(summary.quality).toEqual({ dateParseWarnings: 0, invalidNumericValues: 0, missingNumericValues: 526 });
    const dashboard = json('public/data/safety-dashboard-summary.json');
    expect(dashboard.dengueRecordCount).toBe(263);
    expect(dashboard.dengueDistrictSummaries).toEqual(summary.districtSummaries);
    expect(summary.districtSummaries.reduce((sum: number, row: { recordCount: number }) => sum + row.recordCount, 0)).toBe(263);
  });

  it('keeps full suspension decisions through October 24 and converts ROC dates without losing raw components', () => {
    const records = json('public/data/natural-disaster-work-school-suspension-records.json');
    const summary = json('public/data/natural-disaster-work-school-suspension-summary.json');
    const groups = json('public/data/natural-disaster-work-school-suspension-event-groups.json');
    expect(records).toHaveLength(128);
    expect(summary.totalRecords).toBe(128);
    expect(summary.maxDate).toBe('2026-10-24');
    expect(records.at(-1).raw).toEqual({ 民國年: '115', 月: '10', 日: '24', 天然災害名稱: '薔琵颱風', 臺北市停止上班上課情形: '10月24日已達停止上班及上課標準。' });
    expect(records.at(-1).suspensionMessageRaw).toBe(records.at(-1).raw['臺北市停止上班上課情形']);
    expect(records.at(-1).date).toBe('2026-10-24');
    expect(groups.reduce((sum: number, group: { records: unknown[] }) => sum + group.records.length, 0)).toBe(128);
    expect(json('public/data/safety-dashboard-summary.json').naturalDisasterSuspensionSummary).toEqual(summary);
  });

  it('updates only the selected summary keys and source records, idempotently', () => {
    const original = { untouched: { nested: ['keep', 17] }, dengueRecordCount: 5, dengueDistrictSummaries: [], naturalDisasterSuspensionSummary: {} };
    const dengue = json('public/data/dengue-vector-density-summary.json');
    const suspension = json('public/data/natural-disaster-work-school-suspension-summary.json');
    const result = refreshedDashboardSummary(original, dengue, suspension);
    expect(result.untouched).toBe(original.untouched);
    expect(refreshedDashboardSummary(result, dengue, suspension)).toEqual(result);
    const unrelated = { name: 'Other source', url: 'https://example.test/keep', downloadedAt: 'keep' };
    const report = { sources: [unrelated], dengue: {}, unrelated: { count: 45 } };
    const conversion = json('public/data/natural-disaster-work-school-suspension-conversion.json');
    const updated = refreshedConversionReport(report, manifest, dengue, conversion);
    expect((updated.sources as unknown[])[0]).toBe(unrelated);
    expect(updated.unrelated).toBe(report.unrelated);
    expect((updated.sources as unknown[])).toHaveLength(7);
    expect(refreshedConversionReport(updated, manifest, dengue, conversion)).toEqual(updated);
    const published = json('public/data/conversion-report.json');
    for (const source of manifest) {
      expect(published.sources.find((row: { resourceId: string }) => row.resourceId === source.resourceId)).toMatchObject({
        url: source.catalogueUrl, downloadUrl: source.resourceUrl, resourceUpdatedAt: source.resourceUpdatedAt,
        downloadedAt: source.acquiredAt, sha256: source.sha256,
      });
    }
  });
});
