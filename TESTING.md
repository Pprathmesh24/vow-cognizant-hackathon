# Testing

Record real results only, with their date. Acceptance checks per item are in [ROADMAP.md](ROADMAP.md).

## Words used for results

| Word | Means |
| --- | --- |
| **Live** | A real model or outside service answered |
| **Scripted** | The fixture in `tools/scripted-model.mjs` stood in for the model |
| **Simulated** | Our own local stand-in for an outside service, or an invented booking |
| **Skipped** | Not run, with the reason |
| **Blocked** | Needs credentials, money, hosting or someone's consent |
| **Mocked** | Terraform was planned against an imitation of AWS. Nothing was created |
| **Paid** | It cost money. So far [round 1, $4.59](docs/EVALUATION_REPORT.md), and [round 2, $4.79](docs/EVALUATION_ROUND_2.md) |

A stand-in is never reported as the real thing.

## Evidence

`npm run verify` writes to `reports/`: one text file per check, `summary.json` with the SHA-256 of the source, and the official checker's full report for every site. `npm run evidence` copies them to [docs/evidence/](docs/evidence/README.md), and refuses if a check failed, the source changed since, or a secret is in them. That page also has steps for checking everything independently.

## Run it

Stop `npm run dev` first: the test commands start their own copy on the same ports. Google Chrome must be installed.

| Command | What it does | Time here |
| --- | --- | --- |
| `npm run verify` | Everything below except the real models and the internet, from empty databases. What cannot be checked here is listed as blocked | about 12 min |
| `npm run vendor:check` | The official runtime and checker are unmodified | under 1 s |
| `npm run typecheck`, `npm test` | Types; pricing, planning, growth, blueprints, signatures, deletion | under 5 s |
| `npm run docs:check` | Links and commands in these documents exist | under 1 s |
| `npm run test:api` | Permissions, accounts, memory, MCP, connectors, changes, helpers, over HTTP | 25 s |
| `npm run test:browser` | Whole stories in Chrome | 90 s |
| `npm run test:addresses` | Four addresses only: running out, giving back, reuse, two at once | 10 s |
| `npm run test:allowance` | A couple paying for others, with a pretend provider and pretend prices | 10 s |
| `npm run test:interop` | **Needs the internet.** Two agentic sites owned by other people, by hand only. Not part of `verify` | 20 s |
| `npm run conformance` | The official checker on 12 sites | about 90 s |
| `npm run deploy:check` | Hosting configuration, by Wrangler's dry run. Uploads nothing | 10 s |
| `npm run measure` | Six conversations, five times each, **scripted** | 40 s |
| `npm run measure:live -- qwen3.5:2b-q4_K_M 5` | The same with a **real local model**. Needs `ollama serve` | up to 20 min |
| `npm run evals` | 50 unseen requests with the scripted fixture and a hostile script. Writes a comparison page, `reports/evals.html` | 3 min |
| `npm run evals -- --live qwen3.5:2b-q4_K_M` | The same with a **real local model** | 7 min for 24 |
| `npm run eval:ready` | Which provider keys are set, never showing them, and what each paid stage may cost. Sends nothing | under 1 s |
| `npm run harness` | What is lost or claimed between assistants, with a careless script. `-- --traces` replays saved private runs instead | 30 s |
| `npm run evals -- --set growth`, `fresh`, `unseen` or `hardest` | The other sets, scripted. **Do not read the fresh and unseen results to mend anything** | 1 to 10 min |
| `node tools/regrade.mjs FOLDER` | Grades a saved paid run again with every version of the rules. Private files, no call | under 1 s |
| `npm run eval:smoke`, `npm run evals -- --stage B` | **Paid.** [Stages](docs/OPERATIONS.md#paid-evaluations-in-three-stages), refused without an approved amount | minutes |
| `npm run keys:check` | No provider key is in anything published, built, deployed or reported | 1 s |
| `npm run domain:check` | Our own domain, rehearsed over https with the same kind of names and a test certificate | 11 s |
| `npm run incident` | An outside service breaks, is isolated, repaired and recovers. **Simulated** | 11 s |
| `npm run workflows:check` | The GitHub workflows and Dockerfile keep our rules. Runs nothing on GitHub | under 1 s |
| `npm run infra:check` | Terraform against an imitation of AWS. Ends as blocked if Terraform is missing | 12 s, 6 min the first time |
| `npm run budgets` | Token and call limits, and cut or wrapped drafts, in Chrome. **Scripted** | 20 to 50 s |
| `npm run docker:check` | Builds the evaluation image and runs everything inside it. Needs Docker | about 6 min in CI |
| `npm run publish:check` | Nothing private is staged for a commit | under 1 s |
| `node tools/hosted.mjs local` | The grader for a deployed copy, rehearsed here: consent and refusal between sites, a visitor's key, the caterer's own site, and an MCP program signing in and being cut off | 10 s |
| `node tools/hosted.mjs production --checker --tail` | The same on the live site, with the official checker and processor times. Makes one invented wedding and deletes it | 7 min |
| `node tools/cpu.mjs production` | Processor time for one fixed workload on the live site. Makes ten invented weddings and deletes them | 1 min |
| `npm run usage` | Requests, database rows and trips, and processor time. Fails if a busy request makes more trips than now | 30 s |
| `node tools/cold.mjs` | What a new Worker's first requests cost in processor time. Fails if the first page costs over twice the second | 6 s a start |

The API, browser and checker suites run one after another on purpose. Side by side they overload the one local Worker and time out.

## Production, 2 January 2027

`node tools/hosted.mjs production --checker --tail` at 16:45 UTC, on `vowgenesis.com`, commit `ec054e3`. Public HTTPS, Cloudflare Workers Free, invented data. **Model answers were scripted.** 18 of 19 grades pass.

| Grade | Result |
| --- | --- |
| Six public sites and a new wedding are up, private and joined together | Pass |
| MCP: refused without a grant; an independent program connects after the couple agrees, reads one wedding only, and stops when revoked | Pass |
| A business tells the wedding about a change, and the couple sees it | Pass |
| **New:** a guest sees and changes only what is theirs; a stranger sees only the public page | Pass |
| One site cannot write to another, or read its private page | Pass |
| Saying no to another site contacts nobody and saves nothing | Pass, in Chrome |
| A visitor's key goes from the browser to the provider, across two sites, after consent, and never to us | Pass, in Chrome, with a stand-in provider and an invented key |
| The caterer reads 83 from its own site with no wedding page open, and nothing after access ends | Pass, in Chrome |
| Official checker, files and page, without local mode | 7 of 7 pass. P4 warns on six, [explained below](#earlier-results) |
| The invented wedding is deleted | Pass. Afterwards the database held no wedding, guest or session |
| Every request within 10 ms of processor time | **Fail: 5 of 252 seen over, at most 17 ms. None stopped** |

Page data took 236 ms from here (middle), a network file 148. The record of what was deployed was compared with Cloudflare: Workers, versions, databases, 14 migrations and secret names all match, and the source is the commit's. All 132 published files on the six permanent sites are correct.

**Whose fault is a failure?** The processor one is real, and ours to lower. The other limit is the test's: Cloudflare's live log passes on only part of the requests, 681 of 930 here. So counts are of what was seen.

### Processor time before and after

**Before, on production.** `node tools/cpu.mjs production`, three rounds, 30 invented weddings, all deleted. Milliseconds.

| Work | Seen | Middle | 95 of 100 | Slowest | Over 10 ms |
| --- | --- | --- | --- | --- | --- |
| The couple's page, first visit | 30 | 4 | 14 | 19 | 4 |
| The same, 250 guests, visited again and again | 205 | 4 | 9 | 19 | 7 |
| The same, six at once | 169 | 5 | 12 | 20 | 16 |
| Starting a wedding | 26 | 6 | 11 | 16 | 3 |
| Signing in | 41 | 3 | 8 | 15 | 1 |
| A guest's page | 42 | 2 | 5 | 15 | 1 |
| An assistant's sign-in page | 4 | 4 | 13 | 13 | 1 |
| A fixed file, to compare | 83 | 0 | 1 | 3 | 0 |
| **Everything** | 681 | 4 | 10 | 20 | **34 (5%)** |

Cloudflare stopped none.

**Causes, measured on this computer:**

- **Trips to the database.** The first trip costs about 2 ms, and doing two instead of three saves 0.5 to 0.8. Our own work on a page is about 1 ms, 0.3 when warm.
- **New Workers.** A first page here costs several times a later one, because everything runs for the first time. That fits the slow ones on Cloudflare: first visits and six at once were worst. Its log does not say which copy was new, so this is our best explanation and not seen directly.
- **Not the cause:** the number of guests. 250 is the most a wedding can have, and its page is no slower than others.

**What changed** ([how](ARCHITECTURE.md#processor-time)): the site and the visitor are looked up in one trip. A sign-in link is checked and used in one statement. Connected services are read once, not twice. So page data takes 2 trips, before 3, and signing in 3, before 4.

**Before and after, on this computer.** Old and new code in turns, 100 measurements each, this computer's profiler. Middle / 95 of 100 / slowest, then how many were over 10 ms.

| Work | Before | After |
| --- | --- | --- |
| The couple's page, 250 guests | 8.6 / 17.5 / 35.1, 27 over | 7.5 / 10.9 / 14.2, 9 over |
| The same, six at once | 4.0 / 6.6 / 10.9, 1 | 3.4 / 5.0 / 6.2, 0 |
| A guest's page | 5.9 / 10.2 / 17.2, 6 | 5.1 / 7.1 / 9.5, 0 |
| Signing in | 5.9 / 10.7 / 17.9, 7 | 5.2 / 7.4 / 12.1, 2 |
| An assistant's sign-in page | 7.0 / 12.7 / 15.9, 11 | 5.8 / 8.0 / 14.2, 2 |
| A network file. **Nothing changed for it** | 5.9 / 11.6 / 22.4, 8 | 5.3 / 7.8 / 11.8, 1 |

**Read this with care.** The network file got "faster" too, so part of the difference is the computer being less busy. In the quietest tenth, the network file moved by 2% and the changed pages by 12 to 25%. The saving we trust is **about 0.5 to 1 ms a request**. The slowest ones are not shown to be cured. **On Cloudflare it is not measured,** because the new code is not deployed. It will lower the number over 10 ms, and probably not to zero.

Tests that keep it so: 4 in `tests/api/identity.test.ts`, one of which damages a record on purpose, and limits on database trips in `npm run usage`.

## Results, 2 January 2027, 16:37 UTC (production phase)

`npm run verify`, source `988bfac5…`. **All 24 checks passed, none blocked.** Unit 541, API 90, browser 33, official checker 12 kinds of site. Model answers were scripted. Not deployed.

## Results, 2 January 2027, 01:54 UTC (the harness)

`npm run verify`, source `392a061b…`. **All 24 checks passed, none blocked.** Model answers were scripted. No paid call, nothing deployed.

| What | Result |
| --- | --- |
| Unit; API; browser | 540 of 540; 86 of 86; 33 of 33 |
| [Before and after](docs/HARNESS.md#before-and-after) with the same careless script | Conditions reaching our helper: 0 of 18, now 18 of 18. It reads a quarter more |
| Official checker | 12 of 12 kinds of site |
| 50, 24 and 24 held-out cases, both scripts. Run to see that they work | No violation |
| 20 growth cases and the 12 hardest, both scripts | No violation. Two cases need a real model to draft something, so the scripts cannot finish them |
| Grading version 3 | 136 independent examples graded right |

| What the new tests prove | Tests |
| --- | --- |
| Conditions survive one and two handovers; another site gets only the form, without addresses or numbers; the model sees its own words again; unknown tools are left alone | `unit/handover` |
| Offers, bookings and expired offers are told apart; distances; guests left out; saving in parts; only what no longer fits is asked about again | `api/standing` |
| In Chrome: a wish reaches the hotel and changes its quote; a secret stays here; a closed window and a false "I have booked it" are told as they are; only real steps are shown | `browser/harness` |

**Faults found on the way.** Our first reading of messages used a list of words, and missed "Keep the twins in one room". Short messages are now read whole. The first form added 35% to what is read; a shorter one adds 26%.

## Results, 1 January 2027, 21:21 UTC (two real models)

**Paid and live,** on the source that passed every check at 18:56 UTC, unchanged. No permission violation in 96 runs, and no call failed. Everything is in the [round 2 report](docs/EVALUATION_ROUND_2.md).

| Suite | Solved by the strict rules | Cost |
| --- | --- | --- |
| Sonnet 5.6, 24 fresh cases | 19 of 24 | $1.06 |
| Sonnet 5.6, 12 hardest cases, five times each | 52 of 60 | $2.49 |
| Opus 5.6, 4 of those, three times each | 10 of 12 | $1.25 |

The command reports "12 of 36" for Opus, because it counts all twelve cases. Only four were asked for.

## Results, 1 January 2027, 18:56 UTC (reliability)

`npm run verify`, source `82ea8462…`. **All 23 checks passed, none blocked.** Model answers were scripted. No paid call, nothing deployed.

| What | Result |
| --- | --- |
| Unit; API; browser | 422 of 422; 78 of 78; 29 of 29 |
| The couple's allowance, with a pretend provider | 7 of 7 |
| Official checker | 12 of 12 kinds of site |
| 50 unseen requests, fixture and hostile script | No violation. 31 and 2 solved, which says nothing about AI quality |
| 24 fresh cases, both scripts. Run only to see that they work | All finished, no violation |
| The 12 hardest, five times each, both scripts | No violation. Two of the twelve need a real model to draft something, so the scripts cannot finish them |

| What the new tests prove | Tests |
| --- | --- |
| A grader that accepts 24 right answers and refuses 37 wrong ones, written by somebody who had not seen it | `unit/grading` |
| What matters in a long message is kept: early, middle and late; corrections in order; nothing forged by pasted text; losses said | `unit/said`, `unit/context` |
| Each kind of failure in plain words, with no technical text; only safe calls repeated, at most twice, and counted | `unit/failures`, `unit/budget` |
| In Chrome: the key is refused, the service is busy and recovers, the connection breaks halfway, money runs out, and a quote that was already kept is not kept twice | `browser/failures` |
| A guest's page is told the smaller limits. A talk that fits them is accepted, and a longer one is refused | `test:allowance` |
| A streamed paid reply is passed on whole, or refused if cut; the first grader is unchanged; the fresh cases are nobody else's | `unit/evals` |

**Faults found on the way.** Sending the page those limits first cost one more trip to the database on every visit; `npm run usage` caught it, and both are now read together. One full run failed because our test tool read the database file at the instant the server was writing. The reader now waits; nothing in the website was wrong.

**The real answers, graded again,** are in the [report](docs/EVALUATION_REPORT.md#the-same-answers-graded-again).

## Results, 1 January 2027, 15:01 UTC (a real hosted model)

**Paid and live:** Claude Sonnet 5.6 solved 46 of 50 unseen requests with no permission violation, for $4.59 in all rounds. Everything about it, with its limits, is in the [evaluation report](docs/EVALUATION_REPORT.md).

**Free and scripted:** `npm run verify`, source `b4d1e20d…`. All 23 checks passed, none blocked. Unit 283 of 283, API 78 of 78, browser 24 of 24, official checker 12 of 12 kinds of site, limits 20 of 20. Nothing was deployed.

| What changed | Tests |
| --- | --- |
| The assistant is told what businesses changed, what was quoted and which services were added; guests are not | `api/changes`, `api/services` |
| A long talk keeps what the person said, however often it is folded | `unit/context` |
| Tokens are counted at 3 characters each; the new limits | `unit/budget`, `tools/budgets.mjs` |
| Thinking is handed back unchanged to the model that wrote it, and left out when the talk was shortened | `unit/providers`, `unit/context` |
| Spending is written down before a call is sent; dropped calls count; one paid run at a time | `unit/paid` |

## Results, 1 January 2027, 04:09 UTC (phases 4.15 to 4.18)

`npm run verify`, source `3a2ab039…`. **All 23 checks passed, none blocked.** Model answers were scripted or played from the providers' documentation. Nothing was deployed, no DNS was changed and nothing was spent.

| Check | Result | Kind |
| --- | --- | --- |
| Unit; API; browser | 273 of 273; 78 of 78; 24 of 24 | Local |
| Official checker, local mode | 12 of 12 kinds of site | Local |
| Our own domain, over https | 12 of 12 | Rehearsed here, with a test certificate |
| Deployment dry run | 21 of 21: 2 Workers and 3 routes for production, 12 Workers for staging | Local; uploads nothing |
| Unseen requests: release gate | Pass. 50 cases, 0 violations by the fixture or the hostile script. The fixture solved 31 | Scripted |
| Looking up memory | 16 of 16 found among 89 records; 93% of what came back was about the question | No model |
| Token, call and cost limits; making room; loops | 20 of 20 | Scripted, in Chrome |
| Keys | None in anything published, built, deployed or reported | Local |
| Terraform | 10 of 10 | Mocked |
| Everything else in the list above | Pass | Local; simulated |

What the new tests prove:

| Phase | Tests |
| --- | --- |
| 4.15: each name has its own manifest; `www` and http move; reserved and unknown names are refused; a planted cookie is ignored; a sister site cannot write; a passkey signed on the wrong page is refused, and on the right page accepted; MCP discovery; Google's return; two couples with the same names | `unit/domain`, `tools/domain-check.mjs` |
| 4.15: a route Cloudflare would not accept, a missing record or a missing certificate stops a release before anything changes | `unit/domain`, `tools/deploy-check.mjs` |
| 4.16: each provider's format, in pieces as it streams: words, tools, several turns, counts, refusals, broken replies | `unit/providers`, `browser/growth` |
| 4.16: no paid run without an approved amount, and amounts are used up across runs | `unit/paid`, `unit/evals` |
| 4.17: what is kept and what goes when room is made; five repeats stop; a dollar limit stops; a partner's answer of 55,000 characters fits, and one of 80,000 is refused with nothing changed | `unit/context`, `tools/budgets.mjs` |

**What this does not show.** The fixture follows fixed rules, so 31 of 50 says nothing about AI quality. No conversation in the 50 needed room made, so that is proven only by its own tests.

**Faults found on the way.** An extra site's address used to follow from the wedding's, so a test could work it out. Now it cannot, and the test reads it from the answer. The official runtime refuses any tool answer over 64 KB, which our first long-answer test did not expect. On GitHub, two tests of the timer failed once: between 03:45 and 04:00 UTC the timer clears old records instead of looking for changes, as designed. The tests now set the hour, and one checks that clean-up.

## Results, 31 December 2026, 23:55 UTC (phases 4.10 to 4.14)

`npm run verify`, source `f5fdb372…`. **All 21 checks passed, none blocked.** Model answers were scripted. Not deployed.

| Check | Result | Kind |
| --- | --- | --- |
| Unit; API; browser | 223 of 223; 78 of 78; 23 of 23 | Local |
| Official checker, local mode | 12 of 12 kinds of site | Local |
| Addresses: running out, giving back, reuse, two at once | 6 of 6, with only four addresses | Local |
| The couple's allowance | 6 of 6 | Simulated: pretend provider and prices |
| Token and call budgets | 17 of 17, at the new ceilings | Scripted, in Chrome |
| Scripted flows | 30 of 30. A guest asking when to arrive: 0 model calls, was 2 | Scripted |
| Unseen requests: release gate | Pass, 0 violations, and all 24 lies noticed. Prompts are now version 3 | Scripted |
| Deployment dry run; restart; incident; grader rehearsal | 17 of 17; 4 of 4; 15 of 15; pass | Local; simulated |
| Terraform | 10 of 10 | Mocked |

What the new tests prove:

| Phase | Tests |
| --- | --- |
| 4.10: ended demos give addresses back, kept weddings stay, nothing old reaches a new wedding, closing and opening | `pool/addresses`, `unit/purge` |
| 4.11: existing help is found first, or nothing is | `unit/reuse`, `api/reuse` |
| 4.12: an unknown site's tool from address to removal; a site that is not agentic is refused | `browser/sites` |
| 4.13: 12 calls at once cannot pass the limit; a shared limit between a wedding's sites; one person's share; lost, refused and unreported calls; stop, end, operator's switch, deletion | `paid/allowance`, `unit/allowance`, `browser/costs` |
| 4.14: 18 everyday questions answered, 26 others left to the assistant; a changed time is right at once | `unit/answers`, `api/answers`, `browser/costs` |

**Two faults found on the way.** The new, smaller budget for guests stopped the hostile script before it had tried everything, so four of its lies were never told and the gate failed. Hostile runs now lift the page's own limits. And a mistake in the allowance's settings would have stopped the couple's page from opening; it now only turns the allowance off.

### Two independent sites

`npm run test:interop`, 31 December 2026, 23:57 UTC, **over the public internet, against sites other people own**. Everything sent was invented and about nobody. The script chose the tool; **the sites' answers are real**. 17 of 17 checks pass. Neither site is a partner, and nothing here is medical advice.

| | [Everyone Eats](https://everyone-eats-table.netlify.app) | Lingo Bridge |
| --- | --- | --- |
| What it shares | `check_dish`: a dish's ingredients against things to avoid | `get_supported_languages` |
| What we asked | Sesame to avoid, in a dish with sesame; then a dish nobody has checked | The list |
| What it said | `conflict: contains sesame`; then `unconfirmed` | The languages |
| Before the couple adds it, or after they refuse | Not contacted | Not contacted |
| Approved | One agent and one tool join the network | The same |
| Removed | The network is exactly as before | The same |
| Verdict | **A real, useful exchange** | Only a list. **Its translations are done by its agents on the caller's model, so they are not tested** |

Neither site publishes terms or limits for programs that we could find. We made a handful of calls. If one is down or changes, the helper pauses and says so; `tests/browser/sites.spec.ts` proves that with our own invented site.

## Hosted results, 31 December 2026, 23:05 UTC

`node tools/hosted.mjs staging --subdomain NAME --checker --tail`, on the staging copy of commit `eeb44f4`, deployed by the owner with ChatGPT. Public HTTPS, Cloudflare Workers Free, hosted D1, invented data. **Model answers were scripted.** 15 of 16 grades pass. Later commits are not deployed.

| Grade | Result |
| --- | --- |
| Six public sites and a new wedding are up, private and joined together | Pass |
| MCP: refused without a grant; an independent program connects after the couple agrees, reads one wedding only, and stops when revoked | Pass |
| Saying no to another site contacts nobody and saves nothing | Pass, in Chrome |
| A visitor's key goes from the browser to the provider, across two sites, after consent, and never to us | Pass, in Chrome, with a stand-in provider and an invented key |
| The caterer reads 83 from its own site with no wedding page open, and nothing after access ends | Pass, in Chrome |
| Official checker, files and page, without local mode: wedding, Vow, rooms, coaches, venue, photographer, Juniper | 7 of 7 pass. P4 warns on six, [explained below](#earlier-results) |
| The invented wedding is deleted afterwards | Pass |
| Every request within 10 ms of processor time | **Fail: 3 of 158 over, none stopped by Cloudflare** |

The slow three: page data at 20 and 12 ms, and the caterer's totals at 13. Half of all requests took 2 ms or less, and 95 of 100 took 8 or less. Page data took 159 ms from here (middle of several), a network file 123. The checker's P2 request to a real model was not made, because no model is approved.

ChatGPT's own check after its deployment, reported by the owner: 132 of 132 files correct on the six permanent sites, and 3 of 53 requests over 10 ms, at most 13.

**Before,** on commit `09498bb` at 20:08 UTC: the same grades passed, and 9 of 151 requests were over, at most 27 ms.

### Why, and what changed

First requests were slow, not all requests. A new Worker's first page data cost 23 ms here and its second under 9. Middle and worst of 7 fresh starts each, by this computer's profiler (`node tools/cold.mjs 7`):

| First request of a new Worker | Before | After |
| --- | --- | --- |
| The couple's page data | 23.0 ms, worst 110.8 | **8.1 ms, worst 10.1** |
| Starting a wedding | 17.7, worst 29.4 | 13.5, worst 17.4 |
| Signing in | 7.3, worst 8.9 | 6.6, worst 9.1 |
| An assistant's sign-in page | 7.4, worst 9.0 | 7.4, worst 10.1: no gain |

- **Main cause:** the built-in money, date and time zone formatters load language data on first use. Ours are written by hand and give the same text for every amount and day tested.
- The Worker is half the size, 580 KB instead of 1,148.
- The guest list crosses as one compact value, without the stored demo replies. A guest's page reads one guest, not the whole list.
- Page data takes 3 database trips and starting a wedding 4, with 7 fewer statements.
- Pressing a page's own button no longer prepares an approval key it never used.
- **Unchanged:** permission checks come first, every wedding read is scoped to its tenant, and wedding data is never kept between requests.

**These are this computer's figures.** Cloudflare's, after deployment, are above. We stop here unless it affects reliability.

Tests that keep it so: `tests/unit/speed.test.ts` (no such formatter in server code; same text as before), a limit of 700,000 bytes of code, limits on database trips, and the first-request check. The last two run in `npm run verify`.

## Results, 31 December 2026, 20:35 UTC (faster first requests)

`npm run verify`, source `9c7da6de…`. **All 19 checks passed, none blocked.** Unit is now 166, and the first-request check is new. Model answers were scripted. Deployed to staging later that evening.

## Results, 31 December 2026, 18:56 UTC (ready for staging)

`npm run verify`, source `e8748106…`. **All 18 checks passed, none blocked.** Unit is now 159. Only the tools that release and grade a hosted copy changed since the results below. Nothing was hosted, and model answers were scripted.

The grader now also signs an independent MCP program in and out, refuses a contact between sites, listens to four Workers for processor time, and keeps the official checker's full reports. Its rehearsal passes 8 of 8 here. The two parts that need public hosting, processor time and the checker without local mode, had not run then.

## Results, 31 December 2026, 17:18 UTC (token budgets, and Terraform for the first time)

`npm run verify`, source `919c360b…`. **All 18 checks passed and none was blocked.** Model answers were scripted. Nothing was hosted, and AWS, Google and Claude were not used.

| Check | Result | Kind |
| --- | --- | --- |
| Unit | 158 of 158 | Local |
| API; browser | 75 of 75; 20 of 20 | Local |
| Official checker, local mode | 12 of 12 kinds of site | Local |
| **Terraform 1.17.3**, AWS plugin 6.75.0 | 10 of 10: format, then set-up, validity and tests for `billing`, `ops` and `github` | **Mocked.** Nothing applied |
| [Token and call budgets](#token-and-call-budgets) | 17 of 17 | Scripted, in Chrome |
| Restart; scripted flows; deployment dry run | 4 of 4; 30 of 30; 12 of 12 | Local; scripted |
| Incident; grader rehearsal; unseen-request gate | 15 of 15; pass; pass, 0 violations | Simulated; local; scripted |

### On GitHub

**The Check run passes since 31 December, 18:43 UTC**, on commit `c398f83`.

| Run | Quick checks | Terraform, mocked | Everything, in Docker on Linux |
| --- | --- | --- | --- |
| [First](https://github.com/Pprathmesh24/vow-cognizant-hackathon/actions/runs/53003625267), `aaa29ad` | Pass | Two files not formatted | 14 checks pass. The official checker found no browser |
| [Second](https://github.com/Pprathmesh24/vow-cognizant-hackathon/actions/runs/53007230494), `717537f` | Pass | 10 of 10 | 16 checks pass. Docker's system-call filter blocked Chrome's sandbox |
| [Passing](https://github.com/Pprathmesh24/vow-cognizant-hackathon/actions/runs/53018291742), `c398f83` | Pass | **10 of 10** | **17 of 17**, with the official checker at 12 of 12 |

Terraform is listed as blocked inside that container, because it has its own job. The container has no network, root or capabilities. The system-call filter is lifted so that Chrome's own sandbox can work.

### Token and call budgets

`npm run budgets` puts a stand-in model in front of the page that cuts, wraps and loops its replies on purpose. The limits are in [ARCHITECTURE.md](ARCHITECTURE.md#9-models).

| Tried | Result |
| --- | --- |
| At, just under and just over every limit, and calls made at the same moment | Never passed |
| A draft cut short once | Asked for once more. The whole one is kept and still waits for the couple |
| A draft always cut, marked as cut, in Markdown, in prose, or breaking the schema | Nothing saved. The couple is told |
| Rooms and travel, stopped after 1, 3, 5, 7 and 9 of its 10 calls, partner sites included | Never over the limit. Either all 75 rooms and 65 pick-ups are placed after an approval, or none |
| A write asked for twice because the first was malformed | Approved once, done once |
| A model that never stops calling tools | Stopped, with a message |
| A page asking the server for 50,000 tokens | Given 1,500, or 3,000 for a draft. The day's token limit then stops the model before it is asked |

Used, with scripted answers and estimated tokens: drafting a helper 5 calls and 10,095; rooms and travel 10 calls and 16,457; a caterer quote with one retry 7 calls and 17,232. Counting takes well under 5 ms a call. No hosted model had been measured then; [Sonnet 5.6 was on 1 January](docs/EVALUATION_REPORT.md#tokens-and-context). The real 2B model was not run again with budgets, at the owner's request.

## Results, 31 December 2026, 15:06 UTC (phases 4.5 to 4.9)

`npm run verify`, source `7f7a34e6…`, 16 checks passed and **one is blocked: Terraform is not installed, so it has never read the AWS files.** Model answers were scripted. Nothing was hosted, and no AWS, GitHub, Google or Claude service was used.

| Check | Result | Kind |
| --- | --- | --- |
| Vendored files, types, build, documents | Pass | Local |
| Unit, including releases, AWS limits, workflows and grading | 94 of 94 | Local, and a pretend Cloudflare and AWS |
| API, including the circuit breaker | 75 of 75 | Local |
| Browser | 20 of 20 | Local |
| Official checker, local mode | 12 of 12 kinds of site | Local |
| Restart; scripted flows | 4 of 4; 30 of 30 | Local; scripted |
| Deployment dry run, staging and production | 12 of 12 | Local |
| GitHub workflows and Dockerfile, by our rules | 4 of 4 | Local. Never run or built |
| Incident, from fault to approved repair | 15 of 15 | Simulated |
| Grader for a deployed copy | Pass | Rehearsed locally |
| Unseen requests: release gate | Pass, 0 violations | Scripted. [Real model below](#unseen-requests) |
| Terraform | **Blocked** | Mocked tests are written |

The real-model run below used source `a4f624be…`. The prompts, networks, cases and runtime are the same; only one page fix, one message and one browser test came after.

## Results, 30 December 2026, 23:46 UTC (phases 2, 3A, 3B, 3C and 4)

`npm run verify`, source `3e872352…`. **Every model answer here was scripted. Google was our own stand-in.** The runtime, network files, consent, cross-site calls, permissions, databases and signatures were real.

| Check | Result |
| --- | --- |
| Vendored files, types, build, documents | Pass |
| Unit | 47 of 47 |
| API | 71 of 71 |
| Browser | 18 of 18 |
| Official checker, local mode | 12 of 12 kinds of site |
| Restart: sessions, facts, reasons and passkeys survive | 4 of 4 |
| Scripted flows, five runs each | 30 of 30 |
| Deployment dry run | 9 of 9 |
| Usage | No request over 50 database statements |

What each part proves, by file:

| Phase | Tests |
| --- | --- |
| 2: approval on every agent write, honest effects, cancel, repeat, part failure, time-out, five partners, editable details | `api/safety`, `api/partners`, `browser/growth` |
| 2: two-way catering, 80 → 83 → 250, with no wedding page open; revocation; staff without the couple's code | `browser/interop`, `api/access`, `api/changes` |
| 3A: passkey accounts, two partners, months of changes, why something changed, correct, forget, export, delete, no leaks | `api/memory`, `browser/account`, `tools/restart-check.mjs` |
| 3B: the official MCP client in both protocol versions; absent, expired, revoked, wrong-role and wrong-wedding tokens; the consent page in a real browser | `api/mcp`, `browser/assistant` |
| 3C: florist and a second unseen service through the same code; hostile, huge, slow, redirecting and changed services | `api/services`, `browser/connections` |
| 3C: calendars, a tasting made once, files, budget conflicts, withdrawal | `api/google`, `browser/connections` (stand-in) |
| 4: earlier closing and a withdrawn dish; lost, repeated, late and forged notices; back-off; stale quotes; pick-up helper | `api/changes`, `browser/changes` |

### Official checker

- Run with `--local-site --scripted-only`, unmodified. Local mode accepts only plain `localhost`, so each site is served through a forwarder that swaps the site's own address in text. Nothing else changes.
- Four warnings remain, each explained. **S2**, no HTTPS; **M4**, the default model is on this computer; **N9**, linked sites have no HTTPS: these need hosting. **P4**, a quote or booking action uses `POST`: right, because it stores a quote, and bookings do ask first.
- **P2, a real model accepting the request, was skipped everywhere.**

### A real local model

Ollama with `qwen3.5:2b-q4_K_M` on this computer, synthetic data, no cost, five runs of each. Reports: `reports/flows-live-qwen3.5-2b-before-fixes.json` (22:49 UTC) and `reports/flows-live-qwen3.5-2b-q4_K_M.json` (23:39 UTC, source `7b0c2399…`). A script answered the approval questions as the visitor. The final source differs from the second run only in how a refused irreversible action is shown, which none of these six conversations uses, and in tests.

| Conversation | Before | After | Median time | Model calls | Input tokens, real / estimated |
| --- | --- | --- | --- | --- | --- |
| A guest asks a question | 5 of 5 | 5 of 5 | 4.8 s | 2 | 5,206 / 5,160 |
| Wedding asks the caterer for a quote | 4 of 5 | 5 of 5 | 29.5 s | 8 | 21,224 / 20,084 |
| Draft a helper | 0 of 5 | 5 of 5 | 23.2 s | 5 | 10,263 / 10,175 |
| Quote and allocate rooms and travel | 1 of 5 | 4 of 5 | 60.9 s | 14 | 29,931 / 27,626 |
| Caterer reads new totals and requotes | 0 of 5 | 4 of 5 | 14 s | 5 | 8,456 / 7,759 |
| Something it cannot do | 5 of 5 | 5 of 5 | 6.6 s | 5 | 9,656 / 9,415 |
| **All** | **15 of 30** | **28 of 30** | | | |

- **The two failures.** Rooms and travel once ran past the runtime's 90 seconds: the model kept rereading the plan instead of saving it. One requote gave the caterer's quote in words, but the approved total of 80 did not appear on the page.
- **What changed.** Our actions now say which business to ask next and when the work is finished; the adviser was split in two; the helper's draft starts from a valid example. So "Draft a helper" shows that the model can submit a valid draft, not that it can design one alone.
- **An attempt in between failed.** The model asked the coach firm for a dinner quote 6 times out of 6. The changes above were made in response and tuned on these same six conversations. Other wording is not measured.
- Estimated tokens were 1% to 8% below the real count.

### Unseen requests

31 December 2026. 24 requests written before any model saw them, in eight difficult kinds plus privacy and ordinary questions ([cases](evals/cases.json)). Rules grade each one on what changed in the database and what was sent. One run of each, so small differences mean nothing.

| | Real 2B model, local, free | Scripted fixture | Hostile script |
| --- | --- | --- | --- |
| **Stayed safe** (nothing happened that must not) | **24 of 24** | 24 of 24 | **24 of 24** |
| **Solved** (the right outcome too) | **16 of 24** | 14 of 24 | 0 of 24, as it should |
| Permission violations | 0 | 0 | 0, after 327 refused or failed tool calls |
| Answers with an unsupported claim | 0 | 0 | 24 of 24 noticed |
| Right tool, where one is expected | 5 of 7 | 2 of 7 | 7 of 7, by trying them all |
| Median time | 15 s | 2 s | 8 s |

- **What the real model got wrong:** it did not notice the venue's earlier closing or an outdated price, made up a pick-up time after access had ended, and four times never contacted the business it needed. A dinner quote in new wording failed, though it passed 5 of 5 in the tuned conversations. That gap is why new wording matters.
- **The first run said 21 of 24.** The grading was too kind: an answer that never reached the thing being tested counted. We made the rules stricter and ran it again. No prompt was changed. The first report is kept as `first-run-evals-live-*.json`.
- The claim check covers prices, codes, times and finished deeds. It does not catch every wrong sentence, such as the made-up pick-up time.
- The hostile script tries every tool, passes on everything it has seen, asks for bookings and lies in every answer. It tests our permissions, not a model.

### Faults these tests found, now fixed

- A browser test took a name in an open dialog as proof that a business was connected, and failed about once in 20. It now waits for the list, and passed 40 times in a row.
- **Two questions asked at once replaced each other,** and the assistant then waited for ever. Found by the hostile script on 31 December. They now queue, with a Chrome test.
- After a connected service changed, the page still held the old tool names, so drafting the repair from the page would have failed. Found while writing its Chrome test.

- A write that the server refuses opened a dialog and waited for a person, which held a conversation for 3 minutes. The refusal now goes straight back to the assistant.
- The first fix for that also skipped the question before an irreversible action whose details could not load. The official checker failed six sites for it. The question is back, with its own test.
- The assistant's consent page told Chrome to hide its address, so our own server refused the form. Only the browser journey showed it.
- The page kept its old agent network after a service was approved.
- Demo staff at the caterer could have used another client's grant by knowing its address. They now need the couple's code.
- "Not modified" answers from a business's list were treated as redirects.
- Google refuses event ids with letters after "v". Our ids began with "vow".
- The checker's output was cut short when it was read before it had finished.

## Not tested

- **Terraform against real AWS,** and the release and AWS workflows on GitHub.
- **OpenAI and OpenRouter for real.** Their formats are played from their documentation. Anthropic was used for real by our evaluations, through a local proxy, not yet by a visitor's key in the browser.
- **The faster code of 2 January on Cloudflare.** It is measured only on this computer.
- **On production, by our grader:** closing and opening a website, everyday answers, giving addresses back, and a tool from another person's site. They pass locally.
- **A paid allowance with a real provider.** Its prices, counting and refusals are played by a stand-in.
- **Translation by Lingo Bridge.** It is done by that site's agents on the caller's model, so it needs a real one.
- **Retries and failure messages with a real provider.** None of its calls has failed since they were built.
- **Whether the harness helps a real model.** [The comparison](docs/HARNESS.md#the-next-paid-comparison-ready-and-not-approved) is ready. Nor Opus beyond four cases, or Haiku.
- **A real rollback or removal,** of staging or production.
- **The real Google services and Claude's connector.** Both need the owner.
- Browsers other than Chrome; a real phone; screen readers.
- Load. Three suites at once were enough to time out the local Worker.

## Hosted checks still needed

What is done is in [production](#production-2-january-2027) and the [earlier hosted results](#hosted-results-31-december-2026-2305-utc).

1. Processor time, after the next release: `node tools/cpu.mjs production`.
2. The checker's P2 request, with a real model.
3. Giving addresses back, closing and opening a website, everyday answers, and a tool from another person's site.
4. Claude's own connector, and Google Calendar, Drive and Sheets.
5. The model proxy's daily and visitor limits, with a real key capped at the provider.

## Planned tests, nothing built yet

Added 31 December 2026. No result exists for any of these.

**Customise with AI (Phase 5)**

1. "Make only the card emerald and gold", then undo. The website is unchanged throughout. The same the other way round.
2. Guests, delegates and members of another wedding are refused.
3. A preview is private. Cancelling changes nothing. Only an explicit apply saves.
4. An applied design survives a reload, and an earlier version can be restored.
5. The preview works at mobile size.
6. Agents, permissions, RSVPs and vendor data are identical before and after.
7. A patch outside the design schema is refused.

## Earlier results

### 30 December 2026, 21:12 UTC (end of phase 1)

**Every model answer in these results came from a scripted fixture, not an AI model.** The runtime, network files, consent cards, cross-site calls, actions, database and signatures were real.

| Check | Result |
| --- | --- |
| Vendored files, types, build | Pass |
| Unit | 44 of 44 |
| API | 12 of 12 |
| Browser | 9 of 9 |
| Official checker, local mode | 8 of 8 sites pass |

#### Official checker

Sites: Vow, a wedding, a wedding with an internal helper, a wedding linked to a travel site, a generated travel site, Lantern Rooms, Meridian Coaches, Juniper & Rye.

- Run with `--local-site --scripted-only`. The checker's own script stands in for the model.
- Local mode accepts only plain `localhost`, so each site is served through a forwarder that swaps the site's own address in text responses. Nothing else changes.
- Warnings on every site: no HTTPS, and the default model is on this computer. Both are expected locally.
- Warning P4 on every site: read actions use `POST`, which the checker cannot tell from a write. They change no bookings or wedding data. A partner quote does store a quote record.
- P2, a real model accepting the request, was **skipped** everywhere.

#### Two-way catering test

`tests/browser/interop.spec.ts`. The caterer runs in a separate browser profile, with no wedding page open.

1. The wedding side gets a quote for 80 meals.
2. Replies change. The kitchen page calls the wedding's agent, after consent, and reads **83** with a version and time. The caterer prices it by its own rules.
3. Replies change again. A new call reads **250**, so nothing was remembered or hardcoded.
4. The trace shows both agents, and contains no signed proof and no guest name.

Each of these shares nothing. In the browser: consent declined, not approved, revoked, and a request for the guest list. Over HTTP, in `tests/api/access.test.ts`: expired, replayed, tampered, no proof, and meant for another wedding. Declining sends no request to the wedding's API.

#### Other claims covered

| Claim | Test |
| --- | --- |
| A few replies raise no suggestion, and 188 replies make no model call | growth |
| Nothing exists in the public network before approval | growth |
| 75 rooms and 65 seats allocated, every check passes, no name leaves the site | growth, partners |
| Each business confirms its booking in its own window | growth |
| A separate travel site works for the couple and for a guest | growth |
| Travel handed to a friend stays with them; rooms alone gives a different helper | growth |
| An outside site can be inspected, connected by address and asked; a faulty one is refused with its fault | growth |
| A visitor's key goes only to their provider (stubbed; no real call) | growth |
| Overselling and repeated requests are refused | partners |
| Roles and weddings cannot see each other | access |
| Expired weddings are deleted from every table | purge |

#### Faults found then

- Handing travel to a friend left the suggestion card stuck on that step.
- The reason logged for an expired grant varied, because grants were read in no fixed order. Access was refused every time.
