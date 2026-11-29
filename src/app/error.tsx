"use client";
import { useEffect } from "react";
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main className="grid min-h-[100dvh] place-items-center px-5 text-center">
      <div className="max-w-sm"><h1 className="text-3xl">That didn’t load</h1>
        <p className="mt-3 text-dim">Something went wrong on our side. Your data is safe. Try again, and if it keeps happening, refresh the page.</p>
        {error.digest && <p className="mt-2 text-xs text-dim">Reference: {error.digest}</p>}
        <button onClick={reset} className="mt-6 rounded-full bg-lime px-6 py-3 text-sm font-semibold text-[#0F1512]">Try again</button></div>
    </main>
  );
}
