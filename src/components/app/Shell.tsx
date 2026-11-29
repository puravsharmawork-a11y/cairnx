"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import TaskDialog, { type GoalLite } from "./TaskDialog";
import { btnPrimary } from "./ui";

const I = (d: string) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
const nav = [
  ["/today", "Today", "M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"],
  ["/goals", "Goals", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01"],
  ["/tasks", "Tasks", "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"],
  ["/insights", "Insights", "M4 20V10M10 20V4M16 20v-8M22 20H2"],
  ["/settings", "Settings", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"],
] as const;

export default function Shell({ name, goals, today, children }: { name: string; goals: GoalLite[]; today: string; children: React.ReactNode }) {
  const path = usePathname();
  const [add, setAdd] = useState(false);
  const active = (h: string) => path === h || path.startsWith(h + "/");
  return (
    <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col justify-between border-r border-line p-5 md:flex">
        <div>
          <Link href="/today" className="mb-8 block px-2" aria-label="Crainx"><Logo /></Link>
          <button className={`${btnPrimary} mb-6 w-full`} onClick={() => setAdd(true)}>+ New task</button>
          <nav className="space-y-1">{nav.map(([h, l, d]) => (
            <Link key={h} href={h} aria-current={active(h) ? "page" : undefined}
              className={`sq-sm flex items-center gap-3 px-4 py-2.5 text-[15px] font-medium transition ${active(h) ? "bg-soft text-ink" : "text-dim hover:bg-soft hover:text-ink"}`}>{I(d)}{l}</Link>))}
          </nav>
        </div>
        <div className="flex items-center justify-between px-2"><span className="truncate text-sm text-dim">{name}</span><ThemeToggle /></div>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between px-5 pt-5 md:hidden"><Link href="/today"><Logo /></Link><div className="flex items-center gap-2"><ThemeToggle /><button className={btnPrimary} onClick={() => setAdd(true)}>+ Task</button></div></header>
        <main className="mx-auto max-w-5xl px-5 pb-28 pt-8 md:px-10 md:pb-16 md:pt-12">{children}</main>
      </div>
      <nav className="nav-glass sq-pill fixed inset-x-4 bottom-4 z-40 flex justify-around rounded-full p-1.5 md:hidden" aria-label="Main">
        {nav.map(([h, l, d]) => (
          <Link key={h} href={h} aria-label={l} aria-current={active(h) ? "page" : undefined} className={`grid h-11 w-11 place-items-center rounded-full transition ${active(h) ? "bg-lime text-[#0F1512]" : "text-dim"}`}>{I(d)}</Link>))}
      </nav>
      {add && <TaskDialog open onClose={() => setAdd(false)} goals={goals} today={today} />}
    </div>
  );
}
