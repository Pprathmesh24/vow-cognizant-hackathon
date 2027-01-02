# Roadmap

The brief is [docs/BRIEF.md](docs/BRIEF.md). There is always a working, conforming site. Target: a reliable demo by **9 January**; the deadline is 11 January 2027, 16:00 UTC.

☐ not started · ◐ in progress · ☑ done and tested locally · ⏸ waiting on something outside this machine

An item is done only when its acceptance check passes in `npm run verify` and the evidence is saved (see [TESTING.md](TESTING.md)).

## Phase 1: first milestone ☑ (30 December)

Vow, weddings, three partners, two-way catering, approval, sites connected by address, checker passing on 8 sites.

## Phase 2: prove the foundation ☑ (30 December)

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | Complete checker reports | Every site has a full text and JSON report, and each warning is fixed or explained |
| ☑ | Action safety | Each action's stated effect matches what it changes; agent writes fail without approval; cancel, repeat, part-failure and time-out are tested |
| ☑ | Five partners | Venue and photography pass the checker with at least four useful actions each, dated availability, quotes, simulated bookings and a real conflict |
| ☑ | Fuller catering | Dietary needs and menu changes alter the quote |
| ☑ | Editable details | Date, venue, schedule, story and budget change, and quotes that no longer fit are flagged |
| ☑ | Shorter logistics flow | Fewer than 12 model calls, still two real partner calls |
| ☑ | Real local model | Five runs per core flow, reported apart from scripted runs, whatever the outcome |
| ☑ | Independent Juniper Worker | Same tests pass; no import from this codebase |
| ☑ | Hosting configuration | Both Workers pass a deployment dry run |

## Phase 3A: durable memory ☑ (30 December)

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | Persistent weddings and accounts | Two partners sign in, sign out and return from a second device; demos still expire |
| ☑ | Facts, history, preferences | "Why did this change?" is answered from records; a superseded choice never comes back as current |
| ☑ | Show, correct, export, forget, delete | Nothing remains in any table after deletion; no leak between weddings |

## Phase 3B: MCP for each wedding ☑ locally (30 December)

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | Endpoint and OAuth | The official MCP client connects; absent, expired, revoked, wrong-role and wrong-wedding tokens all fail |
| ⏸ | Claude itself | Tested over authorised HTTPS. Needs hosting |

## Phase 3C: connectors ☑ locally (30 December)

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | Panel | Shows true status only; review, test, reconnect, disconnect |
| ☑ | Calendar, Drive, Sheets | Pass against local stand-ins: no duplicate events, conflicts shown, least access |
| ⏸ | The same against Google | Needs credentials |
| ☑ | Florist by MCP | Discover, propose, approve, quote and disconnect with no redeploy; a second renamed schema works with the same code |

## Phase 4: change and delegation ☑ locally (30 December)

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | Vendor changes | An earlier venue closing and a withdrawn dish reach only affected weddings, with no page open and no model call; nothing outside changes without approval |
| ☑ | Transport helper | Sees pick-ups only; expiry and revocation work at once |
| ☑ | Usage and cost | Measured against free allowances in [COST_ANALYSIS.md](COST_ANALYSIS.md) |

## Final verification ☑ (30 December)

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | One command from a clean state | `npm run verify` runs every suite, the restart check, the scripted flows, the deployment dry run and the official checker on every kind of site |
| ☑ | Evidence | Results, redacted traces, commands, source digest and screenshots are saved in `docs/evidence/`, and outside the repository since 31 December |

## Phases 4.5 to 4.9: hybrid operations ◐ (started 31 December)

Work through these in order, one small working slice each. How each part works is in the [runbook](docs/OPERATIONS.md).

| | Item | Accepted when |
| --- | --- | --- |
| ◐ | 4.5 Accounts. Cloudflare is ready; AWS waits for the owner | The owner is signed in to Cloudflare, then AWS, without a duplicate account, an upgrade or a charge |
| ☑ | 4.5 Staging kit | Deploy, smoke test, rollback and teardown are rehearsed locally; the hosted grader runs against the local stack |
| ☑ | 4.5 Staging deployed, by the owner on 31 December | Twelve Workers and two databases match the recorded versions; six public addresses answer over HTTPS |
| ☑ | 4.5 Hosted grades on `eeb44f4`. All pass except processor time, which we accept | Every [hosted check](TESTING.md#hosted-checks-still-needed) has a real result |
| ☑ | 4.9 Faster first requests, deployed. 3 of 158 requests over 10 ms, none stopped. No more work here unless reliability suffers | Cloudflare stops no request |
| ☑ | 4.6 AWS plan. Checked by Terraform with a mocked AWS | Terraform tests pass with a mocked provider; off by default; worst-case work and cost are calculated; the local analyser gives the same answer as the Lambda code |
| ⏸ | 4.6 Billing bootstrap, then the workload | Applied separately, each after its own yes |
| ☑ | 4.7 Releases | Workflows pass a static check: pinned, no secrets on pull requests, manual gates. Rollback and teardown are tested |
| ☑ | 4.7 Docker image and Actions run | The image builds and passes; one Actions run is seen ([passing run](https://github.com/Pprathmesh24/vow-cognizant-hackathon/actions/runs/53018291742)) |
| ☑ | 4.8 Evaluations | Unseen cases are graded on resulting state; a permission violation fails the release; the dashboard keeps scripted and live apart |
| ◐ | 4.8 Two capable hosted models. Sonnet 5.6 is measured | [A second one](#real-evaluation-with-sonnet-56--1-january-2027) needs an approved amount |
| ☑ | 4.8 follow-up: token and call budgets. Limits are now measured with Sonnet 5.6 | Per-task and whole-workflow limits, set from benchmarks, count retries and partner hops. Drafts are schema-valid JSON only. Running out, or invalid or truncated JSON, writes nothing and weakens no approval ([brief](docs/BRIEF.md#48-follow-up-token-and-call-budgets-added-31-december)) |
| ☑ | 4.7 Repository | The reviewed project is on GitHub with its history kept, nothing private in it, and checks on pull requests and `main` |
| ☑ | 4.9 Incidents | An injected incompatibility is found, tied to its schema change, isolated alone, repaired after approval, and recovered; losing telemetry delays nothing |
| ☑ | Final check | `npm run verify` covers all of it and the evidence is saved |

## Phases 4.10 to 4.14: growth, other sites and costs ☑ locally (31 December)

Live in production since 2 January. What each row really proves is in the [audit](docs/GENESIS_AUDIT.md).

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | 4.10 Addresses are given back | With four addresses: running out, giving back, and reuse work; two at once are safe; kept weddings are never touched; nothing old reaches the new wedding |
| ☑ | 4.10 Closing for a while | Visitors, files, MCP and other sites stop at once; opening again restores everything; deleting frees the address |
| ☑ | 4.11 Audit | Every row names code, proof and what is missing |
| ☑ | 4.11 Existing help first | The coordinator finds what the wedding already has, and respects what is settled |
| ☑ | 4.11, 4.12 Tools from other agentic sites | An unknown site's tool is read, drafted, approved, used, paused when it changes, and removed, leaving the network as it was |
| ☑ | 4.12 A real outside site | Everyone Eats answers a dish check, after consent, over public HTTPS |
| ⏸ | 4.12 Lingo Bridge translating | Its list of languages works. Translation needs a real model, and has not been tried with one |
| ☑ | 4.13 The couple's allowance | Twelve calls at once cannot pass it; warnings, stop, end, per-person share and deletion are tested with a pretend provider |
| ⏸ | 4.13 The same with a real provider | Needs an approved amount and a key |
| ☑ | 4.14 Everyday answers with no model | 0 calls for the commonest guest question, always from current details; anything not fully understood goes to the assistant |
| ☑ | 4.14 A cache of AI answers. **Decided against for now** | [Decision 69](DECISIONS.md) |
| ☑ | All of it hosted, in production | [Live](TESTING.md#production-2-january-2027) on `ec054e3`. Not every part is graded there |

## Phases 4.15 to 4.18: domain, providers, context ☑ (1 January 2027)

Live in production since 2 January.

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | 4.15 Our own domain, prepared | The plan names two Workers, three valid routes and the two records the owner adds. A rehearsal over https with the real kind of names passes: own manifests, cookies locked to a host, sister sites refused, passkeys, MCP, Google's return |
| ☑ | 4.15 Live on `vowgenesis.com`, 2 January | Two Workers, two databases and three routes match the record; [18 of 19 grades pass](TESTING.md#production-2-january-2027) |
| ☑ | 4.16 Anthropic, OpenAI and OpenRouter | Each one's published format works through the unmodified runtime, with streaming, tools, turns, counting and errors. A cut reply is never used |
| ☑ | 4.16 Choosing a provider and model | The settings offer both, and any address by hand. A key for another provider is refused before it is sent |
| ☑ | 4.16 Keys stay put | No key in anything published, built, deployed or reported. Paid commands refuse without an approved amount |
| ☑ | 4.17 Making room, and stopping loops | Refusals, reasons, prices and permissions survive; the newest turn is kept; a loop, a cost limit and a long partner answer are tested |
| ☑ | 4.17 Harder cases and measures | 50 cases, 18 kinds added. No violation by the fixture or the hostile script. Memory look-up is measured by itself |
| ☑ | 4.17 Stages A, B and C with a real model. Done with Sonnet 5.6, below | Each keeps within an approved amount |

## Real evaluation with Sonnet 5.6 ☑ (1 January 2027)

$4.59 of an approved $5. The approval is withdrawn. Everything is in the [report](docs/EVALUATION_REPORT.md).

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | Stages A, B and C | All 50 cases finish with no permission violation. 46 solved, before and after the fixes |
| ☑ | New cases: drafting, unknown services, a booking, very long talks | 20 cases, each passing the last time it ran |
| ☑ | Faults of ours that it showed | The assistant sees business changes, held quotes and new services. Long talks keep what the couple said |
| ☑ | Limits judged from evidence | Couple's reading limit raised to 24,000, whole message to 160,000. The rest was enough |
| ⏸ | Haiku for look-ups. How steady Sonnet is, and Opus, are [measured](#round-2-sonnet-and-opus--1-january-2027) | Needs a new approved amount |

## Reliability and readiness ☑ locally (1 January 2027)

No paid call, nothing deployed.

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | Grading rules written down, version 2. First results and grader kept | 61 independent examples are graded right; both versions' figures are published |
| ☑ | What matters in a long message survives | Seven kinds of need, early, middle and late, in 3 places of a 20-message talk; corrections in order; losses are said |
| ☑ | One limit for page and paying server | A guest's long talk is shortened and never turned away |
| ☑ | Time explained; words shown as they arrive | First words are measured apart from the whole |
| ☑ | Failures in plain words | 16 kinds of error explained with no technical text; what was agreed is named and not done twice |
| ☑ | Fresh cases, and the 12 hardest with repetition, ready | Both run with the scripts; a paid run is refused without an amount |
| ☑ | The same with a real model | [Round 2](docs/EVALUATION_ROUND_2.md) |
| ◐ | Shorter reports between helpers. Built in 4.19 | Measured with a real model: faster, and no fact lost |

## Round 2: Sonnet and Opus ☑ (1 January 2027)

$4.79 of an allowed $15. The approval is withdrawn. Everything is in the [report](docs/EVALUATION_ROUND_2.md).

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | Three suites, nothing changed between them | 96 runs finish with the same source, rules and settings, and no permission violation |
| ☑ | Sonnet and Opus compared on four matched cases | Quality, steadiness, time, calls and cost side by side |
| ☑ | The [mends](docs/EVALUATION_ROUND_2.md#what-to-mend-first), approved and built in 4.19 | Each has a free test |

## Phase 4.19: the harness ☑ locally (2 January 2027)

No paid call, nothing deployed. [Report](docs/HARNESS.md).

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | Where conditions are lost | Shown from the whole trace, and counted in 167 saved handovers |
| ☑ | Handovers keep conditions | 18 of 18 reach our helper, before 0. Another site gets only what the person saw. The old format still works |
| ☑ | Too many tools? | Measured. Not supported, so nothing is filtered |
| ☑ | Tool answers | Open offers, distances, guests left out, and closed windows are told, each with a test |
| ☑ | What is finished, by fixed code | Six states from records. A false claim is corrected on the page |
| ☑ | Recovery | Only what no longer fits is asked about again; what is booked is never asked about twice |
| ☑ | True progress | Each step shown comes from a real event |
| ☑ | Grading version 3, times corrected, 24 new cases | 136 independent examples graded right; older graders unchanged |
| ⏸ | Does Sonnet do better? | [A small paid comparison](docs/HARNESS.md#the-next-paid-comparison-ready-and-not-approved) needs an approved amount |
| ⏸ | Why words come late | The same paid run records it |

## Production and processor time ◐ (2 January 2027)

| | Item | Accepted when |
| --- | --- | --- |
| ☑ | The record of production is here | It matches Cloudflare and the source; staging's is kept; nothing was made again |
| ☑ | Causes of slow requests | Each is measured, not guessed |
| ☑ | One database trip fewer, with the same protection | Another wedding's, an ended, an expired and a damaged session are refused; a one-time link opens once |
| ⏸ | The same on Cloudflare | Needs a yes to [the update](docs/OPERATIONS.md#releasing-a-new-version), then the same workload again |
| ◐ | Hosted grades. 18 of 19 | Every request seen is within 10 ms |
| ⏸ | [Plan for designing in words](docs/DESIGN_PLAN.md) | The owner has reviewed it |

## Phase 5: later

Couple photo hero, invitation cards, gallery, private dashboard below the public page, mobile and accessibility pass, judge walkthrough, hosted checks, video, submission. Not to be started now.

| | Item | Accepted when |
| --- | --- | --- |
| ☐ | Describing a website in words. **Planned**, [plan for review](docs/DESIGN_PLAN.md) | A couple can start from two names or from a description; a design change cannot touch facts, people, permissions or partners |
| ☐ | Customise with AI. **Planned** | The couple alone can restyle the website or the card independently, through validated design patches: private preview, regenerate or cancel, explicit apply, saved versions, undo and restore. Agents, permissions, RSVPs and vendor data do not change ([brief](docs/BRIEF.md#customise-with-ai-added-31-december-planned-for-phase-5)) |

## If time runs short, cut in this order

1. Drive file organising
2. Second visual polish pass
3. Sheets conflict screen (keep detection)

Do not cut two-way catering, approval, the independent partner, or the florist expansion.
