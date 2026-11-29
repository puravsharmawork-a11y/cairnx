import Link from "next/link";
import type { GoalView } from "@/server/data";
import { fmtDate } from "@/lib/dates";
import { ProgressBar, StatusPill, fmt } from "./ui";

export function paceLine(g: GoalView) {
  const s = g.stats, u = g.unit || "";
  if (s.status === "complete") return "You reached this goal.";
  if (s.status === "overdue") return `The deadline passed with ${fmt(s.remaining)} ${u} left.`;
  if (s.status === "ahead") return "You’re ahead of the pace this goal needs.";
  if (s.status === "on_pace") return "You’re on pace.";
  return `You’re ${fmt(s.deficit)} ${u}/day behind the pace this goal needs.`;
}
export default function GoalCard({ g }: { g: GoalView }) {
  const s = g.stats;
  return (
    <Link href={`/goals/${g.id}`} className="sq group block border border-line bg-surface p-6 transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgba(15,21,18,.4)]">
      <div className="flex items-start justify-between gap-3">
        <h3 className="flex items-center gap-2 text-xl"><i className="h-3 w-3 shrink-0 rounded-full" style={{ background: g.color }} />{g.title}</h3>
        <StatusPill status={s.status} />
      </div>
      <div className="mt-5"><ProgressBar pct={s.pct} color={g.color} /></div>
      <div className="tnum mt-3 flex justify-between text-sm"><span><b>{fmt(s.current)}</b> / {fmt(g.target)} {g.unit}</span><span className="text-dim">{Math.round(s.pct * 100)}%</span></div>
      <p className="mt-3 text-sm text-dim">{paceLine(g)}</p>
      <p className="mt-1 text-xs text-dim">{s.status === "overdue" ? "Due" : "Due"} {fmtDate(g.deadline)} · {g.open.length} open task{g.open.length === 1 ? "" : "s"}</p>
    </Link>
  );
}
