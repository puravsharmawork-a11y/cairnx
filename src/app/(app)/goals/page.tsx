import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { loadAll } from "@/server/data";
import GoalCard from "@/components/app/GoalCard";
import NewGoalButton from "@/components/app/NewGoalButton";
import { PageTitle } from "@/components/app/ui";

export const metadata: Metadata = { title: "Goals · Crainx" };

export default async function Goals() {
  const user = await requireUser();
  const d = await loadAll(user);
  return (
    <>
      <PageTitle title="Goals" sub="Every goal has a target, a deadline and the pace it needs."><NewGoalButton today={d.today} /></PageTitle>
      {d.goals.length === 0 ? <div className="sq border border-dashed border-line p-10 text-center"><p className="font-display text-2xl">No goals yet</p><p className="mx-auto mt-2 max-w-sm text-dim">A goal with a deadline is what lets Crainx tell you whether today keeps you on pace.</p></div>
        : <div className="grid gap-4 md:grid-cols-2">{d.goals.map((g) => <GoalCard key={g.id} g={g} />)}</div>}
    </>
  );
}
