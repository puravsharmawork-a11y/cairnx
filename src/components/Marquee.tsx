const who = ["Agency founders", "Thesis writers", "Freelancers", "Indie makers", "Students applying abroad", "Side-project builders", "Creators", "Researchers"];
export default function Marquee() {
  const row = [...who, ...who];
  return (
    <section aria-label="Who Crainx is for" className="py-10">
      <p className="mb-5 text-center text-sm text-dim">Made for people running more than one thing at a time</p>
      <div className="marquee overflow-hidden">
        <div className="marquee-track gap-3 pr-3">
          {row.map((w, i) => (
            <span key={i} className="sq-pill whitespace-nowrap rounded-full border border-line bg-surface px-5 py-2.5 font-display text-lg font-semibold">{w}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
