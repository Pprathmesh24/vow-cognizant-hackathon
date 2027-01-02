import { randomToken, sha256 } from "../../../packages/genesis/src/index.ts";
import type { TenantDb } from "./db.ts";
import { type Actor, type Env, Refusal, type Role } from "./env.ts";
import { livePass } from "./passes.ts";

const HOURS = 3_600_000;
/**
 * On our own domain every site is a sibling of every other, so one could set a cookie for all of them. Browsers let
 * nobody but the host itself set a "__Host-" cookie. Elsewhere the plain names stay, so nobody is signed out.
 */
const named = (env: Env, name: string) => (env.APEX && env.SCHEME === "https" ? `__Host-${name}` : name);
export const cookie = (env: Env, name: string, value: string, maxAge: number) => `${named(env, name)}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${env.SCHEME === "https" ? "; Secure" : ""}`;
export const readCookie = (env: Env, request: Request, short: string) => { const name = named(env, short); return (request.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1) ?? null; };

/** A link that signs someone in. Guests may reuse theirs; every other link works once. */
export async function entryLink(...of: Parameters<typeof entryRow>) {
  const { token, row } = await entryRow(...of);
  await row.run();
  return token;
}
/** The same link, not saved yet, so a new wedding can save it in the same trip as everything else. */
export async function entryRow(db: TenantDb, label: string, role: Exclude<Role, "public">, subject: string | null, hours = 24, account: string | null = null) {
  const token = randomToken();
  return { token, row: db.prepare("INSERT INTO entry_links (tenant_id, token_hash, label, role, subject, expires_at, account_id) VALUES (?1,?2,?3,?4,?5,?6,?7)", await sha256(token), label, role, subject, new Date(Date.now() + hours * HOURS).toISOString(), account) };
}

export async function enter(env: Env, db: TenantDb, label: string, token: unknown): Promise<{ actor: Actor; cookies: string[] }> {
  const now = new Date().toISOString();
  const hash = await sha256(String(token ?? ""));
  type Link = { role: Role; subject: string | null; account_id: string | null };
  // Checking a link and using it up are one statement, so two people cannot both open it.
  const take = (who: string) => db.one<Link>(`UPDATE entry_links SET used_at = ?3 WHERE tenant_id = ?1 AND token_hash = ?2 AND label = ?4 AND expires_at > ?3 AND role ${who} AND (used_at IS NULL OR role = 'guest') RETURNING role, subject, account_id`, hash, now, label);
  let link = await take("<> 'helper'"), pass: Awaited<ReturnType<typeof livePass>> = null;
  if (!link) {
    // A helper's link opens only during their time, and is not used up by trying early.
    const helper = await db.one<Link>("SELECT role, subject, account_id FROM entry_links WHERE tenant_id = ?1 AND token_hash = ?2 AND label = ?3 AND expires_at > ?4 AND role = 'helper'", hash, label, now);
    pass = helper && (await livePass(db, helper.subject, now));
    if (helper && !pass) throw new Refusal("This link works only during the time you were asked to help.");
    link = helper && (await take("= 'helper'"));
  }
  const until = Math.min(Date.now() + 14 * 24 * HOURS, pass ? Date.parse(pass.ends_at) : Infinity);
  if (!link) throw new Refusal("This link has expired or was already used.");
  const session = randomToken();
  await db.run("INSERT INTO sessions (tenant_id, token_hash, label, role, subject, expires_at, account_id, created_at) VALUES (?1,?2,?3,?4,?5,?6,?7,?8)", await sha256(session), label, link.role, link.subject, new Date(until).toISOString(), link.account_id, now);
  return { actor: { role: link.role, subject: link.subject }, cookies: [cookie(env, "s", session, 14 * 86_400), cookie(env, "view", "", 0)] };
}

const SESSION = `SELECT s.tenant_id, s.role, s.subject, s.account_id, s.created_at, s.expires_at, t.persistent, m.role AS member, a.name FROM sessions s JOIN tenants t ON t.id = s.tenant_id
    LEFT JOIN members m ON m.tenant_id = s.tenant_id AND m.account_id = s.account_id LEFT JOIN accounts a ON a.id = m.account_id WHERE`;
/** What the first trip already found out about this request, for one use. A second look asks the database again. */
const early = new WeakMap<TenantDb, { hash: string; label: string; row: any }>();
/**
 * Lets the first trip, which finds the site, also ask who is calling. The site's tenant is not known yet, so the session is
 * looked up under the address, and its own tenant must then be the one the address led to.
 */
export async function askEarly(env: Env, request: Request, label: string) {
  const token = readCookie(env, request, "s"); if (!token) return null;
  const hash = await sha256(token), now = new Date().toISOString();
  return { statement: env.DB.prepare(`${SESSION} s.label = ?1 AND s.token_hash = ?2 AND s.expires_at > ?3`).bind(label, hash, now), keep: (db: TenantDb, row: any) => void early.set(db, { hash, label, row: row?.tenant_id === db.tenant ? row : null }) };
}

/**
 * Who is calling. In a demo, the "view" cookie lets the couple look at the site as somebody else.
 * It only works from a couple's session and can only name a lesser role. In a kept wedding it can
 * only show the public page, and a couple's session counts only while its account is a member.
 */
export async function whoIs(env: Env, request: Request, db: TenantDb, label: string): Promise<{ actor: Actor; operator: boolean; session?: { hash: string; token: string; created: string; expires: string } }> {
  const nobody = { actor: { role: "public" as const, subject: null }, operator: false };
  const token = readCookie(env, request, "s");
  if (!token) return nobody;
  const hash = await sha256(token);
  const known = early.get(db); early.delete(db);
  const s = known?.hash === hash && known.label === label ? known.row : await db.one<any>(`${SESSION} s.tenant_id = ?1 AND s.token_hash = ?2 AND s.label = ?3 AND s.expires_at > ?4`, hash, label, new Date().toISOString());
  if (!s) return nobody;
  const session = { hash, token, created: s.created_at ?? new Date().toISOString(), expires: s.expires_at };
  if (s.role === "helper" && !(await livePass(db, s.subject))) return nobody;
  if (s.role !== "couple") return { actor: { role: s.role, subject: s.subject, kept: !!s.persistent }, operator: false, session };
  if (s.persistent && !s.member) return nobody;
  const [role, subject] = decodeURIComponent(readCookie(env, request, "view") ?? "").split(":");
  if (role === "public") return { actor: { role: "public", subject: null }, operator: true, session };
  if (!s.persistent && (role === "guest" || role === "delegate" || role === "vendor")) return { actor: { role, subject: subject ?? "" }, operator: true, session };
  return { actor: s.persistent ? { role: "couple", subject: s.name, account: s.account_id, owner: s.member === "owner", kept: true } : { role: "couple", subject: null }, operator: true, session };
}

/** Someone who keeps coming back stays signed in, for at most 90 days in all. */
export async function renew(env: Env, db: TenantDb, session: { hash: string; token: string; created: string; expires: string }): Promise<string[]> {
  const now = Date.now(), left = Date.parse(session.expires) - now, until = Math.min(now + 14 * 24 * HOURS, Date.parse(session.created) + 90 * 24 * HOURS);
  if (left > 7 * 24 * HOURS || until <= Date.parse(session.expires)) return [];
  await db.run("UPDATE sessions SET expires_at = ?3 WHERE tenant_id = ?1 AND token_hash = ?2", session.hash, new Date(until).toISOString());
  return [cookie(env, "s", session.token, Math.floor((until - now) / 1000))];
}

export const viewCookie = (env: Env, view: string) => cookie(env, "view", encodeURIComponent(view), view ? 86_400 : 0);
export const signOutCookies = (env: Env) => [cookie(env, "s", "", 0), cookie(env, "view", "", 0)];
