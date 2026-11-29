import { getUser, rateLimit } from "@/server/auth";
import { issueToken } from "@/server/auth/tokens";
import { sendVerifyEmail } from "@/server/auth/email";
import { fail, ok, route, sameOrigin } from "@/server/http/respond";

export const POST = route(async (req) => {
  sameOrigin(req);
  const u = await getUser();
  if (!u) return fail("Sign in first.", 401);
  if (u.email_verified) return ok({ message: "Your email is already confirmed." });
  if (!(await rateLimit(`resend:${u.id}`, 3, 3600))) return fail("Too many requests. Try again later.", 429);
  await sendVerifyEmail(u.email, await issueToken(u.id, "verify", 60 * 24));
  return ok({ message: "Confirmation email sent." });
});
