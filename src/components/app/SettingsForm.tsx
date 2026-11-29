"use client";
import { useState, useTransition } from "react";
import { deleteAccount, resetDemoData, updateSettings } from "@/app/actions";
import ThemeToggle from "@/components/ThemeToggle";
import { ConfirmDialog } from "./Dialog";
import { useToast } from "./ToastProvider";
import { Card, btnGhost, btnPrimary, inputCls } from "./ui";

export default function SettingsForm({ name, email, dailyMin, isDemo, verified }: { name: string; email: string; dailyMin: number; isDemo: boolean; verified: boolean }) {
  const toast = useToast();
  const [n, setN] = useState(name), [min, setMin] = useState(dailyMin), [del, setDel] = useState(false);
  const [pending, start] = useTransition();
  return (
    <div className="max-w-2xl space-y-4">
      <Card>
        <h2 className="text-xl">Profile</h2>
        <form className="mt-4 space-y-5" onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await updateSettings({ name: n, dailyMin: min }); toast("error" in r ? r.error : "Settings saved"); }); }}>
          <label className="block text-sm"><span className="mb-1 block font-medium">Name</span><input value={n} onChange={(e) => setN(e.target.value)} maxLength={60} required className={inputCls} /></label>
          <p className="text-sm text-dim">Signed in as {email}{!isDemo && (verified ? " · confirmed" : " · not confirmed yet")}</p>
          <div><span className="mb-1 block text-sm font-medium">Minimum action per day</span>
            <p className="mb-3 text-sm text-dim">A day counts toward your streak when you finish at least this many effort points. Keep it low on rough days; a small action still counts.</p>
            <div className="flex gap-2">{[1, 2, 3, 5].map((v) => <button type="button" key={v} onClick={() => setMin(v)} aria-pressed={min === v} className={`h-11 min-w-[3rem] rounded-xl border px-3 text-sm tnum ${min === v ? "border-transparent bg-lime font-bold text-[#0F1512]" : "border-line"}`}>{v} pt{v > 1 ? "s" : ""}</button>)}</div>
          </div>
          <button disabled={pending} className={btnPrimary}>Save changes</button>
        </form>
      </Card>
      <Card><div className="flex items-center justify-between gap-4"><div><h2 className="text-xl">Appearance</h2><p className="text-sm text-dim">Switch between light and dark.</p></div><ThemeToggle /></div></Card>
      <Card>
        <h2 className="text-xl">Your data</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href="/api/export" className={btnGhost}>Export as JSON</a>
          {isDemo && <button className={btnGhost} onClick={() => start(async () => { const r = await resetDemoData(); toast("error" in r ? r.error : "Demo data reset"); })}>Reset demo data</button>}
          <form action="/api/auth/logout" method="post"><button className={btnGhost}>Sign out</button></form>
          <form action="/api/auth/logout-all" method="post"><button className={btnGhost}>Sign out everywhere</button></form>
          {!isDemo && <button className={`${btnGhost} hover:!text-coral`} onClick={() => setDel(true)}>Delete account</button>}
        </div>
      </Card>
      <ConfirmDialog open={del} onClose={() => setDel(false)} busy={pending} confirm="Delete everything" title="Delete your account?" message="This permanently removes your account, goals and tasks. Export first if you want a copy."
        onConfirm={() => start(async () => { const r = await deleteAccount(); if (r && "error" in r) { setDel(false); toast(r.error); } })} />
    </div>
  );
}
