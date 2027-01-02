import { type CompiledSite, compileSite } from "../../../packages/genesis/src/index.ts";
import { type PartnerKey, PARTNERS, partnerSite, vowSite } from "../../../packages/vow/src/sites.ts";
import { isReserved } from "./addresses.ts";
import { TenantDb } from "./db.ts";
import { type Env, originOf } from "./env.ts";
import { catererPeer } from "./platform.ts";
import { askEarly } from "./sessions.ts";
import { type SiteRow, Wedding } from "./wedding.ts";

/** Which site an address belongs to. */
export type Target = { kind: "vow" } | { kind: "partner"; key: PartnerKey } | { kind: "tenant"; w: Wedding };

/** Pages and actions that depend on who is asking. Public files never look at a session. */
const PERSONAL = /^\/(api|oauth|connect|llm)\//;

export async function findSite(url: URL, env: Env, request?: Request): Promise<Target | null> {
  if (env.APEX && url.host === env.BASE_HOST) return { kind: "vow" };
  const suffix = `.${env.BASE_HOST}`, prefix = env.SITE_PREFIX ?? "";
  if (!url.host.endsWith(suffix) || !url.host.startsWith(prefix)) return null;
  const label = url.host.slice(prefix.length, -suffix.length);
  if (label === "vow") return { kind: "vow" };
  for (const key of Object.keys(PARTNERS) as PartnerKey[]) if (PARTNERS[key].host === label) return { kind: "partner", key };
  if (!/^[a-z0-9-]{3,63}$/.test(label) || isReserved(label)) return null;
  // The host name is what selects a tenant, so this one lookup is not tenant-scoped.
  const now = new Date().toISOString(), find = env.DB.prepare("SELECT s.*, t.created_at AS since, t.paused_at FROM sites s JOIN tenants t ON t.id = s.tenant_id WHERE s.label = ? AND s.status IN ('staged','active') AND t.expires_at > ?").bind(label, now);
  // Each trip to the database costs more processor time than all our own work on a page, so both questions go together.
  const who = request && PERSONAL.test(url.pathname) ? await askEarly(env, request, label) : null;
  const [sites, sessions] = who ? await env.DB.batch<any>([find, who.statement]) : [await find.all<SiteRow>()], site = sites!.results[0] as SiteRow | undefined;
  if (!site) return null;
  const db = new TenantDb(env.DB, site.tenant_id); who?.keep(db, sessions!.results[0]);
  return { kind: "tenant", w: new Wedding(env, db, site) };
}

/** Where a request should have gone: plain http, www and the platform's old name all lead to one address. */
export function movedTo(url: URL, env: Env): string | null {
  if (!env.APEX) return null;
  const host = url.host === `www.${env.BASE_HOST}` || url.host === `vow.${env.BASE_HOST}` ? env.BASE_HOST : url.host;
  if (host === url.host && url.protocol === `${env.SCHEME}:`) return null;
  return `${env.SCHEME}://${host}${url.pathname}${url.search}`;
}

/** Vow's own site and the businesses' sites hold no private data and depend only on settings, so each is built once for those settings. */
const built = new Map<string, CompiledSite>();
const once = (settings: unknown[], make: () => CompiledSite) => {
  const id = JSON.stringify(settings), had = built.get(id);
  if (had) return had;
  if (built.size > 20) built.clear();
  const site = make(); built.set(id, site); return site;
};

export async function compile(env: Env, target: Target): Promise<{ site: CompiledSite; network: string }> {
  const siteEnv = (label: string) => {
    const baseUrl = originOf(env, label);
    return { baseUrl, model: env.MODEL_NAME, router: { baseUrl: `${baseUrl}/llm/v1`, byokUrl: env.BYOK_ROUTER, publisherFunded: true } };
  };
  if (target.kind === "tenant") return { site: await target.w.compile(), network: target.w.networkName() };
  if (target.kind === "partner") { const at = siteEnv(PARTNERS[target.key].host); return { site: once([target.key, at], () => compileSite(partnerSite(at, target.key))), network: PARTNERS[target.key].network }; }
  const peer = (key: PartnerKey) => `${originOf(env, PARTNERS[key].host)}/${PARTNERS[key].network}`;
  const at = siteEnv("vow"), links = { rooms: peer("rooms"), coaches: peer("coaches"), venue: peer("venue"), photography: peer("photography"), caterer: env.CATERER_URL ? catererPeer(env) : null };
  return { site: once(["vow", at, links], () => compileSite(vowSite(at, links))), network: "vow" };
}
