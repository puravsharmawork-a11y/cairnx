import { redirect } from "next/navigation";
import AuthCard from "@/components/app/AuthCard";
import { demoEnabled, getUser, googleEnabled } from "@/server/auth";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in · Crainx" };

export default async function Login({ searchParams }: { searchParams: { mode?: string; error?: string; reset?: string } }) {
  const u = await getUser();
  if (u) redirect(u.onboarded ? "/today" : "/welcome");
  return (
    <AuthCard title="Does today keep you on pace?">
      <LoginForm initialMode={searchParams.mode === "signup" ? "signup" : "signin"} google={googleEnabled()} demo={demoEnabled()} error={searchParams.error} reset={searchParams.reset === "1"} />
    </AuthCard>
  );
}
