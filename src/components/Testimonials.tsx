// SAMPLE copy and placeholder portraits. Replace each entry with a real quote and drop a real photo
// into /public/avatars (keep the file name or change `img`), then set sample: false to hide the badge.
const items = [
  { q: "I used to finish my list and still miss deadlines. Now I see in one line whether the day was enough.", n: "Aarav S.", r: "Agency founder", img: "/avatars/avatar-1.jpg", sample: true },
  { q: "Running a thesis and applications together was chaos. Seeing each goal’s pace side by side fixed it.", n: "Meera K.", r: "Graduate applicant", img: "/avatars/avatar-2.jpg", sample: true },
  { q: "The streak doesn’t punish a bad day. I actually open it every morning.", n: "Rohan D.", r: "Freelance designer", img: "/avatars/avatar-3.jpg", sample: true },
  { q: "The ‘which tasks cause the gap’ list told me I was spending my week on the wrong thing.", n: "Ishita P.", r: "Indie maker", img: "/avatars/avatar-4.jpg", sample: true },
  { q: "I stopped guessing whether I was behind. The pace chart just tells me.", n: "Kabir M.", r: "Research student", img: "/avatars/avatar-5.jpg", sample: true },
  { q: "Five side projects, one screen. It’s the first tracker I haven’t abandoned.", n: "Naina R.", r: "Product designer", img: "/avatars/avatar-6.jpg", sample: true },
];

export default function Testimonials() {
  const row = [...items, ...items];
  return (
    <section className="py-14 sm:py-20">
      <h2 className="mx-auto max-w-2xl px-5 text-center text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05]">
        Early users, <span className="text-dim">in their own words.</span>
      </h2>
      <div className="marquee mt-12 overflow-hidden" style={{ ["--dur" as string]: "70s" }}>
        <div className="marquee-track gap-4 pr-4">
          {row.map((t, i) => (
            <figure key={i} className={`sq flex w-[280px] sm:w-[340px] shrink-0 flex-col justify-between p-7 ${i % 6 === 0 ? "bg-lime text-[#0F1512]" : "border border-line bg-surface"}`}>
              <blockquote className="font-display text-xl leading-snug">“{t.q}”</blockquote>
              <figcaption className="mt-8 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.img} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
                <span className="text-sm"><b className="block">{t.n}</b><span className={i % 6 === 0 ? "opacity-70" : "text-dim"}>{t.r}</span></span>
                {t.sample && <span className="ml-auto rounded-full border border-current px-2 py-0.5 text-xs opacity-60">Sample</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
