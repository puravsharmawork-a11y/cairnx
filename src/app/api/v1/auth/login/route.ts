import { clientIp, createMobileToken } from "@/server/auth";
import { authenticate } from "@/server/services/account";
import { getUserById } from "@/server/data";
import { fail, ok, route } from "@/server/http/respond";

export const dynamic = "force-dynamic";
export const POST = route(async (req) => {
  const r = await authenticate(await req.json().catch(() => null), clientIp(req));
  if (!r.ok) return fail(r.error, r.status ?? 400);
  return ok({ token: await createMobileToken(r.data.userId), user: await getUserById(r.data.userId) });
});
