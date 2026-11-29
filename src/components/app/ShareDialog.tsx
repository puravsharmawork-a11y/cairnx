"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Dialog from "./Dialog";
import { useToast } from "./ToastProvider";
import { btnGhost, btnPrimary } from "./ui";

type Load = { state: "loading" } | { state: "ready"; blob: Blob; url: string } | { state: "error"; message: string };

function Tog({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm"><span>{label}</span>
      <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-forest" : "bg-line"}`}>
        <i className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-1"}`} /></button></label>
  );
}

export default function ShareButton() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<"post" | "story">("post");
  const [pace, setPace] = useState(true), [streak, setStreak] = useState(true), [names, setNames] = useState(false);
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [attempt, setAttempt] = useState(0);
  const urlRef = useRef<string | null>(null);
  const qs = `size=${size}&pace=${pace ? 1 : 0}&streak=${streak ? 1 : 0}&names=${names ? 1 : 0}`;

  // Fetch the card as a blob up front. That gives a real loading and error state, and means "Share" can call the
  // share sheet straight from the tap (browsers refuse it if we have to wait for a download first).
  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    setLoad({ state: "loading" });
    (async () => {
      try {
        const r = await fetch(`/api/share?${qs}`, { signal: ctrl.signal, cache: "no-store" });
        if (!r.ok || !r.headers.get("content-type")?.startsWith("image/")) {
          const j = await r.json().catch(() => null);
          throw new Error(r.status === 401 ? "Your session ended. Sign in again to share." : j?.error ?? "We couldn’t draw your card. Please try again.");
        }
        const blob = await r.blob();
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        const url = (urlRef.current = URL.createObjectURL(blob));
        setLoad({ state: "ready", blob, url });
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setLoad({ state: "error", message: e instanceof TypeError ? "Can’t reach the server. Check your connection." : (e as Error).message });
      }
    })();
    return () => ctrl.abort();
  }, [open, qs, attempt]);
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  const download = useCallback((blob: Blob) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "crainx-week.png";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, []);

  const share = () => {
    if (load.state !== "ready") return;
    const file = new File([load.blob], "crainx-week.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      navigator.share({ files: [file], title: "My week on Crainx" }).catch((e) => {
        if (e?.name === "AbortError") return; // person closed the share sheet
        download(load.blob); toast("Couldn’t open the share sheet, so the image was saved instead.");
      });
    } else { download(load.blob); toast("Image saved."); }
  };

  return (
    <>
      <button className={btnPrimary} onClick={() => setOpen(true)}>Share my week</button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Share your week">
        <div className="mb-4 flex gap-2">{(["post", "story"] as const).map((s) => (
          <button key={s} onClick={() => setSize(s)} aria-pressed={size === s} className={`rounded-full border px-4 py-1.5 text-sm ${size === s ? "border-transparent bg-ink text-bg" : "border-line"}`}>{s === "post" ? "Square post" : "Story"}</button>))}</div>
        <div className="sq-sm relative mx-auto mb-4 flex min-h-[200px] max-h-[44vh] items-center justify-center overflow-hidden border border-line bg-soft" aria-live="polite">
          {load.state === "loading" && <p className="animate-pulse px-6 text-sm text-dim">Drawing your card…</p>}
          {load.state === "error" && (
            <div className="px-6 py-8 text-center" role="alert"><p className="text-sm text-coral">{load.message}</p>
              <button className={`${btnGhost} mt-4`} onClick={() => setAttempt((n) => n + 1)}>Try again</button></div>)}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {load.state === "ready" && <img src={load.url} alt="Preview of your share card" className="h-auto max-h-[44vh] w-auto max-w-full" />}
        </div>
        <div className="space-y-3"><Tog on={pace} set={setPace} label="Show pace" /><Tog on={streak} set={setStreak} label="Show streak" /><Tog on={names} set={setNames} label="Show my furthest goal’s name" /></div>
        <div className="mt-6 flex justify-end gap-2"><button className={btnGhost} onClick={() => setOpen(false)}>Close</button>
          <button className={btnPrimary} onClick={share} disabled={load.state !== "ready"}>Share or download</button></div>
      </Dialog>
    </>
  );
}
