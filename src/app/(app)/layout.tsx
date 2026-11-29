import { requireUser } from "@/server/auth";
import { query } from "@/server/db/client";
import { todayKey } from "@/lib/dates";
import Shell from "@/components/app/Shell";
import ToastProvider from "@/components/app/ToastProvider";
import VerifyBanner from "@/components/app/VerifyBanner";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const goals = await query<{ id: string; title: string; color: string }>(`select id, title, color from goals where user_id = $1 order by deadline`, [user.id]);
  return (
    <ToastProvider>
      <Shell name={user.name} goals={goals} today={todayKey(user.tz)}>
        {!user.email_verified && !user.is_demo && <VerifyBanner email={user.email} />}
        {children}
      </Shell>
    </ToastProvider>
  );
}
