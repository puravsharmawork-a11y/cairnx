import { describe, expect, it } from "vitest";
import { goalStats, streakInfo, valueAt } from "./engine";

const g = { kind: "measured" as const, start: 0, target: 100, startDate: "2026-01-01", deadline: "2026-01-21" };
describe("engine", () => {
  it("valueAt uses the last value on or before the date", () => {
    const p = [{ date: "2026-01-02", value: 5 }, { date: "2026-01-05", value: 9 }];
    expect(valueAt(p, 0, "2026-01-01")).toBe(0);
    expect(valueAt(p, 0, "2026-01-04")).toBe(5);
    expect(valueAt(p, 0, "2026-01-09")).toBe(9);
  });
  it("flags a goal that is on pace", () => {
    const p = [{ date: "2026-01-04", value: 20 }, { date: "2026-01-11", value: 55 }];
    const s = goalStats(g, p, "2026-01-11");
    expect(["ahead", "on_pace"]).toContain(s.status);
  });
  it("flags a goal that is behind", () => {
    const s = goalStats(g, [{ date: "2026-01-02", value: 5 }], "2026-01-15");
    expect(s.status).toBe("behind");
    expect(s.deficit).toBeGreaterThan(0);
  });
  it("handles goals that go down", () => {
    const s = goalStats({ ...g, start: 80, target: 70 }, [{ date: "2026-01-10", value: 75 }], "2026-01-10");
    expect(s.now).toBe(5);
    expect(s.current).toBe(75);
  });
  it("completes and goes overdue", () => {
    expect(goalStats(g, [{ date: "2026-01-03", value: 100 }], "2026-01-04").status).toBe("complete");
    expect(goalStats(g, [], "2026-02-01").status).toBe("overdue");
  });
  it("streak ignores an unfinished today", () => {
    const s = streakInfo({ "2026-01-08": 2, "2026-01-09": 1, "2026-01-10": 3 }, 1, "2026-01-11");
    expect(s.current).toBe(3);
    expect(s.todayDone).toBe(false);
    expect(streakInfo({ "2026-01-11": 1, "2026-01-10": 1 }, 1, "2026-01-11").current).toBe(2);
  });
});
