import { z } from "zod";
import { query } from "../db/client";
import { TASK_COLS } from "../data";
import { todayKey } from "@/lib/dates";
import { firstMessage, taskInput, taskRestoreInput } from "@/lib/validation";
import type { Task, User } from "@/lib/types";
import { bad, good } from "./result";

async function ownsGoal(uid: string, goalId: string | null) {
  if (!goalId) return true;
  return (await query(`select 1 from goals where id = $1 and user_id = $2`, [goalId, uid])).length > 0;
}

export async function listTasks(u: User, opts: { status?: "open" | "done" | "all"; limit?: number } = {}): Promise<Task[]> {
  const where = opts.status === "open" ? "and not done" : opts.status === "done" ? "and done" : "";
  return query<Task>(`select ${TASK_COLS} from tasks where user_id = $1 ${where} order by due nulls last, priority, created_at limit $2`, [u.id, Math.min(opts.limit ?? 500, 1000)]);
}
export async function createTask(u: User, raw: unknown) {
  const p = taskInput.safeParse(raw);
  if (!p.success) return bad(firstMessage(p.error));
  if (!(await ownsGoal(u.id, p.data.goalId))) return bad("That goal doesn’t exist.", 404);
  const t = p.data;
  const r = await query<Task>(`insert into tasks (user_id, goal_id, title, priority, weight, due) values ($1,$2,$3,$4,$5,$6) returning ${TASK_COLS}`, [u.id, t.goalId, t.title, t.priority, t.weight, t.due]);
  return good(r[0]);
}
export async function updateTask(u: User, id: string, raw: unknown) {
  if (!z.string().uuid().safeParse(id).success) return bad("Task not found.", 404);
  const p = taskInput.safeParse(raw);
  if (!p.success) return bad(firstMessage(p.error));
  if (!(await ownsGoal(u.id, p.data.goalId))) return bad("That goal doesn’t exist.", 404);
  const t = p.data;
  const r = await query<Task>(`update tasks set title=$3, goal_id=$4, priority=$5, weight=$6, due=$7 where id=$1 and user_id=$2 returning ${TASK_COLS}`, [id, u.id, t.title, t.goalId, t.priority, t.weight, t.due]);
  return r[0] ? good(r[0]) : bad("Task not found.", 404);
}
export async function setTaskDone(u: User, id: string, done: boolean) {
  if (!z.string().uuid().safeParse(id).success) return bad("Task not found.", 404);
  const r = await query<Task>(`update tasks set done=$3, done_date=$4 where id=$1 and user_id=$2 returning ${TASK_COLS}`, [id, u.id, done, done ? todayKey(u.tz) : null]);
  return r[0] ? good(r[0]) : bad("Task not found.", 404);
}
export async function removeTask(u: User, id: string) {
  if (!z.string().uuid().safeParse(id).success) return bad("Task not found.", 404);
  const r = await query(`delete from tasks where id=$1 and user_id=$2 returning id`, [id, u.id]);
  return r[0] ? good() : bad("Task not found.", 404);
}
export async function restoreTask(u: User, raw: unknown) {
  const p = taskRestoreInput.safeParse(raw);
  if (!p.success) return bad(firstMessage(p.error));
  if (!(await ownsGoal(u.id, p.data.goalId))) return bad("That goal doesn’t exist.", 404);
  const t = p.data;
  const r = await query<Task>(`insert into tasks (user_id, goal_id, title, priority, weight, due, done, done_date) values ($1,$2,$3,$4,$5,$6,$7,$8) returning ${TASK_COLS}`,
    [u.id, t.goalId, t.title, t.priority, t.weight, t.due, t.done, t.doneDate]);
  return good(r[0]);
}
