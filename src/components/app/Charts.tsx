import { addDays, fmtDate, weekday } from "@/lib/dates";
import { fmt } from "./ui";

export function PaceChart({ series, total, todayIdx, unit, color }: { series: { date: string; planned: number; actual: number | null }[]; total: number; todayIdx: number; unit: string; color: string }) {
  const W = 720, H = 300, L = 44, R = 12, T = 24, B = 34, n = series.length - 1 || 1;
  const x = (i: number) => L + (i / n) * (W - L - R), y = (v: number) => H - B - (v / total) * (H - T - B);
  const act = series.filter((s) => s.actual !== null);
  const line = act.map((s, i) => `${i ? "L" : "M"}${x(i)},${y(s.actual!)}`).join(" ");
  const ai = act.length - 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Planned pace versus your actual progress">
      <defs><pattern id="pc-h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="var(--dim)" strokeWidth="1.4" opacity=".45" /></pattern></defs>
      {[0, 0.5, 1].map((f) => <g key={f}><line x1={L} x2={W - R} y1={y(total * f)} y2={y(total * f)} stroke="var(--line)" /><text x="0" y={y(total * f) + 4} fontSize="11" fill="var(--dim)">{fmt(total * f)}</text></g>)}
      <path d={`M${x(0)},${y(0)} L${x(n)},${y(total)} L${x(n)},${y(0)}Z`} fill="url(#pc-h)" />
      {act.length > 1 && <path d={`${line} L${x(ai)},${y(0)} L${x(0)},${y(0)}Z`} fill={color} opacity=".85" />}
      {act.length > 1 && <path d={line} fill="none" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />}
      <line x1={x(todayIdx)} x2={x(todayIdx)} y1="12" y2={y(0)} stroke="var(--ink)" strokeDasharray="4 4" />
      <circle cx={x(todayIdx)} cy={y(act[ai]?.actual ?? 0)} r="5" fill="var(--ink)" />
      <text x={x(todayIdx) + 8} y="22" fontSize="12" fill="var(--ink)">today</text>
      <text x={L} y={H - 10} fontSize="11" fill="var(--dim)">{fmtDate(series[0].date)}</text>
      <text x={W - R} y={H - 10} fontSize="11" fill="var(--dim)" textAnchor="end">{fmtDate(series[n].date)} · {fmt(total)} {unit}</text>
    </svg>
  );
}

const heat = ["var(--soft)", "#E4F7AE", "#C6F24E", "#7FCB4F", "#2E8B57"];
const level = (p: number) => (p <= 0 ? 0 : p < 2 ? 1 : p < 4 ? 2 : p < 7 ? 3 : 4);
export function Heatmap({ byDay, today, weeks = 26 }: { byDay: Record<string, number>; today: string; weeks?: number }) {
  const start = addDays(today, -((weeks - 1) * 7 + weekday(today)));
  const count = (weeks - 1) * 7 + weekday(today) + 1;
  return (
    <div>
      <div className="overflow-x-auto pb-1"><div className="grid min-w-[520px] grid-flow-col grid-rows-7 gap-[5px]">
        {Array.from({ length: count }, (_, k) => { const d = addDays(start, k), p = byDay[d] ?? 0;
          return <i key={d} title={`${fmtDate(d)}: ${p} pt${p === 1 ? "" : "s"}`} className="aspect-square rounded-[5px]" style={{ background: heat[level(p)] }} />; })}
      </div></div>
      <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-dim">Less {heat.map((c) => <i key={c} className="h-3 w-3 rounded-[4px]" style={{ background: c }} />)} More</div>
    </div>
  );
}

export function Donut({ parts }: { parts: { name: string; color: string; value: number }[] }) {
  const sum = parts.reduce((a, p) => a + p.value, 0);
  if (!sum) return <p className="mt-4 text-sm text-dim">Finish a task to see where your effort goes.</p>;
  let acc = 0; const C = 276.5;
  return (
    <div className="mt-4 flex flex-col items-center gap-5">
      <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0 -rotate-90" role="img" aria-label="Effort by goal">
        {parts.map((p) => { const len = (p.value / sum) * C; const el = <circle key={p.name} cx="60" cy="60" r="44" fill="none" stroke={p.color} strokeWidth="18" strokeDasharray={`${Math.max(0, len - 3)} ${C}`} strokeDashoffset={-acc} strokeLinecap="round" />; acc += len; return el; })}
      </svg>
      <ul className="w-full min-w-0 space-y-2 text-sm">{parts.map((p) => <li key={p.name} className="flex items-center gap-2"><i className="h-3 w-3 shrink-0 rounded-full" style={{ background: p.color }} /><span className="truncate">{p.name}</span><b className="tnum ml-auto pl-3">{Math.round((p.value / sum) * 100)}%</b></li>)}</ul>
    </div>
  );
}

function smooth(p: number[][]) {
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d;
}
export function DailyWave({ byDay, today, min, days = 14 }: { byDay: Record<string, number>; today: string; min: number; days?: number }) {
  const keys = Array.from({ length: days }, (_, i) => addDays(today, i - days + 1));
  const vals = keys.map((k) => byDay[k] ?? 0);
  const max = Math.max(8, ...vals) * 1.15, W = 960, H = 240, L = 30, R = 8, T = 22, B = 28;
  const x = (i: number) => L + (i / (days - 1)) * (W - L - R), y = (v: number) => H - B - (v / max) * (H - T - B);
  const pts = vals.map((v, i) => [x(i), y(v)]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label={`Effort points per day, last ${days} days`}>
      <defs><linearGradient id="dw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--wave-a)" }} /><stop offset="1" style={{ stopColor: "var(--wave-b)" }} /></linearGradient>
        <pattern id="dw-h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="var(--dim)" strokeWidth="1.5" opacity=".45" /></pattern></defs>
      <rect x={L} y={y(min)} width={W - L - R} height={y(0) - y(min)} fill="url(#dw-h)" />
      <path d={`${smooth(pts)} L${x(days - 1)},${y(0)} L${x(0)},${y(0)}Z`} fill="url(#dw)" opacity=".92" />
      <line x1={x(days - 1)} x2={x(days - 1)} y1="10" y2={y(0)} stroke="var(--ink)" strokeDasharray="4 4" />
      <circle cx={x(days - 1)} cy={y(vals[days - 1]) } r="5.5" fill="var(--ink)" /><circle cx={x(days - 1)} cy={y(vals[days - 1])} r="2.2" fill="var(--lime)" />
      <text x="0" y={y(0) + 4} fontSize="11" fill="var(--dim)">0</text><text x="0" y={y(min) + 4} fontSize="11" fill="var(--dim)">{min}</text>
      <text x={L} y={H - 8} fontSize="11" fill="var(--dim)">{fmtDate(keys[0])}</text><text x={W - R} y={H - 8} fontSize="11" fill="var(--dim)" textAnchor="end">today</text>
    </svg>
  );
}
