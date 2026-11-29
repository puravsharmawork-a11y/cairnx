import { z } from "zod";
import { clientIp, rateLimit } from "@/server/auth";
import { issueToken } from "@/server/auth/tokens";
import { sendResetEmail } from "@/server/auth/email";
import { query } from "@/server/db/client";
import { email } from "@/lib/validation";
import { body, fail, ok, route, sameOrigin } from "@/server/http/respond";

export const POST = route(async (req) => {
  sameOrigin(req);
  const { email: to } = await body(req, z.object({ email }));
  if (!(await rateLimit(`forgot:ip:${clientIp(req)}`, 10, 3600)) || !(await rateLimit(`forgot:${to}`, 3, 3600))) return fail("Too many requests. Try again later.", 429);
  const u = (await query<{ id: string }>(`select id from users where email = $1`, [to]))[0];
  if (u) await issueToken(u.id, "reset", 60).then((t) => sendResetEmail(to, t)).catch((e) => console.error("[forgot]", e.message));
  return ok({ message: "If an account exists for that email, a reset link is on its way." }); // same answer either way
});
