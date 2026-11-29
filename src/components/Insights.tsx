function rng(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
const goals = [["Agency", "#2F7A55"], ["Paper", "#C6F24E"], ["Applications", "#F2B33D"], ["Gym", "#F0624D"]] as const;
const heat = ["var(--soft)", "#E4F7AE", "#C6F24E", "#7FCB4F", "#2E8B57"];

function Card({ title, note, className = "", children }: { title: string; note?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`sq border border-line bg-surface p-6 ${className}`}>
      <div className="flex items-baseline justify-between gap-3"><h3 className="text-xl font-bold">{title}</h3>{note && <span className="text-sm text-dim">{note}</span>}</div>
      {children}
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
function Wave() {
  const W = 640, H = 240, L = 36, R = 8, T = 22, B = 30;
  const up = [29, 23, 26, 22, 32, 27, 24], lo = [18, 9, 14, 11, 17, 12, 10];
  const x = (i: number) => L + (i / 6) * (W - L - R), y = (v: number) => H - B - (v / 40) * (H - T - B);
  const U = up.map((v, i) => [x(i), y(v)]), Lw = lo.map((v, i) => [x(i), y(v)]);
  const base = y(0), cur = 4;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label="Effort points per day this week">
      <defs>
        <linearGradient id="wv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--wave-a)" }} /><stop offset="1" style={{ stopColor: "var(--wave-b)" }} /></linearGradient>
        <pattern id="wh" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="var(--dim)" strokeWidth="1.5" opacity=".45" /></pattern>
      </defs>
      {[10, 20, 30, 40].map((v) => <text key={v} x="0" y={y(v) + 4} fontSize="12" fill="var(--dim)">{v}</text>)}
      <path d={`${smooth(Lw)} L${x(6)},${base} L${x(0)},${base}Z`} fill="url(#wh)" />
      <path d={`${smooth(U)} L${Lw[6][0]},${Lw[6][1]} ${smooth([...Lw].reverse()).replace(/^M[^C]*/, "")}Z`} fill="url(#wv)" />
      <line x1={x(cur)} x2={x(cur)} y1={y(up[cur]) - 6} y2={base} stroke="var(--ink)" strokeDasharray="4 4" />
      <circle cx={x(cur)} cy={y(up[cur]) - 8} r="5.5" fill="var(--ink)" /><circle cx={x(cur)} cy={y(up[cur]) - 8} r="2.2" fill="var(--lime)" />
      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => <text key={d} x={x(i)} y={H - 8} fontSize="12" fill="var(--dim)" textAnchor="middle">{d}</text>)}
    </svg>
  );
}

export default function Insights() {
  const r = rng(7);
  const cells = Array.from({ length: 22 * 7 }, (_, i) => { const w = Math.floor(i / 7), v = r(); const bias = Math.min(1, w / 22 + 0.25); return v < 0.22 / bias ? 0 : v < 0.45 ? 1 : v < 0.7 ? 2 : v < 0.9 ? 3 : 4; });
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const share = [42, 26, 20, 12]; let acc = 0;
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <h2 className="max-w-3xl text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05]">See the pattern, <span className="text-dim">not just the percentage.</span></h2>
      <p className="mt-4 text-sm text-dim">Sample data</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card title="Daily effort" note="6-day streak · best 19" className="md:col-span-2">
          <div className="mt-5 overflow-x-auto"><div className="grid min-w-[520px] grid-flow-col grid-rows-7 gap-[5px]">
            {cells.map((l, i) => <i key={i} className="aspect-square rounded-[5px]" style={{ background: heat[l] }} />)}
          </div></div>
          <div className="mt-4 flex items-center justify-end gap-1.5 text-xs text-dim">Less {heat.map((c) => <i key={c} className="h-3 w-3 rounded-[4px]" style={{ background: c }} />)} More</div>
        </Card>
        <Card title="Where effort went" note="This month">
          <div className="mt-4 flex items-center gap-5">
            <svg viewBox="0 0 120 120" className="h-32 w-32 -rotate-90 shrink-0" role="img" aria-label="Effort by goal">
              {share.map((s, i) => { const el = <circle key={i} cx="60" cy="60" r="44" fill="none" stroke={goals[i][1]} strokeWidth="18" strokeDasharray={`${(s / 100) * 276.5 - 3} 276.5`} strokeDashoffset={-(acc / 100) * 276.5} strokeLinecap="round" />; acc += s; return el; })}
            </svg>
            <ul className="space-y-2 text-sm">{goals.map(([n, c], i) => <li key={n} className="flex items-center gap-2"><i className="h-3 w-3 rounded-full" style={{ background: c }} />{n}<b className="tnum ml-auto pl-3">{share[i]}%</b></li>)}</ul>
          </div>
        </Card>
        <Card title="This week by goal" note="Effort points per day" className="md:col-span-2"><Wave /></Card>
        <div className="sq flex flex-col justify-between bg-lime p-6 text-[#0F1512]">
          <p className="text-sm font-semibold opacity-70">Your best weekday</p>
          <div><p className="font-display text-6xl font-semibold">Tue</p><p className="mt-2 opacity-80">You finish the most effort on Tuesdays, so put your hardest task there.</p></div>
        </div>
      </div>
    </section>
  );
}
