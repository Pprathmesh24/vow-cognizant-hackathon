# Owner's build brief, 30 and 31 December 2026

**This is the authoritative brief**, condensed from the owner's messages of 30 December 2026, with [phases 4.5–4.9](#phases-45-to-49-hybrid-operations-added-31-december-2026) and [4.10–4.14](#phases-410-to-414-added-31-december-2026-late) added on 31 December, and [4.15–4.18](#phases-415-to-418-added-1-january-2027), the [real evaluation](#real-evaluation-with-sonnet-56-added-1-january-2027) and [reliability](#reliability-and-readiness-added-1-january-2027) on 1 January 2027, and [4.19](#phase-419-the-harness-added-2-january-2027) and [production](#production-and-processor-time-added-2-january-2027-evening) on 2 January. It replaces earlier scope where they differ. Official competition rules are separate, in [HACKATHON_REQUIREMENTS.md](../HACKATHON_REQUIREMENTS.md); everything here is a product choice. Status is in [ROADMAP.md](../ROADMAP.md) and [PROJECT_STATE.md](../PROJECT_STATE.md).

## Standing limits

- Keep Cloudflare Workers, D1, static assets and separate origins. Prepare the free-tier configuration locally; a wildcard domain is optional and later.
- **Not allowed yet:** public deployment, paid inference, purchases, account upgrades, submission, connecting personal accounts, real bookings, mail, real user data. No spending is approved.
- "Vow" stays a working name. Do not wait for a domain, credit, final name or design. Build and test everything possible locally.
- Work through phases 2–4 in order. Fix failures. Do not stop at a plan or a routine checkpoint.
- Preserve existing work and repo rules. Reliable demo by 9 January; deadline 11 January.
- Function first. Keep controls usable and accessible. Defer aesthetic design to the final phase.

## Product goal

A couple gets a personal, persistent wedding website with its own discoverable JSON network. It can call vendors and be called later from their sites. Genesis extends it, with permission, when a genuine coordination need appears.

- Reuse existing agents and tools first. A suggestion can be dismissed, deferred, marked handled privately or delegated, without unnecessary inference or provisioning.
- Only for a persistent gap: propose a scoped specialist and explain value, data and cost. If a separate site is useful, ask one placement question. Show a preview, require approval, validate before activation, provide rollback. No automatic recursion.
- Genesis stays domain-independent. Follow the current official spec, JSON/HOCON profile, unmodified runtime, manifest and checker. Keep agent-to-agent calls across origins alongside MCP. Distinguish spec features from our extensions.
- No executable generated code. No visitor model keys to our server or partners. No implicit context sharing. Prices, counts, permissions and approvals stay in deterministic code.

## Phase 2: prove the foundation

- Reproduce the baseline. Fix truncated conformance output, keep complete per-site results, investigate the HTTPS, router and confirmation warnings.
- Check actions against real effects. Enforce reviewed approval on writes. Handle cancellation, duplicates, partial failures and retries.
- Exercise a real, already available, no-cost local model with synthetic data if possible; otherwise a repeatable opt-in harness marked pending. No personal credentials. Compare scripted and live separately. Aim for five runs per core flow. Report reliability, latency, calls, actual vs estimated tokens and cost, and consent steps.
- Reduce the 20-call logistics flow with deterministic computation and fewer redundant turns, keeping genuine partner calls and runtime limits.
- Test unexpected requests, refusals and timeouts.
- Preserve 80 → 83 → 250 from the independent caterer's browser with the wedding page closed, and revocation. Keep the 75-room and 65-passenger allocation, approval and friend-handled paths.
- Prepare Juniper as an independent Worker without shared Genesis code.
- Exactly five built-in vendor sites: add venue and photography. At least four useful grounded actions each, dated availability, quotes and approved simulated bookings, dietary and menu customisation, realistic conflicts. Third-party connection by URL stays testable.
- Edit real wedding details: date, venue, schedule, story, budget. Keep the quick isolated demo mode.

## Phase 3A: durable memory

- Separate 21-day demos from opt-in persistent weddings with secure returning accounts, two partners, role boundaries, session renewal, cross-device access. No anonymous permanent secrets. Migrations and tests.
- Authoritative current facts; event and decision history with old and new values, reason, source, actor and time; preferences with provenance and correction; bounded working context.
- Retrieve only relevant authorised records. Structured and text retrieval first; vectors only if shown necessary. No full history per turn.
- Handle superseded choices and conflicting edits. Show what is remembered. Correction, forget, export, delete, and retention across derived memory.
- Test a simulated months-long journey: logout, restarts, budget changes, why a choice changed, no stale or cross-wedding leakage. Demo expiry intact.

## Phase 3B: MCP for every wedding

- A real read-only remote MCP endpoint per wedding over shared services: standard Streamable HTTP, discovery, scoped authentication compatible with Claude custom connectors. Verify official docs.
- A URL alone grants no private access. The owner can copy the endpoint, authorise and revoke.
- Provides schedule, approved meal totals, dietary aggregates, travel requirements, vendor status, budget and outstanding amounts (owners only), changes since a cursor. No guest identities by default.
- Scopes enforced on the server on every call. OAuth separate from visitor model keys. Traces redacted.
- Test with an independent MCP client: absent, expired, revoked, wrong-role and wrong-tenant grants. Document Claude setup. Do not claim Claude connectivity until tested over authorised HTTPS.

## Phase 3C: connectors

- A plus button showing connected services, permission review, status, test, reconnect, disconnect, custom MCP URL, custom agentic site URL.
- Google Calendar, Drive and Sheets: official supported MCP where suitable, narrow API adapters where needed. Verify actual support.
  - Calendar finds mutual availability with consent from both people and the caterer, proposes a tasting, and after approval creates or updates events without duplicates.
  - Drive organises selected contracts, invitation cards and photo uploads into a chosen folder by ordinary file transfer.
  - Sheets synchronises an approved budget with conflict handling.
- Least privilege per service, scoped secure token storage, expiry, revocation. Test against isolated local services; live adapters show clear pending states without credentials. No fake "connected" badges.

### Genuine expansion

- A separate, optional florist MCP fixture outside the five partners. Start with no floral feature. After consent: discover tools and schemas, map capabilities generically, propose and compile a restricted specialist and a working schema-driven module after approval, request a real fixture quote, disconnect safely. No redeploy.
- A second, unseen schema with renamed tools must also work, proving there is no florist-specific branching.
- Protect network destinations, restrict redirects, reject unsafe or invalid schemas, treat remote instructions as untrusted, bound calls, re-approve changed permissions, expose no arbitrary code or credentials.
- Show judges the before and after network JSON and a redacted trace.

## Phase 4: change detection and delegation

- Authenticated vendor events for controlled sites. Elsewhere, bounded scheduled incremental checks with versions or ETags and backoff. Deduplicate per shared public feed, isolate private feeds, reconcile missed events, expire inactive subscriptions. No model calls for unchanged or irrelevant events.
- Test a venue closing earlier affecting coach, meal and photography times, and a discontinued menu with affected and unaffected couples. Calculate impacts, show proposed changes, ask before external writes. Handle duplicate and out-of-order events and stale quotes. No dependence on an open browser for detection.
- Delegated transport: a time-limited helper with approved pick-up details only. No budget, contacts or payments. Immediate revocation, expiry and task boundaries on the server. Test.
- Track Cloudflare requests, CPU, D1 operations, storage, scheduled work, inference limits and plausible demo and monthly cost against current free allowances. Default to zero paid usage.

## Phases 4.5 to 4.9: hybrid operations (added 31 December 2026)

**The hybrid is approved as an architecture. Nothing in it is approved to go live.** The application stays on Cloudflare Workers and D1, with separate origins and an independent Juniper. AWS is small, optional operations infrastructure. **Its absence or failure must never delay a wedding action.** JSON networks, the browser runtime, MCP, approvals, visitor keys and privacy stay as they are. A working demo by 9 January comes first; Phase 5 polish stays deferred. Claude Code builds, and results are verified independently. The working guide is the [operations runbook](OPERATIONS.md).

**Needs explicit approval each time:** spending, public deployment, applying anything remote, starting a release or AWS workflow, paid model calls, moving personal data, outside messages, persistent permissions. Before each, show the exact account scope, changes, exposure, costs and rollback. Keep temporary credentials out of code, logs, state and evidence.

**One small working slice per phase before extras.** Record what each service does, why, its price risk, the proof and the limits. Keep building locally while waiting for an account or an approval.

### Guided onboarding (during 4.5)

- [ ] Check that Claude in Chrome is connected. If not, say exactly which step connects it
- [ ] Open Cloudflare's official free sign-up or sign-in, visibly, first. Avoid a duplicate account
- [ ] Then AWS's official sign-in or recovery. Avoid a duplicate. Only if truly new and eligible, prefer the AWS Free Plan, after checking its current terms, end date and restrictions. Never upgrade silently or switch on paid support
- [ ] One short explanation of purpose per step. Follow only the setup tabs. Take over ordinary navigation after each handoff
- [ ] Stop watching while the owner enters passwords, codes, MFA, recovery or payment details. The owner alone submits accounts, accepts terms and handles billing. Never ask for secrets in chat or log them

### 4.5 Free Cloudflare staging

- [ ] Minimal free staging, synthetic data only, no real bookings
- [ ] Grade over real HTTPS: processor and D1 limits, independent cross-site consent, reverse catering, the hosted checker, Claude's MCP connector, Google Calendar, Drive and Sheets, a visitor's key going straight from browser to provider, and capable models with **new** wording
- [ ] Run every feasible local test. Mark steps that need consent or credentials as pending. **No more tuning to the six Qwen conversations**

### 4.6 AWS by Terraform

- [ ] One region, London if available. Very small and serverless
- [ ] A billing-only bootstrap first, applied separately, after approval, before any workload
- [ ] Target $0 actual charges. A zero-spend alert, and monthly notices at $2, $5 and $10 to the owner if supported, with forecast, usage and credit checks. State how late alerts can be. Never call them a hard cap. Never approve spending automatically
- [ ] Do not affect other projects in an existing account
- [ ] Prevention first: disabled by default, manual runs, one bounded batch a day at first; limits on input size, retries, time, memory, and concurrency where supported; short logs and S3 expiry; a few fixed metrics; a cut-off date; a tested kill switch for this project only
- [ ] No always-on servers, load balancers, NAT, RDS, public buckets or open HTTP ingestion. No idle stacks
- [ ] Show expected and worst configured work per run, with sources and costs, and credits apart
- [ ] A small private S3 bucket for synthetic results; optionally Lambda to analyse one batch, minimal CloudWatch metrics and alarms, and a disabled EventBridge schedule. Do not duplicate Cloudflare's jobs
- [ ] Send AWS only allowlisted synthetic or aggregated counters. Never prompts, names, secrets, guest data, raw traces or identifiable addresses
- [ ] A local version works without credentials. Terraform is checked with mocked plans and tests, never a live apply

### 4.7 DevOps

- [ ] A reproducible Docker evaluation environment
- [ ] GitHub Actions checks on pull requests without secrets, with pinned actions; narrow OIDC trust for approved deploy jobs; staging and production apart; manual gates for live actions; smoke tests; tested rollback and teardown
- [ ] No cloud write yet. The free check may run on GitHub ([since 31 December](#publication-added-31-december-2026))

### 4.8 LLMOps

- [ ] Version the prompts, JSON networks, evaluation data and runtime
- [ ] Held-out synthetic cases: ambiguous requests, vendor changes, stale quotes, cancellations, wrong partner, revocation, partial failure, unsupported actions
- [ ] Deterministic checks against the resulting state. A permission violation blocks a release
- [ ] Per model: task success, unsupported claims, tool choice and errors, redacted traces, latency, tokens, estimated and measured cost, regressions. A comparison dashboard with synthetic and live apart
- [ ] Opt-in support for two capable hosted models later, with explicit spending and call ceilings

#### 4.8 follow-up: token and call budgets (added 31 December)

- [ ] Configurable input and output budgets for each kind of task, and cumulative token and call limits for a whole workflow. Retries and partner hops count towards them
- [ ] Start with short budgets for chat and tool calls. Allow larger ones for validated agent and site configuration drafts. Benchmark before fixing any value
- [ ] Agent drafts are schema-valid JSON only, with no Markdown or explanation
- [ ] Test the boundaries, the overhead, running out across several hops, and invalid or truncated JSON
- [ ] Fail safely: no partial writes, and approvals never weakened

### 4.9 AIOps

- [ ] Offline: inject a vendor incompatibility, spot the anomaly against a baseline, link it to a release or schema, isolate only that connector with a circuit breaker, bound retries, propose a repair, require validation and approval for real changes, recover safely
- [ ] Never shut down account resources broadly. Keep human consent
- [ ] Test telemetry loss, forged and repeated events, costs and the kill switch
- [ ] Full local verify, regression and failure tests; evidence with digest, exact commands and open decisions

## Phases 4.10 to 4.14 (added 31 December 2026, late)

Continue from commit `eeb44f4`. No restart, no redesign. **Do not deploy it again; staging already has it.** Do not chase small processor-time gains unless reliability suffers. No local or paid models, no AWS, no deletion of live weddings.

- [ ] **4.10 Lifecycle.** Give back ended demos' addresses, in small safe steps. Never touch kept or unexpired weddings. Nothing old may reach a new wedding at the same address. Tell closing, reopening and deleting apart. Keep 21 days until agreed. Write down the move to a wildcard domain
- [ ] **4.11 Genesis audit, the highest priority.** An honest matrix with code and proof, then the most valuable missing function. Reuse agents first. Couples may decline. Ask where a new ability should live when that is a real choice. Prove growth with an unknown tool: before and after, approval, use, removal
- [ ] **4.12 Independent sites.** Everyone Eats and the second Lingo Bridge. Consent first, invented data, their text untrusted, no special cases in Genesis. A readable manifest is not interoperability. Never imply medical safety or partnership
- [ ] **4.13 Paying for models.** Extend the existing proxy and budgets. Own key (unchanged); couple pays for guests; platform pays (off). Budgets per wedding, role and workflow, shared with its other sites; allowlists; rates; money set aside first, then the real cost; alerts at 50, 80 and 95 percent; a hard stop and an emergency switch. No limit of ten messages for life. Check the specification first
- [ ] **Ceilings to try, reading / reply:** simple guest question 1,000 / 150; harder 3,000 / 500; couple's quick question 4,000 / 800; planning 12,000 / 3,000; analysis 20,000 / 5,000; coordination 24,000 / 4,000 a call; agent draft 16,000 / 6,000; website change 12,000 / 4,000; website 32,000 / 16,000; complex 64,000 / 32,000. Ceilings, not targets
- [ ] **4.14 Caching, only where it helps.** Answer plain facts with no model first. Cache AI answers only with a measured need, never across people, roles or weddings, and never private, live or booking data. No Redis or vectors
- [ ] **Later:** [describing a website in words](../ARCHITECTURE.md#18-planned-describing-a-website-in-words). Write it down; do not build it yet

Results are in [ROADMAP.md](../ROADMAP.md) and the [audit](GENESIS_AUDIT.md).

## Phases 4.15 to 4.18 (added 1 January 2027)

Continue from commit `13eff01`. **Not allowed:** local models, paid calls, changing live DNS, deploying, AWS, or a visual redesign. Push verified milestones in the usual way.

- [ ] **4.15 Our own domain.** The owner bought `vowgenesis.com` at Cloudflare. The bare domain is the platform. Each wedding, partner site and extra site gets its own name one level below it, with its own manifest and network. One shared Worker, and Juniper apart. No fixed number of addresses. Unique names, collisions, reserved names, tenant isolation, secure cookies and origin checks. Valid wildcard routes. Plan, rollback, CI, sign-in returns, MCP, passkeys and partner trust reviewed. Staging stays as it is, as the other copy. **Prepare the exact plan; change nothing live until it is approved**
- [ ] **Demos keep lasting 21 days.** The idea of shortening them is withdrawn
- [ ] **4.16 Anthropic, OpenAI and OpenRouter.** Their own interfaces where needed: streaming, tools, structured answers, several turns, counting and errors. Provider and model can be chosen, in the website's settings too, and typed by hand. No other paid provider is ever tried by itself. Say which features work with a visitor's key in the browser and which are only for our own tests
- [ ] **Keys in `.env.local`** are for evaluations only. Never print, commit, bundle or expose one, and never use one for a visitor. CI stays scripted and free
- [ ] **4.17 Context.** The token ceilings stay experimental. Make room by rule, never losing facts, refusals or permissions. Limit a whole message's tokens, calls and cost, and stop loops
- [ ] **Harder evaluation cases:** indecision, contradictions, partners who disagree, long conversations and histories, several cultures, unreal budgets, very detailed requests, new services, long partner answers, stale facts, malicious or unauthorised requests, providers and partners that fail, budgets that run out, loops, correcting and forgetting. Measure success, look-up, memory, tools, unsupported claims, violations, tokens, overflow, cost for each success, and P95 time
- [ ] **Real runs in three stages:** A connection, B a small set, C everything. Estimate each from published prices. **Every one needs an approved amount first**
- [ ] **4.18 Documents** say what is decided, built, tested here, live, experimental and waiting

## Real evaluation with Sonnet 5.6 (added 1 January 2027)

**$5 in all, for Anthropic Sonnet 5.6 only.** The chosen baseline; routing to Opus waits for measured results. No other paid model, no local model, no runs side by side. No deployment, DNS, AWS or redesign.

- [ ] Stages A ($0.15 at most), B ($1.50) and C (the rest). Look into failures before going on, fix real faults, repeat what was affected, stop safely
- [ ] Judge real ability: tasks, tools, several agents, drafting, memory, conflicts, long talks, hidden instructions, cost, time, and what was cut. Say what is not exercised
- [ ] Judge every limit from evidence. Never cut context only to save money
- [ ] Sort tasks: no model, a cheaper one, Sonnet, perhaps Opus. Do not call Opus yet
- [ ] A short [report](EVALUATION_REPORT.md), cleaned evidence only. Then set the approval back to zero and keep the record of spending

## Reliability and readiness (added 1 January 2027)

Continue from commit `89ca5b0`. Sonnet 5.6 is the confirmed first baseline. **Not allowed:** paid calls, deployment, DNS, AWS, local models, a visual redesign.

- [ ] **Grading.** Look into the four failures. Recognise arithmetic from known facts, replaced decisions told as history, a fair question when things changed, and clear or unclear booking requests. Stay strict on invented facts, unapproved actions and forgotten details. Never change a rule only for the score. Keep the first results and grader. Independent examples that must pass and must fail. A fresh set of cases
- [ ] **Long talks.** What matters in a long message survives: allergies, budgets, access, businesses to avoid, refusals, promises. Keep meaning, source, corrections and permissions, without needless history. Test early, middle and late
- [ ] **Limits and time.** Explain or mend every difference between limits. 160,000 stays provisional. Find where the slowest 5% goes. Measure first words apart from the whole. Improve without weakening approval, memory or checks
- [ ] **Failures** in plain words, with what to do. Keep the person's work. Nothing done twice
- [ ] **Production plan** made again after the commit, and matching it. Do not deploy
- [ ] **Next live runs prepared** and priced: the 12 hardest five times, the fresh set, and Opus only where judgement could be worth it

## Round 2: Sonnet and Opus (added 1 January 2027, evening)

Up to $15 more, for three suites one after another: 24 fresh cases with Sonnet 5.6; the 12 hardest five times each; four of them three times each with Opus 5.6. **No** DNS, deployment, AWS, local model or redesign.

- [ ] Change nothing between or during the suites: not the code, prompts or grading. Keep failures. Record exact models and versions. Tell provider faults from ours and the model's
- [ ] Compare quality, steadiness, tools, questions, memory, violations, drafting, tokens, time and cost. Do not assume that Opus is better because it costs more. Say when Genesis should use it
- [ ] Afterwards: a [report](EVALUATION_ROUND_2.md), limits and model choice from evidence, earlier results kept, and no approval left standing
- [ ] **No large change to the design until the owner has reviewed the comparison**

## Phase 4.19: the harness (added 2 January 2027)

Continue from commit `f200898`. **The aim: a better Sonnet by engineering, before any move to Opus.** Genesis stays general: nothing is written for one test, one wedding or one business. **Not allowed:** changing the official runtime, deploying, DNS, AWS, paid services or evaluations, local models, the redesign.

- [ ] **Handovers.** Read the whole trace first and find where a condition is lost. Pass on the aim, conditions, exclusions, contradictions, wishes and what "finished" means. Other sites get only the least that is allowed, never whole messages or private memory
- [ ] **Choosing tools.** Test whether 20 tools are too many; do not assume it. No extra model call to sort requests. Nothing needed may be hidden
- [ ] **Tool answers.** Open offers, distances, who is left out, and booked, not begun or unknown. Look for such gaps elsewhere. Keep answers short
- [ ] **What is finished** is checked by fixed code: complete, partial, waiting for a yes, waiting for information, failed, unknown. No large framework
- [ ] **Recovery.** Redo only what is affected, never book twice, respect consent and budget, and stop
- [ ] **Waiting.** Show only real steps. Find out why live words help so little. Never run writes side by side
- [ ] **Memory.** Conditions survive shortening, handing over and long work. A passing remark never replaces what was agreed
- [ ] **Grading version 3,** with independent examples. Correct the published times. New cases nobody tunes to
- [ ] **Before and after,** with scripts and saved runs. Claim nothing about real models. Prepare a small paid comparison; do not run it
- [ ] Say when something already exists, and when an idea costs more than it gives

The result is in [the harness report](HARNESS.md).

## Production and processor time (added 2 January 2027, evening)

Production is live on commit `ec054e3`, deployed by the owner with Codex. **Not allowed:** deploying changed code without the exact plan being approved, making anything again that exists, changing secrets, local models, paid evaluations or OpenRouter credit, AWS, more paid services. Stay on Cloudflare's free plan.

- [ ] Check Codex's record against Cloudflare and our source, then bring it here, private. Keep staging's
- [ ] **Processor time.** Find causes from evidence. Never trade sign-in, encryption, separation, consent, correct data or privacy for speed. Measure before and after with large weddings, repeated visits and visits at once: middle, 95 of 100, slowest, and how many pass the limit. Never move the limit
- [ ] Finish the checks on production, with invented data, and clean up. Tell our faults from Cloudflare's and the test's
- [ ] Documents: what is built, checked, planned and put off. CI stays; nothing deploys by itself
- [ ] **Plan only:** [designing in words](DESIGN_PLAN.md). Do not build it or start the redesign before the owner has reviewed it

## Publication (added 31 December 2026)

This replaces the earlier "do not publish" and "no Actions run" for **this repository only**: [Pprathmesh24/vow-cognizant-hackathon](https://github.com/Pprathmesh24/vow-cognizant-hackathon).

- Publish the project there and keep it current with tested milestone commits. Free CI runs on pull requests and on pushes to `main`
- Never force-push, rename it, change who can see it, or make another repository
- Inspect everything staged for secrets and private details first. Leave out credentials, personal notes, real account ids, machine paths, state, local databases, caches, builds, reports, raw evidence and `.tools`
- Releases and AWS work stay gated and started by hand. No paid runners, no deployment and no publishing of the running website
- Terraform may be installed project-locally and run with a mocked AWS. Never a real apply. No local models

How it is done is in the [runbook](OPERATIONS.md#publishing-to-github).

## Phase 5: later

Couple photo hero, invitation cards, gallery, private dashboard below public content with strict separation, mobile, accessibility, judge walkthrough, final hosted checks. **Do not start a redesign now.**

### Customise with AI (added 31 December, planned for Phase 5)

A dedicated prompt on each generated wedding site, for the couple only.

- [ ] Choose the website or the invitation card, each independently. Describe changes to style, typography, colour, hero photo and section layout
- [ ] Use validated design configuration patches only
- [ ] Preview privately, then regenerate or cancel. Apply only explicitly. Persist, undo, and restore earlier versions
- [ ] Test that card-only changes leave the site unchanged, and the reverse; that guests, delegates and other weddings are refused; reload and version restoration; mobile preview; and that agents, permissions, RSVPs and vendor data are unchanged
- [ ] Example test: "make only the card emerald and gold", then undo

## Quality gate

- Run every feasible test before handing back. Regression tests. `npm run verify` from a clean isolated state: migrations, API, Chrome journeys, the official checker for every site type, MCP client and connector contract tests, denial paths, costs and performance.
- Save complete machine-readable results, redacted traces, exact commands, a source digest, functional screenshots, and short independent verification steps.
- Clearly separate live, scripted, simulated, skipped, failing and blocked. Never weaken checks or silently substitute a fixture.
- If credentials, money, public hosting or outside consent block one test, continue with everything else. Finish with evidence per phase, remaining risks, and only the external decisions genuinely needed.

## Documentation rule

- The Markdown must be enough for a fresh session. [CLAUDE.md](../CLAUDE.md) and [AGENTS.md](../AGENTS.md) point here, to PROJECT_STATE.md and to ROADMAP.md.
- ARCHITECTURE.md keeps what runs apart from the target. DECISIONS.md records what is settled; actual deployment, spending and the final name stay pending.
- At each phase, and before a long session is compacted, record the current phase, last passing checks, next runnable step and blockers. Keep dated results. Remove stale next steps. Check links.
- A docs review never pauses the build.
