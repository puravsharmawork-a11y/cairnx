"use client";
import { useState, useTransition } from "react";
import { addTask } from "@/app/actions";
import type { GoalLite } from "./TaskDialog";
import { useToast } from "./ToastProvider";
import { inputCls } from "./ui";

export default function QuickAdd({ goals, today, goalId }: { goals: GoalLite[]; today: string; goalId?: string }) {
  const [title, setTitle] = useState("");
  const [gid, setGid] = useState(goalId ?? "");
  const toast = useToast();
  const [pending, start] = useTransition();
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    start(async () => { const r = await addTask({ title, goalId: gid || null, priority: 3, weight: 2, due: today }); if ("error" in r) toast(r.error); else setTitle(""); });
  };
  return (
    <form onSubmit={submit} className="flex flex-wrap gap-2">
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task for today and press Enter" maxLength={160} aria-label="Quick add task" className={`${inputCls} min-w-0 flex-1`} />
      {!goalId && <select value={gid} onChange={(e) => setGid(e.target.value)} aria-label="Goal" className={`${inputCls} !w-auto max-w-[12rem]`}>
        <option value="">No goal</option>{goals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
      </select>}
      <button disabled={pending || !title.trim()} className="rounded-full bg-lime px-5 text-sm font-semibold text-[#0F1512] disabled:opacity-50">Add</button>
    </form>
  );
}
