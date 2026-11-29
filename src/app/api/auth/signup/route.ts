import { createWebSession, clientIp } from "@/server/auth";
import { register } from "@/server/services/account";
import { fail, ok, route, sameOrigin } from "@/server/http/respond";

export const POST = route(async (req) => {
  sameOrigin(req);
  const r = await register(await req.json().catch(() => null), clientIp(req));
  if (!r.ok) return fail(r.error, r.status ?? 400);
  await createWebSession(r.data.userId);
  return ok({}, 201);
});
