"use client";
import { useEffect, useState } from "react";

const steps = [
  ["Set a goal", "Add a target and a deadline, like “sign 5 clients by Dec 31”."],
  ["Add the tasks", "Put tasks under the goal, or keep them separate. Give each an effort weight."],
  ["Check in daily", "Tick off what you did. Crainx compares it with the pace you need."],
];

export default function HowSteps() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setTick(4); return; }
    const id = setInterval(() => setTick((t) => (t + 1) % 6), 1300);
    return () => clearInterval(id);
  }, []);
  const active = tick >= 5 ? 0 : Math.min(tick, 3);
  return (
    <ol className="mt-12 grid gap-4 md:grid-cols-3">
      {steps.map(([t, d], i) => {
        const lit = active > i;
        return (
          <li key={t} className={`sq step-card p-8 ${lit ? "lit" : ""} ${tick === i + 1 ? "sweep" : ""}`}>
            <span className={`grid h-10 w-10 place-items-center rounded-full border text-sm font-bold tnum transition-all duration-500 ${lit ? "scale-110 border-lime bg-lime text-[#0F1512] shadow-[0_0_0_6px_rgba(198,242,78,.3)]" : "border-line bg-surface"}`}>{i + 1}</span>
            <h3 className="mt-8 text-2xl font-bold">{t}</h3>
            <p className="mt-2 text-dim">{d}</p>
          </li>
        );
      })}
    </ol>
  );
}
