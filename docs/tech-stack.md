# Architecture and decisions

Updated 2026-12-17. The approved design is `superpowers/specs/2026-11-09-full-project-refactor-design.md`; this document describes the implementation.

## One application, explicit trust boundaries

```mermaid
flowchart LR
  Browser[React UI] --> Planner[Local SaaS comparison in integer cents]
  Planner -->|Fixed action names only| Events[Worker event counts]
  Planner --> Local[Optional browser snapshot and text download]
  Browser -->|AI practice only| API[REST + signed cookie + origin validation]
  API --> D1[D1 reservation and numeric state]
  API --> AI[Bounded DeepSeek JSON proposal]
  AI --> Validate[Schema validation]
  Validate --> Domain[Deterministic settlement]
  Domain --> CAS[D1 lease and version commit]
  CAS --> Browser
```

Keep TypeScript, React 19 and App Router URLs. Next 16 API compatibility runs on vinext 1.4.4, Vite 8 and Cloudflare Vite plugin 1.67.0. Cloudflare currently recommends vinext but labels it beta. Its documented Wrangler configuration path is used because default `cf` initialization requires Vite plugin v2 beta. The compatibility check reported no unsupported imports. Both development and built workerd runtime are acceptance gates; a build alone is insufficient. `worker.ts` preserves the adapter fetch handler and adds a scheduled purge. No custom binding bridge or fetch compatibility patch is used.

The old next-on-pages integration and async_hooks webpack external patch were removed. `compatibility_date=2025-09-01` and `nodejs_compat` remain pinned; change them only with runtime regression evidence. OpenNext is a documented fallback if vinext has a concrete blocking defect, not an additional runtime dependency.

Tailwind 3.4 plus custom CSS, React state/context and a small i18n provider are sufficient. Zod validates boundaries; no UI, animation, form, state or i18n library was added. No ORM, queues, vector database, agent framework or provider abstraction was needed.

## Deterministic domain

Timeline: `[0,5,90,120,150,180]`. Version 0 is the setup. The first successful response creates version 1 at Day 0 without changing cash. Later intervals use `months = deltaDays / 30`:

- retained customers = floor(previous customers × (1 − monthly churn)^months)
- acquired customers = floor(visits × signup rate × paid rate)
- monthly revenue cents = customers × price cents
- cash = clamp(previous cash + round((revenue − monthly cost) × months) − one-time cost, 0, 1,000,000,000 cents)
- runway = cash / monthly net burn; null if there is no positive net burn

All money uses integer USD cents. Rates are bounded to [0,1]. Cash clamps at $10 million to bound the teaching model; costs, visits and price have explicit schema caps. Customers are retained first, new users added afterward; interval revenue is treated as constant. These are deliberate simplifications, not accounting or forecasting. Team/commitment are context for AI, not independent arithmetic multipliers. Bankruptcy or Day 180 ends the run. A positive-cash break-even scenario is viable; positive cash below break-even needs revision; zero cash means abandon. Narration cannot change these rules.

The run fixes its acquisition rule at creation, including drafts that have yet to settle Day 0. Rule 1 uses the historical JavaScript floating point product. Rule 2 multiplies the exact decimals represented by the validated rates’ `Number.toString()` values and floors the result once. For 100 visits, 29% signup and 100% paid conversion, rule 1 yields 28 and rule 2 yields 29. The stored numerical state and replay snapshots carry an internal version only for rule 2. Both versions use the same public state shape, retention and cash rules.

## D1 atomicity and retention

Four tables: sessions, runs, operations, daily_budget. Signed anonymous IDs are HMAC-hashed before storage. A batch inserts an operation only if ownership, version, expiry, allocation attempts, daily budget and absence of a live pending request all match. Counter updates require the same fresh token. SQL zero-row outcomes are checked explicitly; D1 batch atomicity alone does not turn them into errors.

Provider work is outside the transaction. A 60-second lease covers the 45-second upstream timeout. Commit requires the original lease and expected version; late results cannot overwrite a replacement. Successful request IDs replay the current numeric state without inference or stored narrative. Failed IDs report failure; an explicit new attempt uses a new ID. The snapshot is read after reservation to avoid races between tabs. There is no automatic provider retry.

The daily budget counts attempted calls, including failures; it is a strict application guard across sessions. It is not a currency-denominated provider billing limit. The separate Cloudflare limiter is approximate per location. Each started simulation has at most 10 attempts. First success consumes one device-local day’s eligibility; continuing it on another day does not consume that day’s new eligibility. Unstarted draft attempts renew at local midnight, while same-day deletion does not reset counters. sessions stores attempt_day, time_zone, timezone_locked_until and used_until: the server validates IANA zones and uses native Intl calendar boundaries. Zone changes wait until the current period ends. Completed runs are replaced atomically under an explicit old ID; failed or stale replacements preserve the current run. Session metadata expires 180 days from the latest allocation renewal or first success. Run state expires at 30 days; expired reads fail immediately. Cleanup runs daily at 03:00 UTC and opportunistically on session access; physical removal can lag expiry by one scheduled interval. Deleted runs cascade operation snapshots. No transcript is in D1.

## Dependency and content decisions

Exact direct versions are committed. ESLint 10 + typescript-eslint + React Hooks rules avoid obsolete Next preset peers. Temporary transitive overrides address known advisories: minimatch 11.0.5, fflate 0.8.3, postcss-selector-parser 6.1.6 and ajv-formats → ajv 8.20.0. Remove each override when upstream resolves it; test before changing major transitive versions. npm audit and build are required.

Public registry owns 15 URLs, metadata, four RSS articles and Markdown exports. FAQ visible answers and JSON-LD use the same translation object. Public content never imports storage. Lightweight llms.txt, Markdown and JSON-LD meet the AI-readability need; Cloudflare's full Agent Visibility template with Workers AI/KV would add resources without a current requirement. No self-hosted SaaS replacement is required, so awesome-selfhosted does not justify a new service here.

Official references checked 2026-11-09: [Cloudflare Next.js](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/), [vinext](https://github.com/cloudflare/vinext), [D1 batch](https://developers.cloudflare.com/d1/worker-api/d1-database/), [DeepSeek JSON mode](https://api-docs.deepseek.com/guides/json_mode/), [DeepSeek completions](https://api-docs.deepseek.com/api/create-chat-completion/), [Workers rate limits](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).

Build emits upstream vinext/Vite sourcemap and chunking warnings. They do not fail the build, but third-party stack mapping may be incomplete. Runtime/browser checks are required; beta adapter behavior remains a release risk to validate in remote preview.

Browser recovery stores successful narrative turns under independent run/version keys. Whole-record metadata writes merge existing committed turns; stale tabs cannot erase them. A local last-run index supports read-only export after cookie loss or server deletion. In-app refresh merges current memory with disk so storage quota failures do not discard the only copy. Pending IDs become REQUEST_EXPIRED after lease expiry, permitting an explicit fresh attempt without refunding the old attempt. Client history is trimmed by both character count and UTF-8 body bytes.

## Price increase on the homepage

[PriceCheck](../src/features/simulator/PriceCheck.tsx) accepts 1–100,000 paying customers and two USD monthly prices from $0.01 to $1,000,000. Convert to integer cents. Require an increase. Minimum renewals = ceil(current count × current price / raised price). Maximum loss = current count minus minimum renewals. Show monthly revenue at that threshold and one renewal below. No persistent draft, tax, cost, demand model, automatic data transfer to other tools or paid inference.

[Planner events](../src/plannerEvents.ts) use an empty same-origin POST to `/api/planner-event` with a fixed X-Planner-Event header. No cookie or referrer is sent by the client. Reject query strings, bodies and unknown actions. Production rate-limits with a separate HMAC key and logs the validated action name. Local mock requests do not log actions. There is no D1 write, identity linkage, retry or dependence on successful delivery. See [measurement limits](weekly-product-observation.md).

## Six-month SaaS comparison

The homepage, navigation and pricing page link to `/simulator#runway`. The existing hub preserves drafts when switching tools. The unfragmented route still opens AI practice. The worksheet uses the same integer-cent convention, shared formatter, comparison table and download utility as the other tools. Its [pure model](../src/domain/simulation/operating.ts) has no traffic dependency. The monthly content-site forecast remains separate.

The strict schema accepts one set of USD amounts in cents (0–100,000,000, prices at least 1) and whole customer counts (0–100,000 per input). The [worksheet](../src/features/simulator/OperatingPlan.tsx) converts USD to cents. Current fields are cash, customers, price, fixed and variable. The repriced cohort uses newPrice and kept (at most customers). The ad scenario adds added customers at the old price and subtracts ad once before receipts. Each cohort pays from month 1 through month 6. No later churn or growth, billing delays or intramonth timing beyond the upfront spend are modeled.

- Monthly net = customer count × (monthly price minus per-customer cost) minus fixed monthly costs. Month m cash = opening cash minus upfront spend plus m × monthly net. The first strictly negative amount signals a gap, including month zero. Later balances are conditional on financing. Rank only routes with no gap. Ties and no feasible route have explicit messages.
- Round required headcounts up. Positive unit contribution gives monthly break-even as fixed cost divided by contribution. Price parity uses existing total contribution divided by revised unit contribution. Campaign payback uses upfront spend divided by six months of contribution per additional buyer. A nonpositive contribution cannot recover positive spend. Zero acquisition stress equals the baseline endpoint minus spend.
- Only explicit save writes validated inputs to `localStorage.gs_operating_v1`. Saving does not send the snapshot to the server. First input, valid calculation and download attempts can send the anonymous action names described above. The figures stay local. One snapshot per browser origin, replaced on save. Clear the saved copy independently of current inputs. Corrupt or denied storage leaves calculation and text download available. Downloaded files contain the figures. A new schema needs a new key or a compatible parser.
- Tests live in [domain tests](../tests/domain/operating.test.ts) and [browser tests](../tests/e2e/operating.spec.ts). Rolling back the Worker leaves existing launch plans and the new local key untouched.
