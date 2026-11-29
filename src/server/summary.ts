/* Compact "where do I stand today" payload for the mobile app and home-screen widgets. */
import type { AppData } from "./data";
import type { User } from "@/lib/types";
import { addDays } from "@/lib/dates";

export function buildSummary(u: User, d: AppData) {
  const live = d.goals.filter((g) => g.stats.status !== "complete" && g.stats.status !== "overdue");
  const onPace = live.filter((g) => g.stats.status === "ahead" || g.stats.status === "on_pace").length;
  const todayPoints = d.pointsByDay[d.today] ?? 0;
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(d.today, i - 6);
    return { date, points: d.pointsByDay[date] ?? 0, counted: (d.pointsByDay[date] ?? 0) >= u.daily_min };
  });
  const open = d.tasks.filter((t) => !t.done);
  const dueToday = open.filter((t) => t.due && t.due <= d.today).sort((a, b) => a.priority - b.priority || b.weight - a.weight);
  const doneToday = d.tasks.filter((t) => t.done && t.done_date === d.today);
  return {
    today: d.today, user: { name: u.name, dailyMin: u.daily_min, tz: u.tz },
    verdict: { liveGoals: live.length, onPace, text: live.length === 0 ? "No goals yet." : onPace === live.length ? "Today keeps you on pace for every goal." : `Today keeps you on pace for ${onPace} of ${live.length} goals.` },
    points: { today: todayPoints, min: u.daily_min, counted: todayPoints >= u.daily_min },
    streak: d.streak, week,
    goals: d.goals.map((g) => ({
      id: g.id, title: g.title, kind: g.kind, unit: g.unit, color: g.color, target: g.target, startValue: g.start_value, deadline: g.deadline,
      status: g.stats.status, pct: g.stats.pct, required: g.stats.required, actual: g.stats.actual, deficit: g.stats.deficit, projected: g.stats.projected ?? null,
      openTasks: g.open.length, causes: g.causes.slice(0, 3).map((t) => ({ id: t.id, title: t.title })),
    })),
    tasks: { dueToday: dueToday.slice(0, 30), upNext: open.filter((t) => !dueToday.includes(t)).slice(0, 10), doneToday: doneToday.slice(0, 30), openCount: open.length },
  };
}
