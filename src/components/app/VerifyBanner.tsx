"use client";
import { useState } from "react";
import { useToast } from "./ToastProvider";

export default function VerifyBanner({ email }: { email: string }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false), [hide, setHide] = useState(false);
  if (hide) return null;
  async function resend() {
    setBusy(true);
    try {
      const r = await fetch("/api/auth/resend", { method: "POST" });
      const j = await r.json().catch(() => ({}));
      toast(r.ok ? (j.message ?? "Confirmation email sent.") : (j.error ?? "Couldn’t send the email. Try again later."));
    } catch { toast("Can’t reach the server. Check your connection."); }
    setBusy(false);
  }
  return (
    <div role="status" className="sq-sm mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 bg-soft px-4 py-3 text-sm">
      <span className="min-w-0 flex-1">Confirm <b className="break-all">{email}</b> so you can recover your account if you forget your password.</span>
      <button disabled={busy} onClick={resend} className="font-semibold underline-offset-4 hover:underline disabled:opacity-50">Resend email</button>
      <button aria-label="Dismiss" onClick={() => setHide(true)} className="text-dim hover:text-ink">✕</button>
    </div>
  );
}
