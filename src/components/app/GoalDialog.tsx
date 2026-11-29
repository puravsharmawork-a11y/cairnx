"use client";
import { useState, useTransition } from "react";
import Dialog from "./Dialog";
import { useToast } from "./ToastProvider";
import { addGoal, updateGoal } from "@/app/actions";
import type { Goal } from "@/lib/types";
import { COLORS, btnGhost, btnPrimary, inputCls } from "./ui";

export default function GoalDialog({ open, onClose, goal, today }: { open: boolean; onClose: () => void; goal?: Goal; today: string }) {
  const toast = useToast();
  const [title, setTitle] = useState(goal?.title ?? "");
  const [kind, setKind] = useState<"tasks" | "measured">(goal?.kind ?? "tasks");
  const [target, setTarget] = useState(String(goal?.target ?? ""));
  const [startValue, setStartValue] = useState(String(goal?.start_value ?? 0));
  const [unit, setUnit] = useState(goal?.unit && goal.kind === "measured" ? goal.unit : "");
  const [deadline, setDeadline] = useState(goal?.deadline ?? "");
  const [color, setColor] = useState(goal?.color ?? COLORS[0]);
  const [err, setErr] = useState("");
  const [pending, startT] = useTransition();
  const locked = !!goal;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startT(async () => {
      const input = { title, kind, target: Number(target), startValue: Number(startValue || 0), unit, deadline, color };
      const r = goal ? await updateGoal(goal.id, input) : await addGoal(input);
      if ("error" in r) return setErr(r.error);
      onClose(); toast(goal ? "Goal saved" : "Goal added");
    });
  };
  return (
    <Dialog open={open} onClose={onClose} title={goal ? "Edit goal" : "New goal"}>
      <form onSubmit={submit} className="space-y-4">
        <input autoFocus required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Launch the agency" className={inputCls} aria-label="Goal title" />
        {!locked && (
          <div className="grid grid-cols-2 gap-2">
            {([["tasks", "Track by tasks", "Progress comes from effort points you finish"], ["measured", "Track a number", "You log the real figure (clients, km, words)"]] as const).map(([k, t, d]) => (
              <button type="button" key={k} onClick={() => setKind(k)} aria-pressed={kind === k}
                className={`sq-sm border p-3 text-left transition ${kind === k ? "border-forest bg-soft" : "border-line"}`}>
                <b className="block text-sm">{t}</b><span className="text-xs text-dim">{d}</span></button>))}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm"><span className="mb-1 block font-medium">{kind === "tasks" ? "Target (points)" : "Target"}</span>
            <input required type="number" step="any" value={target} onChange={(e) => setTarget(e.target.value)} className={inputCls} /></label>
          <label className="block text-sm"><span className="mb-1 block font-medium">Deadline</span>
            <input required type="date" min={today} value={deadline} onChange={(e) => setDeadline(e.target.value)} className={inputCls} /></label>
          {kind === "measured" && (<>
            <label className="block text-sm"><span className="mb-1 block font-medium">Starting at</span>
              <input type="number" step="any" value={startValue} onChange={(e) => setStartValue(e.target.value)} className={inputCls} /></label>
            <label className="block text-sm"><span className="mb-1 block font-medium">Unit</span>
              <input maxLength={20} value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="clients, km, kg" className={inputCls} /></label>
          </>)}
        </div>
        <div><span className="mb-2 block text-sm font-medium">Colour</span>
          <div className="flex gap-2">{COLORS.map((c) => (
            <button type="button" key={c} aria-label={`Colour ${c}`} aria-pressed={color === c} onClick={() => setColor(c)}
              className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-surface transition ${color === c ? "ring-2 ring-ink" : ""}`} style={{ background: c }} />))}</div>
        </div>
        {err && <p role="alert" className="text-sm text-coral">{err}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className={btnGhost} onClick={onClose}>Cancel</button>
          <button disabled={pending || !title.trim()} className={btnPrimary}>{goal ? "Save" : "Create goal"}</button>
        </div>
      </form>
    </Dialog>
  );
}
