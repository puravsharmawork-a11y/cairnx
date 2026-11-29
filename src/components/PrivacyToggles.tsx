"use client";
import { useState } from "react";

export default function PrivacyToggles() {
  const [on, setOn] = useState([true, true, false]);
  const labels = ["Show pace percentage", "Show streak", "Show goal names"];
  return (
    <div className="sq-lg border border-line bg-surface p-7">
      <p className="text-sm font-semibold text-dim">What shows on your card</p>
      <ul className="mt-4 space-y-3">
        {labels.map((l, i) => (
          <li key={l} className="flex items-center justify-between gap-3">
            <span className="font-medium">{l}</span>
            <button role="switch" aria-checked={on[i]} aria-label={l} onClick={() => setOn(on.map((v, j) => (j === i ? !v : v)))}
              className={`relative h-7 w-12 rounded-full transition-colors ${on[i] ? "bg-forest" : "bg-line"}`}>
              <i className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${on[i] ? "left-6" : "left-1"}`} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
