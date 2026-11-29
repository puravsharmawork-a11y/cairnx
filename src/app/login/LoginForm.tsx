"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import GoogleMark from "@/components/GoogleMark";
import { btnPrimary, inputCls } from "@/components/app/ui";

const ERRORS: Record<string, string> = {
  google_off: "Google sign-in isn’t set up on this site yet. Use your email instead.",
  google_cancelled: "Google sign-in was cancelled. You can try again or use email.",
  google_unverified: "Google says that email isn’t verified. Verify it with Google, or use email sign-up.",
  google_state: "That sign-in link expired. Please try again.",
  google: "Google sign-in didn’t complete. Please try again.",
  verify: "That confirmation link is invalid or has expired. Sign in and request a new one from Settings.",
  server: "Something went wrong on our side. Please try again.",
};

export default function LoginForm({ initialMode, google, demo, error, reset }: { initialMode: "signin" | "signup"; google: boolean; demo: boolean; error?: string; reset?: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [err, setErr] = useState(error ? ERRORS[error] ?? ERRORS.server : "");
  const [busy, setBusy] = useState(false);
  const tz = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";

  async function post(url: string, body: object) {
    setBusy(true); setErr("");
    try {
      const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, tz }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { router.push(mode === "signup" && url !== "/api/auth/demo" ? "/welcome" : "/today"); router.refresh(); return; }
      setErr(j.error ?? "Something went wrong. Try again.");
    } catch { setErr("Can’t reach the server. Check your connection and try again."); }
    setBusy(false);
  }
  return (
    <div>
      {reset && <p role="status" className="mb-4 rounded-xl bg-soft px-4 py-3 text-sm">Password updated. Sign in with your new password.</p>}
      <div className="sq-pill mb-6 grid grid-cols-2 rounded-full bg-soft p-1 text-sm font-semibold">{(["signin", "signup"] as const).map((m) => (
        <button key={m} type="button" onClick={() => { setMode(m); setErr(""); }} aria-pressed={mode === m} className={`rounded-full py-2 transition ${mode === m ? "bg-surface shadow-sm" : "text-dim"}`}>{m === "signin" ? "Sign in" : "Create account"}</button>))}</div>
      {google && <a href={`/api/auth/google?tz=${encodeURIComponent(tz)}`} className="mb-3 flex w-full items-center justify-center gap-3 rounded-full border border-line bg-surface py-3 text-sm font-semibold transition hover:bg-soft"><GoogleMark />Continue with Google</a>}
      {demo && <button type="button" disabled={busy} onClick={() => post("/api/auth/demo", {})} className={`${btnPrimary} mb-3 w-full !py-3`}>Try the demo</button>}
      {(demo || google) && <div className="my-4 text-center text-sm text-dim">or use your email</div>}
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); void post(mode === "signin" ? "/api/auth/login" : "/api/auth/signup", mode === "signin" ? { email, password } : { name, email, password }); }}>
        {mode === "signup" && <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" maxLength={60} className={inputCls} aria-label="Name" />}
        <input required type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" className={inputCls} aria-label="Email" />
        <input required type="password" minLength={mode === "signup" ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={mode === "signup" ? "Password (8+ characters)" : "Password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} className={inputCls} aria-label="Password" />
        {err && <p role="alert" className="text-sm text-coral">{err}</p>}
        <button disabled={busy} className={`${btnPrimary} w-full !py-3`}>{busy ? "One moment…" : mode === "signin" ? "Sign in" : "Create account"}</button>
      </form>
      {mode === "signin" && <p className="mt-4 text-center text-sm"><Link href="/forgot" className="text-dim underline-offset-4 hover:text-ink hover:underline">Forgot your password?</Link></p>}
      {mode === "signup" && <p className="mt-4 text-center text-xs text-dim">By creating an account you agree to keep your goals honest. Your data stays yours: export or delete it any time in Settings.</p>}
    </div>
  );
}
