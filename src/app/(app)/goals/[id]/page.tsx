import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/server/auth";
import { loadAll } from "@/server/data";
import { fmtDate } from "@/lib/dates";
import { PaceChart } from "@/components/app/Charts";
import { paceLine } from "@/components/app/GoalCard";
import { GoalActions, LogProgress } from "@/components/app/GoalActions";
import QuickAdd from "@/components/app/QuickAdd";
import TaskList from "@/components/app/TaskList";
import { Card, ProgressBar, StatusPill, fmt } from "@/components/app/ui";

export const metadata: Metadata = { title: "Goal · Crainx" };

export default async function GoalPage({ params }: { params: { id: string } }) {
  const user = await requireUser();
  const d = await loadAll(user);
  const g = d.goals.find((x) => x.id === params.id);
  if (!g) notFound();
  const s = g.stats, gl = d.goals.map((x) => ({ id: x.id, title: x.title, color: x.color }));
  const tasks = d.tasks.filter((t) => t.goal_id === g.id).sort((a, b) => Number(a.done) - Number(b.done) || (a.due ?? "9999").localeCompare(b.due ?? "9999"));
  const gapPts = g.kind === "tasks" ? s.gapWindow : 0;
  const stats: [string, string][] = [
    ["Progress", `${Math.round(s.pct * 100)}%`], ["Pace you need", `${fmt(s.required)} ${g.unit}/day`], ["Your pace (7 days)", `${fmt(s.actual)} ${g.unit}/day`],
    ["Projected finish", s.projected ? fmtDate(s.projected) : s.status === "complete" ? "Done" : "Not enough data"],
  ];
  return (
    <>
      <Link href="/goals" className="text-sm text-dim hover:text-ink">← All goals</Link>
      <div className="mb-8 mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 text-3xl sm:text-4xl"><i className="h-4 w-4 rounded-full" style={{ background: g.color }} />{g.title}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-3 text-dim"><StatusPill status={s.status} />{paceLine(g)} Due {fmtDate(g.deadline)} · {s.daysLeft} day{s.daysLeft === 1 ? "" : "s"} left</p>
        </div>
        <GoalActions goal={g} goals={gl} today={d.today} />
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">{stats.map(([l, v]) => <Card key={l} className="!p-5"><p className="text-sm text-dim">{l}</p><p className="mt-1 font-display text-2xl tnum">{v}</p></Card>)}</div>

      <Card className="mb-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl">Pace chart</h2>
          <span className="tnum text-sm text-dim">{fmt(s.current)} of {fmt(g.target)} {g.unit}</span>
        </div>
        <ProgressBar pct={s.pct} color={g.color} />
        <div className="mt-5"><PaceChart series={s.series} total={s.total} todayIdx={s.todayIdx} unit={g.unit} color={g.color} /></div>
        <p className="mt-2 text-xs text-dim">Hatched area is the pace you need. The filled area is what you’ve done.</p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="text-xl">{s.status === "behind" || s.status === "overdue" ? "What’s causing the gap" : "What’s holding you back"}</h2>
          {g.causes.length === 0 ? <p className="mt-3 text-dim">{s.status === "behind" ? "No overdue tasks here. The gap comes from fewer tasks finished than the pace needs, so add or pull in a task." : "Nothing is dragging you down."}</p> : (
            <ul className="mt-3 space-y-2">{g.causes.slice(0, 5).map((t) => <li key={t.id} className="flex items-center justify-between gap-3 text-sm"><span className="truncate">{t.title}</span><span className="tnum shrink-0 text-dim">{t.due ? `due ${fmtDate(t.due)}` : ""}{g.kind === "tasks" ? ` · ${t.weight} pts` : ""}</span></li>)}</ul>)}
          {gapPts > 0 && <p className="tnum mt-4 text-sm text-dim">You’re about <b className="text-ink">{fmt(gapPts)} points</b> short over the last {s.k} days.</p>}
        </Card>
        <Card>
          <h2 className="text-xl">{g.kind === "measured" ? "Log your progress" : "How progress works"}</h2>
          {g.kind === "measured" ? <div className="mt-3"><p className="mb-3 text-sm text-dim">Enter today’s real number. Crainx compares it with the pace you need.</p><LogProgress goalId={g.id} unit={g.unit} current={s.current} /></div>
            : <p className="mt-3 text-sm text-dim">This goal moves when you finish its tasks. Each task adds its effort points toward {fmt(g.target)}.</p>}
        </Card>
      </div>

      <section className="mt-10">
        <h2 className="mb-4 text-2xl">Tasks</h2>
        <div className="mb-4"><QuickAdd goals={gl} today={d.today} goalId={g.id} /></div>
        <TaskList tasks={tasks} goals={gl} today={d.today} empty="No tasks under this goal yet." />
      </section>
    </>
  );
}
