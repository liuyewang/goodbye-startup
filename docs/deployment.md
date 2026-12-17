# Deployment and rollback

For an authorized Ego Lite check, if the agent-owned initial tab rejects navigation or snapshots with `Not allowed`, inspect `await task.tabs()`. On macOS 0.6.5.30 the initial `chrome://newtab/` failed. In the same agent space use `const page = await task.newPage()` and navigate that returned blank page to the public URL. Confirm the final URL, read the page and follow the normal space cleanup procedure. Recheck on version changes. Do not change extension or cookie permissions for a public-page test. See the [browser verification](refactor-progress-2026-11-09.md#2026-12-17-ego-lite-正式站复验).

For the homepage test the three inputs in local mock mode and verify the free download with tracking blocked. Production smoke checks must not generate planner events. For a change to the [SaaS comparison](tech-stack.md#six-month-saas-comparison), verify the homepage link, example and three six-month balances from [README](../README.md) in addition to the API checks. Use fictional data. Health and session checks alone cannot exercise this browser-only path.

This is the active operational procedure. [AGENTS.md](../AGENTS.md) owns release authorization and project boundaries; [HANDOFF](../HANDOFF.md) and the linked dated reports record the latest verified source/version. Historical provisioning and domain-cutover evidence remains in [production release](production-release-2026-11-09.md) and [preview validation](preview-validation-2026-11-09.md); do not repeat those completed steps for routine releases.

The refactored application is live at `https://goodbye.help` on Worker `goodbye-startup-production` with isolated production D1. It was published locally from main, with GitHub Actions and legacy Pages Git builds disabled. Do not use the old Pages build command. Both finite acceptance allowances are exhausted: 20 preview/evaluation calls and six production release calls. Preview inference remains closed; production has an ongoing 300-attempt cap per UTC day. The old Pages artifact is retained privately for controlled recovery; its online deployments have been retired. See [configuration cleanup](configuration-cleanup-2026-11-09.md) for the artifact retention and retirement evidence.

## Isolated preview configuration

`env.preview` names `goodbye-startup-preview` with its own D1, rate-limit namespace and workers.dev origin. Both public preview endpoints are disabled. The preview origin is retained for configuration and history. It has no production routes, uses `X-Robots-Tag: noindex, nofollow` for HTML and preview static assets, and leaves AI budget at zero. The preview D1 was created under the authorized scope; the top-level default database ID remains a nondeployable placeholder. The explicit `production` environment has its own real D1 binding and a 300-call daily cap.

Select the environment at **build time**, then deploy the generated config; passing `--env` after building the default app does not select the right Vite environment:

```sh
CLOUDFLARE_ENV=preview npm run build
npx wrangler deploy --config dist/server/wrangler.json --dry-run
# After provisioning, migrations, secrets, permission and budget checks:
npx wrangler deploy --config dist/server/wrangler.json
```

Secret commands and migrations against the source configuration use `--config wrangler.jsonc --env preview`. Verify the generated config names `goodbye-startup-preview`, has the preview DB ID and no production routes before deployment. Do not leave a positive daily budget enabled after a finite evaluation: it resets daily and is not the lifetime 20-request authorization.

## Environment contract

| Binding/variable      | Purpose                                     | Default / rule                                                             |
| --------------------- | ------------------------------------------- | -------------------------------------------------------------------------- |
| `DB`                  | D1 numerical state and quota                | Required; default is a placeholder, preview/production have isolated IDs   |
| `SESSION_SECRET`      | HMAC signing and identifier separation      | Secret, at least 32 random bytes; never a public variable                  |
| `DEEPSEEK_API_KEY`    | Provider authorization                      | Secret, needed for real inference                                          |
| `DEEPSEEK_MODEL`      | Server-selected model                       | `deepseek-flash`, verify account support during explicit evaluation        |
| `AI_MODE`             | Provider or local fixture                   | `deepseek` in committed production config                                  |
| `APP_ENV`             | Runtime mode                                | `production`; local mock additionally requires a loopback request hostname |
| `AI_DAILY_CALL_LIMIT` | Global attempted-call cap                   | `0` fails closed; choose a deliberate approved positive limit              |
| `AI_RATE_LIMITER`     | Approximate per-location short-window guard | 6/minute per HMAC IP/action key in production                              |
| `SITE_ORIGIN`         | Exact mutation origin                       | `https://goodbye.help`; configure preview hostname when testing            |
| `ASSETS`              | Built public assets                         | Generated by Cloudflare Vite plugin                                        |

Keep `compatibility_date=2025-09-01` and `nodejs_compat` until separately regression-tested. All Cloudflare operations use local CLI. Set secrets using interactive Wrangler input and the explicit target, for example `npx wrangler secret put DEEPSEEK_API_KEY --config wrangler.jsonc --env production`; never put secret values in JSON config, shell history or command arguments. Pages secrets cannot be read back or exported to a new Worker. Supply the secret from its owner's existing private source. Changing a key does not reopen an exhausted evaluation allowance.

## Rollback and recovery

- Application rollback: select the last verified compatible Worker version, check its schema/bindings, activate it with local Wrangler and repeat ordinary production readback. Legacy Pages online deployments have been retired; their deployment IDs are not recovery targets. Private artifact retention and exceptional controlled recovery are documented in [configuration cleanup](configuration-cleanup-2026-11-09.md#recovery-policy); never restore the unrestricted legacy API publicly.
- Build credential rotation on 2026-11-22 retired `1bdae5cd-dba0-4acb-9218-0547b0ee29f6` from traffic. Use the verified `c479fd9b` compatibility target if rollback is required. Exclude the retired version from deployments, including 0% entries that a version override could select. Compare generated artifacts using redacted checks that omit embedded build credentials. See [rotation evidence](refactor-progress-2026-11-09.md#2026-11-22-构建探测凭据轮换).
- Writable rollback floor after daily free eligibility: `c479fd9b-be10-4dea-ba16-d258096b9d66` (`56e479c`, simulator asset `C7bw56yV.js`, D1 migration `0002_daily_free.sql`). Keep the current create fields, optional session time zone, settlement versions, and daily eligibility compatible. Treat `c8a56472-e207-45dd-a48a-98f708a14537` as a historical emergency reference. It rejects the new create body and leaves `used_until` unchanged when committing a first turn, so a round trip through that version can misreport eligibility. For an incident requiring a version older than the floor, first establish a compatible read-only recovery candidate with write suspension, check outstanding leases, and coordinate data reconciliation before restoring writes. See the [local round-trip evidence](refactor-progress-2026-11-09.md#2026-11-22实施独立技术诊断改进).
- Acquisition rule rollout: publish a Worker that can read and settle both rule versions before enabling rule 2 for new runs. After rule 2 is enabled, use that verified compatible Worker or a newer compatible version for rollback. Earlier Workers reject the internal rule marker on new saves. The exact version is in the [rollout record](refactor-progress-2026-11-09.md#2026-11-20获客取整版本与合并复盘).
- Site cash snapshots with cost cuts: use a Worker that accepts signed `extraCostsCents` for ordinary recovery. The previous Worker treats one negative value as an invalid month and blocks reading or saving the monthly list in that browser. If an emergency requires the previous Worker, retain browser data and restore a compatible build to reopen the months. The emergency version and compatibility check are in the [cash cost response checkpoint](refactor-progress-2026-11-09.md#2026-12-08-站点现金应对方案).
- Data recovery: D1 recovery capabilities depend on the account plan and configured retention. Check current official D1 backup/Time Travel documentation before release. A database rollback can replay quota/state history; stop writes and reconcile before reopening.
- Never down-migrate production tables destructively as part of a code rollback. Future migrations must be additive or have a separately reviewed recovery procedure.
- Session-secret rotation invalidates anonymous cookies; it can effectively create fresh anonymous allocations. Treat this as an operational event, not a transparent rotation.
- Local reset: use a separate test DB/state directory or explicitly remove only local `.wrangler/state` when no valuable local saves are needed. Do not suggest a blanket `git clean -fdx`.

Official references: [Workers deployment](https://developers.cloudflare.com/workers/wrangler/commands/), [D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/), [D1 recovery](https://developers.cloudflare.com/d1/reference/time-travel/). GSC, DNS and deployment authorizations are separate.

## Routine deployment authorization

Follow the standing 2026-11-10 authorization and exclusions in [AGENTS.md](../AGENTS.md#commands-and-release-boundary). Historical per-release approval notes do not override it. Documentation-only updates do not require Worker publication.

## Production releases via local Wrangler

GitHub stores code only. Repository Actions are disabled and all workflow files have been removed: no GitHub test runner, build or deployment is used. Legacy Pages Git builds are also disabled. Run testing, building and publishing locally; pushing main does not deploy. Use the existing authorized local Cloudflare token; no new CI token or Actions secret is needed. Its allowed IPv4 path is selected with `NODE_OPTIONS='--dns-result-order=ipv4first --no-network-family-autoselection'`; do not remove IP restrictions or broaden scopes to make a deployment work.

Release only a clean, reviewed main revision after local checks pass. Confirm local HEAD equals remote main and record that SHA with the resulting Worker version. Build the explicit production environment; never deploy a default or preview artifact to production:

```sh
npm run check
npm run test:e2e
CLOUDFLARE_ENV=production npm run build
node scripts/check-deploy-config.mjs
npm run secrets:check
npx wrangler d1 migrations apply DB --remote --env production
npm run deploy -- --dry-run
npm run deploy
TEST_BASE_URL=https://goodbye.help node scripts/audit-pages.ts --check-asset-exclusions
TEST_BASE_URL=https://goodbye.help node scripts/check-live.mjs
```

The production deploy script checks the generated environment before calling Wrangler. The asset exclusion check exercises Wrangler's bundled or deployed asset serving. The Vite development server serves local files from `public/` and uses the basic page audit without this flag.

The live check uses health/session reads and invalid setup requests, never model inference. Production permits 300 attempted model calls per UTC day; failed provider attempts also count. Preview remains at zero. The separate six-call release acceptance allowance was fully consumed and is tracked in a private durable ledger; those six also counted toward that day's production cap. Do not reopen finite evaluation budgets without authorization.

Final `env.production.routes` binds only the apex; workers.dev/version previews are disabled. Routine releases must not detach the domain again. Preserve www/startup redirects and leave `wise.goodbye.help` and unrelated DNS alone. If upload or activation times out, inspect existing versions and active traffic before retrying; do not assume the write failed. Record source SHA, activated version/traffic, live readback and recovery version in the relevant task report.
