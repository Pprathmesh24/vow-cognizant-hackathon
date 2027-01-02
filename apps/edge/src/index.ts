import { CHOICES, choose, type Choice, publicPart, randomToken, readBudgets, thumbprint } from "../../../packages/genesis/src/index.ts";
import { type PartnerKey, PARTNERS } from "../../../packages/vow/src/sites.ts";
import { businesses, type Door, readInput, runAction } from "./actions.ts";
import { accountPost, accountState, deleteWedding, makeLink, whoIsAccount } from "./accounts.ts";
import { actorLabel, cleanReason, recordChange, saveBudget, saveDetails } from "./details.ts";
import { exportAll, forget, remembered, savePreference } from "./memory.ts";
import { type Env, originOf, Refusal } from "./env.ts";
import { pausedAnswer, setPaused } from "./pause.ts";
import { checkGoogle, endGoogle, finishGoogle, forwardGoogle, removeGoogle, startGoogle } from "./google.ts";
import { mcpEndpoint } from "./mcp.ts";
import { meter } from "./meter.ts";
import { modelProxy } from "./model.ts";
import { changeFeed, changeHours } from "./notices.ts";
import { authorizePage, decide, oauthMetadata, revokeGrant, tokenEndpoint } from "./oauth.ts";
import { connectVendor, replyWave } from "./platform.ts";
import { endPass, givePass } from "./passes.ts";
import { purge, reclaim } from "./purge.ts";
import { answerNow, pays, setAllowance } from "./allowance.ts";
import { budgetsFor, paidFor } from "../../../packages/vow/src/tasks.ts";
import { approveService, checkService, connection, discoverService, draftService, removeService, siteOf, visited } from "./services.ts";
import { enter, entryLink, readCookie, renew, signOutCookies, viewCookie, whoIs } from "./sessions.ts";
import { viewState } from "./view.ts";
import { compile, findSite, movedTo, type Target } from "./target.ts";
import { budgetPreview, budgetSync, matchTasting, setFolder, tastingToCalendars, uploadFile } from "./workspace.ts";
import { checkFeeds, decideChange, receiveNotice } from "./watch.ts";
import { activateSite, approveProposal, removeHelper, saveProposal, type Wedding } from "./wedding.ts";

const DECIDED: Record<string, string> = { open: "Open", exploring: "Exploring help", snoozed: "Remind us later", arranged: "Already arranged", external: "Managed elsewhere", delegated: "Handed to a friend", dismissed: "Dismissed" };
const CHOSEN: Record<string, string> = { explore: "Exploring help", later: "Remind us later", arranged: "Already arranged", external: "Managed elsewhere", dismiss: "Dismissed", reenable: "Open" };
const PUBLIC = { "access-control-allow-origin": "*", "cache-control": "no-cache" };
const ACTION = /^\/api\/(act|shared|form|review|shared-review)\/([a-z][a-z0-9_]{2,59})$/;
const json = (value: unknown, init: { status?: number; headers?: Record<string, string>; cookies?: string[] } = {}) => {
  const headers = new Headers({ "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff", ...init.headers });
  for (const c of init.cookies ?? []) headers.append("set-cookie", c);
  return new Response(JSON.stringify(value), { status: init.status ?? 200, headers });
};

export default {
  async fetch(request: Request, given: Env, later: ExecutionContext): Promise<Response> {
    const url = new URL(request.url), { env, done } = meter({ ...given, LATER: (p) => later.waitUntil(p) }, `${request.method} ${url.pathname}`);
    try {
      const moved = movedTo(url, env);
      // Only reading moves on. A write sent to the wrong place, or without encryption, is refused and never repeated.
      if (moved) return request.method === "GET" || request.method === "HEAD" ? new Response(null, { status: 308, headers: { location: moved, "cache-control": "no-store" } }) : json({ ok: false, reason: "Use this site's https address." }, { status: 403 });
      const target = await findSite(url, env, request);
      if (!target) return json({ error: "No such site." }, { status: 404, headers: PUBLIC });
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...PUBLIC, "access-control-allow-methods": "GET" } });
      if (target.kind === "tenant" && target.w.site.paused_at) {
        const closed = await pausedAnswer(request, url, target.w);
        if (closed) return json(closed, { status: url.pathname === "/api/state" ? 200 : 503, headers: { ...PUBLIC, "cache-control": "no-store" } });
      }
      // For outside programs. A token decides here, not the page they come from.
      if (target.kind === "tenant" && target.w.site.kind === "wedding") {
        if (request.method === "POST" && url.pathname === "/api/vendor-events") {
          const raw = await request.text(); if (raw.length > 5000) throw new Refusal("That is too long.", 413);
          let body: any; try { body = JSON.parse(raw); } catch { throw new Refusal("That could not be read.", 400); }
          return json(await receiveNotice(target.w, body ?? {}));
        }
        if (url.pathname === "/mcp") return await mcpEndpoint(request, target.w);
        if (request.method === "POST" && (url.pathname === "/oauth/token" || url.pathname === "/oauth/revoke")) return await tokenEndpoint(request, target.w, url.pathname);
        if (request.method === "GET") {
          const about = oauthMetadata(target.w, url.pathname);
          if (about) return json(about, { headers: PUBLIC });
          if (url.pathname === "/oauth/authorize") return await authorizePage(request, target.w, url);
        }
      }
      if (request.method === "GET" || request.method === "HEAD") return await get(request, url, env, target);
      if (request.method !== "POST") return json({ error: "Method not allowed." }, { status: 405 });
      // Every write must come from a page on this same origin. Browsers always send Origin on a POST.
      if (request.headers.get("origin") !== url.origin) return json({ ok: false, reason: "Requests must come from this site." }, { status: 403 });
      if (url.pathname === "/llm/v1/chat/completions") return await modelProxy(request, env, target);
      if (url.pathname === "/api/drive/upload" && target.kind === "tenant") return json(await uploadFile(target.w, (await whoIs(target.w.env, request, target.w.db, target.w.site.label)).actor, request));
      if (url.pathname === "/oauth/decide" && target.kind === "tenant") return await decide(request, target.w);
      return await post(request, url, env, target);
    } catch (error) {
      if (error instanceof Refusal) return json({ ok: false, reason: error.message }, { status: ACTION.test(url.pathname) ? 200 : error.status });
      console.error(error);
      return json({ ok: false, reason: "Something went wrong on this site." }, { status: 500 });
    } finally { done(); }
  },
  async scheduled(event: ScheduledController, given: Env, later: ExecutionContext) {
    const { env, done } = meter({ ...given, LATER: (p) => later.waitUntil(p) }, `schedule ${event.cron}`);
    // One timer does everything, because a free account has five for all its projects. Old records go once a day. Every
    // other round looks for changes, then gives back ended addresses, unless the changes already used the round.
    const now = new Date(event.scheduledTime);
    if (now.getUTCHours() === 3 && now.getUTCMinutes() >= 45) await purge(env, now, "records");
    else {
      const round = await checkFeeds(env);
      console.log(JSON.stringify({ round, ended: round.changes ? "next time" : await reclaim(env, now) }));
    }
    done();
  },
} satisfies ExportedHandler<Env>;

async function get(request: Request, url: URL, env: Env, target: Target): Promise<Response> {
  const path = url.pathname;
  if (path === "/changes.json" && target.kind === "partner") return changeFeed(env, target.key, request, url);
  // Public agent files. Readable by any site, and never dependent on who is asking.
  if (path.endsWith(".json") && !path.startsWith("/api/")) {
    if (path === "/.well-known/partner-key.json" && target.kind === "partner") {
      const jwk = publicPart((JSON.parse(env.PARTNER_KEYS) as Record<PartnerKey, JsonWebKey>)[target.key]);
      return json({ version: 1, use: "Verifies signed requests and answers from this origin.", key: jwk, thumbprint: await thumbprint(jwk) }, { headers: PUBLIC });
    }
    const { site, network } = await compile(env, target);
    const files: Record<string, unknown> = {
      "/agent-manifest.json": site.manifest, [`/${network}.network.json`]: site.network, "/links.json": site.links, "/actions.json": site.pageActions,
      "/bridge/agent-manifest.json": site.bridgeManifest, "/bridge/actions.json": site.bridgeActions,
    };
    return path in files ? json(files[path], { headers: PUBLIC }) : json({ error: "Not found." }, { status: 404, headers: PUBLIC });
  }
  if (path === "/connect/google/callback" && target.kind === "vow") {
    const label = (url.searchParams.get("state") ?? "").split(".")[0] ?? "";
    return forwardGoogle(env, url, /^[a-z0-9-]{3,63}$/.test(label) && (await findSite(new URL(originOf(env, label)), env))?.kind === "tenant");
  }
  if (path === "/connect/google/finish" && target.kind === "tenant") {
    const { actor, session } = await whoIs(target.w.env, request, target.w.db, target.w.site.label), home = new URL("/", url);
    let problem = ""; try { problem = await finishGoogle(target.w, actor, session?.hash ?? null, url.searchParams); } catch (e) { if (!(e instanceof Refusal)) throw e; problem = e.message; }
    // The one-time code must not stay in the address bar or the history.
    home.hash = problem ? `connect=${encodeURIComponent(problem)}` : "connect=ok";
    return new Response(null, { status: 303, headers: { location: home.href, "cache-control": "no-store", "referrer-policy": "no-referrer" } });
  }
  const act = ACTION.exec(path);
  if (act) return json(await runAction(request, env, target, act[1] as Door, act[2]!, readInput(request)));
  if (path === "/api/state") {
    const { body, cookies, paid } = await state(request, env, target);
    const role = String((body as { role?: string }).role ?? ""), budgets = budgetsFor(readBudgets(env.MODEL_BUDGETS), role);
    return json({ ...(body as object), budgets, ...(paid ? { paidBudgets: paidFor(budgets, role) } : {}) }, { cookies });
  }
  if (path === "/api/answer" && target.kind === "tenant" && target.w.site.kind === "wedding") return json(await answerNow(target.w, (await whoIs(target.w.env, request, target.w.db, target.w.site.label)).actor, url.searchParams), { headers: { "cache-control": "no-store" } });
  if ((path === "/api/memory" || path === "/api/memory/export") && target.kind === "tenant") {
    const { actor } = await whoIs(target.w.env, request, target.w.db, target.w.site.label);
    if (actor.role !== "couple") throw new Refusal("Only the couple can see this.");
    return json(await (path === "/api/memory" ? remembered(target.w) : exportAll(target.w)));
  }
  if (path === "/api/service/compare" && target.kind === "tenant" && target.w.site.kind === "wedding") {
    // The same compiler, without and with this service: what the approval really changed.
    if ((await whoIs(target.w.env, request, target.w.db, target.w.site.label)).actor.role !== "couple") throw new Refusal("Only the couple can see this.");
    const c = await connection(target.w, url.searchParams.get("id"), "mcp");
    return json({ ok: true, active: c.status === "active", before: (await target.w.compile(target.w.site, undefined, c.id)).network, after: c.blueprint ? (await target.w.compile(target.w.site, [{ id: c.id, contract: JSON.parse((c.status === "active" ? c.contract : c.offered)!), blueprint: JSON.parse(c.blueprint), site: siteOf(c) }])).network : null });
  }
  if (path.startsWith("/api/")) return json({ ok: false, reason: "Not found." }, { status: 404 });

  const file = path === "/bridge/action-bridge.html" || path === "/bridge/bridge-actions.js" || path === "/site-actions.js" || path === "/call.js" || path === "/favicon.svg";
  const page = path === "/" || path === "/index.html";
  if (!file && !page) return new Response("Not found", { status: 404 });
  const asset = await env.ASSETS.fetch(new Request(new URL(page ? "/" : path, url), { method: request.method }));
  const response = new Response(asset.body, asset);
  const bridge = path.startsWith("/bridge/");
  const connect = env.SCHEME === "http" ? "'self' https: http://*.localhost:* http://localhost:* http://127.0.0.1:*" : "'self' https:";
  const frames = env.SCHEME === "http" ? "https: http://*.localhost:* http://localhost:* http://127.0.0.1:*" : "https:";
  response.headers.set("content-security-policy", [
    "default-src 'self'", `connect-src ${bridge ? "'self'" : connect}`, `frame-src ${bridge ? "'none'" : frames}`, "script-src 'self'", "worker-src 'self' blob:", "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:", "object-src 'none'", "base-uri 'none'", "form-action 'self'", `frame-ancestors ${bridge ? "*" : "'none'"}`,
  ].join("; "));
  if (env.APEX && env.SCHEME === "https") response.headers.set("strict-transport-security", "max-age=2592000");
  response.headers.set("referrer-policy", "no-referrer");
  response.headers.set("x-content-type-options", "nosniff");
  response.headers.set("cache-control", "no-cache");
  return response;
}

async function state(request: Request, env: Env, target: Target): Promise<{ body: unknown; cookies?: string[]; paid?: boolean }> {
  if (target.kind === "tenant") {
    const who = await whoIs(target.w.env, request, target.w.db, target.w.site.label);
    const [body, paid] = await Promise.all([viewState(target.w, who.actor, who.operator), pays(target.w, who.actor.role)]); // at the same moment, so it is one trip
    return { body, paid, cookies: who.session && who.actor.role !== "helper" ? await renew(env, target.w.db, who.session) : who.session || !readCookie(env, request, "s") ? [] : signOutCookies(env) };
  }
  if (target.kind === "vow") {
    const { me, cookies } = await whoIsAccount(request, env);
    return { body: { kind: "vow", network: "vow", businesses: businesses(env), account: await accountState(env, me) }, cookies };
  }
  return { body: { kind: "partner", partner: target.key, network: PARTNERS[target.key].network, brand: PARTNERS[target.key].brand } };
}

async function post(request: Request, url: URL, env: Env, target: Target): Promise<Response> {
  const body = (await request.json().catch(() => null)) as Record<string, any> | null;
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new Refusal("Send a JSON object.", 400);
  const act = ACTION.exec(url.pathname);
  if (act) return json(await runAction(request, env, target, act[1] as Door, act[2]!, body));
  if (target.kind === "vow" && url.pathname.startsWith("/api/account/")) {
    const { body: answer, cookies } = await accountPost(request, env, url.pathname.slice(13), body);
    return json(answer, { cookies });
  }
  if (target.kind === "partner" && target.key === "venue" && url.pathname === "/api/office/hours") return json(await changeHours(env, body));
  if (target.kind !== "tenant") throw new Refusal("Not found.", 404);
  return tenantPost(request, url, env, target.w, body);
}

async function tenantPost(request: Request, url: URL, env: Env, w: Wedding, body: Record<string, any>): Promise<Response> {
  const { db, site } = w;
  if (url.pathname === "/api/enter") {
    const { actor, cookies } = await enter(env, db, site.label, body.token);
    return json({ ok: true, role: actor.role }, { cookies });
  }
  const { actor, operator, session } = await whoIs(env, request, db, site.label);
  if (url.pathname === "/api/leave") {
    if (session) await db.run("DELETE FROM sessions WHERE tenant_id = ?1 AND token_hash = ?2", session.hash);
    return json({ ok: true }, { cookies: signOutCookies(env) });
  }
  if (url.pathname === "/api/demo/view") {
    if (!operator) throw new Refusal("Only the couple can switch view in a demo.");
    const view = String(body.view ?? "");
    const guest = /^guest:(g\d{3})$/.exec(view)?.[1];
    if (guest && !(await db.one("SELECT id FROM guests WHERE tenant_id = ?1 AND id = ?2", guest))) throw new Refusal("No such guest.", 404);
    if (view && view !== "public" && !(await db.one("SELECT id FROM tenants t JOIN sites s ON s.tenant_id = t.id WHERE s.tenant_id = ?1 AND t.persistent = 0"))) throw new Refusal("In a kept wedding you can only preview the public page.");
    if (!guest && !/^(|public|delegate:[\p{L} ]{1,24}|vendor:[\w-]{1,24})$/u.test(view)) throw new Refusal("Unknown view.", 400);
    return json({ ok: true }, { cookies: [viewCookie(env, view)] });
  }
  if (url.pathname === "/api/handoff") {
    // Carry the current role to a sister site of the same wedding with a link that works once.
    if (actor.role === "public") throw new Refusal("Sign in first.");
    const to = await db.one<{ label: string }>("SELECT label FROM sites WHERE tenant_id = ?1 AND label = ?2 AND status = 'active'", String(body.label ?? ""));
    if (!to) throw new Refusal("No such site in this wedding.", 404);
    const token = await entryLink(db, to.label, actor.role, actor.subject, 1, actor.account ?? null);
    return json({ ok: true, url: `${originOf(env, to.label)}/#enter=${token}` });
  }

  if (url.pathname === "/api/suggestion") {
    if (actor.role !== "couple") {
      if (actor.role !== "delegate" || body.choice !== "explore") throw new Refusal("Only the couple can decide this.");
    }
    const states = await w.suggestions();
    const keys = (Array.isArray(body.keys) ? body.keys : []).filter((k: unknown): k is string => typeof k === "string" && states.has(k));
    const choice = CHOICES.find((c) => c === body.choice) as Choice | undefined;
    if (!keys.length || !choice) throw new Refusal("Choose what to do about this need.", 400);
    if (actor.role === "delegate" && keys.some((k: string) => states.get(k)!.owner !== actor.subject)) throw new Refusal("You have not been asked to handle this.");
    if (actor.role === "couple" && choice !== "reenable" && keys.some((k: string) => states.get(k)!.owner)) throw new Refusal(`${states.get(keys[0]!)!.owner} is handling this. Take it back first.`, 409);
    const owner = String(body.owner ?? "").trim();
    if (choice === "delegate" && !/^[\p{L}][\p{L} ]{0,23}$/u.test(owner)) throw new Refusal("Give a first name for whoever will handle it.", 400);
    const placement = choice === "explore" && (body.placement === "internal" || body.placement === "external") ? body.placement : null;
    const now = new Date();
    await db.batch(keys.flatMap((key: string) => {
      const next = choose(states.get(key)!, choice, { owner, now });
      return [db.prepare(`INSERT INTO suggestions (tenant_id, key, state, owner, snooze_until, placement, updated_at) VALUES (?1,?2,?3,?4,?5,?6,?7)
        ON CONFLICT (tenant_id, key) DO UPDATE SET state = excluded.state, owner = excluded.owner, snooze_until = excluded.snooze_until, placement = excluded.placement, updated_at = excluded.updated_at`, key, next.state, next.owner, next.snoozeUntil, placement, now.toISOString()),
        db.event("suggestion", { need: key, choice, placement: placement ?? undefined }),
        recordChange(db, { key: `decision.${key}`, old: JSON.stringify(DECIDED[states.get(key)!.state] ?? "Open"), new: JSON.stringify(choice === "delegate" ? `Handed to ${owner}` : CHOSEN[choice] ?? choice), reason: cleanReason(body.reason), source: "page", actor: actorLabel(actor) })];
    }).concat(choice === "explore" ? [] : [db.prepare("UPDATE proposals SET status = 'superseded' WHERE tenant_id = ?1 AND status = 'waiting'")]));
    let invite: string | undefined;
    if (choice === "delegate") invite = `${originOf(env, site.label)}/#enter=${await entryLink(db, site.label, "delegate", owner, 72)}`;
    return json({ ok: true, invite });
  }
  if (url.pathname === "/api/draft") {
    if (actor.role !== "couple" && actor.role !== "delegate") throw new Refusal("Only the couple can ask for a draft.");
    return json(await saveProposal({ w, actor, args: {}, sly: {}, shared: false, proof: null }, null, "rules"));
  }

  if (actor.role !== "couple") throw new Refusal("Only the couple can do that.");
  switch (url.pathname) {
    case "/api/proposal/approve": return json(await approveProposal(w, String(body.id ?? ""), String(body.hash ?? "")));
    case "/api/proposal/decline": {
      const done = await db.run("UPDATE proposals SET status = 'declined', decided_at = ?3 WHERE tenant_id = ?1 AND id = ?2 AND status = 'waiting'", String(body.id ?? ""), new Date().toISOString());
      return json({ ok: !!done });
    }
    case "/api/change": return json(await decideChange(w, actor, body));
    case "/api/pass": return json(await givePass(w, body));
    case "/api/pass/end": return json(await endPass(w, String(body.id ?? "")));
    case "/api/google/start": return json(await startGoogle(w, actor, session?.hash ?? "", body.service));
    case "/api/google/check": return json(await checkGoogle(w, actor, String(body.id ?? "")));
    case "/api/google/remove": return json(await removeGoogle(w, actor, String(body.id ?? "")));
    case "/api/tasting/match": return json(await matchTasting(w, actor));
    case "/api/tasting/calendars": return json(await tastingToCalendars(w, actor, body));
    case "/api/drive/folder": return json(await setFolder(w, actor, body));
    case "/api/budget/preview": return json(await budgetPreview(w, actor));
    case "/api/budget/sync": return json(await budgetSync(w, actor, body));
    case "/api/helper/remove": return json(await removeHelper(w, body.label ? String(body.label) : null));
    case "/api/service/discover": return json(await discoverService(w, body));
    case "/api/service/site": return json(await discoverService(w, body, "site"));
    case "/api/service/visited": return json(await visited(w, body));
    case "/api/service/draft": return json(await draftService(w, body.id, null, "rules", String(body.purpose ?? ""), Array.isArray(body.tools) ? body.tools.map(String) : undefined));
    case "/api/service/approve": return json(await approveService(w, body.id, body.hash, body.catalog));
    case "/api/service/check": { const { session: _, ...r } = await checkService(w, body.id, body.catalog); return json(r); }
    case "/api/service/remove": return json(await removeService(w, body.id));
    case "/api/site/activate": return json(await activateSite(w, String(body.label ?? ""), body.passed === true));
    case "/api/demo/replies": return json(await replyWave(db, Number(body.wave)));
    case "/api/vendor": {
      if (site.kind !== "wedding") throw new Refusal("Connect businesses on the wedding site.", 400);
      return json(await connectVendor(env, db, body));
    }
    case "/api/vendor/remove": {
      const key = String(body.key ?? "");
      if (key in PARTNERS) throw new Refusal("This demo always keeps its built-in businesses.", 400);
      await db.batch([
        db.prepare("DELETE FROM vendors WHERE tenant_id = ?1 AND key = ?2", key),
        db.prepare("UPDATE grants SET revoked_at = ?3 WHERE tenant_id = ?1 AND vendor_key = ?2 AND revoked_at IS NULL", key, new Date().toISOString()),
        db.prepare("UPDATE sites SET version = version + 1 WHERE tenant_id = ?1 AND kind = 'wedding'"),
        db.event("disconnected", { key }),
      ]);
      return json({ ok: true });
    }
    case "/api/ai": return json(await setAllowance(w, actor, body));
    case "/api/grant": {
      const vendor = (await w.vendors()).find((v) => v.key === body.vendor_key);
      if (!vendor) throw new Refusal("Connect this business first.", 404);
      if (!vendor.public_key) throw new Refusal("This business publishes no key, so it cannot prove who it is. It can still read your public details.", 409);
      const days = Number(body.days ?? 30);
      if (!Number.isFinite(days) || days <= 0 || days > 180) throw new Refusal("Choose between 1 and 180 days.", 400);
      const id = `gr_${randomToken(9)}`, now = new Date();
      await db.batch([
        db.prepare("UPDATE grants SET revoked_at = ?3 WHERE tenant_id = ?1 AND vendor_key = ?2 AND revoked_at IS NULL", vendor.key, now.toISOString()),
        db.prepare("INSERT INTO grants (tenant_id, id, vendor_key, provider_origin, public_key, scopes, created_at, expires_at) VALUES (?1,?2,?3,?4,?5,?6,?7,?8)", id, vendor.key, new URL(vendor.site_url).origin, vendor.public_key, JSON.stringify(["meal_totals"]), now.toISOString(), new Date(now.getTime() + days * 86_400_000).toISOString()),
        db.event("access_given", { to: vendor.name, scope: "meal_totals", days }),
      ]);
      return json({ ok: true, id, peer_url: await w.peerUrl() });
    }
    case "/api/grant/revoke": {
      const done = await db.run("UPDATE grants SET revoked_at = ?3 WHERE tenant_id = ?1 AND id = ?2 AND revoked_at IS NULL", String(body.id ?? ""), new Date().toISOString());
      if (done) await db.event("access_ended", { grant: String(body.id).slice(0, 8) }).run();
      return json({ ok: !!done });
    }
    case "/api/invite": {
      const guest = await db.one<{ id: string }>("SELECT id FROM guests WHERE tenant_id = ?1 AND id = ?2", String(body.guest ?? ""));
      if (!guest) throw new Refusal("No such guest.", 404);
      return json({ ok: true, link: `${originOf(env, (await w.row()).label)}/#enter=${await entryLink(db, (await w.row()).label, "guest", guest.id, 24 * 180)}` });
    }
    case "/api/memory/prefer": return json(await savePreference(w, actor, body, "page"));
    case "/api/memory/forget": return json(await forget(w, body));
    case "/api/keep": {
      if (actor.kept) throw new Refusal("This wedding is already kept.", 409);
      return json({ ok: true, link: await makeLink(env, "keep", { tenant: db.tenant }, 30) });
    }
    case "/api/partner/invite": {
      if (!actor.owner) throw new Refusal("Only the person who keeps this wedding can invite their partner.");
      if (await db.one("SELECT account_id FROM members WHERE tenant_id = ?1 AND role = 'partner'")) throw new Refusal("This wedding already has two partners.", 409);
      return json({ ok: true, link: await makeLink(env, "partner", { tenant: db.tenant }, 7 * 24 * 60), days: 7 });
    }
    case "/api/partner/remove": {
      if (!actor.owner) throw new Refusal("Only the person who keeps this wedding can do that.");
      const gone = await db.one<{ account_id: string }>("SELECT account_id FROM members WHERE tenant_id = ?1 AND role = 'partner'");
      if (!gone) throw new Refusal("There is no second partner.", 404);
      await endGoogle(w, await db.all<any>("SELECT * FROM connections WHERE tenant_id = ?1 AND account_id = ?2", gone.account_id));
      await db.batch([...["members", "sessions", "entry_links", "oauth_grants"].map((t) => db.prepare(`DELETE FROM ${t} WHERE tenant_id = ?1 AND account_id = ?2`, gone.account_id)), db.event("partner_removed", {})]);
      return json({ ok: true });
    }
    case "/api/wedding/pause": return json(await setPaused(env, w, actor, body.paused === true));
    case "/api/wedding/delete": {
      if (actor.kept && !actor.owner) throw new Refusal("Only the person who keeps this wedding can delete it.");
      if (String(body.confirm ?? "").trim().toLowerCase() !== (await w.brand()).toLowerCase()) throw new Refusal(`Type "${await w.brand()}" to confirm.`, 400);
      await endGoogle(w, await db.all<any>("SELECT * FROM connections WHERE tenant_id = ?1 AND kind <> 'mcp'"));
      await deleteWedding(env, db.tenant);
      return json({ ok: true }, { cookies: signOutCookies(env) });
    }
    case "/api/assistant/end": {
      const [ended] = await revokeGrant(w, String(body.id ?? ""));
      if (ended!.meta.changes) await db.event("assistant_ended", { by: "the couple" }).run();
      return json({ ok: !!ended!.meta.changes });
    }
    case "/api/invite/end": {
      const guest = String(body.guest ?? "");
      await db.batch(["entry_links", "sessions"].map((t) => db.prepare(`DELETE FROM ${t} WHERE tenant_id = ?1 AND role = 'guest' AND subject = ?2`, guest)));
      return json({ ok: true });
    }
    case "/api/details": return json(await saveDetails(w, actor, body));
    case "/api/budget": return json(await saveBudget(w, actor, body));
  }
  throw new Refusal("Not found.", 404);
}

