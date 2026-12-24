# Goodbye Startup

[Check a SaaS price increase](https://goodbye.help/) in English or Chinese. Enter paying customers, current monthly price and proposed price. See how many subscribers must stay to preserve monthly revenue, download a free summary or inspect the optional [USD 19 report sample](https://goodbye.help/pricing). This is an interest test. Orders are closed.

For profit and cash questions [compare six months](https://goodbye.help/simulator#runway) with costs and ad spend. Save one comparison locally and return with better numbers. Anonymous action counts are separate from the private figures. See [measurement limits](docs/weekly-product-observation.md).

Still deciding what to launch? [Plan a paid newsletter issue](https://goodbye.help/simulator#content-offer) or review an existing tool. Project comparisons and cash scenarios are free with no daily limit. Only AI practice has a daily allowance. [Compare testing demand now with two more weeks of development](https://goodbye.help/simulator#saas-decision), set a target and return to record actual payments or completed trials. The separate AI simulator’s six stages cover 180 **simulated** days in about 15 real minutes. AI proposes assumptions; deterministic TypeScript calculates cash, paying customers, revenue, morale, runway and the outcome. No live market research or success prediction is implied.

- Repository: [liuyewang/goodbye-startup](https://github.com/liuyewang/goodbye-startup)
- Production site: [goodbye.help](https://goodbye.help)
- Local checkout: `/Users/guan/Documents/ChatGPT/创业模拟器(Goodbye)`
- Production source branch: `main`; [refactor PR #1](https://github.com/liuyewang/goodbye-startup/pull/1) was merged. Production cutover is tracked in [the release report](docs/production-release-2026-11-09.md).
- The isolated Workers/D1 preview is retained with public endpoints closed and a zero inference budget. Its 20-request evaluation is complete. See [preview validation](docs/preview-validation-2026-11-09.md). The formal site now runs the refactored production Worker with isolated D1 and a daily cap of 300 attempted model calls; the legacy Pages artifact is retained privately for controlled recovery. See [infrastructure cleanup](docs/configuration-cleanup-2026-11-09.md).

## Simulator modules

The simulator has five selectable modules. [SaaS cash](https://goodbye.help/simulator#runway) compares three independent options and exports a local report. The original AI practice URL still works. [My project decision](https://goodbye.help/simulator#saas-decision) compares testing willingness to pay or running a free trial now with preparing for two weeks first. Set how long the evidence needs, compare both routes against cash runway, and save the chosen route with its target and planned check date. Save a progress note while you wait for evidence. For a free trial, use the first actual invitation to start its evidence window. Return to compare another decision after recording actual commitments or finished trials. Each project’s current plan and recorded outcomes stay in the same browser and do not use the full simulation’s daily allowance. Earlier rounds keep their original route, target and completion criteria. [Site cash stress test](https://goodbye.help/simulator#cash-pressure) uses a closed month to estimate a traffic drop and compare keeping, cutting or adding costs. Use a complete payout schedule and expected receipts and bills to compare cash for the following month. Enter other receipts, bills already due, and planned changes separately. It keeps named monthly snapshots in the browser. Save one forecast for the current month, then reopen the same site's closed month to compare the forecast with the actual figures and see the differences. [Silicon Valley Life](https://goodbye.help/simulator#silicon-valley) is an opt-in, sandboxed embed of [Dean Chen’s original game](https://deanchen.me/sv-life-reboot/), with [MIT-licensed source](https://github.com/DeanChensj/sv-life-reboot). This is external integration, not a locally hosted fork: the original is primarily Chinese, its availability/code/storage are controlled by its author, and browser privacy restrictions may affect saves. No request to that site is made until the user loads it or opens the original link. Startup inputs remain mounted while switching modules; leaving the external game unloads it and may lose unsaved progress. No startup data, eligibility or model budget is passed to the frame. No original source code or assets are copied in this integration.

## Try it and inspect the method

For the homepage, 100 customers at $10 moving to $15 require 67 renewals. Losing 33 leaves $1,005 monthly revenue. Losing 34 leaves $990.

Use the SaaS example to compare current pricing, a price increase and a single campaign. With $5,000 cash, 50 customers paying $10 per month, $800 fixed costs and no variable costs, month six ends at $3,200. Keeping 40 at $15 leaves $3,800. Spending $500 upfront to acquire 12 at $10 leaves $3,420. These are assumptions. Check the [calculation rules](docs/tech-stack.md#six-month-saas-comparison) and [commercial experiment](docs/decision-offer.md).

The launch worksheet still helps users test an online tool before spending two more weeks on it. Content creators can also compare a paid pilot with producing samples. The separate AI simulator is for practicing cash, pricing and retention decisions. One anonymous free simulation is available daily, resetting at the device’s local midnight. It takes about 15 minutes, covering 180 simulated days without an account. Paid plans are unavailable. AI proposes assumptions; deterministic code calculates outcomes. It does not validate real demand, retrieve live market research or predict business success.

- [Try the simulator](https://goodbye.help/simulator)
- [Calculation method, initialization and limits](https://goodbye.help/how-it-works)
- [Idea validation and three hypothetical worked cases](https://goodbye.help/guides/startup-idea-validation)
- [SaaS cash calculations](src/domain/simulation/operating.ts)
- [AI practice settlement rules](src/domain/simulation/engine.ts)
- [Report a calculation, copy or usability issue](https://github.com/liuyewang/goodbye-startup/issues)

面向准备创业的人：用一次约15分钟的模拟练习现金、定价与留存决策。天数是模拟内的；假设案例不是用户实绩，也不能验证真实需求。无需账户，每天可免费模拟一次，按设备系统时区当地零点刷新。欢迎通过问题区反馈计算说明、假设或使用体验的问题；请勿提交真实创业想法、个人数据或密钥。

The public method and validation guide document hypothetical examples and versioned calculation rules. No external review or endorsement is claimed. Release evidence is recorded in docs/superpowers/plans/2026-11-10-chatgpt-visibility.md.

## Start locally without paid inference

Use Node 26 (the installed and verified runtime is 26.5.0), npm and the committed lockfile.

```sh
npm ci
npm run setup:local
npm run db:migrate:local
npm run dev
```

Open `http://127.0.0.1:5173`. The local demo uses deterministic fixtures and shows a visible mock-mode notice. `setup:local` preserves an existing `.dev.vars`. Never commit this file.

Real-provider evaluation requires an explicit budget authorization. With that authorization, set `AI_MODE=deepseek` and `DEEPSEEK_API_KEY` in the ignored `.dev.vars`; leave `APP_ENV=local`. The previously configured `.env.local` remains ignored, but Cloudflare bindings use `.dev.vars`, not that legacy file. Do not paste secrets into issues, logs or source. Real requests incur provider usage; the default checks never make them.

The local dev and preview scripts leave trace recording off by default to limit disk usage. For a focused debugging session, run `X_LOCAL_OBSERVABILITY=true npm run dev` or set the same override for `npm run preview`. This switch is local to those commands.

## Engineering checks

All checks, browser tests, builds and deployments run locally. GitHub stores code only: repository Actions are disabled and workflow files have been removed. Local Playwright browser binaries are test dependencies; they are not uploaded with the website. Publishing uses the local Cloudflare Wrangler CLI and existing local credentials.

```sh
npm run check                 # generated types, typecheck, lint, format, tests, build, secret scan
npx playwright install chromium firefox webkit
npm run test:e2e               # local mock only; starts dev server when needed
node scripts/smoke-worker.mjs  # with dev server running
node scripts/audit-pages.ts    # with dev server running
npm audit --audit-level=moderate
```

Production runtime preview:

```sh
npm run build
npm run preview               # http://127.0.0.1:4173
TEST_BASE_URL=http://127.0.0.1:4173 node scripts/audit-pages.ts --check-asset-exclusions
TEST_BASE_URL=http://127.0.0.1:4173 node scripts/smoke-worker.mjs
```

Apply migrations locally before the preview. The preview script explicitly pins `--persist-to .wrangler/state`, so Wrangler and Vite share the migrated local database. Without that flag the generated config would resolve a different state directory under `dist/server`. The Worker default configuration fails closed with daily AI budget `0`; local `.dev.vars` overrides it for mock tests. A real deployment needs an actual D1 ID and secrets; see [deployment](docs/deployment.md).

Stop and restart the preview after a new build: a running Wrangler asset snapshot can become stale when the build replaces `dist/client`. To verify retention locally, start `npm run preview -- --test-scheduled` and run `TEST_BASE_URL=http://127.0.0.1:4173 TEST_SCHEDULED=1 node scripts/smoke-worker.mjs`.

## Source map

| Path                      | Responsibility                                                             |
| ------------------------- | -------------------------------------------------------------------------- |
| `app/`                    | Stable public URLs, metadata and thin REST routes                          |
| `src/domain/simulation/`  | Validated assumptions and deterministic financial rules                    |
| `src/server/storage/`     | D1 ownership, reservations, quota and retention                            |
| `src/server/ai/`          | Versioned prompt, one bounded DeepSeek call, output validation             |
| `src/server/http/`        | Signed cookie, origin/body checks, error envelopes and rate limits         |
| `src/features/simulator/` | Complete user flow and browser-only transcript recovery                    |
| `src/i18n/`               | Typed bilingual copy and hydration-safe shared language state              |
| `src/content/`            | Public route/article registry, metadata, RSS and Markdown                  |
| `migrations/`             | Reviewed SQL migrations; no ORM                                            |
| `worker.ts`               | vinext fetch handler plus daily retention cleanup                          |
| `tests/`                  | Domain, D1 concurrency, provider boundaries, content and browser scenarios |

## Product and privacy boundaries

No accounts, real checkout, subscriptions, paid entitlement or server-side transcripts. Each anonymous browser gets one free simulation per device-local day. The first successful AI response uses that day’s eligibility; failed attempts still count, up to 10. Continuing a previously started run does not consume a new day’s eligibility or renew that run’s attempt cap. Unstarted drafts renew their attempt allowance at local midnight. Time-zone changes take effect after the current allowance period ends. Six successful calls normally finish a run. Clearing cookies or changing devices can create a new anonymous identity; this is not person-level enforcement.

Numerical saves expire 30 days after a successful turn (drafts from creation). Daily eligibility resets at device-local midnight; quota metadata expires 180 days after the latest allocation renewal or first success. Expired records cannot be imported back into authority from the browser. Text stays locally and is sent to DeepSeek for inference. The server stores numerical snapshots and bounded operational metadata, not ideas, decisions, AI prose, raw IPs or prompts. DeepSeek and Cloudflare apply their own service policies.

See [business scope](docs/BRD.md), [pilot measurement](docs/weekly-product-observation.md), [architecture](docs/tech-stack.md), [product contract](docs/PRD.md), [AI evaluation](docs/ai-evaluation.md), [security](SECURITY.md), [contributing](CONTRIBUTING.md), [handoff](HANDOFF.md), [current progress](docs/refactor-progress-2026-11-09.md), and [acceptance and review](docs/release-review-2026-11-09.md). Historical documents live under `docs/archive/` and are not execution instructions.


## Documentation map

- Current status and resume: `HANDOFF.md` (latest release receipt and entry links), `docs/refactor-progress-2026-11-09.md` (project checkpoint required by `AGENTS.md`, recent entries kept in place), and `docs/search-evidence-2026-11-09.md` (GSC/search checkpoint, current strategy and task rules kept in place).
- Older completed run logs pruned from those files are recoverable from Git history; original `#fragment` heading anchors in the checkpoints are kept so existing links from `docs/deployment.md` and reviews still resolve. Pre-existing historical documents remain under `docs/archive/` and are not execution instructions.
- Rules and release gates live in `AGENTS.md`; product/PRD/stack/deployment references remain in `docs/BRD.md`, `docs/PRD.md`, `docs/tech-stack.md`, and `docs/deployment.md`.
