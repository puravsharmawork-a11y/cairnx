"use client";
import { useId, useState } from "react";

/** Accordion with a smooth height animation (grid row 0fr → 1fr), real buttons for keyboard and screen readers. */
export default function FaqList({ items }: { items: readonly (readonly [string, string])[] }) {
  const base = useId();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="mt-10 space-y-3">
      {items.map(([q, a], i) => {
        const isOpen = open === i;
        return (
          <div key={q} className={`faq-item sq-sm border bg-surface transition-colors duration-300 ${isOpen ? "border-forest/40" : "border-line"}`}>
            <h3>
              <button type="button" id={`${base}-b${i}`} aria-expanded={isOpen} aria-controls={`${base}-p${i}`} onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 rounded-[inherit] px-5 py-4 text-left font-display text-lg font-bold sm:px-6 sm:py-5 sm:text-xl">
                <span>{q}</span>
                <span aria-hidden className={`faq-plus grid h-8 w-8 shrink-0 place-items-center rounded-full bg-soft text-xl leading-none text-dim transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}>+</span>
              </button>
            </h3>
            <div id={`${base}-p${i}`} role="region" aria-labelledby={`${base}-b${i}`} className={`faq-panel grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(.65,0,.35,1)] ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <div className="overflow-hidden"><p className="px-5 pb-5 text-dim sm:px-6">{a}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
