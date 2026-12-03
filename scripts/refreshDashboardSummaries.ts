import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeJson } from './shared.ts';
import type { RefreshSource } from './refreshSafetySources.ts';

type JsonObject = Record<string, unknown>;
const readJson = async (path: string): Promise<JsonObject> => JSON.parse(await readFile(path, 'utf8')) as JsonObject;

/** Update only these two summaries; broad regeneration would rewrite unrelated source metadata. */
export function refreshedDashboardSummary(previous: JsonObject, dengue: JsonObject, suspensions: JsonObject): JsonObject {
  return { ...previous, dengueDistrictSummaries: dengue.districtSummaries, dengueRecordCount: dengue.totalRecords,
    naturalDisasterSuspensionSummary: suspensions };
}

export function refreshedConversionReport(previous: JsonObject, manifest: RefreshSource[], dengue: JsonObject, suspensions: JsonObject): JsonObject {
  const selectedUrls = new Set(manifest.map(source => source.catalogueUrl));
  const originalSources = previous.sources as Array<JsonObject>;
  const sources = originalSources.filter(source => !selectedUrls.has(String(source.url)));
  for (const source of manifest) {
    const notes = source.key === 'dengue-refresh'
      ? 'October 2026 survey snapshot; survey records, not infections or individual risk. Catalogue coverage dates may lag the CSV. No exact coordinates are provided.'
      : source.key === 'disaster-suspensions-refresh'
        ? 'Historical decision messages through 2026-10-24; classifications are auxiliary, not current closure instructions.'
        : source.key === 'hospital-beds'
          ? 'Published bed-category counts, not live vacant beds. Categories may overlap; no combined bed total or inferred coordinates.'
          : source.key === 'monthly-fire-statistics'
            ? 'Complementary monthly fire tables; do not add their repeated fire totals together. Blank future rows and dash values remain unavailable.'
            : 'Only the retained October 2026 observation is available; no historical trend, real-time AQI or inferred station location.';
    sources.push({ name: source.resourceTitle, url: source.catalogueUrl, downloadUrl: source.resourceUrl,
      downloadedAt: source.acquiredAt, fileSize: source.bytes, encoding: source.encoding,
      datasetId: source.datasetId, resourceId: source.resourceId, resourceUpdatedAt: source.resourceUpdatedAt,
      catalogueUpdatedAt: source.catalogueUpdatedAt, publisher: source.publisher, sha256: source.sha256,
      coverageStart: source.coverageStart, coverageEnd: source.coverageEnd, originalFilename: source.originalFilename,
      license: source.license, notes });
  }
  const quality = dengue.quality as JsonObject;
  return { ...previous,
    // Edition acquisition time is stable across offline rebuilds of these same source bytes.
    generatedAt: manifest.map(source => source.acquiredAt).sort().at(-1),
    sources,
    dengue: { ...(previous.dengue as JsonObject), inputRows: dengue.totalRecords, outputRows: dengue.totalRecords,
      dateParseWarnings: quality.dateParseWarnings, numericParseWarnings: quality.invalidNumericValues,
      missingNumericValues: quality.missingNumericValues },
    naturalDisasterSuspensions: suspensions,
  };
}

export async function refreshDashboardSummaries() {
  const [dashboard, report, dengue, suspensions, suspensionConversion, manifest] = await Promise.all([
    readJson('public/data/safety-dashboard-summary.json'), readJson('public/data/conversion-report.json'),
    readJson('public/data/dengue-vector-density-summary.json'),
    readJson('public/data/natural-disaster-work-school-suspension-summary.json'),
    readJson('public/data/natural-disaster-work-school-suspension-conversion.json'),
    readFile('data/raw/dashboard-update-2026-12/sources.json', 'utf8').then(text => JSON.parse(text) as RefreshSource[]),
  ]);
  await writeJson('public/data/safety-dashboard-summary.json', refreshedDashboardSummary(dashboard, dengue, suspensions));
  await writeJson('public/data/conversion-report.json', refreshedConversionReport(report, manifest, dengue, suspensionConversion));
  console.log('Updated the two refreshed summaries and selected source attribution; unrelated datasets retained.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await refreshDashboardSummaries();
