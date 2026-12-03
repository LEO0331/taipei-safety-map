# Taipei Public Safety Map

**English** · [繁體中文](README-zh.md)

A bilingual Vite, React, TypeScript, and Leaflet dashboard for discovering and exploring Taipei public-safety datasets. It is a public-data reference and historical-analysis tool, not a live emergency service.

## Use the dashboard responsibly

- For an emergency, call **119** and follow official on-site instructions.
- Verify availability, access, operating status, capacity, closures, and instructions with the responsible authority before relying on a published record.
- Historic records, map markers, rankings, and counts do not establish current safety, risk, enforcement quality, legal outcomes, or personal suitability.
- The dashboard never creates a combined safety score or infers causation from unrelated datasets.

## Navigation

The main navigation is organised into five categories so customers can find a relevant subject without scanning a long flat tab strip:

1. **Explore** — map, nearby published resources, overview, and data notes.
2. **Preparedness** — fire-rescue access, trails, flooding, closures, and emergency-operations history.
3. **Health & facilities** — public-health, fire-safety, LPG, electrical-business, and donation records.
4. **Traffic & adjudication** — traffic equipment, towing, enforcement, reported violations, and appeal statistics.
5. **Historical records** — historic crime, domestic-violence reports, occupational accidents, and noise records.

Each category exposes a short, scrollable module row. This keeps the hierarchy usable on small screens while maintaining keyboard-accessible buttons and a visible active destination.

## Datasets and limits

The dashboard includes published directories, statistics, and historical records for AEDs, medical facilities, hydrants, shelters, evacuation gates, CCTV, traffic-enforcement equipment, towing, traffic appeals, trails, flooding, selected crime histories, dengue surveys, fire-rescue records, and other public-safety subjects.

Each module preserves its own scope and limitations. Examples:

- Resource directories do not prove real-time availability, access, capacity, or suitability.
- Crime and sensitive incident records use aggregate, fuzzy, or deliberately blurred representations; do not use them to judge people, premises, routes, or property.
- Traffic appeal data contains only the published Top 5 clauses each month. An absent clause is unavailable, not zero; counts are submissions, not appeal outcomes.
- Kindergarten child-transport vehicles are a historical Academic Year 109, Semester 1 administrative snapshot. They do not establish a vehicle's current use, inspection, insurance, safety, or a kindergarten's current transport service. Vehicle identifiers are masked in the directory and filtered export.
- Soil and water conservation violation cases cover historical administrative enforcement records through 2022. Cadastral references are not geocoded and do not establish a parcel's current legal, development, ownership, or safety status.
- Tobacco and alcohol business inspections are aggregate monthly activity statistics, not business-level findings, violations, product-safety results, or a risk measure.
- Business-hygiene violation cases are historical administrative enforcement records. They do not establish a current violation, hygiene condition, fine-payment status, or overall assessment of a business.
- Historical flooding, closures, and trail data are not forecasts, live warnings, navigation, or evacuation instructions.
- Non-geographic sources remain directories or summaries; they are not converted into invented map markers.

See [dashboard decision-support advice](doc/dashboard-decision-support-and-design.md) for recommended interpretation, operational governance, and product priorities.

## Local data architecture

### December 2026 additions and refresh

Hospital Bed Statistics, Monthly Fire Statistics and Monthly Air Quality are independent, lazy-loaded modules. The retained editions contain 36 hospital rows, two complementary fire reports covering January–October 2026, and one October air-quality observation. Fire totals are counted from one report at a time; missing values stay unavailable. Hospital bed categories are not combined into a total or presented as vacant beds.

Dengue surveys now cover October 2026 (263 rows), and historical work/school suspension records extend through 2026-10-24 (128 rows). Original source bytes, encodings, update timestamps and hashes are retained. Run `npm run data:fetch:dashboard-update` for offline hash verification and `npm run data:convert:dashboard-update` to reproduce these five datasets. See [source custody, interpretation and verification](docs/dashboard-update-2026-12.md).

The customer-facing app reads generated static JSON from `public/data/`; it does not require a live Taipei Open Data request at runtime. Source snapshots and conversion scripts are stored under `data/raw/` and `scripts/`.

Converters must preserve raw official fields, parse dates and counts conservatively, report quality issues, and avoid silently replacing missing values with zero. The production release should publish updated records, metadata, and PWA cache entries together.

### Traffic-violation appeal Top-5 clauses

`traffic_violation_appeal_top_clauses` uses the official Taipei City Traffic Adjudication Office dataset, [Top 5 clauses for traffic-violation appeals](https://data.taipei/dataset/detail?id=da715207-29e8-4b8d-b680-7fc120211512).

- Customer assets: `public/data/traffic-violation-appeal-top-clauses/records.json` and `metadata.json`
- Converter: `npm run data:convert:traffic-violation-appeals`
- Source fields preserved: ROC period, rank, clause, Chinese clause description, and appeal count
- Derived Gregorian periods use monthly precision only; malformed or missing counts remain missing

Do not calculate citywide appeal totals, appeal success rates, full clause shares, legal-risk scores, enforcement-quality rankings, or legal interpretations from this source.

### Kindergarten child-transport vehicles

`kindergarten_child_transport_vehicles` uses the official Taipei Department of Education dataset, [臺北市公私立幼兒園幼童專用車清冊](https://data.taipei/dataset/detail?id=a25d8830-f643-41f9-a4ab-8722da91cc1f).

- Customer assets: `public/data/kindergarten-child-transport-vehicles/records.json` and `metadata.json`
- Converter: `npm run data:convert:kindergarten-child-transport-vehicles`
- Represented period: Academic Year 109, Semester 1; file update: 2024-08-07
- Source fields are retained as strings, including sequence number and license plate. The directory masks plates by default; raw source fields are available only in the expandable record detail.
- Manufacture date parsing accepts only the unambiguous month-year format present in this source. Source-recorded vehicle age is never overwritten by a calculated age.

Do not interpret vehicle age as current safety, rank kindergartens, infer current ownership or operations, or create a map, route, inspection, insurance, or driver profile from this dataset.

### Soil and water conservation violations

`soil_water_conservation_violations` uses the official Taipei Geotechnical Engineering Office dataset, [臺北市水土保持法違規案件](https://data.taipei/dataset/detail?id=e7b8404d-3742-4157-98fd-e101b40ba5c7).

- Customer assets: `public/data/soil-water-conservation-violations/records.json` and `metadata.json`
- Converter: `npm run data:convert:soil-water-conservation-violations`
- Published coverage: 1996-01-05 through 2022-12-31; source file update: 2025-03-13
- The module preserves raw case, date, cadastral, area, suspension, and fine fields. It parses only unambiguous dates and non-negative numeric amounts.

This is historical enforcement data, not a current-violation map, legal opinion, property due-diligence service, ownership record, or land-development recommendation.

### Tobacco and alcohol business inspections

`alcohol_tobacco_business_inspections` uses the official Taipei Department of Finance dataset, [臺北市政府財政局年度各月份菸酒業者抽檢情形](https://data.taipei/dataset/detail?id=d3f0c616-c57b-4f70-96b4-9c9fa1cfa080).

- Customer assets: `public/data/alcohol-tobacco-business-inspections/records.json` and `metadata.json`
- Converter: `npm run data:convert:alcohol-tobacco-business-inspections`
- Latest official file update: 2026-08-06; source update frequency: every two months
- Annual totals are calculated only from monthly inspection counts. The module does not sum annual cumulative fields across years.

Inspection activity does not identify inspected businesses or establish violations, penalties, compliance, consumer harm, market share, or regulatory performance.

### Business hygiene violation cases

`business_hygiene_violation_cases` uses the official Taipei Department of Health dataset, [Taipei business-hygiene management ordinance violation cases](https://data.taipei/dataset/detail?id=cbeb7c62-85c8-4e1f-9d5e-bcb43339196b).

- Customer assets: `public/data/business-hygiene-violation-cases/records.json` and `metadata.json`
- Converter: `npm run data:convert:business-hygiene-violation-cases`
- Source coverage: 2024-01-05 through 2024-10-29; official resource update: 2025-06-16
- All five published columns are retained. ROC dates are converted only when valid; fines are parsed only when clearly non-negative monetary values.

The dashboard has no map because the source offers no authoritative coordinates. Its categories and reference extraction are transparent analytical aids, not official risk ratings or legal interpretations.

### Swimming facility hygiene assessments

`swimming_business_hygiene_assessments` uses the official Taipei Department of Health [swimming-business hygiene self-management assessment registry](https://data.taipei/dataset/detail?id=e89c0268-d104-493a-8204-387f48bba1fd).

- Customer assets: `public/data/swimming-business-hygiene-assessments/records.json` and `metadata.json`
- Converter: `npm run data:convert:swimming-business-hygiene-assessments`
- Official resource update: 2026-03-06; all five published source fields are preserved.

Recorded validity status is calculated solely from each source validity date; it is not a live certification or operating-status check. Source addresses are available only as external map-search links—no coordinates are inferred.

### Bridge inspection and maintenance

`bridge_inspection_maintenance` uses the official Taipei New Construction Office dataset, [臺北市橋梁檢測及維修資料](https://data.taipei/dataset/detail?id=27135efa-d43e-406d-a3e4-fcb07efb3982).

- Customer assets: `public/data/bridge-inspection-maintenance/records.json` and `metadata.json`
- Converter: `npm run data:convert:bridge-inspection-maintenance`
- Official resource update: 2025-06-23; source metadata update: 2026-07-07
- The published CSV has no authoritative coordinates, geometry, or reliable join identifier in this project, so this analytical module does not map bridges.

Inspection age, maintenance records, and maintenance spending are not bridge safety classifications, structural-condition assessments, or real-time status information.

## Development

### Recent local-health and welfare datasets

- Surgical medical institutions, medical violation cases, antivenom stockpile locations, and disability-welfare service periods are locally served from `public/data/`.
- Antivenom addresses are shown as an external map lookup only: the official source has no authoritative coordinates, so the app never geocodes or plots inferred locations.
- Medical violation and welfare figures are historical/statistical records, not live clinical availability, facility status, or demand measures.

```bash
npm install
npm run dev
```

Verification:

```bash
npm run build
npm test
```

For data refreshes, use the module-specific `data:fetch:*` and `data:convert:*` commands in `package.json`. Check the generated metadata and conversion reports before publishing.

## Policy #9 — bridge inspection evidence review

Open **Preparedness → Bridge Evidence Review (Policy #9)** for a bilingual documentation-review POC beside the preserved bridge directory. It combines 416 inspection/maintenance rows (415 within-source groups) with 612 independently retained inventory rows. Conservative edition-specific reconciliation accepts 216 associations; 194 pass the geographic documentation gate. These are research associations, not an official crosswalk or a structural-safety ranking.

Mode A offers evidence tiers, 5/10/all investigation slots, evidence-first and district-balanced review, filters, exact-ID sensitivity, candidate lineage and safe JSON/CSV exports. Mode B requires accepted identity and screened official reference coordinates. Mode C remains unavailable. Missing maintenance fields do not mean zero spending or absent maintenance; year-only inspection records do not establish overdue status.

No official API runs in the browser; policy data and UI load only on entry. Reproduce with `npm run data:fetch:bridge-policy`, `npm run data:audit:bridge-policy`, `npm run data:build:bridge-policy`, `npm run data:verify:bridge-policy`, and `./init.sh`. Fetch verifies retained sources by default; `--refresh` stages a separate edition for explicit review/promotion.

See [delivery and verification](docs/bridge-policy-delivery.md), [source audit](docs/bridge-policy-source-audit.md), [identity contract](docs/bridge-policy-identity-contract.md), [geographic evidence](docs/bridge-policy-geographic-evidence.md), [methodology](docs/bridge-policy-methodology.md), and [中文決策 MVP](docs/bridge-policy-decision-mvp.zh-TW.md).

## Project guidance

- [AGENTS.md](AGENTS.md) — coding-agent startup, scope, and verification rules
- [feature_list.json](feature_list.json) — feature state and evidence
- [session-handoff.md](session-handoff.md) — current restart context
- [Dashboard decision-support advisory](doc/dashboard-decision-support-and-design.md) — customer and governance recommendations
## Policy #12 — fire rescue access evidence readiness

Open **Preparedness → Fire Access Evidence Review (Policy #12)**, or use `?view=fire-rescue-access-policy`. Independently retained official A/B/C editions contain **185 fire-access listings, 273 narrow-alley listings and 411 difficult-rescue-place listings**; the established explorer's 185/274/446 editions are preserved. The combined 869 rows are documentary workload, not unique physical roads or places.

Mode A provides reproducible A/B/C documentation tiers, source/district/classification filters, 5/10/all capacities, evidence-first and source/district-balanced review, exact-ID sensitivity, candidate lineage and safe JSON/CSV administrative briefings. Conservative matching admits only one A/B complete-label research relationship (武昌街1段16巷); ambiguous/rejected attempts stay visible. Mode C and geographic evidence remain unavailable. Raw widths and official classifications do not establish current vehicle clearance, fire probability or operational rescue readiness.

Policy UI/data load lazily; the client makes no live Taipei API/geocoder request. Reproduce with `npm run data:fetch:fire-rescue-access-policy` (offline default), `npm run data:audit:fire-rescue-access-policy`, `npm run data:build:fire-rescue-access-policy`, `npm run data:verify:fire-rescue-access-policy`, then `./init.sh`. Explicit `--refresh` stages new original bytes; inspection and explicit promotion are separate. No dependencies added.

See [delivery](docs/fire-rescue-access-policy-delivery.md), [source feasibility](docs/fire-rescue-access-policy-source-feasibility.md), [source custody](docs/fire-rescue-access-policy-source-audit.md), [identity](docs/fire-rescue-access-policy-identity-contract.md), [classification/width](docs/fire-rescue-access-policy-classification-and-width.md), [geography](docs/fire-rescue-access-policy-geographic-evidence.md), [methodology](docs/fire-rescue-access-policy-methodology.md), [real findings](docs/fire-rescue-access-policy-results.json), and [中文決策 MVP](docs/fire-rescue-access-policy-decision-mvp.zh-TW.md).
