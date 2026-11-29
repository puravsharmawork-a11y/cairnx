"use client";
import { useState, useTransition } from "react";
import Dialog from "./Dialog";
import { useToast } from "./ToastProvider";
import { addTask, updateTask } from "@/app/actions";
import type { Task } from "@/lib/types";
import { PRI, btnGhost, btnPrimary, inputCls } from "./ui";

export type { GoalLite } from "@/lib/types";
import type { GoalLite } from "@/lib/types";

export default function TaskDialog({ open, onClose, goals, task, defaultGoalId, today }: {
  open: boolean; onClose: () => void; goals: GoalLite[]; task?: Task; defaultGoalId?: string; today: string;
}) {
  const toast = useToast();
  const [title, setTitle] = useState(task?.title ?? "");
  const [goalId, setGoalId] = useState(task?.goal_id ?? defaultGoalId ?? "");
  const [priority, setPriority] = useState(task?.priority ?? 3);
  const [weight, setWeight] = useState(task?.weight ?? 2);
  const [due, setDue] = useState(task ? task.due ?? "" : today);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const tomorrow = new Date(new Date(today + "T00:00:00Z").getTime() + 864e5).toISOString().slice(0, 10);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const input = { title, goalId: goalId || null, priority, weight, due: due || null };
      const r = task ? await updateTask(task.id, input) : await addTask(input);
      if ("error" in r) return setErr(r.error);
      onClose(); toast(task ? "Task saved" : "Task added");
    });
  };
  return (
    <Dialog open={open} onClose={onClose} title={task ? "Edit task" : "New task"}>
      <form onSubmit={submit} className="space-y-4">
        <input autoFocus required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs doing?" className={inputCls} aria-label="Task title" />
        <label className="block text-sm"><span className="mb-1 block font-medium">Goal</span>
          <select value={goalId} onChange={(e) => setGoalId(e.target.value)} className={inputCls}>
            <option value="">No goal (separate task)</option>
            {goals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
          </select>
        </label>
        <div><span className="mb-2 block text-sm font-medium">Priority</span>
          <div className="flex flex-wrap gap-2">{[1, 2, 3, 4].map((p) => (
            <button type="button" key={p} onClick={() => setPriority(p)} aria-pressed={priority === p}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${priority === p ? "border-ink bg-soft font-semibold" : "border-line"}`}>
              <i className="h-2.5 w-2.5 rounded-full" style={{ background: PRI[p].c }} />{PRI[p].n}</button>))}
          </div>
        </div>
        <div><span className="mb-2 block text-sm font-medium">Effort (points)</span>
          <div className="flex gap-2">{[1, 2, 3, 4, 5].map((w) => (
            <button type="button" key={w} onClick={() => setWeight(w)} aria-pressed={weight === w}
              className={`h-10 w-10 rounded-xl border text-sm tnum transition ${weight === w ? "border-transparent bg-lime font-bold text-[#0F1512]" : "border-line"}`}>{w}</button>))}
          </div>
        </div>
        <div><span className="mb-2 block text-sm font-medium">Due</span>
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={`${inputCls} !w-auto`} aria-label="Due date" />
            <button type="button" className={btnGhost} onClick={() => setDue(today)}>Today</button>
            <button type="button" className={btnGhost} onClick={() => setDue(tomorrow)}>Tomorrow</button>
            <button type="button" className={btnGhost} onClick={() => setDue("")}>No date</button>
          </div>
        </div>
        {err && <p role="alert" className="text-sm text-coral">{err}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={btnGhost} onClick={onClose}>Cancel</button>
          <button disabled={pending || !title.trim()} className={btnPrimary}>{task ? "Save" : "Add task"}</button>
        </div>
      </form>
    </Dialog>
  );
}
