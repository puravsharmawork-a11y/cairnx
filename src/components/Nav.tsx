import Link from "next/link";
import { Logo } from "./Logo";
import ThemeToggle from "./ThemeToggle";

const links = [["Features", "#features"], ["How it works", "#how"], ["Try the pace", "#demo"], ["FAQ", "#faq"]];

export default function Nav() {
  return (
    <header className="sticky top-4 z-50 px-4">
      <nav className="sq-pill mx-auto flex max-w-4xl items-center justify-between nav-glass rounded-full py-2 pl-4 pr-2 sm:pl-5">
        <Link href="/" aria-label="Crainx home"><Logo /></Link>
        <ul className="hidden items-center gap-1 md:flex">
          {links.map(([l, h]) => (
            <li key={h}><a href={h} className="rounded-full px-3 py-2 text-sm font-medium text-dim transition hover:bg-soft hover:text-ink">{l}</a></li>
          ))}
        </ul>
        <div className="flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <Link href="/login" className="px-2 text-sm font-medium sm:px-3">Sign in</Link>
          <Link href="/login?mode=signup" className="rounded-full bg-lime px-4 py-2 text-sm font-semibold text-[#0F1512] transition hover:brightness-95">Start free</Link>
        </div>
      </nav>
    </header>
  );
}
