type V = "y" | "p" | "n";
const cols: [string, string][] = [["Crainx", "/logo.png"], ["Todoist", "/logos/todoist.svg"], ["TickTick", "/logos/ticktick.svg"], ["Notion", "/logos/notion.svg"], ["Trello", "/logos/trello.svg"], ["Google Tasks", "/logos/googletasks.svg"]];
const rows: [string, V[]][] = [
  ["Tasks and projects", ["y", "y", "y", "y", "y", "p"]],
  ["A focused “today” view", ["y", "y", "y", "p", "p", "p"]],
  ["Priorities you can set", ["y", "y", "y", "p", "p", "n"]],
  ["Streaks and habit tracking", ["y", "p", "y", "p", "n", "n"]],
  ["Goal with a target and a deadline", ["y", "n", "n", "p", "n", "n"]],
  ["Pace you need each day to hit it", ["y", "n", "n", "p", "n", "n"]],
  ["Shows which tasks cause the gap", ["y", "n", "n", "n", "n", "n"]],
];

const Mark = ({ v }: { v: V }) =>
  v === "y" ? (
    <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-forest"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--bg)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5L20 7" /></svg></span>
  ) : v === "p" ? (
    <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-[#FBEFCF]"><svg width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#E0A526" strokeWidth="2.5" /><path d="M12 4a8 8 0 0 0 0 16z" fill="#E0A526" /></svg></span>
  ) : (
    <span className="mx-auto grid h-9 w-9 place-items-center text-dim">–</span>
  );

export default function Compare() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <h2 className="max-w-3xl text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05]">We compared five widely used task apps <span className="text-dim">to find the gap none of them closes.</span></h2>
      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-end gap-3"><span className="font-display text-7xl font-semibold leading-none">5</span><span className="pb-1 text-dim">apps compared</span></div>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="flex items-center gap-2 rounded-full bg-[#E3F4C9] px-3 py-1.5 text-[#1B4D3E]"><i className="h-3 w-3 rounded-full bg-forest" />Supported</span>
          <span className="flex items-center gap-2 rounded-full bg-[#FBEFCF] px-3 py-1.5 text-[#7A5A10]"><i className="h-3 w-3 rounded-full bg-[#E0A526]" />Partial or DIY</span>
          <span className="flex items-center gap-2 rounded-full bg-soft px-3 py-1.5 text-dim">– Not built in</span>
        </div>
      </div>
      <div className="sq-lg mt-8 overflow-x-auto bg-soft p-4 sm:p-6">
        <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              <th className="w-[26%] pb-4 text-sm font-medium text-dim">Feature</th>
              {cols.map(([c, logo], i) => (
                <th key={c} className={`px-2 pb-4 pt-4 text-center text-sm font-semibold ${i === 0 ? "sq-sm bg-lime text-[#0F1512]" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <span className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm ring-1 ring-black/5"><img src={logo} alt="" className="h-6 w-6 object-contain" /></span>{c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([f, vals]) => (
              <tr key={f}>
                <td className="border-t border-line py-4 pr-3 text-[15px] font-medium">{f}</td>
                {vals.map((v, i) => <td key={i} className={`border-t border-line py-3 ${i === 0 ? "bg-lime/25" : ""}`}><Mark v={v} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 max-w-3xl text-sm text-dim">Apps chosen from roundups of the most-used to-do apps. Based on public product pages and reviews in November 2026, so check before you decide. Crainx shows the planned first version. Logos belong to their owners.</p>
    </section>
  );
}
