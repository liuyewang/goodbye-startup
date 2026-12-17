# Contributing

For product changes start with [business scope](docs/BRD.md) and the [product contract](docs/PRD.md). Check both local tools without AI or server storage. Test the [three-input homepage](tests/e2e/price.spec.ts) and [six-month comparison](tests/e2e/operating.spec.ts) against the [revenue and cash calculations](tests/domain/operating.test.ts). Confirm that a failed event request leaves downloads usable and that the [event handler](tests/server/export-event.test.ts) rejects private payloads. Follow the [documentation handoff](AGENTS.md#project-evolution) before closing the task.

Read [AGENTS.md](AGENTS.md) for project constraints, authorization and source-of-truth entrypoints. Resume from the existing checkpoint; consult the relevant [module lessons](docs/release-review-2026-11-09.md#reusable-lessons-by-area) before related work.

Run `npm run setup:local` and local migrations. Use mock mode for normal work. Add a failing behavioral test before changing core state, persistence, trust boundaries or recovery. Do not write tests that merely repeat trivial implementation. Use real D1 tests for SQL semantics; never substitute a transaction mock for concurrency acceptance.

Use Conventional Commits. Before review run `npm run check`, browser tests and relevant runtime audits. Run `npm run format` to apply formatting. Regenerate public assets with `npm run content:generate`; do not edit generated Markdown/RSS by hand. Do not commit local environment files, raw GSC data, reports, traces with real inputs or credentials.

A clean local branch is not a deployment. Follow [the local release procedure](docs/deployment.md#production-releases-via-local-wrangler) and AGENTS.md's standing release authorization and separate boundaries. GitHub stores code only; all checks and publishing run locally, with Actions disabled. Documentation-only updates do not require rebuilding or republishing the Worker.
