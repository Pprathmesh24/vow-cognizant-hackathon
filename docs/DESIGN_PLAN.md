# Plan: making and changing a wedding website in words

**For review. Nothing here is built.** Written on 2 January 2027 from the [brief](BRIEF.md#customise-with-ai-added-31-december-planned-for-phase-5) and [the earlier sketch](../ARCHITECTURE.md#18-planned-describing-a-website-in-words). No time or cost is promised: nothing has been measured.

## In short

- **A design is data, never code.** The model fills in a small form. Fixed code checks it, and components we wrote and tested draw it.
- **The website and the invitation card have separate designs,** so changing one cannot move the other.
- **The model only drafts.** The couple looks in private and presses Publish. No tool can publish.
- **A design has no field for facts, guests, prices, permissions, agents or partners.** So a change of design cannot touch them, and a test compares them before and after.
- It reuses what works today: drafts as JSON only, approval of one exact version by its hash, and agents that run in the visitor's browser with the visitor's key.

## What is there today

| Today | What the plan does with it |
| --- | --- |
| Three looks (`style`: dusk, meadow, ink), written in the style sheet | They become three ready-made designs, and every wedding keeps its present look |
| The card uses the website's look | It gets its own design, starting from the same look |
| Draft, approve by hash, go live, go back, for helpers | The same steps, for designs |
| Ceilings for `site_change` and `site_design` in [tasks.ts](../packages/vow/src/tasks.ts), not in use | Used for the first time, then corrected from measurement |
| No pictures of the couple's own | A later slice, because it needs storage |

## The form

One record for each surface, `site` or `card`. Anything not listed is refused.

| Part | Holds | Checked by fixed code |
| --- | --- | --- |
| Colours | Paper, ink, accent, picture tones, as `#rrggbb` | Readable contrast: 4.5 to 1 for text. A colour that fails is moved to the nearest one that passes, and the couple is told |
| Type | One pair from a fixed list, hosted by us; size step | Only names on the list |
| Shape | Spacing, corners, lines: a few steps each | Ranges |
| Layout | Order and variant of our own components | Known names. **Parts that must stay:** reply form, assistant, technical details, labels for demo data and scripted answers |
| Sections | Extra ones of fixed kinds: text, list, questions, gallery, map | At most 6, with length limits |
| Words | Headings and one line of introduction | Plain text. **No digits, money, links or addresses:** facts come from the records |
| Motion | None, gentle, lively | The visitor's "reduce motion" always wins |
| Picture | A reference to one of this wedding's own uploads | It must belong to this wedding |

Values become style variables that our code writes. Text from a model never becomes CSS, HTML or a link.

## How a change happens

```mermaid
sequenceDiagram
  participant C as Couple
  participant A as Design helper (browser, their key)
  participant S as Our server
  C->>A: "Make only the card emerald and gold"
  A->>S: read_design (current version)
  A->>S: draft_design_change (surface, base version, changed fields)
  S->>S: Role, form, contrast, size, base version
  S-->>C: Private preview: what changes, in plain words
  alt Again or cancel
    C->>A: "Darker"
  else Publish, a button and not a tool
    C->>S: This exact version, by its hash
    S->>S: Same hash? Same base? Still the couple?
    S-->>C: Live. The earlier version is kept
  end
```

- **Only changed fields are sent.** The server puts them on the base version and checks the whole. Short answers cost less and cannot quietly redo the rest.
- **"Only the card"** is a field the server holds to. A draft for one surface cannot carry the other.
- **Two partners at once:** if somebody published meanwhile, the draft is out of date. It is checked again on the new version and shown again.
- **Undo and restore** make a new version equal to an old one. History is never rewritten. The last 20 versions of each surface are kept, and what is live is never dropped.

## Starting a wedding in words

1. Two names, as today, stay the fastest way, with no model.
2. "Or describe it" opens one box. The assistant returns two separate things: **details it understood** (names, date, place) and **a design**.
3. The details are shown as filled-in fields. The couple corrects and confirms them. Nothing is guessed: what was not said stays empty.
4. The wedding is made by the same fixed code as now. The design opens as a private preview on it.
5. Without a key: the same form, by hand, and the ready-made designs. Everything can be reached without a model.

## Where the code goes

| Place | What |
| --- | --- |
| `packages/genesis/src/design.ts` | General: read a form, merge a change, contrast, hash, turn into style variables. No wedding words |
| `packages/vow/src/design.ts` | Our components, type pairs, ready-made designs, parts that must stay |
| `apps/edge/src/design.ts` and migration `0012` | `designs` (tenant, surface, version, base, form, hash, where it came from, state) and which version is live. Draft, publish, restore, list |
| `apps/shell` | Components that read the variables; preview with Publish, Again, Cancel; history; the form by hand |
| The wedding's network | One new agent, "design helper", with `read_design` and `draft_design_change` |

**The network file changes once,** when this is released. A change of design never changes it, nor the manifest.

**Preview:** a page of its own on the wedding's address, for a signed-in couple only, never stored by a browser. It may be framed only by the same site, so it can be shown at phone width.

**Processor time:** one more statement inside the page's present database trip. Checking happens when a draft is made, not when a page is read. `npm run usage` guards this.

## Open Agentic Web

- The helper is an ordinary agent in the public network file. It runs in the browser on the unmodified official runtime, with no model call by our server.
- Each action tells its real effect: reading, or keeping a private draft.
- The official checker must pass with every ready-made design, and with the strangest designs the form allows.
- Other sites can neither read nor change a design. MCP stays read-only and does not show drafts.

## What could go wrong

| Risk | Answer |
| --- | --- |
| Orders hidden in a couple's text, or in a picture's name | The helper can only draft a form. The couple sees it before anybody else |
| A design hides the reply form or a label | Parts that must stay; refused by the server |
| Unreadable colours | Checked as numbers, and by an accessibility check in Chrome |
| A guest, friend, business or other wedding tries | Couple only, checked on the server at draft, preview, publish and restore |
| Invented facts in headings | No digits, money, links or addresses; facts come from the records; the couple reads it first |
| A cut or broken answer | Nothing is kept, as with helpers today |
| A picture tells where it was taken | It is drawn again in the browser, which drops hidden data. The server refuses any that still has it |
| Cost | Free without a model. With one: the ceilings above and the limit for each message |

## Pictures need a choice

| Option | For | Against |
| --- | --- | --- |
| **Workers KV (recommended)** | On the free plan: [1 GB, 100,000 reads and 1,000 writes a day, up to 25 MB each](https://developers.cloudflare.com/kv/platform/limits/). Sent on without being unpacked | A new store in the account. Deleting takes a moment to reach everywhere, so our database is asked first each time |
| The database we have | Nothing new | Pictures would pass through our code, which has 10 ms. Would need measuring |
| R2 | Made for files | Needs [a subscription through a checkout](https://developers.cloudflare.com/r2/get-started/) |
| Later | Nothing to decide now | No photograph of the couple at the top |

Pictures drawn by AI are not planned. They cost money and add risks we do not need.

## Order of work

Each slice works by itself, and can be the last one before the deadline.

| | Slice | Accepted when |
| --- | --- | --- |
| 1 | The form, versions, and today's looks moved to it. No model | Every present wedding looks the same. Wrong roles and forms are refused. Facts, replies, permissions, agents and business data are equal, byte for byte, before and after |
| 2 | Preview, publish, undo, history, and the form by hand | Two partners, reload, second device, phone width. Nobody else can see a draft |
| 3 | The design helper, in words | "Make only the card emerald and gold", then undo. The website does not move, and the reverse. Cut, broken and hostile answers keep nothing |
| 4 | Starting a wedding in words | Details are confirmed first. What was not said stays empty |
| 5 | The couple's own picture, if a store is agreed | Hidden data is gone. Deleting removes it. Another wedding cannot read it |
| 6 | New components and the visual redesign | Your direction first. Checker, accessibility and phone checks for each design |

- **If time runs short, cut from the bottom.** Slices 1 to 3 are what the entry needs.
- **Tests use scripted answers.** How well a real model designs is known only after a paid run. That needs its own approved amount, and designs also need people to judge them.
- **Going back:** the migration only adds tables. The version before ignores them and shows the look it knows.

## For your review

| | Question | Our proposal |
| --- | --- | --- |
| 1 | May the model write headings and one line of introduction? | Yes, without facts. The story stays the couple's own |
| 2 | Where do pictures live? | Workers KV, in slice 5 |
| 3 | Do extra sites, such as rooms and travel, follow the website's design? | Yes, by default |
| 4 | Is describing a wedding only for visitors with their own key? | Yes. Without one, the form by hand. No default model |
| 5 | How many versions are kept? | 20 for each surface |
