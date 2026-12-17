# Engineering assurance rollout (TSM-01–24)
Draft PR #16, branch engineering/taipei-safety-readiness. Baseline f7b1110 (180 passing tests). Do not merge, deploy, refresh, promote or rewrite official sources. Preserve the administrative documentation-review scope of both policy modules; no safety certification, scoring, or inferred geographic relationship.

## Acceptance tracker
See feature_list.json engineeringBacklog. Candidate changes require verification at the final head; previous green results are not final acceptance.

| ID | Scope implemented | Remaining acceptance |
|---|---|---|
| TSM-01 | Reusable required-quality gate before Pages deployment | Owner must require check in branch ruleset; no settings change |
| TSM-02 | Bounded JSON, 50 typed projections, shape/selected field checks | Comprehensive field-level schemas for all legacy and standalone loaders |
| TSM-03 | Independent panel loading/retry and shared in-flight requests | Finer map-layer and theft mode laziness, memory eviction |
| TSM-04 | Data-sensitive cache identity; required precache admission; wait for old tabs; scoped lookup; pointer hash before commit | Cross-release static hosting coherence, verified bytes for all precache assets, migration/quotas |
| TSM-05 | Strict refreshed CSV admission and atomic per-file JSON writes | Multi-file atomic publication for legacy datasets; all-source admission |
| TSM-06 | Explicit release allowlist; exclude unused detailed domestic violence file from dist | Public Git history unchanged; owner privacy/license and small-count review |
| TSM-07 | App shell separated from LegacyFeatures and typed projections | Further split 4,745-line legacy module into feature chunks |
| TSM-08 | CSV and atomic-write modules extracted; shared compatibility exports | Separate remaining dataset converters |
| TSM-09 | Coordinate refinement, identity checks, discriminated loading state | Full domain unions and stable source identity migration |
| TSM-10 | Locked ESLint, React Hooks rules, Prettier | Scoped lint; formatting advisory until baseline migrated |
| TSM-11 | AST static import graph and cycle checks | Dynamic imports, deeper dependency direction and unused exports |
| TSM-12 | Pinned Chromium browser workflow, targeted axe rules, lazy/failure/offline assertions | Full legacy browser suite on CI, screen reader and real device review |
| TSM-13 | Exact Node, pinned checkout/setup and security audit; Vite patched | Remaining deploy action tags, hermetic build environment |
| TSM-14 | Shared strict CSV admission and formula-safe encoding | Historical parser compatibility and remaining bespoke exporters |
| TSM-15 | Entry bundle and startup request budgets | Field latency, memory, transfer and dataset budgets |
| TSM-16 | Seeded CSV properties and malformed input regressions | Wider dataset fuzzing and shrinking |
| TSM-17 | Bilingual browser visual harness; baseline required | Reviewed committed PNGs and final comparison |
| TSM-18 | Differential policy tier/count oracle and existing deterministic selection tests | Independent aggregate/identity oracles across all datasets |
| TSM-19 | AST import codemod, duplicate converter command removed | Execute/review broader migration, unused-export baseline |
| TSM-20 | Three targeted behavioral mutants | Broader mutation score |
| TSM-21 | Fault injection at atomic rename, VM offline install tests, retry tests | Full model-to-implementation deterministic replay |
| TSM-22 | Finite local counters; staged service-worker lifecycle | Field performance and explicit canary/rollback process |
| TSM-23 | Bounded publication model + selection SMT | Model/code correspondence and richer cache model |
| TSM-24 | Existing harness extended with executable invariants and acceptance tracker | Owner review of analytical scope and privacy |

No data outputs or official-source bytes were regenerated in this PR. Dist publication excludes a detailed domestic violence artifact not used by the UI; its summary remains published. Exclusion is precautionary, not a finding that the file contains PII. Original Git content is still public. No remote telemetry added.
