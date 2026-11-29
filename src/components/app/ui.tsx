import type { Status } from "@/lib/engine";

export const PRI: Record<number, { n: string; c: string }> = {
  1: { n: "Urgent", c: "#E4725F" }, 2: { n: "High", c: "#E5AE4F" }, 3: { n: "Normal", c: "#5B9BEA" }, 4: { n: "Low", c: "#9A9A92" },
};
export const COLORS = ["#2F7A55", "#E4725F", "#E5AE4F", "#5B9BEA", "#8B7BE8", "#C6F24E"];
export const btnPrimary = "rounded-full bg-lime px-5 py-2.5 text-sm font-semibold text-[#0F1512] transition hover:brightness-95 disabled:opacity-50";
export const btnGhost = "rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium transition hover:bg-soft disabled:opacity-50";
export const inputCls = "sq-sm w-full border border-line bg-bg px-4 py-3 outline-none transition focus:border-forest";

const ST: Record<Status, [string, string]> = {
  ahead: ["Ahead", "bg-[#DDF3C0] text-[#1B4D3E]"], on_pace: ["On pace", "bg-[#DDF3C0] text-[#1B4D3E]"],
  behind: ["Behind", "bg-[#FADBD3] text-[#A8412F]"], complete: ["Complete", "bg-soft text-ink"], overdue: ["Overdue", "bg-[#FADBD3] text-[#A8412F]"],
};
export function StatusPill({ status }: { status: Status }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${ST[status][1]}`}>{ST[status][0]}</span>;
}
export const fmt = (n: number) => (Math.abs(n) >= 100 ? Math.round(n).toLocaleString() : (Math.round(n * 10) / 10).toString());

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`sq border border-line bg-surface p-6 ${className}`}>{children}</div>;
}
export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-3xl sm:text-4xl">{title}</h1>{sub && <p className="mt-1 text-dim">{sub}</p>}</div>{children}
    </div>
  );
}
export function ProgressBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="h-3 overflow-hidden rounded-full bg-soft">
      <div className="h-full rounded-full shadow-[inset_0_-2px_0_rgba(0,0,0,.08)] transition-[width] duration-700" style={{ width: `${Math.max(2, pct * 100)}%`, background: `linear-gradient(90deg, ${color}, ${color}CC)` }} />
    </div>
  );
}
