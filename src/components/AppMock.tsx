"use client";
import { useEffect, useState } from "react";

const tasks = [
  { t: "Send proposal to 3 leads", tag: "Outreach", c: "var(--coral)", w: 4 },
  { t: "Record client walkthrough", tag: "Delivery", c: "var(--sky)", w: 3 },
  { t: "Draft pricing page copy", tag: "Website", c: "var(--amber)", w: 2 },
  { t: "Reply to inbox", tag: "Maintenance", c: "var(--dim)", w: 1 },
];
// cumulative actual points per day (14-day window); last point moves as tasks tick
const base = [0, 6, 11, 17, 22, 26, 33, 38];
const REQ = 100 / 14;

export default function AppMock() {
  const [done, setDone] = useState<number[]>([]);
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setDone([0, 1, 2]); return; }
    const timers = [0, 1, 2].map((i) => setTimeout(() => setDone((d) => [...d, i]), 1800 + i * 1500));
    return () => timers.forEach(clearTimeout);
  }, []);
  const gain = done.reduce((s, i) => s + tasks[i].w * 1.8, 0);
  const today = base[7] + gain;
  const pace = (today - base[1]) / 7 / REQ;
  const status = pace >= 1.05 ? ["Ahead", "var(--leaf)"] : pace >= 0.9 ? ["On pace", "var(--leaf)"] : ["Slipping", "var(--coral)"];

  const W = 560, H = 190, px = (d: number) => 16 + (d / 14) * (W - 32), py = (v: number) => H - 16 - (v / 100) * (H - 32);
  const pts = [...base.slice(0, 7), today].map((v, i) => `${px(i).toFixed(1)},${py(v).toFixed(1)}`);
  const line = "M" + pts.join(" L");
  const area = `${line} L${px(7)},${H - 16} L${px(0)},${H - 16}Z`;

  return (
    <div className="sq-lg border border-line bg-surface p-4 shadow-[0_40px_80px_-40px_rgba(15,21,18,.45)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-dim">Goal · 12 days left</p>
          <h3 className="text-2xl font-bold">Sign 5 agency clients</h3>
        </div>
        <span className="rounded-full px-4 py-2 text-sm font-semibold text-[#0F1512] transition-colors duration-500"
          style={{ background: status[1] === "var(--coral)" ? "var(--coral)" : "var(--lime)" }}>
          {status[0]} · {Math.round(pace * 100)}% of required pace
        </span>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-[1.35fr_1fr]">
        <div className="sq bg-soft p-3">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Planned pace versus actual progress">
            <defs>
              <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="7" stroke="var(--dim)" strokeWidth="1.4" opacity=".5" />
              </pattern>
            </defs>
            <path d={`M${px(0)},${py(0)} L${px(14)},${py(100)} L${px(14)},${H - 16} L${px(0)},${H - 16}Z`} fill="url(#hatch)" />
            <path d={area} fill="var(--lime)" opacity=".9" />
            <path d={line} fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" className="draw" style={{ ["--len" as string]: 700 }} />
            <line x1={px(7)} y1="10" x2={px(7)} y2={H - 16} stroke="var(--ink)" strokeDasharray="4 4" />
            <circle cx={px(7)} cy={py(today)} r="5" fill="var(--ink)" />
          </svg>
          <p className="px-2 pb-1 text-xs text-dim">Hatched: pace you need. Green: what you’ve done.</p>
        </div>

        <ul className="space-y-2">
          {tasks.map((k, i) => {
            const on = done.includes(i);
            return (
              <li key={k.t} className="sq-sm flex items-center gap-3 border border-line bg-bg px-3 py-3">
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${on ? "tick-pop border-transparent bg-lime" : "border-line"}`}>
                  {on && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0F1512" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7"/></svg>}
                </span>
                <span className={`flex-1 text-sm font-medium ${on ? "text-dim line-through" : ""}`}>{k.t}</span>
                <span className="flex items-center gap-1.5 text-xs text-dim"><i className="h-2.5 w-2.5 rounded-full" style={{ background: k.c }} />{k.tag}</span>
              </li>
            );
          })}
          <li className="px-1 pt-1 text-sm text-dim">Biggest gap right now: <b className="text-ink">Outreach</b></li>
        </ul>
      </div>
    </div>
  );
}
