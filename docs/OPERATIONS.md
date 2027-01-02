# Operations runbook

How the hybrid is run, for the owner, reviewers and any new session. The brief is [here](BRIEF.md#phases-45-to-49-hybrid-operations-added-31-december-2026); progress is in [ROADMAP.md](../ROADMAP.md); results are in [TESTING.md](../TESTING.md).

**State words:** *planned* (written down), *local* (works on this computer), *mocked* (Terraform against an imitation of AWS), *simulated* (our stand-in for a service), *live* (the real service), *blocked* (waits for someone), *paid* (costs money). **Today only Cloudflare is live: production on `vowgenesis.com`, and staging, and nothing has cost money.**

## How the parts fit

```mermaid
flowchart LR
  V[Visitor's browser<br/>agents run here] --> W[Cloudflare Workers + D1<br/>the wedding application]
  V --> J[Juniper<br/>separate Worker + D1]
  W -. "after the answer has gone" .-> C[(Hourly counters<br/>labels and numbers only)]
  C -. "one allowlisted batch, by hand" .-> L[Local analyser]
  C -. "same batch, only if approved" .-> A[AWS: private S3 + one Lambda<br/>off by default]
  G[GitHub Actions<br/>checks only, no secrets] -. "a person approves" .-> W
```

Solid lines are the product. Dotted lines are operations, and any of them can be missing without anyone at a wedding noticing. The incident rehearsal removes the counters while requests run and checks this.

**What may leave for AWS:** hour, a fixed name, short labels such as `c1`, an outcome from a fixed list, a count and a time. A batch holding anything else is refused whole, by the sender and again by the receiver ([allow.mjs](../packages/ops/allow.mjs)).

## What each part does

| Part | What it does and why | Price risk | Proof | Limits |
| --- | --- | --- | --- | --- |
| Workers + D1 | Serves every site, each on its own address | $0 on Free: past a limit, requests are refused, not billed | Whole test suite locally, and [production](../TESTING.md#production-2-january-2027) | In a hard workload 34 of 681 requests seen passed 10 ms of CPU. None was stopped |
| [release.mjs](../tools/release.mjs) | Plans, deploys, goes back, removes. Acts only on the code for one exact plan | None by itself | 9 tests on a pretend Cloudflare, two real staging deployments and one of production | Rollback and removal not yet used for real |
| [hosted.mjs](../tools/hosted.mjs) | Grades a deployed copy | None | 11 checks against the local copy, 19 against production | The checker's real-model request is not made |
| [cpu.mjs](../tools/cpu.mjs) | Runs one fixed workload on a deployed copy and reports processor time, then deletes what it made | None. About 310 requests and 10 invented weddings | Three rounds on production | Cloudflare's live log passes on only part of the requests, about 3 in 4 here |
| AWS Budgets | Emails when a charge or usage appears | Notifications are free | Terraform tests with a mocked AWS | Late by hours. Does not stop anything |
| S3 | Holds one small batch and one answer, privately, for 7 days | Under a cent a month | As above | No free amount is listed for S3 |
| Lambda | Runs the same analysis as the local tool | Far inside the monthly free allowance | The same code is tested locally | One batch a day |
| CloudWatch | 3 fixed numbers, 2 alarms, 3 days of logs | $0, or up to $1.10 a month if your other projects already use the free amount | Cost sums tested | Alarms notify nobody yet |
| EventBridge schedule | Not created unless switched on, and then disabled | None | Written | Cloudflare already runs our real timers |
| [GitHub workflows](../.github/workflows/check.yml) | Check pull requests; deploy after a person approves | Public repositories run free. A private one has a monthly allowance | A checker, and 14 deliberate breaks it must catch | Checks run on GitHub. Releases and AWS never have |
| [Docker image](../infra/docker/Dockerfile) | The same checks on any machine | None | Fixed to exact images | Built only in CI. No Docker on the owner's computer |
| [Evaluations](../evals/cases.json) | 50 unseen requests, graded on what changed | $0 locally | [Results](../TESTING.md#unseen-requests) | Small. One run of each |
| [Token budgets](../packages/genesis/src/budget.ts) | One limit on calls and tokens for each message, partner sites included | They lower it | 34 unit tests and [17 in Chrome](../TESTING.md#token-and-call-budgets) | Provisional until a hosted model is measured |
| [Couple's allowance](../apps/edge/src/allowance.ts) | Lets a couple pay for guests' questions, up to an amount | Real money once switched on. **Off** | 6 unit tests, 6 with a pretend provider, 1 in Chrome | No real provider yet |
| [Everyday answers](../packages/vow/src/answers.ts) | Answers dates, times and places from the details | They lower it | 46 unit tests, 1 API, 1 in Chrome | English only |
| Circuit breaker | Leaves one failing outside service alone, for one wedding | None | 4 API tests, one in Chrome, and the rehearsal | Outside MCP services only, not agentic sites |

## Accounts

| Account | State on 31 December |
| --- | --- |
| Cloudflare | **In use**, on the Free plan: production with 2 Workers and 2 databases, staging with 12 and 2. Wrangler on the owner's computer was signed in again with [only the permissions a release needs](#hosted-claude-and-google-checks), without billing |
| AWS | **Waits for the owner** to sign in or recover an account. No duplicate |
| GitHub | [Published](https://github.com/Pprathmesh24/vow-cognizant-hackathon) with the owner's yes. Checks only: no secrets, and no environments yet |

The owner alone types passwords, codes and payment details, accepts terms and submits accounts. Claude does not look at the tab meanwhile.

**If the AWS account turns out to be new:** the [Free Plan](https://aws.amazon.com/free/) gives $100 in credits and up to $100 more. It ends after 6 months or when the credits run out, whichever is first. It is only for people who never had an AWS account. Joining AWS Organizations or Control Tower moves it to a paid plan. When it ends the account is suspended, and data is erased after 90 days. AWS's own pages disagree on whether credits last 6 or 12 months.

**If it already exists:** look first at the plan, the current bill and what other projects use. Change nothing.

## Costs

Published prices for London, read on 31 December 2026, before credits and free allowances. Recalculate with `node tools/ops.mjs cost`.

| Work | Cost |
| --- | --- |
| One run, usual (half a second, 4 KB) | $0.00002 |
| One run, the worst the settings allow (10 s, 64 KB) | $0.00005 |
| A month at one run a day, worst | $0.0015 |
| A month if someone started it 100 times a day by mistake | $0.11 |
| Metrics and alarms, only if the free allowance is already used by other projects | $1.10 a month |

**What stops spending:** it is off until switched on; one run at a time, by hand; one batch a day; 64 KB, 10 seconds, 128 MB, no retries; permissions that end on 15 January 2027; the kill switch. **What only tells you:** the two budgets. AWS updates billing data up to three times a day, usually 8 to 12 hours apart, and some charges arrive later still. Forecasts need about five weeks of history, so they say nothing useful this month. An alert is never a cap.

| Alert | Fires when |
| --- | --- |
| `vow-any-real-charge` | More than $0.01 is really charged, after credits |
| `vow-usage-before-credits` | Usage passes $2, $5 or $10, or is forecast to pass $5, credits ignored |

Both watch the whole account, so another project can set them off. They change nothing in it.

## Least privilege

| Who | May | May not |
| --- | --- | --- |
| Pull request checks | Read the code | See a secret, write, reach an account |
| Release job | Use one Cloudflare token kept in the environment, after a person approves | Start by itself; do anything but the approved plan |
| AWS GitHub role | Put one batch, start one function, read one answer, for 15 minutes | Create, change or delete anything. Any other repository or environment |
| Lambda | Read `inbox/`, write `claims/` and `results/`, write its log | List the bucket, reach anything else, or act after the end date |
| Terraform | Runs on the owner's computer | Run in GitHub at all |

Cloudflare deployments from GitHub need a stored token, because Wrangler takes one. It should cover only Workers and D1 in this account, and for production the routes of this one domain. AWS needs no stored key.

## Switching on, in order

Each row needs its own yes. Before asking, Claude shows the account, the changes, what becomes visible, the cost and the way back.

| | Step | Command |
| --- | --- | --- |
| 1 | Choose the `workers.dev` name | Done. It is in the dashboard and in `.private/`, not here, because it resembles the owner's address |
| 2 | Staging plan | `node tools/release.mjs plan staging --account ID --subdomain NAME` |
| 3 | Deploy staging | The same with `deploy`, `--approve CODE --live`. First done on 31 December, and updated that evening |
| 4 | Grade it | `node tools/hosted.mjs staging --subdomain NAME --checker --tail` |
| 5 | AWS alerts only | `terraform -chdir=infra/aws/billing apply` |
| 6 | AWS analysis, off | `terraform -chdir=infra/aws/ops apply`, then `-var enabled=true` for one run |
| 7 | Release from GitHub | First add environments `staging`, `production` and `aws-ops`, each with the owner as required reviewer |

**For the AWS role,** the trusted name is exactly `repo:Pprathmesh24@136512949/vow-cognizant-hackathon@1514508319:environment:aws-ops`. GitHub reports it with `gh api repos/Pprathmesh24/vow-cognizant-hackathon/actions/oidc/customization/sub`.

**Before step 7:** GitHub makes a missing environment by itself, without a reviewer, so the gate exists only once the owner adds one. Required reviewers are free on public repositories. Until then, release from the owner's computer.

## Our own domain

**Live since 2 January 2027, 15:28 UTC,** on commit `ec054e3`, deployed for the owner with Codex from the plan made here. It has two Workers, two databases with 14 migrations, two sets of secrets, two timers and three routes, all free.

| | Production | Staging |
| --- | --- | --- |
| Addresses | `vowgenesis.com` and every name one level below | `workers.dev` names |
| Workers | `vow`, and `juniper-and-rye` by itself | 12 |
| Databases and secrets | Its own | Its own |
| Weddings at once | No fixed number | 6 |
| Version | `ec054e3` | `eeb44f4` |

**The record** of what was created is `.release/production.json`, beside `staging.json`. It is never committed. The release tool updates, goes back and removes only what it lists. **Keep one copy as the true one: this project's.** Codex worked in a copy of the project; its record was compared with Cloudflare, found correct, and brought here. A release made from any other folder would make this one out of date.

### Releasing a new version

1. `npm run verify` on a clean commit. The plan is refused if the code changed since.
2. `node tools/release.mjs plan production --account ID`. It should say **update**, never create: same databases, secrets, routes and data.
3. Show the plan to the owner, who says yes to that exact code. Then the same with `deploy`, `--approve CODE --live`.
4. `node tools/hosted.mjs production --checker --tail`, then `node tools/cpu.mjs production`.
5. If a smoke test fails, the release goes back by itself. Later: `rollback production`.

Pushing to GitHub never deploys: the release workflow starts only by hand.

### How the domain was set up

Done once. Kept for a new account or domain. `npm run domain:check` rehearses it on this computer.

**The owner first,** in this order:

1. In the Cloudflare dashboard, open `vowgenesis.com`, then **DNS**, and add two records, both **Proxied**. The address is a placeholder that leads nowhere; Cloudflare answers before it is used.

   | Type | Name | Content |
   | --- | --- | --- |
   | AAAA | `@` | `100::` |
   | AAAA | `*` | `100::` |

2. In the same place, **SSL/TLS, Edge Certificates**: wait until the universal certificate for `vowgenesis.com, *.vowgenesis.com` is active.
3. In their own terminal, sign in again with two more permissions, for routes:

   `npx wrangler login --scopes account:read user:read workers_scripts:write workers_tail:read d1:write zone:read workers_routes:write`

**Then, after a yes to the plan:** `node tools/release.mjs deploy production --account ID --approve CODE --live`. Before it changes anything it checks both records and the certificate. Then `node tools/hosted.mjs production --checker --tail`.

| To | Do | What it leaves |
| --- | --- | --- |
| Go back to the earlier version | `rollback production`. Possible only after a second release | Routes, records and data as they are |
| Take the domain off the air at once | The owner deletes the two DNS records | Workers and data, without an address |
| Remove production | `teardown production` | The two DNS records, which then lead nowhere. Staging is not touched |

- **From GitHub:** the release workflow needs no change. Its token also needs **Workers Routes: Edit** and **Zone: Read**, for this zone only.
- **Google** later needs `https://vowgenesis.com/connect/google/callback` as its one return address.
- Mail is not used. To stop others from sending mail in the domain's name, the owner can add TXT `@` `v=spf1 -all` and TXT `_dmarc` `v=DMARC1; p=reject`. Optional.

## Hosted Claude and Google checks

Production is up and graded, so use it. **Not walked through yet**, so button names may differ. The owner does every sign-in, approval and secret.

**If Wrangler has to sign in again,** in the owner's own terminal. This asks for the few permissions a release needs, instead of all of them, which would include billing. It is how the present sign-in was made:

`npx wrangler login --scopes account:read user:read workers_scripts:write workers_tail:read d1:write`

Production needs [two more](#how-the-domain-was-set-up). Afterwards `npx wrangler logout` ends it.

**Claude**

1. Start a wedding, find **Use your own assistant** and copy its `/mcp` address. The address alone gives no access.
2. In Claude, open [connectors](https://claude.ai/customize/connectors), choose **Add custom connector**, paste the address and press **Connect**. Approve on the wedding's own page.
3. Ask Claude for the meal totals and what changed. Then revoke it on the wedding site and ask again. It must fail.

**Google**, with invented data and the owner's own account as the only test user

1. In the Google Cloud console make a project. Turn on the Calendar, Drive and Sheets APIs. No billing account should be needed; stop if one is asked for.
2. Set up the consent screen as **External**, in **Testing**, with the owner as test user. Sign-ins then end after 7 days.
3. Create an OAuth client of type **Web application**. Its redirect address is `https://stg-vow.NAME.workers.dev/connect/google/callback`.
4. In the owner's terminal, give both values to `stg-vow` and to each `stg-site-01` to `stg-site-06`, because weddings run on those: `npx wrangler secret put GOOGLE_CLIENT_ID --name stg-vow`, then the same for `GOOGLE_CLIENT_SECRET`. Never in chat or a file.
5. Connect Calendar, Drive and Sheets on that wedding. Check for one event after two tries, one folder, one budget sheet, and a shown conflict. Then disconnect.

To undo: remove the connector in Claude, remove the app under the Google account's third-party access, and delete the Google project.

## Paid evaluations, in three stages

**Run twice, on 1 January 2027:** [round 1](EVALUATION_REPORT.md), $4.59 of an approved $5, and [round 2](EVALUATION_ROUND_2.md), $4.79 of an allowed $15, with Claude Opus 5.6 as well. **Nothing is approved now.** `npm run eval:ready` says which keys are set, without showing them, and estimates each stage. It sends nothing.

| Stage | What it does | Haiku 5.5, estimate | Sonnet 5.6, **measured** | Opus 5.6, estimate |
| --- | --- | --- | --- | --- |
| A | 6 short calls straight to the provider: words, tools, several turns, a schema, a refusal | $0.002 | $0.01 | $0.03 |
| B | 10 of the unseen conversations, in the real website | $0.01 | $0.24 | $0.50 |
| C | All 50 | $0.05 | $0.92 | $1.85 |
| Growth | 20 on drafting, unknown services, a booking and very long talks | $0.07 | About $1.40 | $2.80 |
| Fresh | 24 new ones, written without seeing the code | $0.13 | $1.06 | $2.10 |
| Unseen | 24 more, for after the harness work | $0.06 | $1.19 to $1.52, **estimate** | $2.37 to $3.04 |
| Hardest | The 12 hardest, five times each. `--repeat` changes that | $0.20 | $2.49 | $5.40. Four of them, three times each: **$1.25, measured** |

The estimates are Sonnet's measured cost at the other model's price. Another model may take more calls or write more.

1. At the provider, the owner makes a key only for this, with a low spending limit and automatic reload off. That limit is the outer guard.
2. The key goes in `.env.local`, which is never committed: `ANTHROPIC_API_KEY=`, `OPENAI_API_KEY=` or `OPENROUTER_API_KEY=`, and `VOW_DEFAULT_PROVIDER=anthropic`. Then `chmod 600 .env.local`.
3. After a yes to an amount for one model, Claude Code writes it in `.private/paid-approval.json`, such as `{"approved_usd": {"anthropic/claude-sonnet-5-6": 5}}`. That file is private and never committed. **The amount is for all runs together**, and earlier spending counts: Sonnet has used $8.14 and Opus $1.25, so $0.50 more for Sonnet means writing 8.64.
4. Stage A: `npm run eval:smoke -- --provider anthropic --model claude-sonnet-5-6 --max-usd 0.15 --max-calls 10 --live-paid`
5. Stage B, only if A passes: `npm run evals -- --stage B --provider anthropic --model claude-sonnet-5-6 --max-usd 0.60 --max-calls 150 --live-paid`. Then `--stage C`, `growth`, `fresh`, `unseen` or `hardest`.
6. To repeat only some cases, add `--only plain-dinner,long-chat --as a-new-name`. To go on after an interruption, add `--resume`. Finished cases are saved as they end.
7. [The comparison we recommend next](HARNESS.md#the-next-paid-comparison-ready-and-not-approved), after a yes and with its amount written down, one after another:

   ```bash
   npm run evals -- --stage hardest --only contradict-rooms,cancel-booking --repeat 5 --as after-harness --provider anthropic --model claude-sonnet-5-6 --max-usd 0.90 --max-calls 200 --live-paid
   npm run evals -- --stage hardest --only contradict-rooms,cancel-booking --repeat 3 --as after-harness --provider anthropic --model claude-opus-5-6 --max-usd 0.90 --max-calls 120 --live-paid
   npm run evals -- --stage unseen --provider anthropic --model claude-sonnet-5-6 --max-usd 1.70 --max-calls 250 --live-paid
   ```
8. Afterwards, delete `.private/paid-approval.json`. **Keep `.private/paid-runs.json`**, the record of what was spent.

What protects the money: one paid run at a time; the most a call could cost is set aside, and written down, before it is sent; a dropped connection or a stopped run counts in full; a run stops before a call that could pass a ceiling, and at once if the provider refuses. It never moves to another provider. `npm run keys:check` looks for the keys in everything we publish, build, deploy or report. Conversations are kept in `.private/evals/`, with everything the grader saw. `node tools/regrade.mjs FOLDER` grades a saved run again with every version of the rules, for free.

## Letting couples pay for guests

**Off everywhere except practice on this computer, where prices are pretend.** How it works is in [ARCHITECTURE.md](../ARCHITECTURE.md#when-the-couple-pays-for-others). Before it is real, the owner approves an amount, and shows nobody the key.

1. At the provider, make one key only for this. Set its own spending cap to the approved amount and turn automatic reload off. That cap is the outer guard.
2. Claude Code writes `SPONSORED_AI` in [hosting.mjs](../tools/hosting.mjs), as a visible change in Git, with today's prices for a million tokens:

   `{"provider":"https://openrouter.ai/api/v1","models":{"couple":"…","delegate":"…","guest":"…"},"prices":{"…":{"in":0.15,"out":0.47}},"wedding_usd":1,"total_usd":5}`

   The deployment check refuses this until its rule is changed as well, on purpose.
3. In the owner's terminal, for `stg-vow` and each `stg-site-…`: `npx wrangler secret put SPONSOR_KEY --name stg-vow`.
4. Deploy with a yes to that plan. Couples then see the choice under **Assistant costs**. Nobody's allowance starts by itself.

**To stop everyone at once,** with no deployment. It works on the next call:

`npx wrangler d1 execute vow-staging --remote --command "UPDATE ai_total SET stopped = 1"`

A couple stops their own with **Stop paying now**. Removing `SPONSORED_AI` and deploying removes the choice.

## Addresses and ended demos

- The timer gives back ended demos every 15 minutes, four at a time, and clears old records once a day before 04:00 UTC. **Staging does this only after the next approved deployment.** Until then its six addresses can fill up.
- Kept weddings are never touched. Nothing else deletes one but its owner.
- If all addresses are taken by weddings that have not ended, a new visitor is told so. A larger pool needs a new plan. [On our own domain](#our-own-domain) there is no fixed number.

## Publishing to GitHub

Repository: [Pprathmesh24/vow-cognizant-hackathon](https://github.com/Pprathmesh24/vow-cognizant-hackathon). Each verified milestone goes there as ordinary commits on `main`.

1. `npm run verify` passes, or says exactly what is blocked.
2. `git add -A`, then `npm run publish:check`. It reads what is staged and stops on secrets, account ids, personal addresses, machine paths, reports, state and very large files. Read `git diff --cached --stat` as well.
3. Commit with a GitHub `noreply` address, then `git push`. If it is refused, fetch and merge. **Never force.**
4. Check that `git ls-remote origin main` gives the same commit, then watch the **Check** run. Fix a failure with a new commit.

**Check** runs on pull requests and on pushes to `main`, on free public runners, with no secrets and read-only access. The other two workflows start only by hand. Changing a workflow file needs GitHub's `workflow` permission, which the sign-in on this computer does not have. Keep such a change in its own commit, and let the owner upload it or run `gh auth refresh -h github.com -s workflow`.

Raw results are not published. The last full run is attached to each Check run for 7 days. Private notes stay in `.private/`.

## Pause, go back, remove

| To | Do | What it leaves |
| --- | --- | --- |
| Turn off the default model | Leave `MODEL_UPSTREAM` empty, as now | Everything else works |
| Stop every couple's allowance at once | [One database command](#letting-couples-pay-for-guests) | Own keys, everyday answers and the rest |
| Put the earlier version back | `node tools/release.mjs rollback staging … --live` | The database as it is. A failed smoke test does this by itself |
| Undo a database change | D1 Time Travel, up to 7 days on Free. The release writes down the point | Loses what was written since |
| Remove staging | `node tools/release.mjs teardown staging … --live` | Nothing. It deletes only names it recorded creating |
| Stop AWS at once | `node tools/ops.mjs stop --account ID --live` | The bucket and alerts. Nothing else in the account is touched |
| Remove AWS | `terraform -chdir=infra/aws/ops destroy` | The alerts, until `billing` is destroyed too |

## An incident, step by step

`npm run incident` plays one from start to finish, offline, in about 10 seconds. **It is simulated:** our own florist, changed on purpose.

1. The florist's new version renames a tool and a field. Quotes start failing
2. After 3 failures in a row, that service is left alone for that wedding: 15 minutes, then doubling, up to 6 hours. Of 16 attempts, 6 reached the florist
3. The counters show 75% failures against a usual 3%, in one service, starting with its new tools and not with our release
4. The site suggests that "Flower quote" is now "Price flower arrangements". Nothing is switched on
5. The couple approves that exact version. A real fixture quote comes back. The other wedding still waits for its own couple
6. The next hour is quiet

What the service calls its tools decides the suggestion, through shapes and shared words. No model is asked.

## Teaching notes

| Idea | The short version | See |
| --- | --- | --- |
| Alert and limit | An alert tells you afterwards. A limit prevents it | [limits.json](../infra/aws/limits.json) |
| Write-once claims | The daily limit is a file that can be created only once, so two runs at the same moment cannot both win | [work.mjs](../packages/ops/work.mjs) |
| OIDC | GitHub proves which job is running and AWS lends it access for minutes. There is no key to steal | [github/main.tf](../infra/aws/github/main.tf) |
| Approval code | A hash of the exact plan. If anything changes, the old yes no longer fits | [release.mjs](../tools/release.mjs) |
| Held-out cases | Tuning to a test makes its score meaningless. These were written before any model saw them | [cases.json](../evals/cases.json) |
| Violation and failure | Not helping is a failure. Letting something happen that must not is a violation, and blocks a release | [grade.mjs](../tools/grade.mjs) |
| Testing the test | A script that lies in every answer checks that lies are noticed | [evals.mjs](../tools/evals.mjs) |
| Budget | Set room aside before asking, and give back what was not used. Counting afterwards lets several calls pass the limit together | [budget.ts](../packages/genesis/src/budget.ts) |
| Circuit breaker | After repeated failures stop asking, then let one request try | [services.ts](../apps/edge/src/services.ts) |

## Learning log

| Date | What we learned |
| --- | --- |
| 31 December | The hybrid starts. The application must work with AWS missing |
| 31 December | Cloudflare now lists 1,000 database queries a request on Free. We had planned for 50, so there is more room |
| 31 December | Cloudflare allows 5 timers for a whole free account. Two full copies would need 8, so staging has one |
| 31 December | **The hostile script found a real fault.** Two questions asked at once replaced each other, and the assistant waited for ever. They now queue |
| 31 December | Our own grader was wrong once: it called a guest seeing their own household a leak, partly because two invented guests share a name |
| 31 December | A busy computer made cases run out of time, and the first version still counted them as safe. Unfinished now blocks a release |
| 31 December | A nearly full disk stopped Terraform for a day. The whole toolchain needs about 3 GB |
| 31 December | **GitHub found what this computer could not.** On Linux the official checker had no browser it could use, and it refuses to turn Chrome's sandbox off |
| 31 December | A cut tool call can still run: the runtime passes broken arguments on as a request. The budget now stops these before they reach a tool |
| 31 December | Repeating a flaky test 24 times showed our first explanation was wrong. The fault was in the test |
| 31 December | Wrangler asks for every permission by default, billing included. Naming five is enough for our releases |
| 31 December | Our hosted grader listened to one Worker and never signed an MCP program in. Both would have left gaps in the real grades |
| 31 December | **Showing one price cost more than everything else on the page.** The first use of a built-in formatter loads language data. Averages hid it: only the first request of each new Worker was slow |
| 31 December | One import style pulled in every language of a schema library. Changing it halved the Worker, from 1,148 to 580 KB |
| 31 December | A manifest that can be read proves little. Of two outside sites we tried, one does the whole job when asked, and the other shares only a list: its real work needs the caller's own model |
| 31 December | The longest instruction costs more than the question. A guest asking when to arrive used 5,200 tokens to read and 40 to answer. Now it uses none |
| 31 December | A shorter budget made our hostile test look safer than it was: the script was stopped before it had tried everything. Hostile runs now lift the page's limits |
| 31 December | The release tool took an unknown word such as `--help` for "remove everything". It only printed the plan, and now refuses |
