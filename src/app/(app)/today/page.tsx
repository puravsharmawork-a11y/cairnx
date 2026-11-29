import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/server/auth";
import { loadAll } from "@/server/data";
import { addDays, fmtDate } from "@/lib/dates";
import GoalCard, { paceLine } from "@/components/app/GoalCard";
import NewGoalButton from "@/components/app/NewGoalButton";
import QuickAdd from "@/components/app/QuickAdd";
import TaskList from "@/components/app/TaskList";
import { Card, PageTitle, fmt } from "@/components/app/ui";

export const metadata: Metadata = { title: "Today · Crainx" };

export default async function Today() {
  const user = await requireUser();
  const d = await loadAll(user);
  const gl = d.goals.map((g) => ({ id: g.id, title: g.title, color: g.color }));
  const hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: user.tz }).format(new Date())) % 24;
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const live = d.goals.filter((g) => g.stats.status !== "complete");
  const good = live.filter((g) => g.stats.status === "ahead" || g.stats.status === "on_pace");
  const behind = live.filter((g) => !good.includes(g));
  const headline = live.length === 0 ? "Add a goal and Crainx will tell you if today keeps you on pace." : behind.length === 0 ? "Today keeps you on pace." : `Today keeps you on pace for ${good.length} of ${live.length} goals.`;

  const dueNow = d.tasks.filter((t) => !t.done && t.due && t.due <= d.today).sort((a, b) => a.priority - b.priority || b.weight - a.weight);
  const doneToday = d.tasks.filter((t) => t.done && t.done_date === d.today);
  const next = d.tasks.filter((t) => !t.done && (!t.due || t.due > d.today)).sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999")).slice(0, 5);
  const todayPts = d.pointsByDay[d.today] ?? 0;
  const week = Array.from({ length: 7 }, (_, i) => addDays(d.today, i - 6));

  return (
    <>
      <PageTitle title={`${greet}, ${user.name.split(" ")[0]}`} sub={fmtDate(d.today) + " · " + new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: user.tz }).format(new Date())} />
      {d.goals.length === 0 && (
        <Card className="mb-4 !p-6 sm:!p-8"><h2 className="text-2xl">Start with one goal</h2>
          <p className="mt-2 max-w-md text-dim">Tasks are better when they add up to something. Give your first goal a target and a deadline, and this page will tell you whether today keeps you on pace.</p>
          <div className="mt-5"><NewGoalButton today={d.today} /></div></Card>)}
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card className={`!p-8 ${behind.length === 0 && live.length ? "!bg-lime !border-transparent text-[#0F1512]" : ""}`}>
          <p className="text-sm font-semibold opacity-70">Does today keep you on pace?</p>
          <h2 className="mt-2 text-3xl leading-tight sm:text-4xl">{headline}</h2>
          {behind.length > 0 && (
            <ul className="mt-6 space-y-3">{behind.slice(0, 3).map((g) => {
              const pick = g.causes[0] ?? [...g.open].sort((a, b) => a.priority - b.priority || b.weight - a.weight)[0];
              return (
                <li key={g.id} className="sq-sm bg-soft px-4 py-3 text-sm">
                  <Link href={`/goals/${g.id}`} className="font-semibold hover:underline"><i className="mr-2 inline-block h-2.5 w-2.5 rounded-full" style={{ background: g.color }} />{g.title}</Link>
                  <span className="text-dim"> · {paceLine(g)}</span>
                  {pick && <p className="mt-1 text-dim">Next best step: <b className="text-ink">{pick.title}</b>{g.kind === "tasks" ? ` (+${pick.weight} pts)` : ""}</p>}
                </li>); })}</ul>
          )}
        </Card>
        <Card>
          <p className="text-sm font-semibold text-dim">Streak</p>
          <p className="mt-1 font-display text-5xl font-semibold tnum">{d.streak.current}<span className="ml-2 text-lg text-dim">day{d.streak.current === 1 ? "" : "s"}</span></p>
          <div className="mt-4 flex gap-1.5" aria-label="Last 7 days">{week.map((k) => <i key={k} title={fmtDate(k)} className="h-8 flex-1 rounded-lg" style={{ background: (d.pointsByDay[k] ?? 0) >= user.daily_min ? "var(--lime)" : "var(--soft)", outline: k === d.today ? "2px solid var(--ink)" : "none", outlineOffset: 1 }} />)}</div>
          <p className="tnum mt-3 text-sm text-dim">{d.streak.todayDone ? `Today’s minimum is done (${fmt(todayPts)} pts).` : `${fmt(todayPts)} of ${user.daily_min} pt${user.daily_min > 1 ? "s" : ""} today. Finish one small task to keep it going.`} Best: {d.streak.best}</p>
        </Card>
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-baseline justify-between"><h2 className="text-2xl">Today’s tasks</h2><span className="tnum text-sm text-dim">{dueNow.length} to do · {doneToday.length} done</span></div>
        <div className="mb-4"><QuickAdd goals={gl} today={d.today} /></div>
        <TaskList tasks={[...dueNow, ...doneToday]} goals={gl} today={d.today} empty="Nothing due today. Add a task above or pull one in from Up next." />
        {next.length > 0 && <><h3 className="mb-3 mt-8 text-xl text-dim">Up next</h3><TaskList tasks={next} goals={gl} today={d.today} /></>}
      </section>

      {d.goals.length > 0 && (
        <section className="mt-12"><div className="mb-4 flex items-baseline justify-between"><h2 className="text-2xl">Your goals</h2><Link href="/goals" className="text-sm text-dim hover:text-ink">See all</Link></div>
          <div className="grid gap-4 md:grid-cols-2">{d.goals.slice(0, 4).map((g) => <GoalCard key={g.id} g={g} />)}</div></section>
      )}
    </>
  );
}
