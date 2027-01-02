# Vow and Genesis: architecture

**Part A is what runs now**, locally, against local stand-ins where an outside service is needed. **Part B is what is not built or not proven yet.** When something in Part B works, move it to Part A. Reasons are in [DECISIONS.md](DECISIONS.md), evidence in [TESTING.md](TESTING.md).

# Part A: what the code does now (2 January 2027)

## 1. The idea in one paragraph

An agentic site is data (a manifest, a network file) plus a fixed browser runtime, so a network can grow by writing a validated record. Fixed rules notice an unmet need. If the couple chooses to explore it, an agent drafts a **blueprint**. The server checks and corrects it, the couple approves that exact version, and it becomes a module in their site or a new site of its own. Every site can call, and be called by, others through the official peer protocol.

## 2. Limits that shape the design

| Limit | Consequence |
| --- | --- |
| Agents run only while a page is open | No background agents, and we claim none. A caterer's page asks when someone presses a button |
| A partner's agents run in the **caller's** browser, on the caller's model | Prices, stock and permissions sit behind the partner's own server |
| 4 partner calls per message, 1 per partner, 24 agent calls, 90 s | One helper asks hotels and coaches once each |
| Browser storage is per origin | A visitor's key does not follow them between sites, and we never pass it |
| A cross-site write opens the partner's own window | Each business confirms its own booking |
| The bridge sends no cookies | A partner must prove itself another way (section 6) |

## 3. System

```mermaid
flowchart TB
  subgraph Edge["Worker vow, with its own D1. Many addresses"]
    V[Vow: opening and accounts]
    W[Wedding site]
    T[Generated travel site]
    P[Rooms, coaches, venue, photography]
  end
  J["Juniper & Rye, caterer<br/>separate Worker and D1, no shared code"]
  X[Any outside agentic site]
  A[Outside assistant] -->|MCP, OAuth, read-only| W
  W -->|MCP, through one guarded gateway| M[Service the couple added]
  W -->|a person's click| G[Google Calendar, Drive, Sheets]
  W <-->|quotes, and fresh totals| J
  W --> P & T & X
  W -->|one shared tool, in its own frame, asked each time| X
  T --> P & W
  J -. signed change notice .-> W
  P -. signed change notice .-> W
```

Plain arrows between sites are peer calls. They happen in the visitor's browser, after a consent card. Labelled MCP, Google and dotted arrows go from server to server. The Worker serves files, stores data and enforces rules. It does not run or coordinate agents.

```text
packages/genesis/     growth rules, blueprint, policy, compiler, signatures. No wedding terms
packages/vow/         wedding rules, hotel and coach pricing, planning, demo data
apps/edge/            Worker: routing, permissions, model proxy, database
apps/shell/           React interface for every site the Worker serves
partners/juniper/     the independent caterer, with its own Worker and database
partners/florist/     an optional MCP-only florist, used to prove that unknown services can be added
vendor/agentic-web/   official runtime and checker, unmodified, with checksums
tools/                build, local stack, scripted fixture, Google stand-in, checker, measurements
```

Stack: TypeScript, Zod, Cloudflare Worker and D1, React and Vite, Vitest and Playwright. Juniper & Rye is plain JavaScript with no dependencies.

## 4. Growing

**Notice.** Rules count replies. A need is raised at 10 people. No model is involved.

**Choose the smallest response.** Each step needs a reason the one before is not enough.

| Response | When |
| --- | --- |
| Nothing | Settled, or too few people |
| Ordinary software | Counting and record keeping |
| The existing agent | One business can meet it |
| A new helper | Several businesses, with answers that affect each other |

**Ask.** The couple can explore, be reminded later, say it is arranged or managed elsewhere, hand it to someone, or dismiss it. The choice is kept, so the same suggestion does not return, and it can be switched back on. Someone who is handling a need keeps control of it.

**Place.** One question: "Would you prefer to manage this within your wedding website or create a separate dedicated website?" We recommend one and say why.

**Draft, check, approve.**

```mermaid
sequenceDiagram
  actor Couple
  participant B as Wedding page
  participant S as Server
  participant N as New site
  Couple->>B: Explore options, then where it should live
  B->>S: Adviser agent reads the brief (counts only)
  B->>S: Drafts a blueprint
  S->>S: Check shape, policy and text. Replace every number with the real one
  S-->>Couple: Draft, reasons, limits, corrections
  Couple->>S: Approve this version (SHA-256)
  alt Inside the wedding website
    S->>S: Add agents and actions to the network
  else Separate website
    S->>N: Staged at its own address
    B->>N: Load it across origins with the official runtime
    B->>S: Loaded. Server re-checks the files, then links it
  end
```

**Look first.** Before anything new is suggested, the coordinator checks what the wedding already has: its own agents, connected businesses, generated sites and added services (`find_help`, on `whatFits` in Genesis). It says so when a need is already settled.

If data changed after the draft, or the version differs, approval is refused. Without a model, a rule-built draft is offered and labelled as such.

## 5. The blueprint

The only thing AI writes when growing. It holds a title, purpose, agents with one duty each, chosen capabilities, partners and a reason. It cannot hold code, HTML, links, credentials or instructions.

Limits: only listed capabilities and connected partners; no loops or unreachable agents; required capabilities must be present; at most 6 generated sites, 3 levels deep. Counts, times and budgets written by the model are replaced with the server's.

**Is it just a template?** The behaviours are tested components. The agents, duties, capabilities, partners and limits come from the couple's situation. Rooms alone gives a different network from rooms with travel, and a few guests give none. Both are tests.

## 6. Being called by another site

Vow, every wedding and every generated site publish a manifest, network file and action bridge that any site can read. A wedding's address for other agents looks like `https://<wedding>/wedding`, and the page has a button to copy it.

Public files hold no guest data, and anyone may ask the public questions. Meal totals need approval:

```mermaid
sequenceDiagram
  actor Staff as Caterer's staff
  participant K as Caterer's page
  participant KS as Caterer's server
  participant A as Wedding agent (runs in the caterer's page)
  participant WS as Wedding server
  Staff->>K: Get latest numbers
  K->>KS: Signed-in staff ask for a proof for this client
  KS-->>K: Signed statement: who, for which wedding, 5 minutes at most, once
  K->>Staff: Consent card
  Staff->>K: Contact them
  K->>A: Request, with the proof as private data
  A->>WS: get_meal_totals
  WS->>WS: Check signature, wedding, expiry, grant, scope, first use
  WS-->>A: Total, count per menu, version, time
  A-->>K: Totals returned as private data
  K->>KS: Reprice by the caterer's own rules
```

- The couple's browser fetches the caterer's public key when connecting, and it is pinned. Access is a separate choice: one wedding, one scope, read-only, 30 days, ended at any time.
- The proof travels in the official `sly_data` channel, so no model sees it and traces show only its name. **The proof format is ours, not part of the specification.** Another builder would have to follow it to read totals; public questions need nothing.
- No write is offered to partners at all.
- A signed proof is a bearer credential for up to five minutes. It works once, for one wedding.
- It must also carry the code the couple gave that business. Knowing a wedding's address is not enough.

Quotes come back the other way as signed receipts. The wedding server checks the signature and that the quote matches what it asked for before saving. If the plan later changes, quotes that no longer fit are flagged.

## 7. Connecting any outside site

The couple pastes an address. Their browser loads the site with the official runtime, shows its agents and actions, and names any fault. Its scripts never run in our page: its actions run in a frame on its own address. After "Connect" it joins the wedding's network, and each contact asks first.

## 8. Data and permissions

Every wedding row carries a tenant, and the data layer adds the tenant to each query. A demo is a private seeded copy that lasts 21 days. A couple can keep it: they create an account with a passkey, and it then stays until they delete it.

| Who | How they prove it | What they reach |
| --- | --- | --- |
| Public | Nothing | Story, schedule, venue |
| Partner in a couple | Demo link, or passkey and a session for that wedding | Everything there. Only they approve |
| Guest | Personal invitation link | Own reply, room and trip |
| Friend with a task | One-use link | That task |
| Pick-up helper | One-use link with an end time, looked up on every call | Times, places, vehicles and counts of the pick-ups they were given |
| Business | Signed proof, the couple's code, and a live grant | Approved meal totals |
| Outside assistant | OAuth token for that wedding | Granted scopes, read-only |
| Any model | Nothing | Can ask. Can never approve |

### The life of a website

| State | What visitors see | What happens to the data | The address |
| --- | --- | --- | --- |
| Open | Everything their role allows | | In use |
| Closed for a while | "Closed for now". Files, MCP and calls from others stop too | Kept. The couple can open it again at once | Kept |
| Demo past 21 days | Nothing | Deleted, every table | Given back |
| Deleted by the couple | Nothing | Deleted, every table | Given back |

- Every 15 minutes the timer gives back at most four ended demos, unless that round was needed for changes at businesses. Starting a wedding when no address is free gives back ended ones first.
- **A kept wedding is never cleaned up**, whatever its dates say. Only its owner can delete it.
- Doing it twice, or while a new wedding takes the same address, does no harm: each wedding has its own identity, and an address is only a pointer to it.
- A new wedding at a used address inherits nothing. Old cookies, invitations, grants, tokens and business codes belong to the old identity and are refused. The caterer keeps clients apart by their code, not by address.

- The server re-checks role, tenant, arguments and state on every action. The model has no authority.
- Entry links carry a one-time token in the part of the address browsers do not send. It becomes a cookie for that site only.
- Bookings are safe to repeat, and a database trigger refuses to oversell. Money is in whole pence.
- Guest notes never reach the adviser, which sees counts only.

## 9. Models

| Mode | What happens |
| --- | --- |
| Visitor's key | Straight from the browser to their provider. Never sent to our server or another site |
| **The details themselves** | Everyday questions: date, times, venue, address, dress code, the plan for the day. No model at all |
| The couple's allowance | The couple pays for chosen people, up to an amount. **Off everywhere except practice on this computer** |
| Site's default | Our proxy: one fixed model, capped output and daily limits. **Locally this is a scripted fixture, labelled on screen** |
| None | Replies, planning, approval, sharing and rule-built drafts still work. Partner quotes need an assistant |

### Providers

[providers.ts](packages/genesis/src/providers.ts) translates one call and its reply. Agents and the official runtime keep speaking the chat-completions format, so neither changed.

| Provider | Spoken to through | Why |
| --- | --- | --- |
| Anthropic | Messages | Its compatible address is not meant for production and cannot reuse text it has read before |
| OpenAI | Responses, with storing turned off | Its newest models take tools only there |
| OpenRouter | Chat completions | Its own format. We tell it never to move to another supplier, and not to pay above the published price |
| Any other address | Chat completions, untouched | Typed by hand, as before |

| | Visitor's key, in the browser | Couple's allowance, on our server | Our evaluations |
| --- | --- | --- | --- |
| Words as they are written, tools, several turns | Yes | Yes | Yes, in stage A |
| Drafts of agents, as the input of one tool | Yes | Yes | Yes |
| Answers held to a schema by the provider | Not used | Not used | Stage A only |
| Cheaper repeated text | Yes | Yes, and priced | Yes, and priced |
| Where the key is | That browser | A server secret, not set | `.env.local`, read only by the evaluation tools |

- **Anthropic has been used for real, by our evaluations only, with Claude Sonnet 5.6, our first baseline. OpenAI and OpenRouter are tested only with their published formats.** All of them run behind the unmodified runtime. A browser check without a key showed that all three accept calls from web pages.
- Anthropic and OpenAI advise keeping keys out of browsers. The settings say so and suggest a low spending limit.
- A key that looks like another provider's is refused before it is saved or sent.
- A reply that breaks off is never used, and no second provider is tried.
- Juniper's own page shares no code with us, so there Anthropic is reached through its compatible address.

### Budgets and context

Every message has one budget. Its helpers, retries and partner sites' agents all draw on it, because partner agents run in the same browser on the same model. [budget.ts](packages/genesis/src/budget.ts) counts; no model is asked.

| Kind of call | Reading | Reply | Calls |
| --- | --- | --- | --- |
| Talking to the couple | 24,000 tokens | 3,000 | 12 |
| Our own helpers | 12,000 | 3,000 | 14 |
| Partner sites' agents | 10,000 | 1,500 | 14 |
| Drafting an agent or site | 16,000 | 6,000 | 6 |
| **Whole message** | | **160,000 in all** | **30** |
| A guest's or stranger's message | 12,000 | 500 | **12, and 40,000 in all** |
| The same, when the couple pays | **6,000** | 500 | 12, and 40,000 in all |
| A visitor's own key, when the price is known | | **$0.50 in all** | |

- **Experimental.** Only what is used is paid for. The numbers come from the owner's proposals, then from [measuring Sonnet 5.6](docs/EVALUATION_REPORT.md#tokens-and-context). Only the couple's 12,000 was too small. `MODEL_BUDGETS` changes them; a wrong setting is refused. All proposed ceilings, and which are in use, are in [tasks.ts](packages/vow/src/tasks.ts).
- Room is set aside before each call, so calls made together cannot pass a limit together. The provider's own counts replace our estimates when it reports them.
- **The same agent asking the same tool the same thing five times is stopped.**
- A tool call that was cut short or is not one JSON object never runs. It is asked for once more, then the message stops with our own words.
- **A draft is only ever the arguments of one named tool, as JSON.** The server then checks the schema and rules, and the couple approves.
- Running out cannot skip an approval: approvals are checked on the server, and each write happens whole or not at all.
- The page enforces the message budget, so someone who changes the page spends only their own key. For the site's own model the servers also limit each reply, each visitor's calls, and calls and tokens per day.

**Which differences are meant:**

| Difference | Why |
| --- | --- |
| A guest reads less than the couple | A guest asks short questions. The most a real guest's call read was 4,573 |
| 6,000 when the couple pays, 12,000 with one's own key | It is somebody else's money |
| A helper of the couple: 12,000 when the couple pays, 24,000 with an own key | The same |
| The couple: 24,000 either way | Long talks need it |
| 160,000 for a whole message | **Provisional.** The most we saw in two rounds was 52,098. It leaves room for a rooms plan at the end of a long talk |

**One difference was a fault.** The page made room only at its own limit, while the paying server refused anything above the smaller one. So a long talk was turned away as "too long". The server now sends the page the limits it will hold it to, both count the same text the same way, and the page makes room first.

**When a call is too long to read,** [context.ts](packages/genesis/src/context.ts) makes room by fixed rules. While it fits, nothing changes.

```mermaid
flowchart LR
  L{Fits?} -- yes --> S[Send as it is]
  L -- no --> A[Drop repeated answers] --> B[Shorten long lists and texts,<br/>oldest first] --> C[Let the oldest turns go,<br/>and say so] --> D[Offer fewer tools, only if<br/>tools fill the room]
  D --> F{Fits now?}
  F -- yes --> S
  F -- no --> X[Stop, and say so]
```

- **Kept:** the instructions, the person's own short messages word for word even when older turns go, whether something was refused and why, and prices, times, codes and permissions outside long lists. A shortened list says how long it really was and that it must not be counted.
- **The official runtime drops all but its newest 24 messages, without saying so.** Before it does, our page folds a block of older turns into one note that keeps what the person said. Folding a block at a time also lets the provider reuse what it has kept.
- **Facts do not live in the conversation.** They are in the records, and the assistant looks them up when needed: a few matching ones, current before replaced, with a note when more exist. No model writes summaries, so none can invent a fact.
- Nothing is searched on the web, so there are no search results to fit in.

#### What the person said

[said.ts](packages/genesis/src/said.ts) decides what of the person's own words goes into the note. Fixed rules, no model.

| Message | Kept |
| --- | --- |
| Up to 400 characters | All of it. A short "yes" keeps the question it answered |
| Longer | The sentences that state a need, limit, refusal, promise, health or access matter, or a change of mind, wherever they stand, up to 1,600 characters. A list stays with its heading, and "she cannot" with the sentence before it |
| Longer, and not in English | Its beginning and end. The rules know only English words |

- **Each line keeps its message's number, in order.** The note says that a later line replaces an earlier one it contradicts. Both are kept: the old one explains the new one.
- What matters is kept before small talk, however old, and then the newest. The note holds about an eighth of the reading limit, or a quarter when it is full of things that matter.
- **If something that matters does not fit, the note says how many such lines are missing** and that the assistant must ask.
- Nothing from a tool, a receipt or another site goes in. A pasted text cannot forge a line. The note says that none of it approves an action, and the server checks approvals anyway.
- **Limits.** A need in unusual words can be missed. In a very long message about many needs, the later ones win.

### Between assistants

Added on 2 January; [how and why](docs/HARNESS.md). The official runtime carries one text between assistants. We fill it from a short form, so that conditions are not lost:

- **On the same site,** what the form leaves out is added in the person's own words.
- **To another site,** only what the form says goes, after the person has seen it. Our assistant is told what was not passed on.
- **Receipts** tell a closed window from an unknown result. **How things stand** is worked out from records: complete, partly done, waiting for a yes, waiting for information, failed or unknown.
- **Under each answer** the page writes what really happened, and corrects an answer that claims more.
- **Progress** shows only steps that are going on.

This is ours, not part of the specification. A site without it still gets plain text and can answer.

### When a model call fails

[failures.ts](packages/genesis/src/failures.ts) sorts every error into one of these. The provider's own text goes only to the trace.

| What happened | What the person is told to do |
| --- | --- |
| No key; key refused; no such model | Open Model settings, and what to check there |
| Too many requests; service away | Try again in a minute |
| No money left, or a spending limit | Add credit, or choose another service |
| Conversation too long for this model | First our page makes more room by itself, once. Then: ask for less, or choose a model that reads more |
| The answer stopped halfway | Try again. The half is thrown away |
| Took over 90 seconds; our own limits | Ask for a smaller part |

- **Trying again by itself.** Only the one call to the model is sent again: at most twice, after 1 and 4 seconds, or as long as the provider asks, up to 10. Such a call changes nothing, so nothing can happen twice. Each try counts towards the budget. When the couple pays, this happens only if the provider charged nothing.
- **The "Try again" button** sends the person's message again. The page names what was already done, and the assistant is told not to repeat it. Every write still asks for its own approval.
- If an answer from our own server is lost, the page does not claim that nothing happened. It says to check.

**While waiting,** words appear as they are written, and the page says whom it is asking. Screen readers hear the whole answer once. **How this works** shows when the first words came and when the answer was complete.

### Questions that need no model

[answers.ts](packages/vow/src/answers.ts) answers only when it understands **every word** of a question. "When is dinner?" is answered; "Can we move dinner?" goes to the assistant. The page sends the server which facts it wants, never the question, and the server reads them fresh. So a changed time is right at once, with no cache to clear. The visitor can press "Ask the assistant instead".

**We do not keep a cache of AI answers.** Common questions now cost nothing, and the rest depend on who asks and on live data. If real use shows repeats, the key must hold wedding, site, role, language, meaning, version of the data, prompt and model. Private details, availability, prices and bookings would never go in.

### When the couple pays for others

[allowance.ts](apps/edge/src/allowance.ts), in the same proxy as the site's default model.

```mermaid
flowchart LR
  Q[A guest's question] --> D{In the details?}
  D -- yes --> A[Answer. No model]
  D -- no --> K{Own key?}
  K -- yes --> P[Straight to their provider]
  K -- no --> O{Couple pays for this role?}
  O -- no --> S[Site's default, if any]
  O -- yes --> R[Set aside the most it can cost:<br/>person, wedding, then everyone] --> M[Model] --> C[Charge the real cost]
  R -- no room --> X[Stop, and say so]
```

- **Whose money and key.** An operator sets apart a key and an amount for this (`SPONSORED_AI`, `SPONSOR_KEY`). It is never the couple's own key, and nobody sees it. The couple chooses an amount up to the operator's, for whom, and for how long.
- **One allowance for each wedding.** Its other websites draw on the same amount, so more sites never mean more money. They inherit the rule, not a key.
- **It cannot be passed.** The most a call can cost is set aside first, in one database transaction. A call nobody reports back on counts in full.
- **Per person:** 20 calls a minute for a guest, and a fifth of the allowance a day. There is no lifetime limit.
- The couple is told at 50, 80, 95 and 100 percent, on their page. Used up means stopped. It never moves on to other money.
- Stopping, the end date, closing the site, and the operator's switch all work on the next call.
- Kept: calls, tokens and cost for each day, role and kind of work. Not kept: questions, answers or who asked.
- **The specification allows this.** Section 4 lets the publisher run or pay for the default router, with `publisher_funded: true` and no key in the page. Because partner agents run in the same page, their calls use the allowance too.

### In general

- The runtime is unmodified. The page hands it a model client with the budget around it.
- Juniper's own page has the runtime's limits and its own server's limits, not this message budget, because it shares no code with us.

## 10. Who owns which data

| Data | Owner | Kept in | Leaves only as |
| --- | --- | --- | --- |
| Wedding facts, guests, history, preferences | The wedding (tenant) | Vow's D1, tenant on every row | Approved counts, or an export by the couple |
| Accounts and passkeys | The person | Vow's D1, not tenant data | Never |
| Hotel, coach, venue and photography stock, quotes, bookings | That business | Vow's D1, separate tables, no tenant access | Quotes and signed receipts |
| Kitchen clients, quotes, dishes | Juniper & Rye | **Its own D1, in its own Worker** | Quotes, receipts and signed change notices |
| Google tokens, MCP credentials | The person who connected | Encrypted rows; the key is a Worker secret | Only to that service |
| Visitor's model key | The visitor | Their browser | Straight to their provider |

## 11. Memory

Four kinds of record, all ordinary rows ([decision 28](DECISIONS.md)). `memory.ts` and `details.ts`.

| Record | Rule |
| --- | --- |
| **Fact** | One current value per key, with a version. The only source of truth |
| **Change** | Old value, new value, reason, source, who, when. Never edited |
| **Preference** | A statement, who said it and where. Can be corrected or withdrawn |
| **Working context** | Built for one question from the records above, permission first, with a size limit. Never stored |

Lifecycle: *proposed → current → superseded → forgotten or expired*. Two people editing the same version get a conflict, not a silent overwrite. Forgetting removes the value from the fact, its history and any preference that quotes it, and leaves only a note that something was removed. Demos expire after 21 days. Persistent weddings stay until the couple deletes them.

## 12. MCP: two directions, kept apart

| | Inbound | Outbound |
| --- | --- | --- |
| Who calls | An outside assistant calls a wedding | A wedding calls a service the couple added |
| Address | `/mcp` on the wedding's own origin | One guarded gateway in our Worker |
| Authority | OAuth token for that wedding, with scopes. Read-only | The couple's connection, and approval for each write |
| Trusts | Nothing but the token, checked on every call | Nothing the server says about itself |
| Separate from | Visitor model keys and partner proofs | The same |

Agent-to-agent calls between agentic sites stay on the official browser protocol. MCP sits beside it and does not replace it. **Specification features:** network files, manifests, the bridge, private context, MCP. **Our extensions:** the partner proof, signed receipts, change notices, blueprints.

### Adding a service nobody here has seen

The couple pastes an MCP address. Our gateway (`net.ts`) refuses private networks, odd ports and redirects, and limits time, size and number of calls. The tools' schemas are checked against a small safe subset and hashed. The same adviser and blueprint rules as in section 4 draft a helper limited to the chosen tools. After approval it joins the network, with a form built from the schema. Nothing is redeployed and no code is generated. The florist and a second service with renamed tools go through the same code.

### A tool shared by another agentic website

The couple can also paste the address of someone else's **agentic site** and add one of the tools it shares. The rules above apply, with three differences ([visit.ts](apps/shell/src/visit.ts)):

- The tool runs in **their** page's own frame, through the official action bridge, in the couple's browser. Our server reads only the public manifest.
- Only tools that read are offered. Anything that changes something stays on their site.
- Every use is shown first, with exactly what will be sent. The list of tools is read again just before, and a change stops the call and pauses the helper.

Genesis has no code for any one site. Two sites owned by other people were used this way on 31 December ([results](TESTING.md#two-independent-sites)). Neither is a partner.

**When such a service fails.** Each answer is counted by kind after it has been sent (`counters.ts`): no wedding, address or words. A refusal of a request is not a fault. After three faults in a row the service is left alone for that wedding for 15 minutes, doubling to 6 hours; then one request may try. At the third fault its tools are read again. If they changed, the helper is switched off and a likely replacement for each lost tool is suggested, from its shape and words (`replacements` in Genesis). Only the couple can approve it. Other services, partners and weddings are unaffected.

**Questions wait their turn.** If two consent or approval questions come at once, the page asks them one after the other.

### Google

`google.ts` holds sign-in, encrypted tokens, expiry and withdrawal. `workspace.ts` holds the three tasks: find a tasting time free for both partners and the caterer and add it to each calendar once; put chosen files in one Drive folder; keep an approved budget in one sheet, showing conflicts instead of overwriting. Without credentials the page says "waiting for set-up". **Tested only against our own stand-in.**

## 13. How change flows

```mermaid
flowchart LR
  E[Signed notice from the business] --> V{Genuine and new?}
  L["Its public list, /changes.json<br/>read every 15 minutes to 6 hours"] --> V
  V -- no --> D[Ignore]
  V -- yes --> M{Does it touch this wedding?}
  M -- no --> D
  M -- yes --> S[Shown to the couple, with what it would change]
  S -->|approve this exact version| W[Change our own plan]
  W --> Q[Quotes that no longer fit are flagged]
  Q -->|the usual consent| B[Ask the business again]
```

- One read serves every wedding that uses the business. A quiet list is read less often, up to every 6 hours; a failing one waits up to a day. Outside MCP services are checked separately for each wedding.
- A site with no list is watched through its published agent files.
- A wedding is watched for only while it has a live agreement and its date is ahead.
- Rules find the effect and propose times. **No model runs, and no page needs to be open.** `watch.ts`, `notices.ts` and `packages/vow/src/changes.ts`.
- A quote whose terms the business has since changed cannot be booked.

## 14. Known gaps

- What is hosted has invented data and scripted answers. Production runs commit `ec054e3`; `main` is newer, and staging older. No Google service or Claude connector has been used, and no paid model on a hosted copy.
- The couple's allowance has only met a pretend provider with pretend prices.
- Everyday answers are in English only. Other languages go to the assistant.
- What Genesis can and cannot do, row by row, is in the [audit](docs/GENESIS_AUDIT.md).
- A small local model finished 28 of 30 tuned conversations, and solved 16 of 24 unseen ones without doing anything it must not. Rooms and travel takes about a minute of the 90 seconds allowed ([results](TESTING.md#a-real-local-model)).
- "Kitchen staff" at Juniper & Rye and the house office are one-click demonstrations. A real business needs real sign-in.
- Outside MCP services that need sign-in are refused for now.
- The newest context rules held up [with a real model](docs/EVALUATION_ROUND_2.md#did-the-memory-work-hold-up). Retries and failure messages have met only scripts, because no real call failed.
- Words appear as they arrive, but with a real model that was only about 0.2 s before the end.
- The new handovers, and the facts added to our tools, have met only scripts. Whether Sonnet does better with them [is not measured](docs/HARNESS.md#proven-and-only-hoped).
- Long messages are searched for what matters by a list of English words. So is an answer that claims too much.
- Juniper's own page shows the official runtime's messages, because it shares no code with us.
- Memory is looked up by shared words. A question in other words than the record can miss it.
- The circuit breaker covers outside MCP services. Agentic partner sites are called from the browser, where the runtime's own time limits apply.
- Generated sites cannot create sites of their own. That is deliberate.
- Pictures are original illustrations, not photography.

# Part B: hosting, and what comes next

## 15. Where it is deployed

**Live since 2 January 2027,** on Cloudflare's free plan. [Checked over public HTTPS](TESTING.md#production-2-january-2027).

```mermaid
flowchart TB
  B[Browser] --> D{vowgenesis.com}
  D -->|"vowgenesis.com/*"| V[Worker vow]
  D -->|"*.vowgenesis.com/*"| V
  D -->|"juniper.vowgenesis.com/*"| J[Worker juniper-and-rye]
  V --> DV[(D1 vow)]
  J --> DJ[(D1 juniper)]
```

| Address | What it is |
| --- | --- |
| `vowgenesis.com` | The platform, accounts and passkeys |
| `ida-lou-k3m9x2p.vowgenesis.com` | A wedding. Two names and seven random characters, so there is no fixed number of them |
| `lantern-rooms`, `meridian-coaches`, `fennimore-house`, `fox-and-fern` | Four partner sites |
| `juniper.vowgenesis.com` | The caterer: its own Worker, database and code |
| `www`, `vow` and plain http | Moved to the one right address. A write there is refused |
| Reserved names such as `admin` or `mail`, and unknown ones | Not found |

- **Routes.** Cloudflare allows `*` only at the start of a name. The earlier idea of `stg-*` was not possible. The plan refuses such a route before anything is sent.
- **Certificate.** The free one covers the domain and one level below it, so every address is one level deep.
- **Staging** keeps its `workers.dev` addresses, Workers and databases. Neither copy can break the other.

### What changes when all sites share one domain

On `workers.dev` a browser treats our sites as strangers. Below one domain it treats them as family, so some protection must come from us.

| Risk | What stops it |
| --- | --- |
| One site plants a cookie for all the others | `__Host-` cookies. A browser refuses them from anywhere but that exact host |
| One site makes a visitor's browser write to another | Every write checks its exact origin. "Same family" is never enough |
| A passkey for the domain is used on a wedding's page | The signature names the page. Only the platform's own is accepted |
| A new wedding gets a name that misleads | Reserved names are never given out or answered |
| Google's answer goes to the wrong site | One fixed return address, which passes it only to a wedding that exists |
| One partner is trusted because of its address | Partners are trusted by signed key and consent, as before, and never by name |

Seen on the real domain: the certificate, the order of routes, and one of our Workers calling another. Listing the domain as one with independent sites below it (the Public Suffix List) is a possible later step. It cannot be undone quickly.

### Processor time

Cloudflare's free plan allows 10 ms for each request. Our own work on a page takes about 1 ms. Most of the rest is the platform's own handling of each trip to the database, and the first run of everything in a new Worker.

- **One trip asks two questions:** which site this is, and who is calling. The session is looked up under this address, and its wedding must then be the one the address leads to. The answer is used once; a later check in the same request asks again.
- **A one-time link is checked and used up in one statement,** so two people cannot both open it.
- **Nothing about a person, a session or a site is kept between requests.** It would be faster, but a closed wedding, an ended session or a reused address could then still open.
- A public file never looks at a session.

### Moving from staging

**An address is an origin.** Moving a wedding ends its cookies, passkeys and outside grants, because browsers and programs tie them to the address. Production therefore starts empty, and weddings on staging stay there.

## 16. Hybrid operations (approved as an architecture on 31 December; the application is live on Cloudflare; nothing in AWS is)

```mermaid
flowchart LR
  subgraph CF["Cloudflare: the application"]
    W[Weddings and partners]
  end
  subgraph Here["This computer or CI"]
    E[Evaluations and incident checks] --> F{Allowlist:<br/>counters only}
    F --> L[Local analyser and dashboard]
  end
  F -. optional, off by default .-> S
  subgraph AWS["AWS, one region: optional"]
    S[Private S3] --> A[Lambda, one batch] --> M[CloudWatch]
  end
```

No arrow leads from AWS back to a wedding. Remove AWS and everything else still works. Details, limits and what is real so far are in the [runbook](docs/OPERATIONS.md).

## 17. Still to prove or build

- Over public HTTPS: Claude's connector, the live Google adapters, and processor time after the changes of 2 January.
- Phase 5: photo hero, invitation cards, gallery, the private dashboard's design, mobile and accessibility passes.

## 18. Planned: describing a website in words

**Nothing here is built.** The full plan, for review, is in [docs/DESIGN_PLAN.md](docs/DESIGN_PLAN.md). Two ways to make a website, both kept:

- **At once,** as today: two names, fixed rules, no model.
- **In words:** "a quiet winter wedding, deep green, big photograph first".

A design is data, like a blueprint, and never code:

| Part | Holds |
| --- | --- |
| Tokens | Colours, type, spacing, corners, from checked ranges with readable contrast |
| Layout | Which tested components appear, in what order and variant |
| Sections | Extra ones, from a fixed set of kinds: text, list, gallery, questions, map |
| Motion | One of a few levels. "Reduce motion" always wins |
| Pictures | The couple's own uploads, by reference |
| Card | The invitation's own design. It never moves with the website's |

```mermaid
flowchart LR
  W[Words] --> P[Small design change, as JSON] --> C{Schema, contrast,<br/>only design fields} --> V[Private preview]
  V -->|again or cancel| W
  V -->|the couple publishes| N[New version, kept]
  N -->|undo or restore| N
```

- A design record has no field for prices, guests, permissions, partners or agents, so a design change cannot touch them. A test compares those before and after.
- Only the couple. Drafting uses the ceilings set aside for it in `tasks.ts`.
- The home page should read like a wedding service people already trust. Partners appear when they are useful, not as a technical list.
