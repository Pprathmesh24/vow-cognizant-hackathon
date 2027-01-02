import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript
import { makeBatch, readBatch } from "../../packages/ops/allow.mjs";
// @ts-expect-error plain JavaScript
import { analyse } from "../../packages/ops/analyse.mjs";
// @ts-expect-error plain JavaScript
import { work } from "../../packages/ops/work.mjs";
// @ts-expect-error plain JavaScript
import { cost, stop } from "../../tools/ops.mjs";
// @ts-expect-error plain JavaScript
import { readTail } from "../../tools/hosted.mjs";
// @ts-expect-error a plain script
import { LIMIT_MS, summary } from "../../tools/cpu.mjs";

const row = (over = {}) => ({ hour: "2026-12-31T10", name: "connector_call", slot: "florist.example", release: "aaaa", schema: "one", outcome: "ok", count: 10, ms: 900, ...over });
const quiet = (slot: string, schema = "one") => Array.from({ length: 6 }, (_, i) => row({ hour: `2026-12-31T0${i + 2}`, slot, schema }));

describe("what may be sent for operations", () => {
  it("carries no address, version or hash, only labels", () => {
    const { text, key } = makeBatch([row(), row({ slot: "music.example" })]); expect(text).not.toMatch(/example|aaaa|one/); expect(JSON.parse(text).counters.map((c: any) => c.slot)).toEqual(["c1", "c2"]); expect(key.c.c1).toBe("florist.example");
  });
  it("refuses anything that is not a listed counter, rather than cleaning it", () => {
    const good = JSON.parse(makeBatch([row()]).text), tryIt = (f: (b: any) => void) => { const b = structuredClone(good); f(b); return readBatch(JSON.stringify(b)).ok; };
    expect(tryIt(() => {})).toBe(true);
    for (const bad of [(b: any) => (b.note = "Asha"), (b: any) => (b.counters[0].prompt = "hello"), (b: any) => (b.counters[0].slot = "florist.example"), (b: any) => (b.counters[0].slot = "c1 "), (b: any) => (b.counters[0].name = "Asha Patel"), (b: any) => (b.counters[0].outcome = "sk-or-v1-abc"), (b: any) => (b.counters[0].count = 1.5), (b: any) => (b.counters[0].count = -1), (b: any) => (b.counters[0].hour = "yesterday"), (b: any) => (b.kind = "real"), (b: any) => b.counters.push(b.counters[0]), (b: any) => (b.counters = []), (b: any) => (b.counters = Array(201).fill(b.counters[0]))]) expect(tryIt(bad), String(bad)).toBe(false);
    expect(readBatch("x".repeat(70_000)).ok).toBe(false); expect(readBatch("[1]").ok).toBe(false);
  });
});

describe("the analysis", () => {
  const run = (rows: any[]) => analyse(readBatch(makeBatch(rows, "synthetic").text).batch);
  it("finds a connector that began failing when its schema changed, and only that one", () => {
    const r = run([...quiet("a"), ...quiet("b"), row({ slot: "a", schema: "two", outcome: "bad_answer", count: 6 }), row({ slot: "a", schema: "two", count: 1 }), row({ slot: "b" })]);
    expect(r.incidents).toEqual([expect.objectContaining({ where: "c1", failed: 6, calls: 7, new_schema: ["s3"], new_release: [], likely_cause: "the service changed what it offers", act_on: "c1" })]); expect(r.healthy).toEqual(["connector_call c2"]);
  });
  it("points at our release only when several connectors fail with it", () => {
    const fail = (slot: string) => row({ slot, release: "bbbb", outcome: "bad_answer", count: 8 });
    expect(run([...quiet("a"), ...quiet("b"), fail("a"), fail("b")]).incidents.map((i: any) => [i.likely_cause, i.act_on])).toEqual([["our own release", "release"], ["our own release", "release"]]);
    expect(run([...quiet("a"), ...quiet("b"), fail("a"), row({ slot: "b", release: "bbbb" })]).incidents[0].likely_cause).toBe("the service itself");
  });
  it("stays quiet about a few failures, an unknown newcomer and the usual share", () => {
    expect(run([...quiet("a"), row({ outcome: "unreachable", count: 2 })]).incidents).toEqual([]); expect(run([row({ outcome: "bad_answer", count: 2 })]).incidents).toEqual([]);
    const shaky = Array.from({ length: 6 }, (_, i) => [row({ hour: `2026-12-31T0${i + 2}`, count: 6 }), row({ hour: `2026-12-31T0${i + 2}`, outcome: "unreachable", count: 4 })]).flat();
    expect(run([...shaky, row({ count: 6 }), row({ outcome: "unreachable", count: 4 })]).incidents).toEqual([]);
    expect(run([...quiet("a"), row({ outcome: "refused", count: 40 }), row({ outcome: "held_back", count: 40 })]).incidents).toEqual([]); // our own safety saying no is not a fault
  });
});

describe("the job that would run on AWS, run here", () => {
  const text = makeBatch([...quiet("a"), row({ slot: "a", outcome: "bad_answer", count: 8 })], "synthetic").text;
  const world = (over: any = {}) => { const files = new Map([["inbox/day.json", over.text ?? text]]), lines: string[] = []; return { files, lines, go: (key = "inbox/day.json", now = "2027-01-02T09:00:00Z") => work({ key }, { env: { PER_DAY: "1", CUTOFF: "2027-01-15", PAUSED: "false", ...over.env }, now: new Date(now), readBatch, analyse, log: (l: string) => lines.push(l), get: async (k: string) => files.get(k), putOnce: async (k: string, v: string) => (files.has(k) ? false : (files.set(k, v), true)) }) }; };
  it("gives the same answer as the local analyser, once a day", async () => {
    const w = world(); expect(await w.go()).toEqual({ done: true, incidents: 1 }); expect(JSON.parse(w.files.get("results/2027-01-02-day.json")!)).toEqual(analyse(JSON.parse(text)));
    expect(await w.go()).toMatchObject({ done: false, why: "today's allowance is used" }); expect(await w.go(undefined, "2027-01-03T09:00:00Z")).toMatchObject({ done: true });
    const metric = JSON.parse(w.lines[0]!); expect(metric._aws.CloudWatchMetrics[0].Dimensions).toEqual([[]]); expect(metric.Incidents).toBe(1);
  });
  it("stops when paused, past its date, given another file, or given a bad batch", async () => {
    expect((await world({ env: { PAUSED: "true" } }).go()).why).toBe("paused"); expect((await world().go(undefined, "2027-01-15T00:00:00Z")).why).toBe("past its end date"); expect((await world({ env: { CUTOFF: "" } }).go()).why).toBe("past its end date");
    for (const k of ["results/x.json", "inbox/../secrets.json", "inbox/A.json", ""]) expect((await world().go(k)).why).toMatch(/not a batch name/);
    expect((await world({ text: '{"v":1,"kind":"synthetic","counters":[],"guest":"Asha"}' }).go()).done).toBe(false);
  });
});

describe("cost and the kill switch", () => {
  it("stays under a cent a month at the worst its settings allow, before any credit", () => {
    const c = cost(); expect(c.one_run.usual.total).toBeLessThan(0.0001); expect(c.one_month.worst_configured.total).toBeLessThan(0.01); expect(c.one_month.started_100_times_a_day_by_mistake.total).toBeLessThan(1);
    expect(c.metrics_and_alarms_a_month.if_other_projects_used_the_allowance).toBeCloseTo(1.1);
    const l = JSON.parse(readFileSync("infra/aws/limits.json", "utf8")); expect(l.batches_per_day).toBe(1); expect(l.max_batch_bytes).toBe(65_536);
  });
  it("stops only our own function and timer, in the right account", async () => {
    const calls: string[] = [], run = async (a: string[]) => { calls.push(a.join(" ")); return a[0] === "sts" ? { code: 0, out: '{"Account":"123456789012"}', err: "" } : a[0] === "scheduler" ? { code: 254, out: "", err: "ResourceNotFoundException" } : { code: 0, out: "", err: "" }; };
    expect(await stop({ account: "123456789012", run, log: () => {} })).toEqual(["function stopped", "timer: not there"]); expect(calls.slice(1).every((c) => /vow-ops-/.test(c))).toBe(true); expect(calls.join()).not.toMatch(/budget|iam|organizations|close/);
    calls.length = 0; await expect(stop({ account: "999999999999", run, log: () => {} })).rejects.toThrow(/different account/); expect(calls).toHaveLength(1);
  });
  it("reads Cloudflare's processor times and nothing else from its log stream", () => {
    const e = (cpu: number, outcome = "ok") => JSON.stringify({ scriptName: "stg-vow", outcome, cpuTime: cpu, wallTime: 20, event: { request: { url: "https://x.example/api/state?a=1", method: "GET", headers: { cookie: "s=secret{" } } }, logs: [] }, null, 2);
    expect(readTail(`note\n${e(4)}\n${e(12, "exceededCpu")}\n{"half":`)).toEqual([{ worker: "stg-vow", what: "GET /api/state", cpu_ms: 4, wall_ms: 20, outcome: "ok" }, { worker: "stg-vow", what: "GET /api/state", cpu_ms: 12, wall_ms: 20, outcome: "exceededCpu" }]);
  });
  it("keeps our own benchmark's label, never another part of an address, and counts against the fixed 10 ms", () => {
    const e = (cpu: number, bench: string) => JSON.stringify({ scriptName: "vow", outcome: "ok", cpuTime: cpu, wallTime: 20, event: { request: { url: `https://x.example/api/state?token=private&bench=${bench}`, method: "GET" } } });
    const seen = readTail([e(3, "page"), e(10, "page"), e(11, "page"), e(5, "Not%20a%20label"), e(1, "file")].join("\n")); expect(JSON.stringify(seen)).not.toMatch(/private|label/); expect(LIMIT_MS).toBe(10);
    expect(summary(seen)).toEqual([{ work: "page", requests: 3, middle_ms: 10, p95_ms: 11, slowest_ms: 11, over_10_ms: 1, stopped: 0 }, { work: "file", requests: 1, middle_ms: 1, p95_ms: 1, slowest_ms: 1, over_10_ms: 0, stopped: 0 }, { work: "everything", requests: 4, middle_ms: 6.5, p95_ms: 11, slowest_ms: 11, over_10_ms: 1, stopped: 0 }]);
  });
});

it("a noticed change of tools counts as a cause even when every failing call used the old ones", () => {
  const r = analyse(readBatch(makeBatch([...quiet("a"), row({ slot: "a", outcome: "bad_answer", count: 6 }), row({ slot: "a", schema: "two", outcome: "changed", count: 1, ms: 0 })], "synthetic").text).batch);
  expect(r.incidents[0]).toMatchObject({ new_schema: ["s2"], likely_cause: "the service changed what it offers", calls: 6 });
});
