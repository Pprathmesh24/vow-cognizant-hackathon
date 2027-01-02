# Costs

**Spent so far: $9.38, all on model evaluations. Approved to spend: $0.** Everything defaults to free. Prices were read on 30 December 2026.

## Cost controls

- No paid model, plan, domain or service is switched on. Each needs the owner first
- Local model runs cost nothing and are reported apart from scripted ones
- Rules, not models, watch for changes: an unchanged or unrelated event costs no model call
- Everyday questions about the day are answered from the details, with no model call
- `npm run usage` compares measured use with the free allowances below, and fails if one request makes more than 50 database statements

## Hybrid operations (from 31 December 2026)

Target: **$0 actual charges.** Budgets on AWS only notify, and late; they do not cap anything. In London, one run costs $0.00002 as usual and $0.00005 at worst; a month at one run a day is at most $0.0015. Starting it 100 times a day by mistake would cost $0.11 a month. Metrics and alarms add $1.10 a month only if other projects already use the free amount. Sources, limits and alerts are in the [runbook](docs/OPERATIONS.md#costs).

- One message can use at most 30 model calls and 160,000 tokens, partner sites and retries included. At $0.50 for a million tokens that is $0.08. A visitor's own key also stops at $0.50 a message. A guest's message can use at most 12 calls and 40,000 tokens. The site's own model is also held to 1,500 calls and 3 million tokens a day when hosted, about $1.50 at that price, and it is switched off now
- GitHub's checks run free on a public repository
- Evaluations cost nothing here. A paid model runs only with a published price, an amount the owner approved, a dollar ceiling, a call ceiling and a key. The most each call could cost is set aside before it is sent, so the total cannot pass the ceiling
- **Model evaluations have cost $9.38,** all on 1 January 2027. [Round 2](docs/EVALUATION_ROUND_2.md): $3.55 for Sonnet 5.6 and $1.25 for Opus 5.6, from $15 the owner allowed. One Opus run of the same work cost 2.2 times as much as Sonnet's. [Round 1](docs/EVALUATION_REPORT.md): $4.59, all of it Claude Sonnet 5.6, from $5. This is our count at published prices, not the bill. The 50 cases cost $0.92 a run, a third of the $2.79 we expected, because repeated text was cheap and answers were short. Nothing more is approved. [The next comparison](docs/EVALUATION_ROUND_2.md#recommended-next) would cost about $1.30
- Cloudflare's page now gives 1,000 database statements a request on Free, not the 50 we planned for (read 31 December). Our checks keep the stricter 50

## Forecast, if the owner approves it

| Item | Expected | Ceiling |
| --- | --- | --- |
| Domain, one year | Bought by the owner on 1 January. The price was not told to us | paid |
| Cloudflare Workers, D1, static files | $0 | $5 (one paid month, only if limits bite) |
| Model use in development | $9.38 spent | $20 in two rounds, now closed |
| Default model during judging | ~$2 | $5, hard cap |
| **Total, without the domain** | **~$11.40** | **$30** |

## Measured model use

2 January 2027, five runs of each, **with the scripted fixture**. Tokens are estimated at 4 characters each. Real token counts, from a real local model, are in [TESTING.md](TESTING.md#a-real-local-model).

| Flow | Model calls | Input tokens (est.) | Consent questions |
| --- | --- | --- | --- |
| A guest asks when to arrive | **0** (was 2) | **0** (was 5,200) | 0 |
| Wedding asks the caterer for a quote | 6 | 17,800 | 2 |
| Draft a helper | 5 | 11,900 | 0, then the couple's own approval |
| Quote and allocate rooms and travel | **10** (was 20) | 21,500 | 3 |
| Caterer reads new totals and requotes | 5 | 8,400 | 2 |
| Something it cannot do | 2 | 6,700 | 0 |
| 188 replies arrive; a business changes something; scheduled checks | **0** | 0 | 0 |
| **All** | **28** | **66,300** | |

Reading grew by a fifth on 2 January, from 54,900, because [conditions and missing facts now travel](docs/HARNESS.md#before-and-after). Most of it is fixed text, which a provider keeps at a small part of the price.

| Model on OpenRouter | Input / output per million | All flows once, assuming 150 output tokens a call |
| --- | --- | --- |
| `qwen/qwen3.8-flash` | $0.15 / $0.47 | ~$0.012 |
| `google/gemini-2.5-flash-lite` | $0.10 / $0.40 | ~$0.008 |
| `deepseek/deepseek-v4.1-flash` | $0.05 / $0.24 | ~$0.004 |

At about a cent a journey, $5 covers about 450. Allow for a real model costing two or three times more.

The official examples default to `alibaba/qwen3.8-flash` on Otari. Otari's own prices were not found.

## If a couple pays for their guests

Off. It needs an approved amount and a key first ([settings](docs/OPERATIONS.md#letting-couples-pay-for-guests)). **Estimates from scripted runs and prices of 30 December, not measured.**

| | Calls | Tokens in / out | On `qwen/qwen3.8-flash` |
| --- | --- | --- | --- |
| "When should we arrive?" and the like | 0 | 0 | $0 |
| A usual question for the assistant | 2 | 5,500 / 300 | about $0.001, so $1 covers about 1,000 |
| The most one guest's message can cost | 12 | 40,000 in all | under $0.01 |

- Three limits hold at once: a person's share for the day, the couple's amount, and the operator's total for every wedding. All are checked before a call is sent.
- Deleting a wedding does not give back money already spent.
- **A provider's own spending cap is still needed.** Ours cannot see a price rise.

## Limits already built

- One fixed model; the caller cannot choose another
- 3,000 output tokens, 6,000 for a draft, and 200,000 characters per request
- Counters per visitor and for the whole site each day. Local values are 400 and 2,000 model calls
- At the limit, a normal chat reply asks for the visitor's own key
- No upstream set means no default model at all: the kill switch

**Before switching on a real model:** set about 150 calls per visitor and 1,500 a day (roughly $0.40 a day on Qwen), and a $5 hard cap on the provider key with auto top-up off.

## Measured use of the free allowance

`npm run usage`, 31 December 2026, 23:36 UTC, on this computer with the scripted fixture. Rows are the local database's own counts. The full table is in `reports/usage.json`.

| Action | Requests | Database statements | Rows read | Rows written |
| --- | --- | --- | --- | --- |
| Start a wedding with 268 invented guests | 2 | 17 | 575 | 609 |
| 188 replies arrive | 1 | 5 | 463 | 192 |
| A guest opens an invitation and replies | 3 | 23 | 65 | 13 |
| The couple opens their website | 10 | 62 | 472 | 0 |
| A conversation that gets a caterer's quote | 13 | 126 | 1,107 | 33 |
| A business changes its hours | 2 | 12 | 308 | 8 |
| **One whole judge's visit** | **31** | | **2,990** | **855** |
| Scheduled round, nothing due | 1 | 7 | 25 | 0 |
| Scheduled round, one change touching six weddings | 2 | 41 | 1,068 | 20 |
| Scheduled round, four ended demos given back | 1 | 44 | 3,216 | 1,233 |

| Free limit, per day | Allowance | Whole visits that fit |
| --- | --- | --- |
| Worker requests | 100,000 | about 3,200 |
| D1 rows read | 5,000,000 | about 1,700 |
| **D1 rows written** | 100,000 | **about 115, or about 85 counting their deletion later. This is the first limit to be reached** |

- **Writes are the ceiling.** Most come from the invented guest list. If judging needs more than about 100 new weddings a day, a smaller guest list or one $5 month solves it.
- **Processor time.** The free plan allows 10 ms a request. In production on 2 January, under a hard workload with 250 guests and six visits at once, 34 of 681 requests seen took longer, at most 20 ms, and Cloudflare stopped none. A change that saves one database trip is built and [measured here](TESTING.md#processor-time-before-and-after), and waits for release. If requests are ever stopped, the paid plan is $5 a month.
- On this computer: about 9 ms for the couple's page and 6 for a guest's, within the profiler's own variation. Most of that is the local database connector.
- Storage: weddings are small and demos are deleted after 21 days. The free limit is 500 MB.
- Scheduled triggers: 4 of 5, one of them for staging. Workers: 14 of 100 with staging and production together, now that production uses one domain. Routes: 3 of 1,000.
- Watching businesses makes **no model calls**, whether or not anything changed.

**Likely monthly cost if hosted as designed: $0** with visitors' own keys or no default model, about $0.02 for each question to the assistant with Sonnet 5.6, and about $0.12 for adding a rooms and travel helper and planning with it, if the owner ever switches on a default model, and $5 more only if a limit above bites.

Sources: Cloudflare [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [D1 limits](https://developers.cloudflare.com/d1/platform/limits/).

## Needs your approval first

Any [paid evaluation](docs/OPERATIONS.md#paid-evaluations-in-three-stages), model credit, switching on the couple's allowance, any paid plan, any public deployment.
