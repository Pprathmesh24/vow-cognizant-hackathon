# Project state

Update this at the end of each phase and before a long session is compacted.

**Updated:** 2 January 2027, 16:55 UTC
**Phase:** [production and processor time](docs/BRIEF.md#production-and-processor-time-added-2-january-2027-evening) is done here; its faster code is not deployed. [Designing in words](docs/DESIGN_PLAN.md) is a plan waiting for review. Phase 5 has not started. Whether [the harness](docs/HARNESS.md) helps a real model is not measured.
**Production: live at <https://vowgenesis.com>** since 2 January, 15:28 UTC, on commit `ec054e3`, deployed for the owner with Codex. The record is `.release/production.json`, never committed; [this project's copy is the true one](docs/OPERATIONS.md#our-own-domain). **Do not create it again.** `main` is newer. The update plan is in `.private/plan-production.txt` and fits one source only: after any change to the code, verify and make it again.
**Staging:** live on commit `eeb44f4`, updated on 31 December by the owner with ChatGPT. **Do not deploy that again or recreate it.** Its record is in `.release/staging.json`, which is never committed. **The code on `main` is newer and is not deployed.**
**Production grades:** 18 of 19 pass, the official checker on 7 sites included. The one failure: 5 of 252 requests seen took over 10 ms of processor time; none was stopped. [Details](TESTING.md#production-2-january-2027).
**Repository:** [Pprathmesh24/vow-cognizant-hackathon](https://github.com/Pprathmesh24/vow-cognizant-hackathon), public. Push each verified milestone to `main` by [these steps](docs/OPERATIONS.md#publishing-to-github).
**Last full `npm run verify`:** 2 January 2027, 16:37 UTC, source `988bfac5…`. All 24 checks passed, none blocked. Model answers were scripted.
**Last run against outside sites:** 31 December, 23:57 UTC. 17 of 17, [two sites owned by others](TESTING.md#two-independent-sites).
**Baseline model: Claude Sonnet 5.6, for everything.** Round 2: 19 of 24 fresh cases and 52 of 60 repeated hard ones by the strict rules, no permission violation. Opus was better in two of four matched cases at 2.2 times the cost, and is not used. Two rounds cost $9.38. **The approval is withdrawn; no paid run is allowed now.** The record of spending is `.private/paid-runs.json`: keep it. The last local model run was on 31 December: 16 of 24.
**What works and what does not, honestly:** [docs/GENESIS_AUDIT.md](docs/GENESIS_AUDIT.md).
**Next runnable step:** after a yes to the exact plan, [release the faster code](docs/OPERATIONS.md#releasing-a-new-version), then `node tools/hosted.mjs production --checker --tail` and `node tools/cpu.mjs production`. After the owner's review, slice 1 of [the design plan](docs/DESIGN_PLAN.md#order-of-work). Compare the vendored files with the official repository again on 8 and 10 January.
**Ready, not approved:** [the comparison after the harness work](docs/HARNESS.md#the-next-paid-comparison-ready-and-not-approved), $1.45 to $2.90, with a ceiling of $3.50; [couples paying for guests](docs/OPERATIONS.md#letting-couples-pay-for-guests); [Claude's connector and Google](docs/OPERATIONS.md#hosted-claude-and-google-checks); [AWS alerts, then analysis](docs/OPERATIONS.md#switching-on-in-order).
**Planned, not built:** [designing a website and a card in words](docs/DESIGN_PLAN.md).
**Waiting for the owner:** a yes to the update of production; [five answers on the design plan](docs/DESIGN_PLAN.md#for-your-review); an amount for any more evaluation; whether to update staging too; AWS sign-in; Google credentials; a licence; the final name ([list](DECISIONS.md#pending-with-the-owner)).

The brief in force is [docs/BRIEF.md](docs/BRIEF.md).

## Run it

Needs Node 24 or later, and Google Chrome for the tests.

```bash
npm install && npm run setup && npm run build && npm run dev
```

Open <http://vow.localhost:8787>, enter two names and press "Make our website". The five businesses are at `lantern-rooms`, `meridian-coaches`, `fennimore-house` and `fox-and-fern`, each on `.localhost:8787`, and `juniper.localhost:8790`. All checks: `npm run verify`, with `npm run dev` stopped.

## Simulated

- The default assistant is a **scripted fixture**, labelled on screen. The runtime, networks, consent, cross-site calls, permissions and database are real
- Guests, businesses, prices and bookings are invented
- A couple paying for guests: a pretend provider with pretend prices, on this computer only

## Useful facts

- Real local runs use Ollama with `qwen3.5:2b`. **Ask the owner before starting one**
- Cloudflare: Workers Free. Production has 2 Workers and 2 databases, staging 12 and 2. The `workers.dev` name is in `.private/`; do not rename it. Wrangler is signed in with only the permissions a release needs, without billing
- Terraform and its plugins are project-local, in `.tools/`. Docker is not installed, so the image is built in CI
- Private notes are in `.private/`, which is never committed
- Tests start their own servers on ports 8443, 8444 (the domain rehearsal), 8787, 8790, 8792 (florist), 8798 (evaluation model, and the harness), 8799 (scripted model) and 8801 (Google stand-in). The allowance tests also use 8798

- `.env.local` holds the owner's provider keys, for evaluations only. The Anthropic one is set. `npm run eval:ready` says so without showing it. Never open that file

## Not yet known

- How models do with real people. Whether Sonnet does better now, and whether Opus is still better. Why words come late. Haiku is not measured
- Whether the Google and Claude connections work with the real services
- How much the faster code helps on Cloudflare
- Whether a real provider reports use in the way the couple's allowance expects
- Trademark status of the name was not checked
