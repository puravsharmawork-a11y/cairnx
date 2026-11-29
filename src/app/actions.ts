"use server";
/* Server actions for the web UI. They share the service layer with the REST API, and never throw to the client:
   every failure comes back as { error } so the UI can show it. */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, endSession, getUser } from "@/server/auth";
import { resetDemo } from "@/server/demo/seed";
import * as tasks from "@/server/services/tasks";
import * as goals from "@/server/services/goals";
import * as account from "@/server/services/account";
import { z } from "zod";
import { todayKey } from "@/lib/dates";

type R = { ok: true } | { error: string };
const GENERIC = "Something went wrong. Please try again.";

async function run(fn: (u: Awaited<ReturnType<typeof requireUser>>) => Promise<{ ok: boolean; error?: string }>, opts: { allowUnonboarded?: boolean } = {}): Promise<R> {
  const u = await getUser();
  if (!u) return { error: "Your session ended. Please sign in again." };
  if (!u.onboarded && !opts.allowUnonboarded) return { error: "Finish setting up your account first." };
  try {
    const r = await fn(u);
    if (!r.ok) return { error: r.error ?? GENERIC };
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) { console.error("[action]", e); return { error: GENERIC }; }
}

export const addTask = (raw: unknown) => run((u) => tasks.createTask(u, raw));
export const updateTask = (id: string, raw: unknown) => run((u) => tasks.updateTask(u, id, raw));
export const toggleTask = (id: string, done: boolean) => run((u) => tasks.setTaskDone(u, id, !!done));
export const deleteTask = (id: string) => run((u) => tasks.removeTask(u, id));
export const restoreTask = (raw: unknown) => run((u) => tasks.restoreTask(u, raw));
export const addGoal = (raw: unknown) => run((u) => goals.createGoal(u, raw), { allowUnonboarded: true });
export const updateGoal = (id: string, raw: unknown) => run((u) => goals.updateGoal(u, id, raw));
export const deleteGoal = (id: string) => run((u) => goals.removeGoal(u, id));
export const logProgress = (goalId: string, value: number) => run((u) => goals.logProgress(u, goalId, value));
export const updateSettings = (raw: unknown) => run((u) => account.updateSettings(u, raw));
export const finishOnboarding = (name: string, dailyMin: number, tz?: string) =>
  run((u) => account.completeOnboarding(u, z.string().max(60).catch("").parse(name), dailyMin, typeof tz === "string" ? tz : undefined), { allowUnonboarded: true });
/** Onboarding: profile, an optional first goal, and an optional first task, created together. */
export async function completeSetup(raw: { name: string; dailyMin: number; tz?: string; goal?: unknown; task?: { title: string } | null }): Promise<R> {
  return run(async (u) => {
    const done = await account.completeOnboarding(u, String(raw.name ?? "").slice(0, 60), raw.dailyMin, typeof raw.tz === "string" ? raw.tz : undefined);
    if (!done.ok) return done;
    const fresh = { ...u, onboarded: true };
    let goalId: string | null = null;
    if (raw.goal) {
      const g = await goals.createGoal(fresh, raw.goal);
      if (!g.ok) return g;
      goalId = (g as any).data.id;
    }
    if (raw.task?.title?.trim()) {
      const t = await tasks.createTask(fresh, { title: raw.task.title, goalId, priority: 3, weight: 2, due: todayKey(fresh.tz) });
      if (!t.ok) return t;
    }
    return { ok: true };
  }, { allowUnonboarded: true });
}
export const resetDemoData = () => run(async (u) => {
  if (!u.is_demo) return { ok: false, error: "Only the demo account can be reset." };
  await resetDemo(u.id, u.tz); return { ok: true };
});
export async function deleteAccount(): Promise<R> {
  const u = await getUser();
  if (!u) return { error: "Your session ended. Please sign in again." };
  try { await account.deleteAccount(u); await endSession(); } catch (e) { console.error("[deleteAccount]", e); return { error: GENERIC }; }
  redirect("/");
}
