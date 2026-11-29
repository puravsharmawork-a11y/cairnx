"use client";
import { useEffect, useRef } from "react";
import { btnGhost } from "./ui";

export default function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="sq-lg w-[min(92vw,30rem)] border border-line bg-surface p-0 text-ink backdrop:bg-black/40 backdrop:backdrop-blur-sm">
      {open && <div className="p-6 sm:p-7"><h2 className="mb-5 text-2xl">{title}</h2>{children}</div>}
    </dialog>
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirm = "Delete", busy }: {
  open: boolean; onClose: () => void; onConfirm: () => void; title: string; message: string; confirm?: string; busy?: boolean;
}) {
  return (
    <Dialog open={open} onClose={onClose} title={title}>
      <p className="text-dim">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button className={btnGhost} onClick={onClose}>Cancel</button>
        <button disabled={busy} onClick={onConfirm} className="rounded-full bg-coral px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-95 disabled:opacity-50">{confirm}</button>
      </div>
    </Dialog>
  );
}
