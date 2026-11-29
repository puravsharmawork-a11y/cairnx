import Link from "next/link";
import AuthCard from "@/components/app/AuthCard";
import ResetForm from "./ResetForm";
export const metadata = { title: "Choose a new password · Crainx" };
export default function Reset({ searchParams }: { searchParams: { token?: string } }) {
  const token = searchParams.token ?? "";
  return (
    <AuthCard title="Choose a new password">
      {token.length > 10 ? <ResetForm token={token} /> : <p className="text-dim">This link is incomplete. <Link href="/forgot" className="underline">Ask for a new one</Link>.</p>}
    </AuthCard>
  );
}
