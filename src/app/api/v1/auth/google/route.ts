import { z } from "zod";
import { clientIp, createMobileToken, rateLimit } from "@/server/auth";
import { upsertGoogleUser, verifyGoogleIdToken } from "@/server/auth/google";
import { getUserById } from "@/server/data";
import { body, fail, ok, route } from "@/server/http/respond";

export const dynamic = "force-dynamic";
export const POST = route(async (req) => {
  const { idToken, tz } = await body(req, z.object({ idToken: z.string().min(20).max(4096), tz: z.string().max(64).optional() }));
  if (!(await rateLimit(`g-mobile:${clientIp(req)}`, 30, 600))) return fail("Too many attempts. Try again in a few minutes.", 429);
  const p = await verifyGoogleIdToken(idToken);
  if (!p) return fail("Google sign-in couldn’t be verified. Please try again.", 401);
  const id = await upsertGoogleUser(p, tz);
  return ok({ token: await createMobileToken(id), user: await getUserById(id) });
});
