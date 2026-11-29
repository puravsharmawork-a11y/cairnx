import { createWebSession, demoEnabled } from "@/server/auth";
import { validTz } from "@/lib/dates";
import { query } from "@/server/db/client";
import { ensureDemoUser } from "@/server/demo/seed";
import { fail, ok, route, sameOrigin } from "@/server/http/respond";

export const POST = route(async (req) => {
  sameOrigin(req);
  if (!demoEnabled()) return fail("Not found.", 404);
  const tz = validTz((await req.json().catch(() => ({})))?.tz);
  const id = await ensureDemoUser(tz);
  await query(`update users set tz = $2 where id = $1`, [id, tz]);
  await createWebSession(id);
  return ok();
});
