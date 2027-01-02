# Vow

A wedding website that can add its own agents, with the couple's permission, when real planning needs appear. It is an entry for the Cognizant Open Agentic Web Challenge, built on **Genesis**, a reusable engine with no wedding code in it.

> **Status, 2 January 2027.** Live at **<https://vowgenesis.com>**, on Cloudflare's free plan, with invented data. The official checker passes over HTTPS. The default assistant is a scripted fixture, labelled on screen. Guests, businesses, prices and bookings are invented. "Vow" is a working name.

## What it does

- Each wedding gets a website with its own public agent network file (`*.network.json`) that follows the [official format](vendor/agentic-web/README.md). Agents run in the visitor's browser.
- Five independent businesses have their own agentic sites: hotel, coaches, venue, photographer and caterer. The wedding's agents call theirs, across origins, and theirs can call back later for fresh, permitted totals.
- When replies show a gap, such as guests who need rooms and transport, Vow proposes a helper with its data, cost and permissions. Nothing is added until the couple approves.
- A service nobody planned for can be connected by its MCP address, or by the address of another agentic website that shares a tool. A florist appears this way with no florist code in the application.
- Everyday questions, such as when to arrive, are answered from the couple's details with no model. A couple can also offer to pay for their guests' other questions, up to an amount. That is switched off until spending is approved.
- Vendor changes reach only the weddings they affect, with no page open and no model call.
- Couples can keep a wedding with passkeys, see what is remembered and why, and give an outside assistant read-only access that they can end.

**Rules decide prices, counts, availability and permissions. Models never do.** Writes need the couple's approval, checked on the server. A visitor's model key goes from their browser to the provider, never to us.

## Run it

Needs Node 24 or later. Tests also need Google Chrome.

```bash
npm install && npm run setup && npm run build && npm run dev
```

Open <http://vow.localhost:8787>, enter two names and press **Make our website**. No account or key is needed. [Ten-minute walkthrough](docs/evidence/README.md#check-it-in-ten-minutes).

```bash
npm run verify
```

This runs everything from empty databases, in about eleven minutes. Stop `npm run dev` first. Anything it cannot check on your computer is listed as blocked, not passed.

## How it fits together

```mermaid
flowchart LR
  B[Visitor's browser<br/>agents and consent] --> W[Vow Worker + D1<br/>weddings and four businesses]
  B --> J[Juniper Worker + D1<br/>independent caterer]
  J -. later, with permission .-> W
  W --> M[Outside MCP services<br/>added by the couple]
  C[Claude or another assistant] -. read-only MCP + OAuth .-> W
```

| Folder | Holds |
| --- | --- |
| `packages/genesis` | The engine: finds gaps, compiles networks, checks tools. No wedding code |
| `packages/vow` | Wedding rules, facts and businesses |
| `apps/edge`, `apps/shell` | The Cloudflare Worker and the page |
| `partners/juniper` | The caterer. Shares no code with the rest |
| `partners/florist` | A sample outside MCP service |
| `vendor/agentic-web` | The official runtime and checker, unmodified, with their licence |
| `evals`, `tests`, `tools` | Unseen requests, tests, and the scripts that run them |
| `infra` | Docker image and optional AWS files. Nothing is applied |

More: [architecture](ARCHITECTURE.md), [decisions](DECISIONS.md), [operations](docs/OPERATIONS.md), [evaluation report](docs/EVALUATION_REPORT.md), [costs](COST_ANALYSIS.md).

## What is proven, and what is not

| | State |
| --- | --- |
| Official checker, local mode | Passes for all 12 kinds of site |
| Official checker, over public HTTPS | Passes for the 7 kinds of site in production, with scripted answers |
| Unit, API and browser tests | Pass. [Dated results](TESTING.md) |
| Real 2B model, run locally, on 24 unseen requests | Did nothing it must not in 24. Solved 16. One run each |
| Real HTTPS: consent, a visitor's own key, sites calling each other, MCP access | [Pass in production](TESTING.md#production-2-january-2027) |
| Cloudflare's 10 ms of processor time a request | In a hard workload 34 of 681 requests seen took longer, at most 20 ms; none was stopped. A faster version waits for release |
| An agentic site owned by someone else | [One full exchange](TESTING.md#two-independent-sites) with a public site, invented data, run by hand |
| Growing its own network | Works, with [an honest list of what is missing](docs/GENESIS_AUDIT.md) |
| Claude Sonnet 5.6, our first baseline, on 50 difficult requests | No permission violation. Solved 46. One run each, on this computer, $4.59 in all. [Report](docs/EVALUATION_REPORT.md) |
| Claude, and Google Calendar, Drive and Sheets | Tested only against local stand-ins |
| Token, call and cost limits for each message | Tested with scripted replies and with Sonnet 5.6. Still experimental |
| Anthropic, OpenAI and OpenRouter | Anthropic works for real. The other two are tested only with their published formats |
| Our own domain, `vowgenesis.com` | [Live](ARCHITECTURE.md#15-where-it-is-deployed) since 2 January |
| A couple paying for guests | Tested with a pretend provider and pretend prices |
| AWS | Terraform files, tested against an imitation. Never applied |

Plan: [ROADMAP.md](ROADMAP.md). Current state: [PROJECT_STATE.md](PROJECT_STATE.md).

## Licences

`vendor/agentic-web` is under the Apache License 2.0; see [its licence](vendor/agentic-web/LICENSE). A licence for the rest has not been chosen yet.
