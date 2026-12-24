# Goodbye Startup handoff

Use [AGENTS.md](AGENTS.md) for release authorization and red lines. Start with [README.md](README.md), [PRD](docs/PRD.md), [tech stack](docs/tech-stack.md) and the [project checkpoint](docs/refactor-progress-2026-11-09.md). Completed release logs and daily GSC run logs are pruned from this file; recover them from Git history when needed.

## Current production and verification

- Latest verified production release (2026-12-17 price-check release): `main` commit `0e9e029`, Worker `f7bc28e4-9b4f-4b88-ae9a-0251f7dfca03` at 100% on `goodbye.help`. Rollback for this release: Worker `3d10e5ec-58ca-4e7e-86af-87f61a32af43` plus reverting `0e9e029` (no DB migration needed). Full receipt and checks: [2026-12-17 涨价决策](docs/refactor-progress-2026-11-09.md#2026-12-17-涨价决策). Always read back the latest release receipt before deploying or rolling back.
- Ego Lite production browser check on 2026-12-17 passed after opening a fresh page with `task.newPage()` instead of navigating the initial `chrome://newtab/` tab (`Not allowed`). Keep `task.newPage()` for Ego checks and do not change extension/cookie permissions for public-page tests. See [deployment.md](docs/deployment.md) and [browser verification](docs/refactor-progress-2026-11-09.md#2026-12-17-ego-lite-正式站复验).

## Current direction and pause status

- Direction confirmed 2026-12-17: prioritize indie developers and small teams that already have a product or revenue but unstable cash coverage. The homepage leads with three inputs (customers, monthly price, new price) and computes the maximum churn that keeps revenue flat, alongside the six-month runway comparison (`/simulator#runway`) and AI practice. Keep 15 public URLs. See [BRD](docs/BRD.md), [PRD](docs/PRD.md) and [2026-12-17 从上线选择转向 SaaS 经营决策](docs/refactor-progress-2026-11-09.md#2026-12-17-从上线选择转向-saas-经营决策).
- Offer boundary: the $19 single deep report / sample is an interest test only; checkout and paid plans are not enabled. Before any payment work read [decision-offer.md](docs/decision-offer.md) and [weekly-product-observation.md](docs/weekly-product-observation.md) (anonymous action metrics exclude direct loads/reopens and never upload financial figures).
- Pause status (user instruction 2026-12-17): proactive feature development and payment expansion are paused; long-term goal stays paused. Keep the existing daily 16:30 GSC review (no new schedules). Resume targeted work only on new post-change search data or qualified voluntary feedback, or clear blockers/purchase demand. See [阶段收尾](docs/refactor-progress-2026-11-09.md#2026-12-17-从上线选择转向-saas-经营决策).
- Support email `support@goodbye.help` is confirmed on Alibaba enterprise mail (details in [decision-offer.md](docs/decision-offer.md)); `wise.goodbye.help` is a separate service and must not be touched.

## Repository and runtime essentials

- Checkout: `/Users/guan/Documents/ChatGPT/创业模拟器(Goodbye)`; remote `git@github.com:liuyewang/goodbye-startup.git`; branch `main`. Note another worktree `/Users/guan/.codex/worktrees/product-evidence/goodbye` exists — do not touch unrelated worktrees.
- Stack: strict TypeScript, React 19, Next 16 compatible App Router via vinext, Vite, Tailwind 3.4, Cloudflare Workers/D1, DeepSeek. No UI, animation, state, form or i18n library without explicit approval.
- Local setup: `npm ci && npm run setup:local && npm run db:migrate:local`, then `npm run dev`. `npm run check` runs normal checks in local mock mode and spends no provider credits. Real inference uses ignored `.dev.vars` only; never commit `.env.local` or `.dev.vars`.
- Server owns timeline, numeric settlement, quotas and outcome; model proposes assumptions and transcript text stays browser-only. Keep `compatibility_date = 2025-09-01` and `nodejs_compat`.
- Quotas and budgets: production cap 300 attempted model calls per UTC day; preview AI is closed (cap zero); finite real-model evaluation allowances are exhausted, so new real-model tests require explicit budget authorization. Paid plans/checkout do not exist; do not invent billing.
- GitHub stores code only: Actions disabled, no workflow files, legacy Pages builds disabled. All tests, builds and Wrangler deploys run locally per the standing release authorization in [AGENTS.md](AGENTS.md#production-deployment-authorization). Routine deployment is pre-authorized within the existing Cloudflare environment and domain; paid resources, domain changes and destructive operations are not.
- Rollback compatibility floor and retired versions: keep the writable rollback floor `c479fd9b-be10-4dea-ba16-d258096b9d66` and do not roll back to retired/incompatible Workers listed in [deployment.md](docs/deployment.md). Legacy Pages and the old unrestricted API are retired; private recovery artifact and [configuration cleanup](docs/configuration-cleanup-2026-11-09.md) apply.

## Search (GSC)

- Binding: `goodbye` → `sc-domain:goodbye.help` (read-only), via `gsc-insights` / `gsc doctor`; keep raw reports out of Git. Current strategy and 2026-12-16 review are in [search-evidence-2026-11-09.md](docs/search-evidence-2026-11-09.md) (0 clicks, 384 impressions over the 28-day window ending Dec 14 — pre-dates the Dec 15–17 changes, so do not attribute new-page effect yet).
