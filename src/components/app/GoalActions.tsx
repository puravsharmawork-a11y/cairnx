"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteGoal, logProgress } from "@/app/actions";
import type { Goal } from "@/lib/types";
import { ConfirmDialog } from "./Dialog";
import GoalDialog from "./GoalDialog";
import TaskDialog, { type GoalLite } from "./TaskDialog";
import { useToast } from "./ToastProvider";
import { btnGhost, btnPrimary, inputCls } from "./ui";

export function GoalActions({ goal, goals, today }: { goal: Goal; goals: GoalLite[]; today: string }) {
  const router = useRouter(), toast = useToast();
  const [edit, setEdit] = useState(false), [del, setDel] = useState(false), [add, setAdd] = useState(false);
  const [pending, start] = useTransition();
  const remove = () => start(async () => { const r = await deleteGoal(goal.id); if ("error" in r) { setDel(false); return toast(r.error); } toast("Goal deleted"); router.push("/goals"); });
  return (
    <div className="flex flex-wrap gap-2">
      <button className={btnPrimary} onClick={() => setAdd(true)}>Add task</button>
      <button className={btnGhost} onClick={() => setEdit(true)}>Edit</button>
      <button className={`${btnGhost} hover:!text-coral`} onClick={() => setDel(true)}>Delete</button>
      {edit && <GoalDialog open onClose={() => setEdit(false)} goal={goal} today={today} />}
      {add && <TaskDialog open onClose={() => setAdd(false)} goals={goals} defaultGoalId={goal.id} today={today} />}
      <ConfirmDialog open={del} busy={pending} onClose={() => setDel(false)} onConfirm={remove} title="Delete this goal?" message="The goal and its progress history will be removed. Its tasks stay as separate tasks." />
    </div>
  );
}

export function LogProgress({ goalId, unit, current }: { goalId: string; unit: string; current: number }) {
  const toast = useToast();
  const [v, setV] = useState(String(Math.round(current * 100) / 100));
  const [pending, start] = useTransition();
  return (
    <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await logProgress(goalId, Number(v)); toast("error" in r ? r.error : "Progress saved"); }); }}>
      <input type="number" step="any" required value={v} onChange={(e) => setV(e.target.value)} aria-label="Current value" className={`${inputCls} !w-36`} />
      <span className="text-sm text-dim">{unit}</span>
      <button disabled={pending} className={btnPrimary}>Log today’s value</button>
    </form>
  );
}
