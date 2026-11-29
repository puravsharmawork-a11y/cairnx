import GoogleButton from "./GoogleButton";
import AppMock from "./AppMock";
import Orb from "./Orb";
import TrustedBy from "./TrustedBy";

export default function Hero() {
  return (
    <section className="mx-auto max-w-5xl px-5 pb-10 pt-10 text-center sm:pt-14">
      <TrustedBy />
      <h1 className="mx-auto mt-14 max-w-3xl text-[clamp(1.9rem,4.4vw,3.5rem)] leading-[1.12]">
        <span className="relative inline-block">
          Know if today’s work keeps you on pace
          <Orb kind="target" rotate={-10} className="-left-5 -top-8 sm:-left-9 sm:-top-9" />
        </span>{" "}
        <span className="text-dim">
          for your goals, and{" "}
          <span className="relative inline-block">
            which tasks
            <Orb kind="chart" rotate={8} className="-bottom-7 -right-3 sm:-bottom-9 sm:-right-6" />
          </span>{" "}
          cause the{" "}
          <span className="relative inline-block">
            gap.
            <Orb kind="check" rotate={12} className="-right-8 -top-7 sm:-right-9 sm:-top-8" />
          </span>
        </span>
      </h1>
      <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-dim">
        Crainx is a daily task manager that checks every action against your goals, so you stop guessing and start closing the gap.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <GoogleButton />
        <a href="#demo" className="rounded-full bg-lime px-6 py-3 text-[15px] font-semibold text-[#0F1512] transition hover:brightness-95">Try the pace demo</a>
      </div>
      <p className="mt-3 text-sm text-dim">Free in early access</p>
      <div className="mt-16 text-left"><AppMock /></div>
    </section>
  );
}
