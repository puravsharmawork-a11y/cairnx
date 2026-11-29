import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import { loadAll } from "@/server/data";
import TasksView from "@/components/app/TasksView";
import { PageTitle } from "@/components/app/ui";

export const metadata: Metadata = { title: "Tasks · Crainx" };

export default async function Tasks() {
  const user = await requireUser();
  const d = await loadAll(user);
  return (<><PageTitle title="Tasks" sub="Under a goal or on their own. Priority shows as colour." />
    <TasksView tasks={d.tasks} goals={d.goals.map((g) => ({ id: g.id, title: g.title, color: g.color }))} today={d.today} /></>);
}
