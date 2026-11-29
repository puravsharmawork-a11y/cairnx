import Link from "next/link";
export default function NotFound() {
  return (
    <main className="grid min-h-[100dvh] place-items-center px-5 text-center">
      <div className="max-w-sm"><p className="font-display text-6xl">404</p><h1 className="mt-2 text-2xl">We couldn’t find that page</h1>
        <p className="mt-3 text-dim">The link may be old, or the goal or task was deleted.</p>
        <Link href="/today" className="mt-6 inline-block rounded-full bg-lime px-6 py-3 text-sm font-semibold text-[#0F1512]">Back to Today</Link></div>
    </main>
  );
}
