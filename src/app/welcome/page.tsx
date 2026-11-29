import { redirect } from "next/navigation";
import { getUser } from "@/server/auth";
import { todayKey } from "@/lib/dates";
import Wizard from "./Wizard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Welcome · Crainx" };

export default async function Welcome() {
  const u = await getUser();
  if (!u) redirect("/login");
  if (u.onboarded) redirect("/today");
  return <Wizard name={u.name} today={todayKey(u.tz)} />;
}
