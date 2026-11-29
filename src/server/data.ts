import { query } from "./db/client";
import type { Goal, Task, User } from "@/lib/types";
import { todayKey } from "@/lib/dates";
import { goalStats, streakInfo, type Point } from "@/lib/engine";


export type { Goal, Task };
export const GOAL_COLS = `id, title, kind, start_value::float8 as start_value, target::float8 as target, unit, start_date::text as start_date, deadline::text as deadline, color`;
export const TASK_COLS = `id, goal_id, title, priority, weight, due::text as due, done, done_date::text as done_date`;

export async function loadAll(user: User) {
  const today = todayKey(user.tz);
  const goals = await query<Goal>(`select ${GOAL_COLS} from goals where user_id = $1 order by deadline, created_at`, [user.id]);
  const tasks = await query<Task>(`select ${TASK_COLS} from tasks where user_id = $1 order by created_at`, [user.id]);
  const meas = await query<{ goal_id: string; date: string; value: number }>(
    `select m.goal_id, m.date::text as date, m.value::float8 as value from measurements m join goals g on g.id = m.goal_id where g.user_id = $1 order by m.date`, [user.id]);

  const pointsByDay: Record<string, number> = {};
  const goalPointsByDay: Record<string, Record<string, number>> = {};
  for (const t of tasks) if (t.done && t.done_date) {
    pointsByDay[t.done_date] = (pointsByDay[t.done_date] ?? 0) + t.weight;
    const k = t.goal_id ?? "none";
    (goalPointsByDay[k] ??= {})[t.done_date] = (goalPointsByDay[k]?.[t.done_date] ?? 0) + t.weight;
  }

  const views = goals.map((g) => {
    let pts: Point[];
    if (g.kind === "tasks") {
      const per = goalPointsByDay[g.id] ?? {};
      let c = 0;
      pts = Object.keys(per).sort().map((d) => ({ date: d, value: (c += per[d]) }));
    } else pts = meas.filter((m) => m.goal_id === g.id).map(({ date, value }) => ({ date, value }));
    const stats = goalStats({ kind: g.kind, start: g.start_value, target: g.target, startDate: g.start_date, deadline: g.deadline }, pts, today);
    const open = tasks.filter((t) => t.goal_id === g.id && !t.done);
    const causes = open.filter((t) => t.due && t.due <= today).sort((a, b) => a.priority - b.priority || b.weight - a.weight);
    return { ...g, stats, open, causes };
  });

  return { today, tasks, goals: views, pointsByDay, goalPointsByDay, streak: streakInfo(pointsByDay, user.daily_min, today) };
}
export type AppData = Awaited<ReturnType<typeof loadAll>>;
export type GoalView = AppData["goals"][number];

export async function getUserById(id: string): Promise<User | null> {
  const r = await query<User>(`select id, email, name, tz, daily_min, is_demo, onboarded, email_verified, (password_hash is not null) as has_password from users where id = $1`, [id]);
  return r[0] ?? null;
}
