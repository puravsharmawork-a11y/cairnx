"use client";
import Link from "next/link";
import { useState } from "react";
import { btnPrimary, inputCls } from "@/components/app/ui";

export default function ForgotForm() {
  const [email, setEmail] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      const r = await fetch("/api/auth/forgot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) setMsg(j.message ?? "Check your email."); else setErr(j.error ?? "Something went wrong. Try again.");
    } catch { setErr("Can’t reach the server. Check your connection."); }
    setBusy(false);
  }
  if (msg) return <div><p role="status" className="rounded-xl bg-soft px-4 py-3 text-sm">{msg}</p><Link href="/login" className="mt-5 block text-center text-sm text-dim hover:text-ink">Back to sign in</Link></div>;
  return (
    <form onSubmit={submit} className="space-y-3">
      <input required type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" className={inputCls} aria-label="Email" />
      {err && <p role="alert" className="text-sm text-coral">{err}</p>}
      <button disabled={busy} className={`${btnPrimary} w-full !py-3`}>{busy ? "Sending…" : "Send reset link"}</button>
      <Link href="/login" className="block pt-2 text-center text-sm text-dim hover:text-ink">Back to sign in</Link>
    </form>
  );
}
