import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function AuthCard({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <main className="grid min-h-[100dvh] place-items-center px-4 py-10 sm:px-5">
      <div className="sq-lg w-full max-w-md border border-line bg-surface p-6 sm:p-8">
        <Link href="/" aria-label="Crainx home"><Logo /></Link>
        <h1 className="mt-8 text-2xl sm:text-3xl">{title}</h1>
        {sub && <p className="mb-6 mt-2 text-dim">{sub}</p>}
        <div className={sub ? "" : "mt-6"}>{children}</div>
      </div>
    </main>
  );
}
