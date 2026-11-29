import { describe, expect, it } from "vitest";
import { goalInput, signupInput, taskInput } from "./validation";

describe("validation", () => {
  it("normalises and validates sign-up", () => {
    const ok = signupInput.parse({ name: "  Ana ", email: "  ANA@Example.com ", password: "longenough" });
    expect(ok.email).toBe("ana@example.com"); expect(ok.name).toBe("Ana");
    expect(signupInput.safeParse({ name: "A", email: "nope", password: "longenough" }).success).toBe(false);
    expect(signupInput.safeParse({ name: "A", email: "a@b.co", password: "short" }).success).toBe(false);
  });
  it("applies task defaults and rejects bad ranges", () => {
    expect(taskInput.parse({ title: "x" })).toMatchObject({ priority: 3, weight: 2, due: null, goalId: null });
    expect(taskInput.safeParse({ title: "x", weight: 9 }).success).toBe(false);
    expect(taskInput.safeParse({ title: "   " }).success).toBe(false);
    expect(taskInput.safeParse({ title: "x", due: "2026-13-45" }).success).toBe(false);
  });
  it("validates goals", () => {
    const g = { title: "G", kind: "tasks", target: 10, deadline: "2027-01-01", color: "#2F7A55" };
    expect(goalInput.safeParse(g).success).toBe(true);
    expect(goalInput.safeParse({ ...g, color: "red" }).success).toBe(false);
    expect(goalInput.safeParse({ ...g, kind: "weird" }).success).toBe(false);
    expect(goalInput.safeParse({ ...g, target: Infinity }).success).toBe(false);
  });
});
