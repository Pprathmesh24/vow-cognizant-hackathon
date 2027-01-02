// Measures what common actions cost: requests to our Worker, database queries and rows, and CPU time.
//   node tools/usage.mjs        about a minute; writes reports/usage.json
// Rows come from the local database's own counters. CPU comes from the Worker's profiler on this computer,
// so it shows which requests are heavy, not what Cloudflare's machines will report.
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { startStack } from "./stack.mjs";

const root = new URL("../", import.meta.url).pathname, seen = [], wait = (ms) => new Promise((r) => setTimeout(r, ms));
const { stop } = await startStack({ fresh: true, vars: { usage: "1" }, onLine: (_, l) => { const m = /USAGE (\{.*?\})/.exec(l); if (m) seen.push(JSON.parse(m[1])); } });
const { Client, connectCaterer, newWedding, open, JUNIPER, VENUE } = await import("../tests/api/helpers.ts");
const { openDb } = await import("../tests/api/db.ts");
const settle = async () => { let n; do { n = seen.length; await wait(150); } while (n !== seen.length); };
const actions = [], cpu = [];
const measure = async (name, act) => {
  await settle(); const first = seen.length, out = await act(); await settle();
  const s = seen.slice(first), sum = (k) => s.reduce((n, x) => n + x[k], 0);
  actions.push({ action: name, requests: s.length, trips: sum("trips"), queries: sum("queries"), rows_read: sum("read"), rows_written: sum("written"), most_queries_in_one_request: Math.max(0, ...s.map((x) => x.queries)) }); return out;
};
let ask;
/** One connection to the local Worker's profiler. It accepts only one at a time. */
async function connectProfiler() {
  const [target] = await (await fetch("http://127.0.0.1:9229/json")).json(), ws = new WebSocket(target.webSocketDebuggerUrl, { headers: { origin: "http://localhost" } }), waiting = new Map(); let id = 0;
  await new Promise((r, x) => { ws.onopen = r; ws.onerror = () => x(new Error("The profiler refused the connection.")); }); ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); };
  ask = (method, params = {}) => new Promise((r, x) => { const n = ++id; waiting.set(n, r); ws.send(JSON.stringify({ id: n, method, params })); setTimeout(() => x(new Error(`${method} did not answer.`)), 10_000).unref(); });
  await ask("Profiler.enable"); await ask("Profiler.setSamplingInterval", { interval: 200 });
}
/** Repeats one request while the profiler runs, and counts the time that was not idle. */
async function profile(name, times, act) {
  await act(); await ask("Profiler.start"); for (let i = 0; i < times; i++) await act();
  const p = (await ask("Profiler.stop")).result.profile, idle = new Set(p.nodes.filter((n) => ["(idle)", "(program)"].includes(n.callFrame.functionName)).map((n) => n.id));
  if (process.argv.includes("--top")) {
    const of = new Map(p.nodes.map((n) => [n.id, n])), self = new Map(); p.samples.forEach((n, i) => { if (!idle.has(n)) { const c = of.get(n).callFrame, k = `${c.functionName || "(anonymous)"} ${c.url.split("/").at(-1)}:${c.lineNumber}`; self.set(k, (self.get(k) ?? 0) + p.timeDeltas[i]); } });
    console.log(name, [...self].sort((x, y) => y[1] - x[1]).slice(0, 22).map(([k, v]) => `${(v / times / 1000).toFixed(2)} ${k}`));
  }
  cpu.push({ request: name, times, cpu_ms_each: Math.round(p.samples.reduce((n, s, i) => n + (idle.has(s) ? 0 : p.timeDeltas[i]), 0) / times / 10) / 100 });
}
// At noon, because the last round before 04:00 UTC only clears old records.
const round = () => fetch(`http://vow.localhost:8787/cdn-cgi/handler/scheduled?cron=*/15+*+*+*+*&time=${Date.parse("2027-01-01T12:00:00Z")}`);
let browser; const late = setTimeout(() => { console.error("Stopped: this took over 80 seconds."); stop(); process.exit(1); }, 80_000);
try {
  const w = await measure("Start a wedding and read it", () => newWedding("Ida", "Lou")), { couple, origin } = w;
  await measure("188 replies arrive", () => couple.post("/api/demo/replies", { wave: 3 }));
  const { client: guest } = await measure("A guest opens their invitation", async () => open((await couple.post("/api/invite", { guest: "g001" })).link));
  await measure("A guest replies", () => guest.form("submit_rsvp", { attending: true, menu: "garden" }));
  await measure("Another site reads the wedding's agent files", async () => { for (const f of ["agent-manifest.json", "wedding.network.json", "actions.json", "links.json"]) await fetch(`${origin}/${f}`); });
  await connectCaterer(couple);
  const event = (await couple.act("prepare_event_request")).sly_data, venue = await new Client(VENUE).shared("quote_venue", {}, { ...event, event_ref: origin }); await couple.act("save_partner_answers", {}, venue.sly_data);
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? "chrome" }); const context = await browser.newContext(); context.setDefaultTimeout(10_000); await context.addCookies([...couple.cookies].map(([name, value]) => ({ name, value, url: origin }))); const page = await context.newPage();
  await measure("The couple opens their website", async () => { await page.goto(origin); await page.locator(".ask-open").waitFor(); });
  await measure("A conversation that gets a caterer's quote", async () => { await page.locator(".ask-open").click(); await page.getByLabel("Message").fill("Ask our caterer for a quote for everyone who has confirmed."); await page.getByRole("button", { name: "Send", exact: true }).click(); await page.getByRole("button", { name: "Contact them", exact: true }).click(); const go = page.getByRole("dialog").getByRole("button", { name: "Go ahead", exact: true }); for (const until = Date.now() + 15_000; Date.now() < until && (await page.locator(".working").count()); await wait(50)) if (await go.isVisible()) await go.click(); });
  await browser.close(); browser = null;
  await measure("Scheduled round, first look at each business", round); await measure("Scheduled round, nothing due", round);
  await measure("A business changes its hours", () => new Client(VENUE).post("/api/office/hours", { code: venue.quote_id, closes: "21:00" }));
  // The heaviest round there can be: a public change that touches more weddings than one round takes.
  const more = await Promise.all(Array.from({ length: 5 }, () => newWedding("Ida", "Lou"))); for (const m of more) { const q = await new Client(VENUE).shared("quote_venue", {}, { ...(await m.couple.act("prepare_event_request")).sly_data, event_ref: m.origin }); await m.couple.act("save_partner_answers", {}, q.sly_data); }
  const { db, close } = openDb("apps/edge", false); db.prepare("INSERT INTO vendor_notices (partner, version, at, for_ref, subject, change) SELECT 'venue', MAX(version) + 1, ?, NULL, 'hours:2027-06-12', ? FROM vendor_notices").run(new Date().toISOString(), JSON.stringify({ kind: "hours", date: "2027-06-12", closes: "20:30", music_ends: "20:00" })); db.exec("UPDATE feeds SET next_at = '2020-01-01T00:00:00.000Z'"); close();
  await measure("Scheduled round, a change touching six weddings", round); await measure("The next round, for the rest", round);
  { const { db, close } = openDb("apps/edge", false); db.exec("UPDATE tenants SET expires_at = '2020-01-01T00:00:00.000Z' WHERE id IN (SELECT id FROM tenants ORDER BY created_at DESC LIMIT 5)"); close(); }
  const at = (iso) => fetch(`http://vow.localhost:8787/cdn-cgi/handler/scheduled?cron=${encodeURIComponent("*/15 * * * *")}&time=${Date.parse(iso)}`);
  await measure("Scheduled round, four ended weddings given back", () => at("2027-01-05T12:00:00Z")); await measure("The daily clean-up of old records", () => at("2027-01-05T03:45:00Z"));
  await connectProfiler();
  for (const [name, act] of [["The couple's page data", () => couple.state()], ["A guest's page data", () => guest.state()], ["The wedding's network file", () => fetch(`${origin}/wedding.network.json`).then((r) => r.text())], ["The caterer totals action", () => couple.act("get_meal_totals")], ["A quote from the venue", () => new Client(VENUE).shared("quote_venue", {}, { ...event, event_ref: origin })]]) await profile(name, 60, act);
  await profile("Starting a wedding", 15, () => newWedding("Ida", "Lou"));
} finally { clearTimeout(late); await browser?.close(); stop(); }
const FREE = { requests: 100_000, rows_read: 5_000_000, rows_written: 100_000 }, of = (names) => actions.filter((a) => names.some((n) => a.action.startsWith(n))).reduce((t, a) => ({ requests: t.requests + a.requests, rows_read: t.rows_read + a.rows_read, rows_written: t.rows_written + a.rows_written }), { requests: 0, rows_read: 0, rows_written: 0 });
const visit = of(["Start a wedding", "188", "A guest", "The couple opens", "A conversation", "A business"]), rounds = of(["Scheduled round, first"]);
const perDay = Object.fromEntries(Object.entries(FREE).map(([k, free]) => [k, Math.floor((free - rounds[k] * 96) / visit[k])]));
const report = { at: new Date().toISOString(), where: "this computer, local database, scripted fixture", cloudflare_free_allowance_per_day: FREE, actions, cpu, cpu_note: "Local profiler time. Cloudflare's free plan allows 10 ms a request. Only a hosted test can show the real figure.", one_judge_visit: visit, scheduled_rounds_per_day: 96, judge_visits_a_day_within_free_allowance: perDay };
mkdirSync(`${root}reports`, { recursive: true }); writeFileSync(`${root}reports/usage.json`, JSON.stringify(report, null, 2));
console.table(actions); console.table(cpu); console.log(visit, perDay);
const over = actions.filter((a) => a.most_queries_in_one_request > 50); if (over.length) console.log("Over 50 queries in one request:", over.map((a) => a.action));
// Each trip to the database costs processor time as well as waiting. These are what the busiest requests need now.
const TRIPS = { "GET /api/state": 2, "POST /api/enter": 4, "POST /api/form/start_wedding": 5 }, trips = Object.entries(TRIPS).map(([what, most]) => ({ what, most, seen: Math.max(0, ...seen.filter((x) => x.what === what).map((x) => x.trips)) }));
console.table(trips); const slow = trips.filter((t) => !t.seen || t.seen > t.most); if (slow.length) console.log("Too many database trips in one request:", slow.map((t) => t.what));
process.exit(over.length || slow.length ? 1 : 0);
