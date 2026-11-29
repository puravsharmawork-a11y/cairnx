type Kind = "target" | "chart" | "check";
const tint: Record<Kind, [string, string]> = { target: ["#FFE6DF", "#F3917C"], chart: ["#F0FBC8", "#A8D63C"], check: ["#DDF3E6", "#6FC191"] };

export default function Orb({ kind, className = "", rotate = 0 }: { kind: Kind; className?: string; rotate?: number }) {
  const [a, b] = tint[kind];
  const id = `orb-${kind}`;
  return (
    <svg viewBox="0 0 80 80" className={`orb pointer-events-none absolute h-11 w-11 sm:h-16 sm:w-16 ${className}`} style={{ transform: `rotate(${rotate}deg)` }} aria-hidden>
      <defs>
        <radialGradient id={id} cx=".35" cy=".28" r=".85"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient>
        <radialGradient id={`${id}-e`} cx=".5" cy=".5" r=".5"><stop offset=".72" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".22" /></radialGradient>
      </defs>
      <circle cx="40" cy="40" r="37" fill={`url(#${id})`} />
      <circle cx="40" cy="40" r="37" fill={`url(#${id}-e)`} stroke="#fff" strokeOpacity=".75" strokeWidth="1.5" />
      <g transform="translate(40 42)">
        {kind === "target" && (<>
          <circle r="16" fill="#fff" stroke="#E5533D" strokeWidth="3.5" /><circle r="9" fill="#fff" stroke="#E5533D" strokeWidth="3.5" /><circle r="3.4" fill="#E5533D" />
          <path d="M0 0L15-15" stroke="#1F1E1B" strokeWidth="2.6" strokeLinecap="round" /><path d="M11-15h6v6" fill="none" stroke="#1F1E1B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </>)}
        {kind === "chart" && (<>
          <rect x="-16" y="2" width="9" height="12" rx="3" fill="#1B4D3E" /><rect x="-4.5" y="-6" width="9" height="20" rx="3" fill="#1B4D3E" /><rect x="7" y="-15" width="9" height="29" rx="3" fill="#2F7A55" />
        </>)}
        {kind === "check" && (<>
          <circle r="17" fill="#1B7A4A" /><path d="M-8 0l5.5 6L8-6" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </>)}
      </g>
      <ellipse cx="29" cy="19" rx="17" ry="8" fill="#fff" opacity=".8" transform="rotate(-28 29 19)" />
      <ellipse cx="46" cy="66" rx="19" ry="6" fill="#fff" opacity=".28" />
    </svg>
  );
}
