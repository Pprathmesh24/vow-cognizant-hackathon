import { describe, expect, it } from "vitest";
import { openDb } from "./db.ts";
import { Client, newWedding, open } from "./helpers.ts";

/** The first database trip finds the site and asks who is calling. It must be as strict as two separate questions were. */
describe("who is calling, asked together with which site this is", () => {
  it("a session opens only its own wedding, for reading, acting and letting an assistant in", async () => {
    const a = await newWedding(), b = await newWedding("Ida", "Lou"), crossed = new Client(b.origin, new Map(a.couple.cookies));
    const seen = await crossed.state(); expect(seen.role).toBe("public"); for (const k of ["guests", "budget", "vendors", "events"]) expect(seen[k]).toBeUndefined();
    expect((await crossed.post("/api/grant", { vendor_key: "caterer" })).ok).toBe(false);
    expect((await crossed.act("get_meal_totals")).ok).toBe(false);
    const ask = await fetch(`${b.origin}/oauth/authorize?client_id=x`, { headers: { cookie: [...crossed.cookies].map(([k, v]) => `${k}=${v}`).join("; ") } }); expect(ask.status).toBeGreaterThanOrEqual(400);
    expect((await a.couple.state()).role).toBe("couple"); expect((await b.couple.state()).role).toBe("couple");
  });
  it("a session row that names another wedding is refused, even under the right address", async () => {
    const a = await newWedding(), b = await newWedding("Ida", "Lou"), { db, close } = openDb("apps/edge", false);
    // Damaged on purpose: the row keeps its address but belongs to somebody else.
    try { const label = new URL(a.origin).hostname.split(".")[0]!, other = (db.prepare("SELECT tenant_id FROM sites WHERE label = ?").get(new URL(b.origin).hostname.split(".")[0]!) as any).tenant_id; db.prepare("UPDATE sessions SET tenant_id = ? WHERE label = ?").run(other, label); } finally { close(); }
    expect((await a.couple.state()).role).toBe("public");
  });
  it("ended and expired sessions stop at the next request", async () => {
    const a = await newWedding(), copy = new Client(a.origin, new Map(a.couple.cookies)); expect((await copy.state()).role).toBe("couple");
    await a.couple.post("/api/leave"); expect((await copy.state()).role).toBe("public");
    const c = await newWedding("Ada", "Max"), { db, close } = openDb("apps/edge", false); try { db.prepare("UPDATE sessions SET expires_at = '2020-01-01T00:00:00.000Z' WHERE label = ?").run(new URL(c.origin).hostname.split(".")[0]!); } finally { close(); }
    expect((await c.couple.state()).role).toBe("public"); expect((await c.couple.post("/api/invite", { guest: "g001" })).ok).toBe(false);
  });
  it("a one-time link opens once, however many people press it together; a guest's own link keeps working", async () => {
    const a = await newWedding(), { url } = await a.couple.post("/api/handoff", { label: new URL(a.origin).hostname.split(".")[0] }); expect(url).toContain("#enter=");
    const tries = await Promise.all(Array.from({ length: 6 }, () => open(url))); expect(tries.filter((t) => t.entered.ok)).toHaveLength(1);
    const { link } = await a.couple.post("/api/invite", { guest: "g001" }); for (let i = 0; i < 2; i++) expect((await open(link)).entered).toMatchObject({ ok: true, role: "guest" });
    const elsewhere = link.replace(a.origin, (await newWedding("Ida", "Lou")).origin); expect((await open(elsewhere)).entered.ok).toBe(false);
  });
});
