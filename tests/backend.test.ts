import { beforeAll, describe, expect, it, vi } from "vitest";

// next/headers only exists inside a request; give the session code a tiny fake.
const jar = new Map<string, string>(); let authHeader: string | null = null;
vi.mock("next/headers", () => ({
  cookies: () => ({ get: (k: string) => (jar.has(k) ? { value: jar.get(k) } : undefined), set: (k: string, v: string) => void jar.set(k, v), delete: (k: string) => void jar.delete(k) }),
  headers: () => ({ get: (k: string) => (k.toLowerCase() === "authorization" ? authHeader : k === "user-agent" ? "vitest" : null) }),
}));
vi.mock("next/navigation", () => ({ redirect: (u: string) => { throw new Error("REDIRECT:" + u); } }));

let account: typeof import("@/server/services/account");
let tasks: typeof import("@/server/services/tasks");
let goals: typeof import("@/server/services/goals");
let session: typeof import("@/server/auth/session");
let tokens: typeof import("@/server/auth/tokens");
let google: typeof import("@/server/auth/google");
let data: typeof import("@/server/data");
let summary: typeof import("@/server/summary");
let rl: typeof import("@/server/auth/rate-limit");
let db: typeof import("@/server/db/client");
let respond: typeof import("@/server/http/respond");

beforeAll(async () => {
  [account, tasks, goals, session, tokens, google, data, summary, rl, db, respond] = await Promise.all([
    import("@/server/services/account"), import("@/server/services/tasks"), import("@/server/services/goals"), import("@/server/auth/session"),
    import("@/server/auth/tokens"), import("@/server/auth/google"), import("@/server/data"), import("@/server/summary"), import("@/server/auth/rate-limit"),
    import("@/server/db/client"), import("@/server/http/respond"),
  ]);
});

let ipSeq = 0;
const mk = async (email: string) => {
  const r: any = await account.register({ name: "Test", email, password: "password123", tz: "Asia/Kolkata" }, `10.0.${Math.floor(ipSeq / 250)}.${ipSeq++ % 250}`);
  expect(r.ok).toBe(true);
  return (await data.getUserById(r.data.userId))!;
};

describe("migrations", () => {
  it("applied every migration once", async () => {
    const { MIGRATIONS } = await import("@/server/db/migrations");
    const rows = await db.query<{ id: number }>("select id from schema_migrations order by id");
    expect(rows.map((r) => Number(r.id))).toEqual(MIGRATIONS.map((m) => m.id));
  });
});

describe("accounts and auth", () => {
  it("registers, rejects duplicates, authenticates, and never reveals which part was wrong", async () => {
    await mk("a@test.dev");
    expect(((await account.register({ name: "x", email: "A@test.dev", password: "password123" }, "2.2.2.2")) as any).status).toBe(409);
    expect((await account.authenticate({ email: "a@test.dev", password: "password123" }, "3.3.3.3")).ok).toBe(true);
    const wrong: any = await account.authenticate({ email: "a@test.dev", password: "nope-nope" }, "3.3.3.4");
    const unknown: any = await account.authenticate({ email: "ghost@test.dev", password: "nope-nope" }, "3.3.3.5");
    expect(wrong.error).toBe(unknown.error); expect(wrong.status).toBe(401);
  });
  it("rate-limits repeated bad logins", async () => {
    await mk("rl@test.dev");
    let last: any;
    for (let i = 0; i < 10; i++) last = await account.authenticate({ email: "rl@test.dev", password: "wrong-wrong" }, "9.9.9." + i);
    expect(last.status).toBe(429);
  });
  it("rate limiter counts per window", async () => {
    const results = [] as boolean[];
    for (let i = 0; i < 4; i++) results.push(await rl.rateLimit("t:window", 3, 60));
    expect(results).toEqual([true, true, true, false]);
  });
  it("google-only accounts get a helpful message on password login", async () => {
    await google.upsertGoogleUser({ sub: "g-1", email: "gonly@test.dev", name: "G" }, "UTC");
    const r: any = await account.authenticate({ email: "gonly@test.dev", password: "whatever1" }, "4.4.4.4");
    expect(r.error).toMatch(/Google/);
  });
  it("linking Google to an unverified password account removes the squatter's password", async () => {
    await mk("squat@test.dev"); // email_verified = false
    await google.upsertGoogleUser({ sub: "g-2", email: "squat@test.dev", name: "Real owner" }, "UTC");
    const row = (await db.query<any>("select password_hash, email_verified, google_id from users where email='squat@test.dev'"))[0];
    expect(row.password_hash).toBeNull(); expect(row.email_verified).toBe(true); expect(row.google_id).toBe("g-2");
  });
});

describe("sessions", () => {
  it("web cookie session works and logout revokes it", async () => {
    const u = await mk("sess@test.dev"); authHeader = null;
    await session.createWebSession(u.id);
    expect((await session.getUser())?.id).toBe(u.id);
    await session.endSession();
    expect(await session.getUser()).toBeNull();
  });
  it("mobile bearer token works, and 'sign out everywhere' revokes it", async () => {
    const u = await mk("mob@test.dev"); jar.clear();
    authHeader = "Bearer " + (await session.createMobileToken(u.id));
    expect((await session.getUser())?.id).toBe(u.id);
    await session.endAllSessions(u.id);
    expect(await session.getUser()).toBeNull();
    authHeader = "Bearer garbage"; expect(await session.getUser()).toBeNull(); authHeader = null;
  });
});

describe("one-time tokens", () => {
  it("can be used once, and a newer token replaces an older one", async () => {
    const u = await mk("tok@test.dev");
    const t1 = await tokens.issueToken(u.id, "reset", 60);
    expect(await tokens.consumeToken(t1, "reset")).toBe(u.id);
    expect(await tokens.consumeToken(t1, "reset")).toBeNull();
    const t2 = await tokens.issueToken(u.id, "reset", 60), t3 = await tokens.issueToken(u.id, "reset", 60);
    expect(await tokens.consumeToken(t2, "reset")).toBeNull(); expect(await tokens.consumeToken(t3, "verify")).toBeNull();
    expect(await tokens.consumeToken(t3, "reset")).toBe(u.id);
  });
  it("rejects expired tokens", async () => {
    const u = await mk("exp@test.dev"); const t = await tokens.issueToken(u.id, "verify", 60);
    await db.query("update auth_tokens set expires_at = now() - interval '1 minute' where user_id = $1", [u.id]);
    expect(await tokens.consumeToken(t, "verify")).toBeNull();
  });
});

describe("tasks and goals", () => {
  it("enforces ownership across users", async () => {
    const a = await mk("own-a@test.dev"), b = await mk("own-b@test.dev");
    const goal: any = await goals.createGoal(a, { title: "G", kind: "tasks", target: 10, deadline: "2099-01-01", color: "#2F7A55" });
    expect(goal.ok).toBe(true);
    const t: any = await tasks.createTask(a, { title: "mine", goalId: goal.data.id });
    expect(t.ok).toBe(true);
    expect((await tasks.createTask(b, { title: "x", goalId: goal.data.id })).ok).toBe(false); // someone else's goal
    expect(((await tasks.updateTask(b, t.data.id, { title: "hacked" })) as any).status).toBe(404);
    expect(((await tasks.setTaskDone(b, t.data.id, true)) as any).status).toBe(404);
    expect(((await tasks.removeTask(b, t.data.id)) as any).status).toBe(404);
    expect(((await goals.removeGoal(b, goal.data.id)) as any).status).toBe(404);
    expect((await tasks.listTasks(b)).length).toBe(0);
    expect((await tasks.listTasks(a)).length).toBe(1);
  });
  it("completing a task stamps today's date in the user's timezone, and undo clears it", async () => {
    const u = await mk("done@test.dev");
    const t: any = await tasks.createTask(u, { title: "do it", weight: 3 });
    const done: any = await tasks.setTaskDone(u, t.data.id, true);
    expect(done.data.done).toBe(true); expect(done.data.done_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const undone: any = await tasks.setTaskDone(u, t.data.id, false);
    expect(undone.data.done_date).toBeNull();
  });
  it("rejects malformed ids and bad input without throwing", async () => {
    const u = await mk("bad@test.dev");
    expect(((await tasks.updateTask(u, "not-a-uuid", { title: "x" })) as any).status).toBe(404);
    expect((await tasks.createTask(u, { title: "" })).ok).toBe(false);
    expect((await tasks.createTask(u, null)).ok).toBe(false);
    expect((await goals.createGoal(u, { title: "G", kind: "tasks", target: 10, deadline: "2001-01-01", color: "#2F7A55" })).ok).toBe(false);
    expect((await goals.createGoal(u, { title: "G", kind: "measured", startValue: 5, target: 5, deadline: "2099-01-01", color: "#2F7A55", unit: "km" })).ok).toBe(false);
  });
  it("logs progress only on measured goals, once per day (upsert)", async () => {
    const u = await mk("meas@test.dev");
    const tg: any = await goals.createGoal(u, { title: "T", kind: "tasks", target: 10, deadline: "2099-01-01", color: "#2F7A55" });
    const mg: any = await goals.createGoal(u, { title: "M", kind: "measured", startValue: 0, target: 100, unit: "km", deadline: "2099-01-01", color: "#E4725F" });
    expect(((await goals.logProgress(u, tg.data.id, 3)) as any).status).toBe(404);
    expect((await goals.logProgress(u, mg.data.id, 10)).ok).toBe(true);
    expect((await goals.logProgress(u, mg.data.id, 12)).ok).toBe(true);
    expect((await db.query("select * from measurements where goal_id=$1", [mg.data.id])).length).toBe(1);
    expect((await goals.logProgress(u, mg.data.id, NaN as any)).ok).toBe(false);
  });
  it("deleting a goal keeps its tasks as standalone tasks", async () => {
    const u = await mk("keep@test.dev");
    const g: any = await goals.createGoal(u, { title: "G", kind: "tasks", target: 10, deadline: "2099-01-01", color: "#2F7A55" });
    await tasks.createTask(u, { title: "stays", goalId: g.data.id });
    await goals.removeGoal(u, g.data.id);
    const left = await tasks.listTasks(u);
    expect(left).toHaveLength(1); expect(left[0].goal_id).toBeNull();
  });
});

describe("summary and account", () => {
  it("builds a compact summary, and handles a brand-new empty user", async () => {
    const u = await mk("sum@test.dev");
    const empty = summary.buildSummary(u, await data.loadAll(u));
    expect(empty.verdict.text).toBe("No goals yet."); expect(empty.week).toHaveLength(7); expect(empty.tasks.dueToday).toEqual([]);
    const g: any = await goals.createGoal(u, { title: "G", kind: "tasks", target: 10, deadline: "2099-01-01", color: "#2F7A55" });
    await tasks.createTask(u, { title: "due", goalId: g.data.id, due: empty.today, weight: 3 });
    const s = summary.buildSummary(u, await data.loadAll(u));
    expect(s.goals).toHaveLength(1); expect(s.tasks.dueToday).toHaveLength(1);
  });
  it("onboarding sets tz and flags; account deletion cascades", async () => {
    const u = await mk("onb@test.dev");
    expect(u.onboarded).toBe(false);
    await account.completeOnboarding(u, "New Name", 3, "Europe/London");
    const after = (await data.getUserById(u.id))!;
    expect(after).toMatchObject({ onboarded: true, name: "New Name", daily_min: 3, tz: "Europe/London" });
    await tasks.createTask(after, { title: "t" });
    await account.deleteAccount(after);
    expect(await db.query("select 1 from tasks where user_id=$1", [u.id])).toHaveLength(0);
    expect(await data.getUserById(u.id)).toBeNull();
  });
});

describe("http helpers", () => {
  const req = (h: Record<string, string>) => new Request("http://x.test/api", { method: "POST", headers: h });
  it("blocks cross-site cookie writes, allows same-site and bearer clients", () => {
    expect(() => respond.sameOrigin(req({ origin: "https://evil.test", host: "x.test" }))).toThrow();
    expect(() => respond.sameOrigin(req({ origin: "http://x.test", host: "x.test" }))).not.toThrow();
    expect(() => respond.sameOrigin(req({ origin: "https://evil.test", host: "x.test", authorization: "Bearer t" }))).not.toThrow();
    expect(() => respond.sameOrigin(req({ host: "x.test" }))).not.toThrow();
  });
  it("route() turns thrown errors into clean JSON without leaking details", async () => {
    const h = respond.route(async () => { throw new Error("secret db password in message"); });
    const res = await h(new Request("http://x.test/api"));
    const j = await res.json();
    expect(res.status).toBe(500); expect(JSON.stringify(j)).not.toMatch(/secret/); expect(j.requestId).toBeTruthy();
    const bad = respond.route(async (r) => { await respond.body(r, (await import("zod")).z.object({ a: (await import("zod")).z.number() })); return respond.ok(); });
    expect((await bad(new Request("http://x.test", { method: "POST", body: "not json" }))).status).toBe(400);
  });
});
