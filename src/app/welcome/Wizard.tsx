"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { completeSetup } from "@/app/actions";
import { Logo } from "@/components/Logo";
import { COLORS, btnGhost, btnPrimary, inputCls } from "@/components/app/ui";

type Tpl = { id: string; title: string; hint: string; kind: "tasks" | "measured"; target: number; unit: string; days: number };
const TEMPLATES: Tpl[] = [
  { id: "project", title: "Finish a project", hint: "Progress comes from tasks you finish", kind: "tasks", target: 30, unit: "points", days: 30 },
  { id: "write", title: "Write or study", hint: "Log a count, like words or pages", kind: "measured", target: 5000, unit: "words", days: 30 },
  { id: "fit", title: "Move more", hint: "Log a number, like kilometres", kind: "measured", target: 50, unit: "km", days: 30 },
  { id: "custom", title: "Something else", hint: "Name it yourself", kind: "tasks", target: 20, unit: "points", days: 21 },
];
const addDays = (k: string, n: number) => new Date(Date.parse(k + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);

export default function Wizard({ name: initial, today }: { name: string; today: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(initial), [min, setMin] = useState(1);
  const [tpl, setTpl] = useState<Tpl | null>(null), [gTitle, setGTitle] = useState(""), [target, setTarget] = useState(""), [deadline, setDeadline] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");

  const pick = (t: Tpl) => { setTpl(t); setGTitle(t.id === "custom" ? "" : t.title); setTarget(String(t.target)); setDeadline(addDays(today, t.days)); };
  const goalValid = !!tpl && gTitle.trim() && Number(target) > 0 && deadline >= today;

  async function finish(withGoal: boolean) {
    setBusy(true); setErr("");
    try {
      const goal = withGoal && tpl ? { title: gTitle, kind: tpl.kind, target: Number(target), startValue: 0, unit: tpl.unit, deadline, color: COLORS[0] } : undefined;
      const r = await completeSetup({ name, dailyMin: min, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, goal, task: taskTitle.trim() ? { title: taskTitle } : null });
      if ("error" in r) { setErr(r.error); setBusy(false); return; }
      router.replace("/today"); router.refresh();
    } catch { setErr("Can’t reach the server. Check your connection and try again."); setBusy(false); }
  }
  const dots = [0, 1, 2];
  return (
    <main className="grid min-h-[100dvh] place-items-center px-4 py-10">
      <div className="sq-lg w-full max-w-lg border border-line bg-surface p-6 sm:p-9">
        <div className="mb-8 flex items-center justify-between"><Logo />
          <div className="flex gap-1.5" aria-label={`Step ${step + 1} of 3`}>{dots.map((d) => <i key={d} className={`h-1.5 w-8 rounded-full transition-colors ${d <= step ? "bg-forest" : "bg-soft"}`} />)}</div></div>

        {step === 0 && (<div>
          <h1 className="text-2xl sm:text-3xl">Welcome to Crainx</h1>
          <p className="mb-6 mt-2 text-dim">Two quick choices, then you’re in. You can change both later.</p>
          <label className="mb-5 block text-sm"><span className="mb-1 block font-medium">What should we call you?</span>
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={inputCls} autoComplete="given-name" /></label>
          <span className="mb-1 block text-sm font-medium">Your smallest counted day</span>
          <p className="mb-3 text-sm text-dim">A day counts toward your streak when you finish at least this many effort points. A small day still counts.</p>
          <div className="flex flex-wrap gap-2">{[1, 2, 3, 5].map((v) => <button type="button" key={v} onClick={() => setMin(v)} aria-pressed={min === v} className={`h-11 min-w-[3.25rem] rounded-xl border px-3 text-sm tnum ${min === v ? "border-transparent bg-lime font-bold text-[#0F1512]" : "border-line"}`}>{v} pt{v > 1 ? "s" : ""}</button>)}</div>
          <div className="mt-8 flex justify-end"><button className={btnPrimary} disabled={!name.trim()} onClick={() => setStep(1)}>Continue</button></div>
        </div>)}

        {step === 1 && (<div>
          <h1 className="text-2xl sm:text-3xl">What are you working toward?</h1>
          <p className="mb-5 mt-2 text-dim">A goal with a deadline is what lets Crainx tell you if you’re on pace.</p>
          {!tpl ? (
            <div className="grid gap-2 sm:grid-cols-2">{TEMPLATES.map((t) => (
              <button key={t.id} type="button" onClick={() => pick(t)} className="sq-sm border border-line p-4 text-left transition hover:border-forest hover:bg-soft"><b className="block">{t.title}</b><span className="text-sm text-dim">{t.hint}</span></button>))}</div>
          ) : (
            <div className="space-y-3">
              <input autoFocus value={gTitle} onChange={(e) => setGTitle(e.target.value)} maxLength={120} placeholder="Name your goal" className={inputCls} aria-label="Goal name" />
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-sm"><span className="mb-1 block font-medium">Target ({tpl.unit})</span><input type="number" inputMode="decimal" min={1} value={target} onChange={(e) => setTarget(e.target.value)} className={inputCls} /></label>
                <label className="block text-sm"><span className="mb-1 block font-medium">Deadline</span><input type="date" min={today} value={deadline} onChange={(e) => setDeadline(e.target.value)} className={inputCls} /></label>
              </div>
              <button type="button" className="text-sm text-dim underline-offset-4 hover:underline" onClick={() => setTpl(null)}>Pick a different kind</button>
            </div>)}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
            <button className="text-sm text-dim hover:text-ink" onClick={() => { setTpl(null); setStep(2); }}>Skip for now</button>
            <div className="flex gap-2"><button className={btnGhost} onClick={() => setStep(0)}>Back</button><button className={btnPrimary} disabled={!goalValid} onClick={() => setStep(2)}>Continue</button></div></div>
        </div>)}

        {step === 2 && (<div>
          <h1 className="text-2xl sm:text-3xl">What’s one thing for today?</h1>
          <p className="mb-5 mt-2 text-dim">{tpl ? `It will count toward “${gTitle}”.` : "Keep it small. You can add more once you’re in."}</p>
          <input autoFocus value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} maxLength={160} placeholder="e.g. Outline the first section" className={inputCls} aria-label="First task" />
          {err && <p role="alert" className="mt-3 text-sm text-coral">{err}</p>}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-2">
            <button className="text-sm text-dim hover:text-ink" disabled={busy} onClick={() => { setTaskTitle(""); void finish(!!goalValid); }}>Skip and open Crainx</button>
            <div className="flex gap-2"><button className={btnGhost} onClick={() => setStep(1)} disabled={busy}>Back</button><button className={btnPrimary} disabled={busy} onClick={() => void finish(!!goalValid)}>{busy ? "Setting up…" : "Open Crainx"}</button></div></div>
        </div>)}
      </div>
    </main>
  );
}
