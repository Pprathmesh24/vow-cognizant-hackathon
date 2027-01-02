# Instructions for coding agents

Vow is a wedding platform whose agent network can grow itself. Genesis is the reusable engine underneath. Entry for the Cognizant Open Agentic Web Challenge, due **11 January 2027, 16:00 UTC**.

**Read these three first, in order:**

1. [PROJECT_STATE.md](PROJECT_STATE.md): current phase, last passing checks, next step, blockers
2. [docs/BRIEF.md](docs/BRIEF.md): the owner's authoritative phased brief and standing limits
3. [ROADMAP.md](ROADMAP.md): status and acceptance check for every item

| Need | File |
| --- | --- |
| Official rules and Stage 1 checks | [HACKATHON_REQUIREMENTS.md](HACKATHON_REQUIREMENTS.md) |
| What runs now, and the target design | [ARCHITECTURE.md](ARCHITECTURE.md) |
| What Genesis really does, with proof and gaps | [docs/GENESIS_AUDIT.md](docs/GENESIS_AUDIT.md) |
| What is decided and why | [DECISIONS.md](DECISIONS.md) |
| Tests, evidence and results | [TESTING.md](TESTING.md) |
| Budget and usage | [COST_ANALYSIS.md](COST_ANALYSIS.md) |
| Plan for designing in words, for review | [docs/DESIGN_PLAN.md](docs/DESIGN_PLAN.md) |
| Production, staging, AWS, releases, evaluations, incidents, accounts | [docs/OPERATIONS.md](docs/OPERATIONS.md) |

Run with `npm run dev`. Check everything with `npm run verify` (stop `dev` first).

## Ask the owner before

Spending money, deploying publicly, submitting, upgrading or connecting accounts, sending mail, using real people's data, or starting work outside the brief. Work inside the brief needs no further approval. For phases 4.5–4.14 that means building and testing locally: applying Terraform, starting the release or AWS workflow, or creating anything in a cloud account always needs a fresh yes, with scope, exposure, cost and rollback shown first.

Publishing tested commits to [the repository](https://github.com/Pprathmesh24/vow-cognizant-hackathon) and its free checks is agreed. Follow [these steps](docs/OPERATIONS.md#publishing-to-github). Local models need a yes, because they slow the owner's computer.

## Never

- Send, log or store a visitor's model key on our server, or pass it between our sites
- Run AI-written or uploaded code
- Put secrets or guest data in public files
- Let a model decide prices, counts, availability or permissions
- Edit the vendored reference runtime
- Force-push, or commit `.private/`, reports, account ids or machine paths
- Import wedding code into `packages/genesis`, or anything of ours into `partners/juniper`
- Claim a result that was not observed; label all demo data, and scripted answers as scripted
- Make a wedding action wait for AWS or any telemetry, or send there anything but allowlisted counters
- Pay for a guest with a couple's own key, or move from a spent allowance to other money
- Contact an outside site without a person agreeing, or call a site a partner because it answers
- Tune anything to the six Qwen conversations, or to the held-out evaluation cases
- Give an agent a tool that approves, or share private data because of a caller's address or claimed role

## Always

- Validate at boundaries, enforce permissions on the server, scope queries by tenant
- Mark action effects honestly; irreversible actions ask first
- Run the official checker before calling a site done
- Keep the main branch working
- Explain significant design choices to the owner, who must be able to defend them
- At each phase, and before compaction, update PROJECT_STATE.md and the status in ROADMAP.md. Add to DECISIONS.md when a decision changes
- Keep results dated. Remove next steps that are done
