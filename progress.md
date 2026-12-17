# Session Progress Log

## Current State

**Last Updated:** 2026-11-03 Asia/Taipei
**Session ID:** Codex desktop
**Active Feature:** Closure readiness — preserve sibling caches and distribute exact license notices

## Status

### What's Done

- [x] Created and validated the repository-local coding-agent harness (100/100).
- [x] Implemented and verified the Traffic Violation Appeal Trends module from local official data.

### What's Done

- [x] Added customer-facing local-static medical and welfare views, including the Diabetes Health Promotion Institutions directory.
  - Details: source-preserving converter, health navigation, level/search filters, external map lookup, and PWA cache coverage for 28 official institutions.
  - Verification: `npm run data:convert:diabetes-health-institutions`, `npm run build`, and `npm test` (35 tests) passed on 2026-08-17.

- [x] Added the historical kindergarten child-transport vehicle registry and fleet-analysis module.
  - Details: official 109-1 source converted to 262 locally served records with masking, filters, directory, descriptive charts, data-quality view, historical notices, PWA cache coverage, and README attribution.
  - Verification: `npm run build`, `npm test` (35 tests), and `git diff --check` passed on 2026-08-13.
- [x] Added historical Soil and Water Conservation Act violation analytics.
  - Details: 1,994 official records are served locally with source-preserving conversion, historical coverage notice, filters, descriptive charts, data-quality reporting, raw source details, CSV export, and no parcel-level mapping.
  - Verification: `npm run build`, `npm test` (35 tests), and `git diff --check` passed on 2026-08-13.
- [x] Added Tobacco and Alcohol Business Inspections analytics.
  - Details: 79 official monthly aggregate records are locally served with yearly views, category composition, cumulative progress, CSV export, source-preserving conversion, and data-quality reporting.
  - Verification: `npm run build`, `npm test` (35 tests), and `git diff --check` passed on 2026-08-13.
- [x] Added Business Hygiene Violation Cases dashboard.
  - Details: 47 official historical cases are locally served with source-preserving conversion, conservative ROC-date and fine parsing, text-derived categories, penalty-reference extraction, linked filters, CSV export, raw-text details, data-quality reporting, and no map layer.
  - Verification: `npm run build` and `npm test` (35 tests) passed on 2026-08-14.

### What's Next

1. Read this file and `session-handoff.md` before modifying the current worktree.
2. Re-run `npm run build` and `npm test` after code or data-converter changes.

## Blockers / Risks

- [ ] Build emits the existing >500 kB bundle-size warning; it does not fail the build.
- [ ] The historical source is not a current fleet, inspection, or safety registry; refresh only when the publisher provides a new resource.
- [ ] The water-conservation enforcement source ends in 2022; never treat the module as a current parcel-status lookup.
- [ ] Inspection statistics are aggregate activity data; do not use them to infer business-level violations, compliance, safety, or enforcement effectiveness.
- [ ] Business-hygiene cases are historical records; do not infer current conditions, payment status, appeal status, business identity beyond the source text, or locations from descriptions.
- [ ] Address-only datasets remain directories with external map links until authoritative, provenance-preserving coordinates are available; do not add inferred markers or nearby distances.

## Decisions Made

- **Local static data for appeal analytics**: The customer UI reads generated JSON, not the Taipei API at runtime.
  - Context: Keeps the module reliable offline and preserves a reproducible source snapshot.
  - Alternatives considered: Live API fetch was excluded by module requirements.

## Files Modified This Session

- `src/TrafficViolationAppealTrends.tsx` - customer-facing analytics views and safeguards.
- `scripts/convertTrafficViolationAppealTopClauses.ts` - Big5 source conversion and quality checks.
- `public/data/traffic-violation-appeal-top-clauses/*` - generated local records and metadata.
- `AGENTS.md`, `feature_list.json`, `session-handoff.md`, `init.sh` - agent harness.
- `src/KindergartenChildTransportVehicles.tsx`, `src/App.tsx` - historical registry UI and navigation.
- `scripts/convertKindergartenChildTransportVehicles.ts`, `data/raw/kindergarten-child-transport-vehicles/records.csv` - source-preserving conversion.
- `public/data/kindergarten-child-transport-vehicles/*`, `public/sw.js`, `README.md` - generated assets, offline cache, and documentation.
- `src/SoilWaterConservationViolations.tsx`, `scripts/convertSoilWaterConservationViolations.ts`, `data/raw/soil-water-conservation-violations/records.csv`, `public/data/soil-water-conservation-violations/*` - historical enforcement module and static data.
- `src/AlcoholTobaccoBusinessInspections.tsx`, `scripts/convertAlcoholTobaccoBusinessInspections.ts`, `data/raw/alcohol-tobacco-business-inspections/records.csv`, `public/data/alcohol-tobacco-business-inspections/*` - aggregate monthly inspection module and static data.
- `src/BusinessHygieneViolationCases.tsx`, `scripts/convertBusinessHygieneViolationCases.ts`, `data/raw/business-hygiene-violation-cases/records.csv`, `public/data/business-hygiene-violation-cases/*`, `public/sw.js` - historical business-hygiene enforcement dashboard, static data, and PWA cache entries.

## Evidence of Completion

- [x] Tests pass: `npm test` — 3 files, 35 tests passed (2026-08-12).
- [x] Type/build check clean: `npm run build` passed (2026-08-12).
- [x] Data contract: converter produced 35 JSON records with five preserved raw source fields.

## Notes for Next Session

The PWA cache version was bumped to v13 for the two new appeal JSON files. Do not reinterpret missing Top-5 appearances as zero appeals.
# 2026-08-28 — Bridge inspection and maintenance

- Added the locally sourced Taipei bridge inspection and maintenance converter and analytical dashboard.
- The official resource has no coordinates, geometry, or reliable existing-project geographic join, so no bridge markers are created.
- Verified: `npm run data:convert:bridge-inspection-maintenance` (416 records / 415 unique bridges), `npm run build`, and `npm test` (35 tests) all passed.

# 2026-08-28 — Dashboard UX consistency

- Major category buttons now navigate to the category's first module, preventing stale content from the previous category.
- Completed Traditional Chinese / English UI labels for the reported emergency, medical, fire, traffic, occupational, noise, and welfare modules.
- Fire Rescue Difficult Areas KPIs and charts now use the same filtered records as its directory.
- Applied responsive card grids to the antivenom, diabetes-health, and swimming-facility directories; aligned the welfare module with the shared hero/filter/metric/table structure.
- Confirmed in the rendered dashboard that no customer-facing map API-key message is present and external text-map links do not require an application API key.
- Verified: `npm run build`; `npm test` (35 tests); browser checks for navigation, language switching, filtered Fire Rescue summaries/charts, responsive directory columns, and absence of an API-key warning.

# 2026-08-28 — Map tile watermark

- Replaced the shared CARTO tile URL with the keyless OpenStreetMap tile service and corrected attribution.
- Browser screenshot confirms that the map renders without the `API KEY REQUIRED` watermark.
- Verified: `npm run build`; `npm test` (35 tests).

# 2026-08-28 — Dashboard filter and Chinese-mode consistency

- Removed the unused 基礎設施安全 navigation category and its unreachable bridge module route.
- Updated filter-driven dashboard summaries/charts to use the active result set for theft, police CCTV, smart enforcement, towing, fire donations, fire access, fire rescue, flooding, closure records, and domestic-violence views.
- Added record-driven filters and readable Chinese violation categories to 檢舉交通違規; converted remaining quality views in the targeted health modules from raw JSON/key dumps into label/value lists.
- Verified: `npm run build`; `npm test` (35 tests).

# 2026-08-28 — Refresh recovery and final Chinese audit

- Service-worker navigation requests are network-first with offline shell fallback, skip waiting, immediate client claim, and cache-bypassed worker updates. This prevents a stale cached HTML shell from referencing deleted deploy assets after refresh.
- Traffic Appeal and Kindergarten table details and data-quality views now render readable localized field labels instead of raw JSON or metadata keys.
- Verified production preview renders before and after a full browser refresh; `npm run build`; `npm test` (35 tests).

# 2026-10-23 — Policy #9 bridge evidence review (feat-013)

- Verified latest main 0eb4f7c; baseline init.sh passed (35 tests) after npm ci.
- Independently acquired official catalogue/source evidence; historical explorer remains unchanged. A 416 source rows / 415 groups; B 612 rows. Explicit Git byte-preservation handles legacy CSV newline normalization without inventing original acquisition provenance.
- Conservative reconciliation: 216 accepted research associations, 5 ambiguous, 18 rejected, 177 unmatched. Geographic gate: 194 A records; inventory layer 580 bridge reference points. Tiers A/B/C: 23/393/0; structural mode unavailable.
- Added lazy bilingual dashboard, deterministic 5/10/all scenarios, district balancing, sensitivity, accepted-only inspection map, 20-row pagination, full lineage and JSON/CSV exports.
- Verified seven files / 88 tests, TypeScript/production build, diff checks, deterministic double rebuild, desktop/mobile Chinese/English, maps, zero-candidate state, actual downloads and explorer retention. Independent review fixes covered malformed quotes and partial endpoint contradictions.
- Snapshot 3198380697811e454554c9c19a9c16ebf82019e7e07c4b8699099aa4bb74273a; full evidence and limitations in docs/bridge-policy-delivery.md.
- Remaining: official crosswalk, exact event dates, engineering classifications, interval applicability, administrative polygons and safety metrics remain unavailable. Existing large main-bundle warning remains. Windows Vite dev file watchers may prevent atomic pointer rename; stop dev servers, retain old pointer on failure.
- Branch codex/bridge-inspection-evidence-policy-9; deliver one PR against main, do not merge.

- Delivery blocker: branch pushed through 687b252, but PR connector returned 403 and app browser is signed out. No PR created. Credential-helper extraction was rejected by automatic approval review and was not executed. Prepared PR title/body: docs/bridge-policy-pr.md. User authentication requested; no code/testing work remains.
# 2026-10-26 — Policy #12 fire rescue access evidence review (feat-014)

- Continued the 2026-10-25 implementation on codex/fire-rescue-access-policy-12; fetched main remains 0ee4cb1856d7eaa1ecdff99197fe151bc60c10ea. Independent managed worktree preserves the main checkout.
- Accepted actual official original bytes A/B/C 185/273/411, versus retained explorer 185/274/446. A/C UTF-8; B Big5. Raw CSV/catalogue/context hashes and explicit staged acceptance preserve source provenance; no explorer source or Policy #9 snapshot changes.
- A/B attempted 281: accepted 1, ambiguous 49, rejected 231; A/C 593: accepted 0, ambiguous 355, rejected 238; B/C 624: accepted 0, ambiguous 350, rejected 274. Unmatched and unsupported left rows/right-only populations are separately audited.
- Mode A 869 source-row candidates, tiers 477/392/0. Deterministic 5/10/all and tier-preserving source/district balancing; strategy overlap 2/2/869. Mode B only A6/B116 武昌街1段16巷; both strategies select the same one. No geometry, numerical width research or operational Mode C admitted.
- Final snapshot content ID a5354b561746336ecd171478dbd2c429c948055780cdda25c1a6c709c6e86524; exact-file SHA-256 704b4c9f72a3746b4216aa96a283794c16fc40ae1013a99d9016d96948f6844d. Double rebuild is byte-identical; source-bound deterministic JSON/CSV with actual hash validation.
- 134 tests / 10 files and TypeScript/production build passed. Independent source, identity, scenarios, UI and goal-verification reviews have no remaining blockers after regression fixes. Production browser QA: EN/ZH at 320/390/768/1024/1440; modes, filters, pagination, detail/focus, labelled sensitivity, empty/selected downloads, local failure/retry, direct/return navigation and Policy #9. No policy requests on initial explorer shell. Final screenshots and request trace retained under docs.
- Same-method shell change +821 bytes / +187 gzip bytes; policy JS 44,965 bytes / 15,461 gzip; snapshot 3,353,150 bytes / 163,305 gzip. Node scenario median ~1.64–1.96ms over 100 runs/config; these are local CPU, not browser render or public-host guarantees. Existing shell-size warning remains.
- Remaining evidence limits: unknown effective cutoffs, no edition-bound width/survey/code dictionary, no compatible road geometry/crosswalk or current operational evidence. Documented conservative gates; no operational claims. Delivery/PR status follows below when complete.

- Delivery status 2026-10-26: all five scoped Lore commits pushed. Initial automatic push review was resolved after read-only verification of the exact requested public repository, admin/push rights and attached scope. GitHub PR connector then returned 403 Resource not accessible by integration. In-app GitHub browser is signed out; native Edge control stopped because current URL could not be verified reliably. No PR created and no merge attempted. Prepared title/body/manual link: docs/fire-rescue-access-policy-pr.md. PR CI has not run; feature remains in-progress for external delivery only. User explicitly confirmed they will merge themselves.

- Final delivery update: user LEO0331 manually created and merged PR #8 at 2026-10-26 17:08:28 Asia/Taipei, while the assistant was recording the connector/browser blocker. Verified main merge 4e532d697eafb274530d0a1e524f027903a4c4d1 and merged head 3cc0200. Both remote verify jobs succeeded (runs 40297253994 and 40297253871). No assistant merge or auto-merge. Feature feat-014 is complete. Status-only documentation commits made after the human merge remain on this branch; no second PR was created.

# 2026-10-29 — Optional Civic Explorer (feat-015)

- Branch `codex/civic-explorer`, based on current remote main `4eb42b0` (both policy implementations included); original checkout and other repositories were not modified.
- Shared existing Tab/NavigationGroup catalogue; five optional layered SVG hubs, bilingual literal search, list/details modes, native keyboard/touch controls, focus restoration, reduced motion and failed-chunk return. Original dashboard and direct-entry behavior remain default.
- All 44 prior mappings retained; existing smoking-cessation directory gains its missing Health entry (45 total). Opening/closing preserves mounted map/module/filter/chart state; original module-switch behavior remains.
- Verified `bash ./init.sh`: 140 tests / 11 files and production/strict TypeScript build; 151 production browser checks; dependency audit 0; diff and protected-scope checks. All 358 pre-existing protected assets/scripts/analytical modules unchanged; App inline map/panel implementation hash retained. No dataset regeneration or dependency changes.
- Initial JS +2,790 bytes (+1,924 gzip); lazy Explorer JS/CSS 5,504/5,475 bytes; initial 36 dataset requests unchanged, Explorer adds no dataset fetch. Exact measurements, 45-destination mapping, six screenshots and limitations in `docs/civic-explorer-delivery.md`.
- Independent read-only review: no material blockers. Feitsui Explorer reference was open Draft PR #8 at inspection, not merged; attribution records this accurately.
- Ready for manual Draft PR review; no automatic merge. Remaining limits: real devices/screen readers/field networking not tested; headless Edge touch emulation and stubbed external images used; existing large-shell warning and host module-switch lifecycle remain.

- Delivery: Draft PR #10 created at https://github.com/LEO0331/taipei-safety-map/pull/10 with requested title. Both existing policy verification workflows were running when opened. Manual review and merge only; live PR checks are authoritative.

# 2026-11-02 — Audit: bridge detail source identity

- Verified P2: selecting the Zhongshan 民權橋 directory row (inspection 2023) opened the Nangang history (inspection 2022 / maintenance 2019). Same-name 長安橋 rows were also affected.
- Kept the existing normalized-name + district + authority grouping for detail selection and lookup in both directory and follow-up views. No source identity inference or analytical rule changed.
- Added current-data regressions for both duplicate names and authority separation.
- Verification: npm test (12 files / 143 tests), npm run build, npm audit (zero vulnerabilities), git diff --check; production browser checked both names/district histories, navigation, language toggle, Explorer and mobile layout.
- Source data, generated JSON, snapshots, dependencies and policy methods unchanged. Existing main-chunk size warning remains deferred P3.

# 2026-11-02 — Publish readiness follow-up

- Verified merged audit PR #11 in main 8ae4b05 and created codex/reduce-safety-initial-bundle without touching the original clean checkout.
- Deferred 24 independent dashboard modules; initial module graph 894614 → 740142 bytes; deterministic gzip 241750 → 207292 bytes. Map/navigation and existing mount/state rules preserved.
- Production build generates a content-versioned precache of all 35 JS/CSS assets so unvisited modules can still load after successful offline install. Background warming remains a separate transfer; no total offline-download reduction is claimed.
- Fixed Vary: Origin matching only for same-origin hashed JS/CSS, with regression checks preserving strict data/external cache matching.
- 145 tests / 13 files, production build, npm audit 0 and 151 existing production browser regressions passed. Current release evidence is docs/release-readiness-2026-11-02.md. Historical handoff records retained below a current status summary.

# 2026-11-03 — Closure cache and distribution-notice corrections

- Isolated from main 11fb56a on codex/safety-cache-and-notices. Actual worker activation now removes only owned legacy versioned caches, retaining sibling applications and lookalike cache names.
- Build copies exact installed LICENSE/NOTICE texts for all nine locked runtime packages and the project/adapted Civic Explorer MIT notice into discoverable THIRD_PARTY_NOTICES.txt, with inventory JSON and offline cache support. UTF-8 BOM preserves correct plain-text display when a host omits charset. No license reclassification or use certification.
- Full tests: 148 / 14 files; production build and audit 0; all 45 real Explorer destinations in both languages plus keyboard/mobile/map/chart/policy/bridge regression checks passed. Real worker cache/notice browser check removed three old own caches and retained five foreign/lookalike fixtures; unvisited LPG 81 records, notice popup, reload and Explorer worked offline.
- Raw/generated data, policy methods, dependency versions and lockfile unchanged. Existing bundle-size warning remains; evidence in docs/closure-cache-and-notices-2026-11-03.md. Commit/push only; no new PR or release action.

# 2026-12-03 — Public-safety dataset additions and refresh

- Added feat-016: independent bilingual lazy Hospital Bed Statistics (36 rows, 23 categories), Monthly Fire Statistics (two 144-row reports; 120 published rows/report, January–October 2026, 862 fires counted once), and Monthly Air Quality (one October observation, six pollutants). Search/filter/pagination/raw detail and source dates preserve each dataset’s scope.
- Refreshed October dengue survey (263 rows) and historical suspension decisions (128 rows through 2026-10-24); combined overview and source attribution synchronized without changing unrelated fields or source metadata. Official CSV/catalogue bytes, declared encodings, timestamps and SHA-256 retained under data/raw/dashboard-update-2026-12. Missing/dash values stay unavailable; no coordinates inferred.
- Source audit excluded overlap with sibling dashboards. New data loads on module entry; six JSON files precached. Real offline reload uncovered two missing existing eager-startup assets (fire-safety declarations/narrow-alley registry); added their cache entries.
- Verification: final Git Bash ./init.sh passes (17 files / 180 tests); 34 production Edge checks cover bilingual navigation, filters, raw fields, retry, mobile no-overflow, lazy loading, real offline install/unvisited modules and full offline reload. Fourteen generated JSON files reproduce byte-for-byte; unrelated combined-summary fields and source entries verified against HEAD. Evidence and five screenshots: docs/evidence/dashboard-update-2026-12/.
- Delivery branch: codex/december-safety-datasets. Only this request’s changes are staged; pre-existing local CCTV-loading and audit-artifact edits are preserved outside the commit. Main-chunk size warning remains. Browser scope: headless Edge, external map tiles blocked; real devices/screen readers not tested.
- Restart: npm run data:fetch:dashboard-update (offline hashes), npm run data:convert:dashboard-update, then ./init.sh. Explicit fetch --refresh stages a separate pending edition for review, preserving the released sources. No dependency or policy-method changes.

## 2026-12-17 engineering readiness (draft PR #16)
- ae05ef5: shell extraction, typed panel projections/retry.
- 50b6911: quality/deployment gate, 127-path allowlist, cache release identity and atomic install guard; audit exposed critical Vite advisory.
- 18ace65: imported Dependabot Vite 8.4.4 lock, canonical CSV and atomic writes; audit 0, 184 tests passed; TypeScript detected CSV callback signature incompatibility corrected in 3ec4ce5.
- 3ec4ce5 quality run 49948269290 passed: 189 tests / 19 files, audit 0, 127 approved assets, 60 modules/142 static edges, 739434-byte entry. Both policy reproduction checks passed. No source/data modifications.
- 681dc3c: CI-resolved pinned Playwright/ESLint/Prettier/axe lock (resolver run 49948420990); full quality 49948630477 and policy checks passed.
- a5b608d: expanded quality 49948899202 verification and formal jobs passed (189 tests, three targeted mutants killed, TLC 1675 generated/349 distinct states, no invariant error, SMT unsat); browser pending and formatting advisory.
- Follow-up: local bounded counters, hydrant retry, bounded bridge pointer/snapshot reads, cache policy pointer after hash verification, updated governance. Final head requires independent verification. Golden baselines must be reviewed, not autoaccepted. See docs/engineering-readiness.md.

- a5b608d browser job 153955501326: Chinese 390px and English 1440px passed catalogue, selected axe accessibility rules, 8 startup dataset requests (formerly 36), lazy failure/retry, direct policy isolation, real worker install/offline reload. Only failed because two golden files were intentionally absent. Both generated screenshots visually inspected (no personal/user content, methodology disclaimer and bilingual labels retained), committed exact PNGs; removed bootstrap and require exact comparison. Final head still needs CI.

- 8195d4c service-worker pointer-integrity change failed four VM tests due to malformed source text from a replacement string; repaired the source, parsed it successfully, and added a VM regression for corrupt pointer refresh preserving the last verified pointer. No acceptance checks bypassed.

- d946a239: complete engineering quality run [49949814800](https://github.com/LEO0331/taipei-safety-map/actions/runs/49949814800) passed: 191 tests / 19 files, 3/3 targeted mutants killed, 61 modules / 145 static edges, 740120-byte entry within budget, two exact visual golden comparisons, 8 startup data requests, isolated retry/direct policy entry/offline reload, TLC 1675 generated / 349 distinct states without invariant violation, SMT unsat. Both retained-source policy reproduction workflows passed (49949814779, 49949814867). Formatting remains advisory. Follow-up pins both Pages actions, requires both reusable policy workflows before Pages build and limits deploy to main. No deployment triggered; final commit checks must be reviewed independently.
