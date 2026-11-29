"use client";
import { useEffect } from "react";
import { btnPrimary } from "@/components/app/ui";
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="sq border border-line bg-surface p-10 text-center" role="alert">
      <h2 className="text-2xl">This page couldn’t load</h2>
      <p className="mx-auto mt-2 max-w-sm text-dim">Your data is safe. Check your connection and try again.</p>
      <button onClick={reset} className={`${btnPrimary} mt-6`}>Try again</button>
    </div>
  );
}
