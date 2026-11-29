import { addDays, diffDays } from "./dates";

export type Kind = "tasks" | "measured";
export type Point = { date: string; value: number };
export type GoalIn = { kind: Kind; start: number; target: number; startDate: string; deadline: string };
export type Status = "ahead" | "on_pace" | "behind" | "complete" | "overdue";

/** Last known value on or before `date` (points must be sorted ascending). */
export function valueAt(points: Point[], start: number, date: string) {
  let v = start;
  for (const p of points) { if (p.date <= date) v = p.value; else break; }
  return v;
}

/** Pace maths in "advance space" (units moved toward the target), so goals that go down work too. */
export function goalStats(g: GoalIn, pts: Point[], today: string) {
  const sorted = [...pts].sort((a, b) => (a.date < b.date ? -1 : 1));
  const sign = g.target >= g.start ? 1 : -1;
  const total = Math.abs(g.target - g.start) || 1;
  const adv = (d: string) => Math.max(0, sign * (valueAt(sorted, g.start, d) - g.start));
  const now = adv(today);
  const remaining = Math.max(0, total - now);
  const daysLeft = Math.max(1, diffDays(today, g.deadline) + 1);
  const k = Math.min(7, Math.max(1, diffDays(g.startDate, today) + 1));
  const done = now - adv(addDays(today, -k));
  const actual = done / k;
  const required = remaining / daysLeft;
  const ratio = required > 0 ? actual / required : Infinity;
  let status: Status;
  if (remaining <= 0) status = "complete";
  else if (today > g.deadline) status = "overdue";
  else status = ratio >= 1.05 ? "ahead" : ratio >= 0.9 ? "on_pace" : "behind";
  const span = Math.max(1, diffDays(g.startDate, g.deadline));
  const n = Math.min(span, 730);
  const series = Array.from({ length: n + 1 }, (_, i) => {
    const d = addDays(g.startDate, i);
    return { date: d, planned: total * Math.min(1, i / span), actual: d <= today ? adv(d) : null };
  });
  return {
    total, now, pct: Math.min(1, now / total), remaining, daysLeft, k, actual, required, ratio, status,
    gapWindow: Math.max(0, required * k - done), deficit: Math.max(0, required - actual),
    projected: status === "complete" || actual <= 0 ? null : addDays(today, Math.ceil(remaining / actual)),
    current: g.start + sign * now, series, todayIdx: Math.max(0, Math.min(n, diffDays(g.startDate, today))),
  };
}

/** A day counts when points >= min. Today never breaks a streak until it has ended. */
export function streakInfo(byDay: Record<string, number>, min: number, today: string) {
  const ok = (d: string) => (byDay[d] ?? 0) >= min;
  const todayDone = ok(today);
  let cur = 0, d = todayDone ? today : addDays(today, -1);
  while (ok(d)) { cur++; d = addDays(d, -1); }
  const days = Object.keys(byDay).filter(ok).sort();
  let best = 0, run = 0, prev = "";
  for (const x of days) { run = prev && diffDays(prev, x) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = x; }
  return { current: cur, best: Math.max(best, cur), todayDone };
}
