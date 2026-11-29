"use client";
import { useState, useTransition } from "react";
import { deleteTask, restoreTask, toggleTask } from "@/app/actions";
import type { Task } from "@/lib/types";
import { fmtDate } from "@/lib/dates";
import { ConfirmDialog } from "./Dialog";
import TaskDialog, { type GoalLite } from "./TaskDialog";
import { useToast } from "./ToastProvider";
import { PRI } from "./ui";

function TaskRow({ task, goals, today }: { task: Task; goals: GoalLite[]; today: string }) {
  const toast = useToast();
  const [done, setDone] = useState(task.done);
  const [edit, setEdit] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  const goal = goals.find((g) => g.id === task.goal_id);
  const overdue = !done && task.due && task.due < today;

  const flip = () => { const next = !done; setDone(next); start(async () => { const r = await toggleTask(task.id, next); if ("error" in r) { setDone(!next); toast(r.error); } }); };
  const remove = () => start(async () => {
    const r = await deleteTask(task.id); setConfirm(false);
    if ("error" in r) return toast(r.error);
    toast("Task deleted", { label: "Undo", run: () => { void restoreTask({ title: task.title, goalId: task.goal_id, priority: task.priority, weight: task.weight, due: task.due, done: task.done, doneDate: task.done_date }).then((x) => { if ("error" in x) toast("Couldn’t undo. " + x.error); }); } });
  });
  return (
    <li className="sq-sm group flex items-center gap-3 border border-line bg-surface px-4 py-3">
      <button onClick={flip} role="checkbox" aria-checked={done} aria-label={`Mark “${task.title}” ${done ? "not done" : "done"}`}
        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition ${done ? "border-transparent bg-lime" : "border-line hover:border-forest"}`}>
        {done && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0F1512" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg>}
      </button>
      <button onClick={() => setEdit(true)} className="min-w-0 flex-1 text-left">
        <span className={`block truncate font-medium ${done ? "text-dim line-through" : ""}`}>{task.title}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-dim">
          {goal && <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full" style={{ background: goal.color }} />{goal.title}</span>}
          {task.due && <span className={overdue ? "font-semibold text-coral" : ""}>{task.due === today ? "Today" : overdue ? `Overdue · ${fmtDate(task.due)}` : fmtDate(task.due)}</span>}
        </span>
      </button>
      <span className="hidden items-center gap-1.5 text-xs text-dim sm:flex"><i className="h-2.5 w-2.5 rounded-full" style={{ background: PRI[task.priority].c }} />{PRI[task.priority].n}</span>
      <span className="tnum w-12 text-right text-xs text-dim">{task.weight} pt{task.weight > 1 ? "s" : ""}</span>
      <button onClick={() => setConfirm(true)} aria-label={`Delete “${task.title}”`} className="rounded-full p-1.5 text-dim opacity-60 transition hover:bg-soft hover:text-coral group-hover:opacity-100">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></svg>
      </button>
      {edit && <TaskDialog open onClose={() => setEdit(false)} goals={goals} task={task} today={today} />}
      <ConfirmDialog open={confirm} busy={pending} onClose={() => setConfirm(false)} onConfirm={remove} title="Delete this task?" message={`“${task.title}” will be removed. You can undo right after.`} />
    </li>
  );
}

export default function TaskList({ tasks, goals, today, empty }: { tasks: Task[]; goals: GoalLite[]; today: string; empty?: string }) {
  if (!tasks.length) return <p className="sq-sm border border-dashed border-line px-5 py-8 text-center text-dim">{empty ?? "Nothing here yet."}</p>;
  return <ul className="space-y-2">{tasks.map((t) => <TaskRow key={`${t.id}-${t.done}`} task={t} goals={goals} today={today} />)}</ul>;
}
