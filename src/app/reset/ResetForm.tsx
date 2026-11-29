"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { btnPrimary, inputCls } from "@/components/app/ui";

export default function ResetForm({ token }: { token: string }) {
  const router = useRouter();
  const [pw, setPw] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try {
      const r = await fetch("/api/auth/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password: pw }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { router.push("/login?reset=1"); return; }
      setErr(j.error ?? "Something went wrong. Try again.");
    } catch { setErr("Can’t reach the server. Check your connection."); }
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <input required type="password" minLength={8} maxLength={100} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="New password (8+ characters)" className={inputCls} aria-label="New password" />
      {err && <p role="alert" className="text-sm text-coral">{err}</p>}
      <button disabled={busy} className={`${btnPrimary} w-full !py-3`}>{busy ? "Saving…" : "Update password"}</button>
    </form>
  );
}
