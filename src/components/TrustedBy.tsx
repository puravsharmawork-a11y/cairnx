// Placeholder slots: swap these for real customer logos (SVG/img) once you have them.
const slots = Array.from({ length: 8 }, (_, i) => `Your logo ${i + 1}`);

export default function TrustedBy() {
  const row = [...slots, ...slots];
  return (
    <div className="opacity-70">
      <p className="text-center text-sm text-dim">Trusted by early users at</p>
      <div className="marquee mt-4 overflow-hidden">
        <div className="marquee-track gap-10 pr-10">
          {row.map((n, i) => (
            <span key={i} className="flex items-center gap-2 whitespace-nowrap font-display text-lg font-semibold text-dim">
              <i className="h-5 w-5 rounded-md border border-dashed border-dim" />{n.replace(/\d+$/, "").trim()}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
