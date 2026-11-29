"use client";
import { createContext, useCallback, useContext, useState } from "react";

type Action = { label: string; run: () => void };
type T = { id: number; msg: string; action?: Action };
const Ctx = createContext<(msg: string, action?: Action) => void>(() => {});
export const useToast = () => useContext(Ctx);

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<T[]>([]);
  const push = useCallback((msg: string, action?: Action) => {
    const id = Date.now() + Math.random();
    setList((l) => [...l, { id, msg, action }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 6000);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6" aria-live="polite">
        {list.map((t) => (
          <div key={t.id} className="sq-sm pointer-events-auto flex items-center gap-4 bg-[#1F1E1B] px-5 py-3 text-sm text-[#F4F3EC] shadow-xl">
            {t.msg}
            {t.action && <button className="font-semibold text-lime" onClick={() => { t.action!.run(); setList((l) => l.filter((x) => x.id !== t.id)); }}>{t.action.label}</button>}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
