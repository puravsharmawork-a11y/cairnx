import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { loadAll } from "@/server/data";
import { addDays, weekday } from "@/lib/dates";
import { DailyWave, Donut, Heatmap } from "@/components/app/Charts";
import ShareButton from "@/components/app/ShareDialog";
import { Card, PageTitle, fmt } from "@/components/app/ui";

export const metadata: Metadata = { title: "Insights · Crainx" };
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default async function Insights() {
  const user = await requireUser();
  const d = await loadAll(user);
  const sum = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => d.pointsByDay[addDays(d.today, -(from + i))] ?? 0).reduce((a, b) => a + b, 0);
  const thisWeek = sum(0, 7), lastWeek = sum(7, 14);
  const last30 = Array.from({ length: 30 }, (_, i) => addDays(d.today, -i));
  const consistency = Math.round((last30.filter((k) => (d.pointsByDay[k] ?? 0) >= user.daily_min).length / 30) * 100);
  const byWd = Array(7).fill(0), cnt = Array(7).fill(0);
  Object.entries(d.pointsByDay).forEach(([k, v]) => { byWd[weekday(k)] += v; cnt[weekday(k)]++; });
  const best = byWd.map((v, i) => (cnt[i] ? v / cnt[i] : 0)).reduce((b, v, i, a) => (v > a[b] ? i : b), 0);
  const parts = d.goals.map((g) => ({ name: g.title, color: g.color, value: last30.reduce((a, k) => a + (d.goalPointsByDay[g.id]?.[k] ?? 0), 0) }))
    .concat([{ name: "No goal", color: "#9A9A92", value: last30.reduce((a, k) => a + (d.goalPointsByDay.none?.[k] ?? 0), 0) }]).filter((p) => p.value > 0);
  const delta = thisWeek - lastWeek;
  const stats: [string, string, string][] = [
    ["Current streak", `${d.streak.current} day${d.streak.current === 1 ? "" : "s"}`, `Best ${d.streak.best}`],
    ["This week", `${fmt(thisWeek)} pts`, `${delta >= 0 ? "+" : ""}${fmt(delta)} vs last week`],
    ["Consistency", `${consistency}%`, "Days meeting your minimum, last 30"],
    ["Best weekday", Object.keys(d.pointsByDay).length ? DAYS[best] : "Not enough data", "Highest average effort"],
  ];
  return (
    <>
      <PageTitle title="Insights" sub="The pattern behind your pace."><ShareButton /></PageTitle>
      {Object.keys(d.pointsByDay).length === 0 && <p className="sq-sm mb-4 border border-dashed border-line px-5 py-4 text-sm text-dim">Nothing to chart yet. Finish a task and your first day shows up here.</p>}
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map(([l, v, n]) => <Card key={l} className="!p-5"><p className="text-sm text-dim">{l}</p><p className="mt-1 font-display text-2xl tnum">{v}</p><p className="mt-1 text-xs text-dim">{n}</p></Card>)}</div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2"><h2 className="mb-4 text-xl">Daily effort</h2><Heatmap byDay={d.pointsByDay} today={d.today} /></Card>
        <Card><h2 className="text-xl">Where effort went</h2><p className="text-sm text-dim">Last 30 days</p><Donut parts={parts} /></Card>
        <Card className="md:col-span-3"><h2 className="text-xl">Last 14 days</h2><p className="text-sm text-dim">Effort points per day. Hatched band is your daily minimum.</p><DailyWave byDay={d.pointsByDay} today={d.today} min={user.daily_min} /></Card>
      </div>
    </>
  );
}
