import { Logo } from "./Logo";
export default function Footer() {
  return (
    <footer className="px-4 pb-4 pt-10">
      <div className="sq-lg mx-auto max-w-6xl bg-soft px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div><Logo /><p className="mt-3 max-w-xs text-sm text-dim">Goals, tasks and streaks, checked against the pace you need.</p></div>
          <nav className="flex gap-10 text-sm">
            <ul className="space-y-2"><li className="font-semibold">Product</li><li><a className="text-dim hover:text-ink" href="#features">Features</a></li><li><a className="text-dim hover:text-ink" href="#how">How it works</a></li><li><a className="text-dim hover:text-ink" href="#demo">Pace demo</a></li></ul>
            <ul className="space-y-2"><li className="font-semibold">Account</li><li><a className="text-dim hover:text-ink" href="/login">Sign in</a></li><li><a className="text-dim hover:text-ink" href="#faq">FAQ</a></li></ul>
          </nav>
        </div>
        <p className="mt-10 text-sm text-dim">© {new Date().getFullYear()} Crainx</p>
      </div>
    </footer>
  );
}
