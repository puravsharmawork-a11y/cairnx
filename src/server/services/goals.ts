import { z } from "zod";
import { query } from "../db/client";
import { GOAL_COLS } from "../data";
import { todayKey } from "@/lib/dates";
import { firstMessage, goalInput } from "@/lib/validation";
import type { Goal, User } from "@/lib/types";
import { bad, good } from "./result";

const isId = (id: string) => z.string().uuid().safeParse(id).success;

export async function createGoal(u: User, raw: unknown) {
  const p = goalInput.safeParse(raw);
  if (!p.success) return bad(firstMessage(p.error));
  const g = p.data, start = todayKey(u.tz), sv = g.kind === "tasks" ? 0 : g.startValue;
  if (g.deadline < start) return bad("The deadline can’t be in the past.");
  if (g.target === sv) return bad("Target and start can’t be the same.");
  if (g.kind === "tasks" && g.target <= 0) return bad("Set a target above zero points.");
  const count = await query<{ n: number }>(`select count(*)::int as n from goals where user_id = $1`, [u.id]);
  if (count[0].n >= 50) return bad("You’ve reached the limit of 50 goals. Delete one to add another.", 409);
  const r = await query<Goal>(
    `insert into goals (user_id, title, kind, start_value, target, unit, start_date, deadline, color) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning ${GOAL_COLS}`,
    [u.id, g.title, g.kind, sv, g.target, g.kind === "tasks" ? "points" : g.unit, start, g.deadline, g.color]);
  return good(r[0]);
}
export async function updateGoal(u: User, id: string, raw: unknown) {
  if (!isId(id)) return bad("Goal not found.", 404);
  const p = goalInput.safeParse(raw);
  if (!p.success) return bad(firstMessage(p.error));
  const g = p.data;
  const cur = await query<{ kind: string; start_date: string }>(`select kind, start_date::text as start_date from goals where id=$1 and user_id=$2`, [id, u.id]);
  if (!cur[0]) return bad("Goal not found.", 404);
  if (g.deadline <= cur[0].start_date) return bad("The deadline must be after the start date.");
  const sv = cur[0].kind === "tasks" ? 0 : g.startValue;
  if (g.target === sv) return bad("Target and start can’t be the same.");
  const r = await query<Goal>(`update goals set title=$3, target=$4, start_value=$5, unit=$6, deadline=$7, color=$8 where id=$1 and user_id=$2 returning ${GOAL_COLS}`,
    [id, u.id, g.title, g.target, sv, cur[0].kind === "tasks" ? "points" : g.unit, g.deadline, g.color]);
  return good(r[0]);
}
export async function removeGoal(u: User, id: string) {
  if (!isId(id)) return bad("Goal not found.", 404);
  const r = await query(`delete from goals where id=$1 and user_id=$2 returning id`, [id, u.id]);
  return r[0] ? good() : bad("Goal not found.", 404);
}
export async function logProgress(u: User, goalId: string, value: unknown) {
  if (!isId(goalId)) return bad("Goal not found.", 404);
  if (typeof value !== "number" || !Number.isFinite(value) || Math.abs(value) > 1e12) return bad("Enter a number.");
  const g = await query(`select 1 from goals where id=$1 and user_id=$2 and kind='measured'`, [goalId, u.id]);
  if (!g[0]) return bad("Goal not found.", 404);
  await query(`insert into measurements (goal_id, date, value) values ($1,$2,$3) on conflict (goal_id, date) do update set value = excluded.value`, [goalId, todayKey(u.tz), value]);
  return good();
}
