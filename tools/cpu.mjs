// Cloudflare's own processor times for a fixed set of work, so that two versions can be compared.
//   node tools/cpu.mjs production [weddings]                      about 3 minutes; writes reports/cpu-production.json
//   node tools/cpu.mjs staging --subdomain <name> [weddings]
// It needs the owner's Wrangler sign-in to listen. Everything is invented, and each wedding is deleted at the end.
// Cloudflare's live log reports only a part of the requests, often between half and three quarters, so this is a sample: run it more than once.
// The free plan's 10 ms is a fixed line: this tool has no option to move it.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Client } from "../tests/api/helpers.ts";
import { hosting, root } from "./hosting.mjs";
import { readTail } from "./hosted.mjs";
import { middle, p95 } from "./stats.mjs";

export const LIMIT_MS = 10;
/** One row for each kind of work: how many, middle, slowest 5%, slowest, and how many passed the limit. */
export function summary(seen) {
  const rows = [...Map.groupBy(seen.filter((x) => x.bench), (x) => x.bench)].map(([work, l]) => row(work, l)).sort((a, b) => b.p95_ms - a.p95_ms);
  return [...rows, row("everything", seen.filter((x) => x.bench))];
}
const row = (work, l) => { const ms = l.map((x) => x.cpu_ms); return { work, requests: l.length, middle_ms: middle(ms), p95_ms: p95(ms), slowest_ms: ms.length ? Math.max(...ms) : null, over_10_ms: ms.filter((x) => x > LIMIT_MS).length, stopped: l.filter((x) => x.outcome === "exceededCpu").length }; };

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const where = process.argv[2], i = process.argv.indexOf("--subdomain"), subdomain = i > 0 ? process.argv[i + 1] : undefined, times = Math.min(20, Number(process.argv.slice(3).find((a) => /^\d+$/.test(a)) ?? 10));
  if (where !== "production" && !(where === "staging" && subdomain)) { console.error("Say production, or staging with --subdomain. For this computer use tools/cold.mjs and npm run usage."); process.exit(2); }
  const { hosts, names } = hosting({ env: where, subdomain }); let heard = "";
  const tail = spawn(`${root}node_modules/.bin/wrangler`, ["tail", names[0], "--format", "json"], { cwd: root, env: { ...process.env, WRANGLER_SEND_METRICS: "false" } }); tail.stdout.on("data", (d) => (heard += d)); await new Promise((r) => setTimeout(r, 6000));
  const client_id = JSON.parse(readFileSync(`${root}tests/fixtures/mcp-client.json`, "utf8")).client_id, open = []; let asked = 0;
  const as = (c) => ({ cookie: [...c.cookies].map(([k, v]) => `${k}=${v}`).join("; ") }), of = (path, bench) => `${path}?bench=${bench}`;
  const post = async (c, path, bench, body) => { asked++; const r = await c.post(of(path, bench), body); if (r.status !== 200 || r.ok === false) throw new Error(`${bench}: ${r.status} ${r.reason ?? ""}`); return r; }, read = async (c, path, bench) => { asked++; const r = await fetch(c.base + of(path, bench), { headers: as(c) }); if (!r.ok) throw new Error(`${bench}: ${r.status}`); return r.json(); };
  const enter = async (link, bench) => { const u = new URL(link), c = new Client(u.origin); await post(c, "/api/enter", bench, { token: u.hash.replace("#enter=", "") }); return c; };
  try {
    for (let n = 0; n < times; n++) {
      const made = await post(new Client(hosts.vow), "/api/form/start_wedding", "start-a-wedding", { args: { partner_a: "Ida", partner_b: "Lou" }, sly_data: {}, request_id: crypto.randomUUID() }), couple = await enter(made.open, "sign-in"); open.push(couple);
      await read(couple, "/api/state", "couple-page-first-visit");
      await post(couple, "/api/demo/replies", "many-replies", { wave: 3 });
      for (let k = 0; k < 8; k++) await read(couple, "/api/state", "couple-page-large-wedding-again");
      const guest = await enter((await post(couple, "/api/invite", "make-an-invitation", { guest: "g001" })).link, "sign-in"); for (let k = 0; k < 3; k++) await read(guest, "/api/state", "guest-page");
      for (let k = 0; k < 3; k++) await read(couple, "/wedding.network.json", "network-file");
      const ask = new URLSearchParams({ bench: "assistant-sign-in-page", response_type: "code", client_id, redirect_uri: "http://127.0.0.1:8976/callback", code_challenge: "a".repeat(43), code_challenge_method: "S256", resource: `${couple.base}/mcp` }); asked++; const page = await fetch(`${couple.base}/oauth/authorize?${ask}`, { headers: as(couple) }); if (!page.ok) throw new Error(`assistant page: ${page.status}`);
      // Several people with the same large wedding open at once.
      await Promise.all(Array.from({ length: 6 }, () => read(couple, "/api/state", "couple-page-six-at-once")));
      for (let k = 0; k < 3; k++) await read(new Client(hosts.vow), "/agent-manifest.json", "a-fixed-file-for-comparison");
    }
  } finally { for (const c of open) { asked++; await c.post(of("/api/wedding/delete", "delete-a-wedding"), { confirm: "Ida and Lou" }).then((r) => { if (!r.ok) console.error(`NOT DELETED: ${c.base}`); }); } await new Promise((r) => setTimeout(r, 5000)); tail.kill(); }
  const seen = readTail(heard), rows = summary(seen); mkdirSync(`${root}reports`, { recursive: true });
  writeFileSync(`${root}reports/cpu-${where}.json`, JSON.stringify({ at: new Date().toISOString(), where: hosts.vow, limit_ms: LIMIT_MS, weddings: times, asked, heard: rows.at(-1).requests, rows, seen: seen.filter((x) => x.bench) }, null, 1));
  console.table(rows); console.log(`${rows.at(-1).requests} of ${asked} requests heard`); if (rows.at(-1).requests < 100) console.log("Too few to say anything. Run it again."); process.exit(rows.at(-1).requests < 100 ? 1 : 0);
}
