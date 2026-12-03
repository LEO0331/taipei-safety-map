# December 2026 public-safety dataset update

Research and acquisition date: 2026-12-03 (Asia/Taipei). This release adds three independently sourced modules and refreshes two existing modules. Other local dashboards were screened using source IDs; public-works, food-inspection, traffic-accident and water-infrastructure sources were excluded for overlap.

| Destination | Retained edition | Presentation and boundaries |
| --- | --- | --- |
| Health & facilities → Hospital Bed Statistics | 36 institution rows; 23 bed categories. CSV updated 2026-11-17; catalogue coverage ends 2026-09-18. | Search, unambiguous address-derived district, category selection, numeric coverage, pagination and original-field inspection. No sum across bed types, vacancy claims or inferred coordinates. Multiple-campus rows remain administrative rows. |
| Preparedness → Monthly Fire Statistics | Two complementary 144-row CSVs, updated 2026-11-13. Each has 120 published district/month observations covering January–October 2026. | Select one report, month, district and metric. Each report independently records 862 fires. Shared totals are never added across reports. All 48 blank future rows remain retained but excluded from observations. Dashes stay unavailable; partial sums expose numeric coverage. |
| Health & facilities → Monthly Air Quality | One October 2026 observation; CSV updated 2026-11-03. | Six pollutant values with published units; no invented history, stations, map or AQI conversion. Catalogue coverage is separate from actual file coverage. |
| Public Health (existing) | 263 October 2026 dengue survey rows; CSV updated 2026-11-11. | Replaces the May survey snapshot. District summaries and overview are synchronized. Survey indices are not infections or personal risk. |
| Closure Records (existing) | 128 historical decisions through 2026-10-24; CSV updated 2026-10-29. | Full official decision text and raw ROC date parts preserved. These records are not current closure announcements. |

## Source custody and reproduction

`data/raw/dashboard-update-2026-12/sources.json` identifies all six CSV resources, original filenames, declared encodings, catalogue membership, publisher, separate catalogue/file timestamps, acquisition time, original byte counts and SHA-256. Original catalogues and CSV bytes are retained alongside it; Git preserves their exact bytes. Big5 hospital and air sources are decoded explicitly. Generated records retain every original string field. Missing/invalid values are never silently converted into zero.

```sh
npm run data:fetch:dashboard-update
npm run data:convert:dashboard-update
./init.sh
```

The fetch command verifies retained hashes offline by default. `npm run data:fetch:dashboard-update -- --refresh` downloads a separate pending edition using bounded HTTPS requests to `data.taipei`; it does not replace the released manifest. Review source identity, schemas and content before adopting a later edition. No portal request is made by the customer app.

The three new UI/data modules load on selection. Their six JSON assets are included in the existing offline precache. Real offline reload testing also identified and restored two missing eager-startup entries: fire-safety declarations and the narrow-alley registry. Both dedicated refresh commands and the full legacy summary builder reconcile the refreshed overview fields and source attribution. Targeted reconciliation preserves unrelated dataset objects and source metadata.

## Verification

Parser/data-contract regressions cover conservative numbers and dates, encoding/schema/CSV failures, exact original-field fidelity, complementary fire totals, unpublished placeholders, multi-campus district ambiguity, refreshed summary consistency and idempotent attribution updates. The Explorer tests retain all original destinations and verify the 48-destination catalogue in both languages.

Verification: full build and 180 tests pass in both the working copy and a separate export of the exact staged commit; 34 production Edge checks cover filters, raw details, bilingual navigation, 390px layout, request failure/retry, lazy JSON loading, real offline cache installation, all three unvisited modules offline and whole-app offline reload. Fourteen generated JSON files reproduce exactly; unrelated overview fields and source metadata are unchanged. Evidence and five screenshots are in `docs/evidence/dashboard-update-2026-12/`. External map tiles were blocked; real devices and screen readers were not tested. Browser reproduction uses `node scripts/verifyDashboardUpdateBrowser.mjs` with an installed Playwright package (or `PLAYWRIGHT_MODULE` pointing at one) and Edge.

## Delivery scope

Pre-existing local CCTV-loading and audit-artifact edits were preserved and excluded from this dataset commit. No dependencies, policy editions, policy methods or unrelated datasets were changed. The pre-existing main-chunk size warning remains.
