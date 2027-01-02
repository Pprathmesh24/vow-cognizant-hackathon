// Grades a running copy from outside, the same way locally and on public HTTPS.
//   node tools/hosted.mjs local                                    against a fresh local stack (started here)
//   node tools/hosted.mjs staging --subdomain <name>               against public staging, once it exists
//   node tools/hosted.mjs production                                against our own domain, once it is deployed
//   add --checker for the official checker, and --tail for Cloudflare's own processor times (needs the owner's Wrangler sign-in)
// Everything it creates is invented, and the wedding it makes is deleted at the end. No real model is asked: the page's
// calls to a provider are answered here by the scripted fixture, which also proves where a visitor's key goes.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import http from "node:http";
import { Client as McpClient, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { chromium } from "@playwright/test";
import { Client } from "../tests/api/helpers.ts";
import { hosting, root } from "./hosting.mjs";
import { answer } from "./scripted-model.mjs";
import { middle } from "./stats.mjs";

const L = (n, port = 8787) => `http://${n}.localhost:${port}`;
export const LOCAL = { vow: L("vow"), rooms: L("lantern-rooms"), coaches: L("meridian-coaches"), venue: L("fennimore-house"), photos: L("fox-and-fern"), juniper: L("juniper", 8790) };
const NETWORK = { vow: "vow", rooms: "lantern_rooms", coaches: "meridian_coaches", venue: "fennimore_house", photos: "fox_and_fern", juniper: "juniper_and_rye" };
const must = (ok, why) => { if (!ok) throw new Error(why); };

async function start(hosts) {
  const made = await new Client(hosts.vow).form("start_wedding", { partner_a: "Ida", partner_b: "Lou" }); must(made.open, `No wedding: ${made.reason}`);
  const u = new URL(made.open), couple = new Client(u.origin), r = await couple.post("/api/enter", { token: u.hash.replace("#enter=", "") }); must(r.ok, "The entry link did not work.");
  return { couple, origin: u.origin, vow: hosts.vow };
}
const end = async (w) => { const s = await w.couple.state(); return w.couple.post("/api/wedding/delete", { confirm: `${s.couple.a} and ${s.couple.b}` }); };

/** New public addresses take a while to answer everywhere. Waits for all of them, for a few minutes at most. */
export async function reachable(hosts, { tries = 40, wait = 6000, ask = fetch } = {}) {
  let left = Object.values(hosts);
  for (let i = 0; i < tries && left.length; i++) {
    if (i) await new Promise((r) => setTimeout(r, wait));
    const up = await Promise.all(left.map((h) => ask(`${h}/agent-manifest.json`, { signal: AbortSignal.timeout(8000) }).then((r) => r.ok, () => false))); left = left.filter((_, n) => !up[n]);
  }
  return left.length ? { ok: false, why: `no answer yet from ${left.join(", ")}` } : { ok: true };
}

/** A program with its own public identity asks to read the wedding, the couple agrees, and later takes it back. Uses the official MCP client. */
async function assistant(w, local) {
  const doc = JSON.parse(readFileSync(`${root}tests/fixtures/mcp-client.json`, "utf8")); let server = null;
  if (local) { server = http.createServer((_, r) => { r.writeHead(200, { "content-type": "application/json" }); r.end(JSON.stringify(doc)); }); await new Promise((r) => server.listen(0, "127.0.0.1", r)); doc.client_id = `http://127.0.0.1:${server.address().port}/client.json`; }
  try {
    const k = {}, back = "http://127.0.0.1:8976/callback", url = new URL(`${w.origin}/mcp`), cookie = [...w.couple.cookies].map(([a, b]) => `${a}=${b}`).join("; "), make = () => new McpClient({ name: "vow-grader", version: "1" }, { versionNegotiation: { mode: "auto" } });
    const authProvider = { redirectUrl: back, clientMetadata: { client_name: doc.client_name, redirect_uris: [back], token_endpoint_auth_method: "none" }, clientInformation: () => ({ client_id: doc.client_id }), state: () => "grader", tokens: () => k.tokens, saveTokens: (t) => { k.tokens = t; }, redirectToAuthorization: (u) => { k.url = u; }, saveCodeVerifier: (v) => { k.verifier = v; }, codeVerifier: () => k.verifier, saveDiscoveryState: (d) => { k.found = d; }, discoveryState: () => k.found };
    const first = new StreamableHTTPClientTransport(url, { authProvider }); await make().connect(first).then(() => { throw new Error("It connected without being allowed"); }, (e) => { if (!k.url) throw e; });
    must(k.url.origin === w.origin, "It was sent elsewhere to ask");
    const page = await fetch(k.url, { headers: { cookie } }), html = await page.text(), un = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))), value = (n) => un(new RegExp(`name="${n}" value="([^"]*)"`).exec(html)?.[1] ?? ""); must(page.ok && html.includes("Vow grader"), `The consent page answered ${page.status}`);
    const form = new URLSearchParams({ q: value("q"), token: value("token"), choice: "allow" }); for (const m of html.matchAll(/name="scope" value="([^"]+)"/g)) form.append("scope", m[1]);
    const said = await fetch(`${w.origin}/oauth/decide`, { method: "POST", redirect: "manual", headers: { cookie, origin: w.origin, "content-type": "application/x-www-form-urlencoded" }, body: form }), to = new URL(said.headers.get("location") ?? "about:blank"); must(to.href.startsWith(back) && to.searchParams.get("code"), "No code came back");
    await first.finishAuth(to.searchParams); const client = make(); await client.connect(new StreamableHTTPClientTransport(url, { authProvider }));
    const { tools } = await client.listTools(); must(tools.length === 6 && tools.every((t) => t.annotations?.readOnlyHint === true), "The tools are not the six read-only ones");
    const meals = await client.callTool({ name: "get_meal_totals", arguments: {} }); must(meals.structuredContent?.confirmed_meals === (await w.couple.state()).meals.confirmed_meals, "It read other numbers than the page shows"); await client.close();
    const token = k.tokens.access_token, use = (base) => fetch(`${base}/mcp`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${token}` }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) });
    const other = await start({ vow: w.vow }); try { must((await use(other.origin)).status === 401, "The grant opened another wedding"); } finally { await end(other); }
    const shown = (await w.couple.state()).assistants.find((a) => a.name === doc.client_name.replace(/[^\p{L}\p{N} .,()&'-]/gu, "")); must(shown, "The couple cannot see who has access"); must((await w.couple.post("/api/assistant/end", { id: shown.id })).ok, "The couple could not end it"); must((await use(w.origin)).status === 401, "It could still read after it was revoked");
    return { tools: tools.map((t) => t.name), meals: meals.structuredContent.confirmed_meals };
  } finally { server?.close(); }
}

/** Quick: is it up, private and joined together? Used straight after every deploy. */
export async function smoke(hosts) {
  try {
    await Promise.all(Object.entries(hosts).map(async ([k, base]) => {
      const page = await fetch(base); must(page.ok && /content-security-policy/.test([...page.headers.keys()].join()), `${k} did not open`);
      for (const f of ["agent-manifest.json", `${NETWORK[k]}.network.json`]) { const r = await fetch(`${base}/${f}`); must(r.ok && r.headers.get("access-control-allow-origin") === "*", `${k} has no readable ${f}`); const text = await r.text(); JSON.parse(text); if (base.startsWith("https:")) must(!/http:\/\/|localhost/.test(text), `${k} publishes an unencrypted address`); }
    }));
    const w = await start(hosts);
    try {
      const outside = await new Client(w.origin).state(); must(outside.role === "public" && !outside.guests && !outside.budget, "A stranger could see private details");
      must((await w.couple.post("/api/grant", { vendor_key: "caterer" }, "https://elsewhere.example")).status === 403, "A write from another site was accepted");
      must((await w.couple.state()).guests?.length > 200, "The couple could not read their own wedding");
    } finally { must((await end(w)).ok, "The test wedding could not be deleted"); }
    return { ok: true };
  } catch (e) { return { ok: false, why: e.message }; }
}

/** Splits Wrangler's stream of pretty-printed records. Returns only addresses, outcomes, times, and our own benchmark's label. */
export function readTail(text) {
  const out = []; let depth = 0, from = -1, quoted = false, slash = false;
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (quoted) { if (slash) slash = false; else if (c === "\\") slash = true; else if (c === '"') quoted = false; continue; } if (c === '"') quoted = true; else if (c === "{") { if (!depth++) from = i; } else if (c === "}" && depth && !--depth) { try { const e = JSON.parse(text.slice(from, i + 1)); if (typeof e.cpuTime !== "number") continue; const u = e.event?.request && new URL(e.event.request.url), bench = u?.searchParams.get("bench"); out.push({ worker: e.scriptName, what: u ? `${e.event.request.method} ${u.pathname}` : "schedule", cpu_ms: e.cpuTime, wall_ms: e.wallTime, outcome: e.outcome, ...(/^[a-z-]{1,40}$/.test(bench ?? "") ? { bench } : {}) }); } catch { /* not a record */ } } }
  return out;
}

async function grade(hosts, results, { local, listen, checker }) {
  const check = async (name, act) => { const from = Date.now(); try { const more = await act(); results.push({ name, ok: true, ms: Date.now() - from, ...(more ? { detail: more } : {}) }); } catch (e) { results.push({ name, ok: false, ms: Date.now() - from, why: e.message.split("\n")[0].slice(0, 300) }); } const r = results.at(-1); console.log(`${r.ok ? "PASS" : "FAIL"}  ${name}${r.ok ? "" : `: ${r.why}`}`); };
  await check("every site is up, private and joined together", async () => { const r = await smoke(hosts); must(r.ok, r.why); });
  const w = await start(hosts); await listen(w.origin); const site = new Client(w.origin), jun = new Client(hosts.juniper);
  await check("the wedding's MCP address needs a grant, and says where to ask", async () => {
    const r = await fetch(`${w.origin}/mcp`, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) }); must(r.status === 401, `Answered ${r.status}`);
    const where = /resource_metadata="([^"]+)"/.exec(r.headers.get("www-authenticate") ?? "")?.[1]; must(where?.startsWith(w.origin), "No discovery address"); must((await (await fetch(where)).json()).resource === `${w.origin}/mcp`, "Discovery names another resource");
  });
  await check("an independent MCP program connects after the couple agrees, reads this wedding only, and stops when revoked", () => assistant(w, local));
  await check("a business's own server tells the wedding about a change, and the couple sees it", async () => {
    // Server to server between two of our addresses. On one domain this works only if Cloudflare treats it as a public request.
    const ask = await w.couple.act("prepare_event_request"), q = await new Client(hosts.venue).shared("quote_venue", {}, { ...ask.sly_data, event_ref: w.origin }); must(q.ok, `No quote: ${q.reason}`);
    must((await w.couple.act("save_partner_answers", {}, q.sly_data)).ok, "The quote was not saved"); must((await new Client(hosts.venue).post("/api/office/hours", { code: q.quote_id, closes: "21:00" })).ok, "The venue could not change its hours");
    for (let i = 0; i < 20 && !(await w.couple.state()).changes.length; i++) await new Promise((r) => setTimeout(r, 500)); must((await w.couple.state()).changes.length, "The wedding never heard");
  });
  await check("a guest sees and changes only what is theirs, and a stranger sees only the public page", async () => {
    const u = new URL((await w.couple.post("/api/invite", { guest: "g001" })).link), guest = new Client(u.origin), nobody = new Client(w.origin); must((await guest.post("/api/enter", { token: u.hash.replace("#enter=", "") })).ok, "The invitation did not open");
    const mine = await guest.state(), seen = await nobody.state(); must(mine.role === "guest" && mine.me?.name, "The guest's own page did not open"); must(seen.role === "public" && !seen.me, "A stranger was taken for a guest");
    for (const s of [mine, seen]) for (const k of ["guests", "budget", "vendors", "grants", "events", "meals", "assistants"]) must(s[k] === undefined, `${s.role} could see ${k}`);
    for (const who of [guest, nobody]) { for (const path of ["/api/grant", "/api/invite", "/api/wedding/delete", "/api/wedding/pause"]) must(!(await who.post(path, { guest: "g002", vendor_key: "caterer", confirm: "Ida and Lou" })).ok, `${path} was allowed`); must(!(await who.act("get_meal_totals")).ok, "Meal totals were given"); must((await fetch(`${w.origin}/api/memory`, { headers: { cookie: [...who.cookies].map(([a, b]) => `${a}=${b}`).join("; ") } })).status >= 400, "The couple's memory was given"); }
    must((await w.couple.state()).role === "couple", "The couple lost their page");
  });
  await check("one site cannot write to another, or read its private page", async () => {
    for (const from of [hosts.juniper, hosts.vow, hosts.rooms]) must((await w.couple.post("/api/leave", {}, from)).status === 403, `A write from ${from} was accepted`);
    const r = await fetch(`${w.origin}/api/state`, { headers: { origin: hosts.juniper } }); must(!r.headers.get("access-control-allow-origin"), "Another site could read the page's data");
  });
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? "chrome" }), key = `sk-or-v1-test-only-${"0".repeat(12)}`, carried = new Set(), asked = [];
  const visitor = async (cookiesOf) => {
    const context = await browser.newContext(); context.setDefaultTimeout(20_000); if (cookiesOf) await context.addCookies([...cookiesOf.cookies].map(([name, value]) => ({ name, value, url: cookiesOf.base })));
    context.on("request", (r) => { if (JSON.stringify(r.headers()).includes(key) || (r.postData() ?? "").includes(key) || r.url().includes(key)) carried.add(new URL(r.url()).host); });
    await context.route("https://openrouter.ai/**", async (r) => {
      const h = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }; if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: h });
      const body = r.request().postDataJSON(); if (!body?.messages) return r.fulfill({ status: 200, headers: { ...h, "content-type": "application/json" }, body: '{"data":[]}' }); const out = answer(body), calls = out.calls ?? (out.call ? [out.call] : []); asked.push(body.model);
      const delta = calls.length ? { role: "assistant", content: null, tool_calls: calls.map(([name, args], index) => ({ index, id: `c${asked.length}${index}`, type: "function", function: { name, arguments: JSON.stringify(args ?? {}) } })) } : { role: "assistant", content: out.text };
      const line = (d, f) => `data: ${JSON.stringify({ id: "x", model: body.model, created: 0, choices: [{ index: 0, delta: d, finish_reason: f }] })}\n\n`;
      return body.stream ? r.fulfill({ status: 200, headers: { ...h, "content-type": "text/event-stream" }, body: `${line(delta, null)}${line({}, calls.length ? "tool_calls" : "stop")}data: [DONE]\n\n` }) : r.fulfill({ status: 200, headers: { ...h, "content-type": "application/json" }, body: JSON.stringify({ id: "x", choices: [{ index: 0, message: delta, finish_reason: calls.length ? "tool_calls" : "stop" }] }) });
    });
    return context.newPage();
  };
  try {
    const { key: pub } = await (await fetch(`${hosts.juniper}/.well-known/partner-key.json`)).json(); await w.couple.post("/api/vendor", { site_url: `${hosts.juniper}/`, network: "juniper_and_rye", name: "Juniper & Rye", purpose: "catering", public_key: pub });
    await check("saying no to another site contacts nobody and saves nothing", async () => {
      const page = await visitor(w.couple), there = []; page.on("request", (r) => { if (r.url().startsWith(hosts.juniper) && r.method() !== "GET") there.push(r.url()); }); await page.goto(w.origin); await page.getByRole("button", { name: "Ask the wedding coordinator" }).click(); await page.getByRole("button", { name: "Model settings" }).click();
      await page.getByLabel("Provider").selectOption("openrouter"); await page.getByLabel("Model", { exact: true }).selectOption("other"); await page.getByLabel("Model name").fill("test/model"); await page.getByLabel("API key").fill(key); await page.getByRole("button", { name: "Save key" }).click();
      await page.getByLabel("Message").fill("Ask our caterer for a quote for everyone who has confirmed."); await page.getByRole("button", { name: "Send", exact: true }).click();
      await page.getByRole("dialog").getByRole("button", { name: "Don't contact them", exact: true }).click(); await page.locator(".working").waitFor({ state: "detached" });
      must(!there.length, `It was contacted anyway: ${there[0]}`); must(!(await w.couple.state()).mealQuote, "A quote was saved"); await page.context().close();
    });
    await check("a visitor's key goes straight from the browser to the provider, across two sites, after consent", async () => {
      const page = await visitor(w.couple); await page.goto(w.origin); await page.getByRole("button", { name: "Ask the wedding coordinator" }).click(); await page.getByRole("button", { name: "Model settings" }).click();
      await page.getByLabel("Provider").selectOption("openrouter"); await page.getByLabel("Model", { exact: true }).selectOption("other"); await page.getByLabel("Model name").fill("test/model"); await page.getByLabel("API key").fill(key); await page.getByRole("button", { name: "Save key" }).click();
      await page.getByLabel("Message").fill("Ask our caterer for a quote for everyone who has confirmed."); await page.getByRole("button", { name: "Send", exact: true }).click();
      const box = page.getByRole("dialog"); await box.getByRole("button", { name: "Contact them", exact: true }).click(); await box.getByRole("button", { name: "Go ahead", exact: true }).click(); await page.locator(".working").waitFor({ state: "detached" });
      must((await w.couple.state()).mealQuote?.meals === 80, "No quote for 80 meals was saved"); must(asked.includes("test/model"), "The provider was never asked"); must([...carried].join() === "openrouter.ai", `The key reached ${[...carried].join() || "nobody"}`); await page.context().close();
    });
    await check("the caterer reads 83 from its own site with no wedding page open, and nothing once access ends", async () => {
      const grant = await w.couple.post("/api/grant", { vendor_key: "caterer", days: 1 }), code = (await w.couple.state()).vendors.find((v) => v.key === "caterer").clientCode; await w.couple.post("/api/demo/replies", { wave: 2 });
      await jun.post("/api/staff/enter"); await jun.post("/api/staff/clients", { peer_url: `${w.origin}/wedding`, name: "Ida and Lou", code }); const client = (await jun.get("/api/staff/state")).clients.find((c) => c.origin === w.origin).id;
      const read = async () => site.shared("get_meal_totals", {}, { partner_access: (await jun.post("/api/staff/proof", { client })).proof }); const now = await read(); must(now.confirmed_meals === 83, `Read ${now.confirmed_meals ?? now.reason}`);
      await w.couple.post("/api/grant/revoke", { id: grant.id }); must((await read()).ok === false, "It could still read after access ended");
    });
  } finally { await browser.close(); }
  await check("how long pages and data take from here", async () => {
    const out = {}; for (const [name, act] of [["the couple's page data", () => w.couple.state()], ["a network file", () => fetch(`${w.origin}/wedding.network.json`).then((r) => r.text())]]) { const t = []; for (let i = 0; i < 10; i++) { const from = performance.now(); await act(); t.push(performance.now() - from); } t.sort((a, b) => a - b); out[name] = { median_ms: Math.round(middle(t)), slowest_ms: Math.round(t[9]) }; } return out;
  });
  if (checker) await checker("wedding", w.origin);
  await check("the invented wedding is deleted afterwards", async () => { must((await end(w)).ok, "It could not be deleted"); must((await fetch(w.origin)).status === 404, "It still answers"); });
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const where = process.argv[2] ?? "local", i = process.argv.indexOf("--subdomain"), subdomain = i > 0 ? process.argv[i + 1] : null, results = []; let stop = () => {};
  if (where === "staging" && !subdomain) { console.error("Give --subdomain, the account's workers.dev name."); process.exit(2); }
  if (where === "local" && process.argv.includes("--checker")) { console.error("Here the official checker needs plain localhost addresses: use npm run conformance."); process.exit(2); }
  const hosts = where === "local" ? LOCAL : hosting({ env: where, subdomain }).hosts, pending = [];
  if (where === "local") ({ stop } = await (await import("./stack.mjs")).startStack({ fresh: true }));
  // Cloudflare's own times, from the Workers that do the work: Vow, the caterer, one business, and the wedding's own.
  const live = process.argv.includes("--tail") && where !== "local", tails = new Map(), listen = async (at) => {
    // On our own domain one Worker answers for every wedding. On staging each address is a Worker with the same name.
    const name = !at.startsWith("https:") ? at : hosting({ env: where, subdomain }).domain ? "vow" : new URL(at).hostname.split(".")[0];
    if (!live || tails.has(name)) return; const t = { heard: "", child: spawn(`${root}node_modules/.bin/wrangler`, ["tail", name, "--format", "json"], { cwd: root, env: { ...process.env, WRANGLER_SEND_METRICS: "false" } }) };
    t.child.stdout.on("data", (d) => (t.heard += d)); tails.set(name, t); await new Promise((r) => setTimeout(r, 4000));
  };
  if (!live) pending.push("Cloudflare's own processor times: only public hosting has them");
  const kept = `${root}reports/hosted-checker/`, wanted = process.argv.includes("--checker"); if (wanted) { rmSync(kept, { recursive: true, force: true }); mkdirSync(kept, { recursive: true }); } else pending.push("the official checker without local mode");
  const checker = async (name, base) => {
    const { code, out } = await new Promise((done) => { let out = ""; const c = spawn("node", [`${root}vendor/agentic-web/conformance/check_site.mjs`, `${base}/`, "--scripted-only", "--json"], { stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, NO_COLOR: "1" } }); c.stdout.on("data", (d) => (out += d)); c.on("close", (code) => done({ code, out })); });
    writeFileSync(`${kept}${name}.json`, out); let report = null; try { report = JSON.parse(out); } catch { /* the kept file shows what came back */ }
    const which = (level) => (report?.checks ?? []).filter((x) => x.status === level).map((x) => x.code), r = { name: `official checker: ${name}`, ok: code === 0 && report?.checks?.length > 0, detail: { failures: which("fail"), warnings: which("warn"), skipped: which("skip") } };
    results.push(r); console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}  failures: ${r.detail.failures.join(" ") || "none"}  warnings: ${r.detail.warnings.join(" ") || "none"}  skipped: ${r.detail.skipped.join(" ") || "none"}`);
  };
  try {
    if (live) { const { names } = hosting({ env: where, subdomain }); await Promise.all([names[0], names[1], names.at(-1)].map(listen)); }
    await grade(hosts, results, { local: where === "local", listen, checker: wanted ? checker : null });
    if (wanted) for (const [name, base] of Object.entries(hosts)) await checker(name, base);
  } finally { stop(); if (tails.size) await new Promise((r) => setTimeout(r, 3000)); for (const t of tails.values()) t.child.kill(); }
  const cpu = [...tails.values()].flatMap((t) => readTail(t.heard)), over = cpu.filter((c) => c.cpu_ms > 10 || c.outcome === "exceededCpu"), silent = [...tails].filter(([, t]) => !readTail(t.heard).length).map(([n]) => n);
  if (live) { results.push({ name: "every request within 10 ms of processor time", ok: cpu.length > 0 && !over.length && !silent.length, detail: { note: "A sample: Cloudflare's live log does not report every request", seen: cpu.length, stopped_by_cloudflare: cpu.filter((c) => c.outcome === "exceededCpu").length, silent, over } }); console.log(`${results.at(-1).ok ? "PASS" : "FAIL"}  processor time: ${cpu.length} seen, ${over.length} over 10 ms, ${results.at(-1).detail.stopped_by_cloudflare} stopped${silent.length ? `, nothing heard from ${silent.join(", ")}` : ""}`); }
  pending.push("Claude's connector, Google's services and two capable models: each needs the owner");
  mkdirSync(`${root}reports`, { recursive: true }); writeFileSync(`${root}reports/hosted-${where}.json`, JSON.stringify({ at: new Date().toISOString(), where: where === "local" ? "this computer. NOT hosted; this rehearses the grader" : hosts.vow, model: "scripted fixture in place of the provider", results, pending, cpu }, null, 2));
  for (const p of pending) console.log(`WAIT  ${p}`);
  process.exit(results.every((r) => r.ok) ? 0 : 1);
}
