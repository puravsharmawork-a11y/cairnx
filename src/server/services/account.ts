import { query } from "../db/client";
import { validTz } from "@/lib/dates";
import { firstMessage, loginInput, settingsInput, signupInput } from "@/lib/validation";
import type { User } from "@/lib/types";
import { hashPassword, verifyPassword } from "../auth/password";
import { rateLimit } from "../auth/rate-limit";
import { issueToken } from "../auth/tokens";
import { sendVerifyEmail } from "../auth/email";
import { bad, good } from "./result";

export async function register(raw: unknown, ip: string) {
  const p = signupInput.safeParse(raw);
  if (!p.success) return bad(firstMessage(p.error));
  if (!(await rateLimit(`signup:ip:${ip}`, 10, 3600)) || !(await rateLimit(`signup:${p.data.email}`, 5, 600))) return bad("Too many attempts. Try again in a few minutes.", 429);
  const exists = await query(`select 1 from users where email = $1`, [p.data.email]);
  if (exists[0]) return bad("An account with this email already exists. Try signing in.", 409);
  const r = await query<{ id: string }>(`insert into users (email, name, password_hash, tz) values ($1,$2,$3,$4) returning id`,
    [p.data.email, p.data.name, await hashPassword(p.data.password), validTz(p.data.tz)]).catch((e) => {
      if (String(e?.message).includes("duplicate key")) return null; throw e; });
  if (!r) return bad("An account with this email already exists. Try signing in.", 409);
  void issueToken(r[0].id, "verify", 60 * 24).then((t) => sendVerifyEmail(p.data.email, t)).catch((e) => console.error("[verify-email]", e.message));
  return good({ userId: r[0].id });
}

export async function authenticate(raw: unknown, ip: string) {
  const p = loginInput.safeParse(raw);
  if (!p.success) return bad(firstMessage(p.error));
  if (!(await rateLimit(`login:ip:${ip}`, 30, 600)) || !(await rateLimit(`login:${p.data.email}`, 8, 600))) return bad("Too many attempts. Try again in a few minutes.", 429);
  const rows = await query<{ id: string; password_hash: string | null }>(`select id, password_hash from users where email = $1`, [p.data.email]);
  const u = rows[0];
  if (!(await verifyPassword(p.data.password, u?.password_hash))) {
    return bad(u && !u.password_hash ? "This account uses Google. Choose “Continue with Google”, or reset your password to add one." : "Email or password is incorrect.", 401);
  }
  if (p.data.tz) await query(`update users set tz = $2 where id = $1`, [u.id, validTz(p.data.tz)]);
  return good({ userId: u.id });
}

export async function updateSettings(u: User, raw: unknown) {
  const p = settingsInput.safeParse(raw);
  if (!p.success) return bad(firstMessage(p.error));
  await query(`update users set name=$2, daily_min=$3, tz=coalesce($4, tz) where id=$1`, [u.id, p.data.name, p.data.dailyMin, p.data.tz ? validTz(p.data.tz) : null]);
  return good();
}
export async function completeOnboarding(u: User, name?: string, dailyMin?: number, tz?: string) {
  const nm = name?.trim().slice(0, 60) || u.name;
  const dm = Number.isInteger(dailyMin) && dailyMin! >= 1 && dailyMin! <= 10 ? dailyMin! : u.daily_min;
  await query(`update users set onboarded = true, name = $2, daily_min = $3, tz = coalesce($4, tz) where id = $1`, [u.id, nm, dm, tz ? validTz(tz) : null]);
  return good();
}
export async function deleteAccount(u: User) {
  await query(`delete from users where id = $1`, [u.id]);
  return good();
}
