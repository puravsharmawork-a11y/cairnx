"use client";
import { useRef, useState } from "react";

const cum = [0, 7, 13, 20, 28, 35, 42, 49]; // days 0..7, steady history
const REQ = 100 / 14;
const gaps = [["Outreach", 0.45], ["Delivery", 0.35], ["Website", 0.2]] as const;

export default function PaceDemo() {
  const [s, setS] = useState(2);
  const raf = useRef(0);
  const go = (to: number) => {
    cancelAnimationFrame(raf.current); const from = s, t0 = performance.now();
    const step = (t: number) => { const k = Math.min(1, (t - t0) / 450); setS(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) raf.current = requestAnimationFrame(step); };
    raf.current = requestAnimationFrame(step);
  };
  const today = cum[7] + s;
  const pace = (today - cum[1]) / 7 / REQ;
  const st = pace >= 1.05 ? { n: "Ahead", t: "You’re ahead of the pace this goal needs." } : pace >= 0.9 ? { n: "On pace", t: "Today keeps you on pace." } : { n: "Behind", t: "Today doesn’t keep you on pace yet." };
  const shortF = Math.max(0, REQ * 7 - (today - cum[1]));
  const short = st.n === "Behind" ? Math.max(1, Math.round(shortF)) : 0;

  const W = 640, H = 280, px = (d: number) => 24 + (d / 14) * (W - 48), py = (v: number) => H - 24 - (v / 100) * (H - 48);
  const pts = [...cum.slice(0, 7), today].map((v, i) => `${px(i)},${py(v)}`);
  const line = "M" + pts.join(" L");

  return (
    <div className="sq-lg border border-line bg-surface p-5 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Interactive pace chart">
            <defs><pattern id="h2" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="var(--dim)" strokeWidth="1.4" opacity=".45" /></pattern></defs>
            {[0, 50, 100].map((v) => <g key={v}><line x1="24" x2={W - 24} y1={py(v)} y2={py(v)} stroke="var(--line)" /><text x="0" y={py(v) + 4} fontSize="11" fill="var(--dim)">{v}</text></g>)}
            <path d={`M${px(0)},${py(0)} L${px(14)},${py(100)} L${px(14)},${py(0)}Z`} fill="url(#h2)" />
            <path d={`${line} L${px(7)},${py(0)} L${px(0)},${py(0)}Z`} fill="var(--lime)" opacity=".92" />
            <path d={line} fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
            <line x1={px(7)} x2={px(7)} y1="12" y2={py(0)} stroke="var(--ink)" strokeDasharray="4 4" />
            <circle cx={px(7)} cy={py(today)} r="6" fill="var(--ink)" />
            <text x={px(7) + 10} y="22" fontSize="12" fill="var(--ink)">today</text>
            <text x={px(14) - 4} y={H - 6} fontSize="11" fill="var(--dim)" textAnchor="end">deadline</text>
          </svg>
        </div>
        <div className="flex flex-col justify-between gap-6">
          <div>
            <p className="text-sm text-dim">Goal: sign 5 clients, 100 effort points</p>
            <p className="mt-2 font-display text-3xl font-bold leading-tight" aria-live="polite">{st.t}</p>
            <p className="mt-2 tnum text-dim">{Math.round(pace * 100)}% of required pace · {short > 0 ? `${short} point${short === 1 ? "" : "s"} short this week` : "no gap this week"}</p>
          </div>
          <div>
            <div className="flex items-baseline justify-between"><span className="text-sm font-semibold">Effort points you finish today</span><span className="tnum font-display text-3xl">{Math.round(s)}</span></div>
            <input aria-label="Effort points finished today" type="range" min={0} max={14} step={0.25} value={s}
              onChange={(e) => { cancelAnimationFrame(raf.current); setS(+e.target.value); }}
              className="pace-range mt-2" style={{ ["--p" as string]: `calc(15px + (100% - 30px) * ${s / 14})` }} />
            <div className="mt-1 flex flex-wrap gap-2">
              {([["Light day", 3], ["Steady", 7], ["Big push", 12]] as const).map(([l, v]) => (
                <button key={l} onClick={() => go(v)} className="rounded-full border border-line px-3 py-1 text-xs font-medium transition hover:bg-soft">{l}</button>
              ))}
            </div>
          </div>
          <div className="sq bg-soft p-4">
            <p className="text-sm font-semibold">{short > 0 ? "Where the gap comes from" : "Nothing is dragging you down"}</p>
            {short > 0 && gaps.map(([n, f]) => (
              <div key={n} className="mt-2 flex items-center gap-3 text-sm">
                <span className="w-20 text-dim">{n}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-gradient-to-r from-[#E4725F] to-[#EFA06F]" style={{ width: `${f * 100}%` }} /></span>
                <span className="tnum w-14 text-right">{Math.max(1, Math.round(short * f))} pts</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
