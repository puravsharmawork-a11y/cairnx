import { z } from "zod";
import { endAllSessions, hashPassword } from "@/server/auth";
import { consumeToken } from "@/server/auth/tokens";
import { query } from "@/server/db/client";
import { password } from "@/lib/validation";
import { body, fail, ok, route, sameOrigin } from "@/server/http/respond";

export const POST = route(async (req) => {
  sameOrigin(req);
  const { token, password: pw } = await body(req, z.object({ token: z.string().min(10).max(200), password }));
  const uid = await consumeToken(token, "reset");
  if (!uid) return fail("This reset link is invalid or has expired. Ask for a new one.", 400);
  await query(`update users set password_hash = $2, email_verified = true where id = $1`, [uid, await hashPassword(pw)]);
  await endAllSessions(uid);
  return ok({ message: "Password updated. Sign in with your new password." });
});
