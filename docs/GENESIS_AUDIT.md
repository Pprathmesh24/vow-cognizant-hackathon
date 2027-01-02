# Genesis audit

31 December 2026, phase 4.11, with rows for providers and context added on 1 January 2027. What the engine and the site on top of it really do, where the code is, and what proves it. Results are dated in [TESTING.md](../TESTING.md).

**Words:** *tested* (works, with a test that fails if it stops), *unverified* (built, but not tried against the real thing), *partial*, *missing*, *simulated*. Every model answer in the tests is scripted unless a row says otherwise.

## The matrix

| Capability | State | Code | Proof | What is not there |
| --- | --- | --- | --- | --- |
| Instant wedding website | **Tested** | [platform.ts](../apps/edge/src/platform.ts) `startWedding`, [addresses.ts](../apps/edge/src/addresses.ts) | `pool/addresses`, `browser/growth`; hosted in production | The guest list and first story are invented demo data |
| Agents generated as JSON | **Tested** | [compiler.ts](../packages/genesis/src/compiler.ts) `compileSite`, `checkCompiled`; [blueprint.ts](../packages/genesis/src/blueprint.ts) | `unit/genesis`, official checker on 12 kinds of site | Agents are chosen and described by a draft. Their safety rules are fixed text |
| Network created and changed | **Tested** | [wedding.ts](../apps/edge/src/wedding.ts) `propose`, `approveProposal`, `compile` | `api/access`, `browser/growth` | The network is compiled from records on each request. There is no list of old versions to browse |
| Noticing a need | **Partial** | [growth.ts](../packages/genesis/src/growth.ts), [expansion.ts](../packages/vow/src/expansion.ts) | `unit/genesis`, `browser/growth` | **Only rooms and travel are noticed automatically.** Everything else starts with the couple asking or adding a service |
| Finding what can already help | **Tested** | [reuse.ts](../packages/genesis/src/reuse.ts) `whatFits`, [edge reuse.ts](../apps/edge/src/reuse.ts) `findHelp` | `unit/reuse`, `api/reuse` | It matches words |
| Reusing existing partners first | **Tested** | [growth.ts](../packages/genesis/src/growth.ts): nothing, ordinary software, existing agent, then a new helper | `unit/genesis`, `browser/growth` | |
| Tools bound at run time | **Tested** | [tools.ts](../packages/genesis/src/tools.ts) `readContract`, `toolNames`; [services.ts](../apps/edge/src/services.ts) | `api/services`, `browser/connections`, `browser/sites` | MCP services that need a sign-in are refused |
| Screens built from a schema | **Tested** | [tools.ts](../packages/genesis/src/tools.ts) `formFields`, [connections.tsx](../apps/shell/src/connections.tsx) | `browser/connections`, `browser/sites` | Forms and readable answers. No charts or custom layouts |
| Growth only with permission | **Tested** | [blueprint.ts](../packages/genesis/src/blueprint.ts) `blueprintHash`, [services.ts](../apps/edge/src/services.ts) `approveService` | `api/access`, `api/services`: exact version, once, stale drafts refused | |
| Another website, when useful | **Tested** for rooms and travel | [sites.ts](../packages/vow/src/sites.ts) `serviceSite`, [wedding.ts](../apps/edge/src/wedding.ts) `activateSite` | `browser/growth`, `api/access` | A helper for an outside service always stays inside the wedding site. Only the couple may use one, so a second site would have no visitors ([decision 65](../DECISIONS.md)) |
| Outside agents: MCP | **Tested**, stand-ins | [mcpclient.ts](../apps/edge/src/mcpclient.ts), [net.ts](../apps/edge/src/net.ts) | `api/services`, `api/breaker` | No MCP service owned by someone else has been tried |
| Outside agents: other people's agentic sites | **Tested against two real sites** | [visit.ts](../apps/shell/src/visit.ts), [tools.ts](../packages/genesis/src/tools.ts) `sharedActions` | `browser/sites`; [`npm run test:interop`](../TESTING.md#two-independent-sites) | One is a full round trip. The other shares only a list; its translations need a real model |
| Calls in both directions | **Tested**, hosted too | [keys.ts](../apps/edge/src/keys.ts), [worker.mjs](../partners/juniper/src/worker.mjs) | `browser/interop`: 80, 83, 250; `api/access` | Juniper is ours, though it shares no code. No outside site has called us |
| Memory that lasts | **Tested** | [memory.ts](../apps/edge/src/memory.ts), [details.ts](../apps/edge/src/details.ts) | `api/memory`, `tools/restart-check.mjs` | Months are simulated by the clock |
| Different model providers | **Tested**: Anthropic for real, the others with their published formats | [providers.ts](../packages/genesis/src/providers.ts) | `unit/providers`, `browser/growth` | OpenAI and OpenRouter have not been called for real |
| Long conversations | **Tested**, with Sonnet 5.6 too | [context.ts](../packages/genesis/src/context.ts), [budget.ts](../packages/genesis/src/budget.ts) | `unit/context`, `tools/budgets.mjs` | Long messages are not kept word for word once old. Records are looked up by shared words, not meaning |
| Work handed on without losing its conditions | **Tested**, with scripts | [handover.ts](../packages/genesis/src/handover.ts), [budget.ts](../packages/genesis/src/budget.ts) | `unit/handover`, `browser/harness`, `npm run harness`: 18 of 18, before 0 | [Not measured with a real model](HARNESS.md#proven-and-only-hoped). In very long messages it knows English only |
| Saying truly what is finished | **Tested** | [outcome.ts](../packages/genesis/src/outcome.ts) | `unit/handover`, `api/standing`, `browser/harness` | It reads records and receipts. What a partner does after a booking is not seen |
| Permissions with an end | **Tested** | [passes.ts](../apps/edge/src/passes.ts), [oauth.ts](../apps/edge/src/oauth.ts), grants in [wedding.ts](../apps/edge/src/wedding.ts) | `api/changes`, `api/mcp`, `api/access` | |
| Taking permission back | **Tested**, hosted too | The same files; checked on every call | `api/mcp`, `api/access`, `browser/interop` | |
| Noticing outside change | **Tested** | [watch.ts](../apps/edge/src/watch.ts), [notices.ts](../apps/edge/src/notices.ts), `contractChanges` | `api/changes`, `api/breaker` | A site's shared tools are read again when used, not on a timer |
| Going back | **Tested** as removal | [services.ts](../apps/edge/src/services.ts) `removeService`, [wedding.ts](../apps/edge/src/wedding.ts) `removeHelper` | `browser/connections`, `browser/sites`, interop: the network is the same as before, byte for byte | No "restore Tuesday's version". Bookings made meanwhile stay, on purpose |
| Changing the website in plain words | **Missing** | Details can be edited by form. Three fixed looks | | Planned: [website design](../ARCHITECTURE.md#18-planned-describing-a-website-in-words) |

### Simulated or fixed on purpose

- The assistant in every default run is a script, labelled on screen. Real models: [Claude Sonnet 5.6](EVALUATION_REPORT.md), and before it [a small local one](../TESTING.md#a-real-local-model).
- The five businesses, their prices and bookings are invented. Their rules, stock and signatures are real code.
- Google runs against our own stand-in.
- Nothing in `packages/genesis` knows about weddings, flowers, dishes or languages. A test fails if a wedding word appears there.

## One expansion, from start to finish

`browser/sites` adds a site this code has never seen, "Bright Hire", with a tool called `estimate_power_draw`.

| Step | What is seen |
| --- | --- |
| Before | `wedding_coordinator` has 15 of its own tools and helpers, and four linked businesses |
| Read | After consent, the page reads the site's manifest and shared tools. Anything that changes something is refused |
| Draft | One agent, one tool, and the reason. Server rules check it |
| Approve | The couple approves that exact version. A changed tool cancels the approval |
| After | Two entries more: the agent `service_…_helper` and its tool `website_ext_…_estimate_power_draw`. The coordinator gains one link |
| Use | The couple sees what will be sent, each time. The answer is labelled as outside information |
| Change | The site renames its tool. The helper pauses, and the likely replacement is shown |
| Remove | The network is the same as before |

Both networks are saved by the tests in `reports/networks/`. Nothing is deployed and no code is generated at any step.

## Rules it keeps

1. Look for an existing agent first. Suggest nothing when nothing is needed.
2. The couple can say no, later, or "we have this in hand", and is not asked again.
3. A separate site is offered only when it would have its own visitors.
4. A draft is data. It cannot hold code, links, secrets or instructions.
5. Text from outside is information, never an instruction.

## What to do next, by value

1. [A small paid comparison](HARNESS.md#the-next-paid-comparison-ready-and-not-approved), to see whether the new handovers help a real model.
2. Changing the design in plain words (Phase 5).
3. Outside MCP services that need a sign-in.
4. More needs noticed by rules, once real couples show which.
