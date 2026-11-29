import FaqList from "./FaqList";
import GoogleButton from "./GoogleButton";
import PaceDemo from "./PaceDemo";
import HowSteps from "./HowSteps";
import PrivacyToggles from "./PrivacyToggles";

const I = (d: string) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

function Title({ a, b, id }: { a: string; b: string; id?: string }) {
  return <h2 id={id} className="max-w-3xl text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.05]">{a} <span className="text-dim">{b}</span></h2>;
}

export function Problem() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <Title a="Most task apps count what you finished." b="Few ask whether it was enough." />
      <div className="mt-12 grid gap-4 md:grid-cols-2">
        <div className="sq bg-soft p-8">
          <p className="text-sm font-semibold text-dim">A normal to-do app says</p>
          <p className="mt-4 font-display text-4xl font-bold">“7 of 9 tasks done.”</p>
          <p className="mt-4 text-dim">Feels good. Tells you nothing about the goal that’s due in twelve days.</p>
        </div>
        <div className="sq bg-lime p-8 text-[#0F1512]">
          <p className="text-sm font-semibold opacity-70">Crainx says</p>
          <p className="mt-4 font-display text-4xl font-bold">“You’re at 84% of the pace this goal needs. Outreach is the gap.”</p>
          <p className="mt-4 opacity-80">One sentence, and you know what to do next.</p>
        </div>
      </div>
    </section>
  );
}

const needs = [
  ["Goals with a deadline", "Set a target and a date. Crainx works out the pace you need each day.", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", true],
  ["Tasks that belong somewhere", "Every task sits under a goal, or stands alone. No orphan lists.", "M4 6h16M4 12h10M4 18h6", false],
  ["Priority you can see", "Pick a priority yourself and it shows as colour, so the list reads at a glance.", "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z", false],
  ["Streaks without guilt", "A minimum-action mode keeps a rough day from wiping out your streak.", "M13 2L4 14h7l-1 8 9-12h-7z", false],
] as const;

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 sm:py-20">
      <Title a="What you actually need" b="to run several goals at once." />
      <div className="mt-12 grid gap-4 md:grid-cols-2">
        {needs.map(([t, d, p, hi]) => (
          <div key={t} className={`sq p-8 ${hi ? "bg-lime text-[#0F1512]" : "bg-soft"}`}>
            <span className={`grid h-12 w-12 place-items-center rounded-2xl ${hi ? "bg-[#0F1512] text-lime" : "bg-surface text-forest"}`}>{I(p)}</span>
            <h3 className="mt-10 text-2xl font-bold">{t}</h3>
            <p className={`mt-2 max-w-sm ${hi ? "opacity-80" : "text-dim"}`}>{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function How() {
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 sm:py-20">
      <Title a="Three steps." b="Then one honest answer each day." />
      <HowSteps />
    </section>
  );
}

export function Demo() {
  return (
    <section id="demo" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 sm:py-20">
      <Title a="Try it." b="Drag the slider and watch the verdict change." />
      <div className="mt-12"><PaceDemo /></div>
    </section>
  );
}

const goals = [
  ["Launch the agency", 84, "On pace", "var(--leaf)", "linear-gradient(90deg,#2A6F52,#5FAE82 60%,#B9D96C)"],
  ["Finish research paper", 62, "Slipping", "var(--coral)", "linear-gradient(90deg,#E4725F,#EE9576 60%,#F2B48A)"],
  ["Prepare grad school applications", 96, "On pace", "var(--leaf)", "linear-gradient(90deg,#2A6F52,#5FAE82 60%,#B9D96C)"],
  ["Gym four days a week", 71, "Slipping", "var(--amber)", "linear-gradient(90deg,#E5AE4F,#EDC56D 65%,#F2DA95)"],
] as const;
export function Parallel() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <Title a="Running five things at once?" b="See them side by side." />
          <p className="mt-6 max-w-md text-lg text-dim">Every goal gets its own pace and its own colour. You see which one needs today without opening five apps.</p>
        </div>
        <div className="sq-lg border border-line bg-surface p-6">
          <ul className="space-y-4">
            {goals.map(([n, p, s, c, g]) => (
              <li key={n}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-semibold">{n}</span>
                  <span className="tnum text-sm" style={{ color: c }}>{s} · {p}%</span>
                </div>
                <div className="mt-2 h-4 overflow-hidden rounded-full bg-soft"><div className="h-full rounded-full shadow-[inset_0_-2px_0_rgba(0,0,0,.06)]" style={{ width: `${p}%`, background: g }} /></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Share() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <Title a="Share your week" b="the way you share a run." />
      <p className="mt-6 max-w-lg text-lg text-dim">Turn any week into a card for your story or feed. You choose what shows, and goal names can stay private.</p>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        <div className="sq-lg mx-auto flex aspect-[9/16] w-full max-w-sm flex-col justify-between bg-gradient-to-b from-[#D7F86A] to-[#B4E83A] p-7 text-[#0F1512] md:max-w-none">
          <div className="flex items-center gap-2 text-sm font-bold"><i className="h-3 w-3 rounded-full bg-[#0F1512]" />crainx · this week</div>
          <div>
            <p className="font-display text-5xl font-semibold leading-none">On pace<br />for 3 of 4 goals.</p>
            <div className="mt-6 flex gap-1.5">{[1, 1, 1, 1, 1, 0, 1].map((v, i) => <span key={i} className={`h-9 flex-1 rounded-lg ${v ? "bg-[#0F1512]" : "bg-[#0F1512]/20"}`} />)}</div>
            <p className="mt-3 text-sm font-semibold">6-day streak</p>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="sq-lg flex flex-1 flex-col justify-between bg-gradient-to-br from-[#1B4D3E] to-[#0F2F25] p-7 text-[#F6F5EF]">
            <p className="text-sm font-semibold opacity-80">Weekly pace</p>
            <div>
              <p className="font-display text-6xl font-semibold leading-none">84%</p>
              <p className="mt-2 opacity-80">of the pace “Launch the agency” needs</p>
              <svg viewBox="0 0 300 70" className="mt-5 w-full"><path d="M0 60 C40 55 60 40 100 42 S170 20 210 22 S270 8 300 6" fill="none" stroke="#C6F24E" strokeWidth="4" strokeLinecap="round" /></svg>
            </div>
          </div>
          <PrivacyToggles />
        </div>
        <div className="flex flex-col gap-4">
          <div className="sq-lg flex-1 border border-line bg-surface p-7">
            <p className="text-sm font-semibold text-dim">Streak calendar</p>
            <p className="mt-2 font-display text-4xl font-semibold leading-tight">19 days, your longest run yet.</p>
            <div className="mt-5 grid grid-cols-7 gap-1.5">
              {Array.from({ length: 28 }, (_, i) => <i key={i} className="aspect-square rounded-md" style={{ background: [1,1,0,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0][i] ? (i % 3 ? "#C6F24E" : "#7FCB4F") : "var(--soft)" }} />)}
            </div>
          </div>
          <div className="sq-lg bg-soft p-7">
            <p className="font-display text-2xl font-semibold leading-snug">Post it to your story, send it to a friend, or keep it to yourself.</p>
            <p className="mt-3 text-sm text-dim">Cards come in story and square sizes.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const faqs: readonly (readonly [string, string])[] = [
  ["How is Crainx different from a to-do app?", "A to-do app counts finished tasks. Crainx compares your recent work with the pace each goal needs by its deadline, then shows which tasks account for any gap."],
  ["Do I have to put every task under a goal?", "No. Tasks can stand alone. Tasks under a goal count toward its pace; standalone ones don’t."],
  ["What happens if I miss a day?", "Nothing dramatic. A miss is information, not failure. Minimum-action mode lets a small action keep your streak."],
  ["Can I use it with a team?", "Not yet. The first version is personal. Team spaces come after."],
  ["Is it free?", "Early access is free. Pricing will be posted before anything changes."],
];
export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-5 py-14 sm:py-20">
      <Title a="Questions," b="answered." />
      <FaqList items={faqs} />
    </section>
  );
}

export function Cta() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-10">
      <div className="sq-lg bg-[#0F1512] px-8 py-16 text-center text-[#F2F1EA] dark:bg-surface dark:border dark:border-line">
        <h2 className="mx-auto max-w-2xl text-[clamp(2rem,4.5vw,3.5rem)] font-semibold leading-[1.05]">Find out if today keeps you on pace.</h2>
        <p className="mx-auto mt-4 max-w-md opacity-70">Set your first goal in under a minute.</p>
        <div className="mt-8 flex justify-center"><GoogleButton className="!border-transparent !text-[#0F1512] !bg-lime hover:!brightness-95" /></div>
      </div>
    </section>
  );
}
