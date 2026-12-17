# AGENTS.md

Project harness for reliable agent-assisted development in a typescript-react codebase.

## Project Facts

- The frontend is Vite + React + TypeScript; `src/App.tsx` owns tab-based navigation.
- Customer data is served from `public/data`; avoid runtime dependencies on external public-data APIs.
- Data converters live in `scripts/`. Preserve raw official fields, validate parsing conservatively, and regenerate JSON after converter edits.
- Do not turn non-geographic datasets into maps. Keep unrelated public datasets analytically separate.

## Startup Workflow

Before writing code:

1. **Confirm working directory** with `pwd`
2. **Read this file** completely
3. **Read project docs if present** (`docs/ARCHITECTURE.md`, `docs/PRODUCT.md`, README, or equivalent)
4. **Run `./init.sh`** to verify environment is healthy
5. **Read `feature_list.json`** to see current feature state
6. **Review recent commits** with `git log --oneline -5`

If baseline verification is failing, repair that first before adding new scope.

## Working Rules

- **One feature at a time**: Pick exactly one unfinished feature from `feature_list.json`
- **Verification required**: Don't claim done without running verification commands
- **Update artifacts**: Before ending session, update `progress.md` and `feature_list.json`
- **Stay in scope**: Don't modify files unrelated to the current feature
- **Leave clean state**: Next session must be able to run `./init.sh` immediately

## Required Artifacts

- `feature_list.json` — Feature state tracker (source of truth)
- `progress.md` — Session continuity log
- `init.sh` — Standard startup and verification path
- `session-handoff.md` — Optional, for larger sessions

## Definition of Done

A feature is done only when ALL of the following are true:

- [ ] Target behavior is implemented
- [ ] Required verification actually ran (tests / lint / type-check)
- [ ] Evidence recorded in `feature_list.json` or `progress.md`
- [ ] Repository remains restartable from standard startup path

## End of Session

Before ending a session:

1. Update `progress.md` with current state
2. Update `feature_list.json` with new feature status
3. Record any unresolved risks or blockers
4. Commit with descriptive message once work is in safe state
5. Leave repo clean enough for next session to run `./init.sh` immediately

## Verification Commands

```bash
# Full verification (recommended)
./init.sh
```

Required checks:
- `npm run build`
- `npm test`

## Escalation

If you encounter:
- **Architecture decisions**: Consult project architecture docs if present, otherwise ask user
- **Unclear requirements**: Check product/requirements docs if present, otherwise ask user
- **Repeated test failures**: Update progress, flag for human review
- **Scope ambiguity**: Re-read `feature_list.json` for definition of done

## Engineering assurance additions
- Read docs/engineering-readiness.md and engineeringBacklog in feature_list.json. Do not claim completion before final-head evidence.
- Never auto-promote new source editions or turn unknown into zero, ambiguous into verified, or administrative review into infrastructure safety ranking.
- All new publication paths require explicit allowlist review. Preserve retained official provenance, source hashes and limitations. Do not broaden detailed demographic/geographic exposure.
- Use bounded loaders, independent panel errors, canonical CSV helpers and atomic per-file writes. Do not suppress evidence-integrity failures.
- Run npm ci, npm run lint, npm test, npm run test:mutation, npm run build, npm run check:architecture, npm run check:budgets and npm run test:browser on the pinned toolchain. Review formal CI. Never regenerate golden baselines merely to pass CI.
- No merge, deployment, source refresh or ruleset changes without explicit owner authorization.
