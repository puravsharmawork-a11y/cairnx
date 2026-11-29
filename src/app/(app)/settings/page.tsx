import type { Metadata } from "next";
import { requireUser } from "@/server/auth";
import SettingsForm from "@/components/app/SettingsForm";
import { PageTitle } from "@/components/app/ui";

export const metadata: Metadata = { title: "Settings · Crainx" };

export default async function Settings() {
  const u = await requireUser();
  return (<><PageTitle title="Settings" /><SettingsForm name={u.name} email={u.email} dailyMin={u.daily_min} isDemo={u.is_demo} verified={u.email_verified} /></>);
}
