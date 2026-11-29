import Mascot from "./Mascot";

export default function Meet() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-14 sm:py-20 text-center">
      <Mascot className="mx-auto w-52 sm:w-60" />
      <h2 className="mx-auto mt-6 max-w-2xl text-[clamp(2rem,5vw,3.8rem)] leading-[1.08]">
        Pebs does the counting, <span className="text-dim">then gets to work.</span>
      </h2>
      <div className="mx-auto mt-10 max-w-xl space-y-6 font-display text-2xl leading-snug sm:text-[1.7rem]">
        <p>Your work is spread across to-do lists, notes, calendars and half-finished plans.</p>
        <p>Crainx pulls your goals and tasks into one place, works out the pace each goal needs, and tells you what today should include.</p>
      </div>
      <p className="mt-8 text-sm text-dim">Free in early access. Your tasks stay private unless you share a card.</p>
    </section>
  );
}
