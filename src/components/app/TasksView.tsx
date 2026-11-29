"use client";
import { useMemo, useState } from "react";
import type { Task } from "@/lib/types";
import TaskDialog, { type GoalLite } from "./TaskDialog";
import TaskList from "./TaskList";
import { btnPrimary, inputCls } from "./ui";

const tabs = ["Open", "Today", "Upcoming", "No date", "Done"] as const;
export default function TasksView({ tasks, goals, today }: { tasks: Task[]; goals: GoalLite[]; today: string }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Open");
  const [q, setQ] = useState(""), [add, setAdd] = useState(false);
  const shown = useMemo(() => {
    const f = tasks.filter((t) => {
      if (q && !t.title.toLowerCase().includes(q.toLowerCase())) return false;
      if (tab === "Done") return t.done;
      if (t.done) return false;
      if (tab === "Today") return !!t.due && t.due <= today;
      if (tab === "Upcoming") return !!t.due && t.due > today;
      if (tab === "No date") return !t.due;
      return true;
    });
    return f.sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999") || a.priority - b.priority || b.weight - a.weight);
  }, [tasks, tab, q, today]);
  const count = (t: (typeof tabs)[number]) => tasks.filter((x) => (t === "Done" ? x.done : !x.done && (t === "Open" || (t === "Today" ? !!x.due && x.due <= today : t === "Upcoming" ? !!x.due && x.due > today : !x.due)))).length;
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2" role="tablist">{tabs.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
            className={`rounded-full border px-4 py-2 text-sm transition ${tab === t ? "border-transparent bg-ink font-semibold text-bg" : "border-line bg-surface hover:bg-soft"}`}>{t} <span className="tnum opacity-60">{count(t)}</span></button>))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tasks" aria-label="Search tasks" className={`${inputCls} !w-48`} />
        <button className={`${btnPrimary} ml-auto`} onClick={() => setAdd(true)}>New task</button>
      </div>
      <TaskList tasks={shown} goals={goals} today={today} empty={tab === "Done" ? "Finished tasks show up here." : "No tasks here. Nice."} />
      {add && <TaskDialog open onClose={() => setAdd(false)} goals={goals} today={today} />}
    </div>
  );
}
