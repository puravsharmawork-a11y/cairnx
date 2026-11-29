/* Sessions are a signed JWT (sub = user id, sid = session row). The row can be revoked, so logout and "sign out
   everywhere" really end a session. The same token works as a cookie (web) or a Bearer header (mobile). */
import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "../db/client";
import { validTz } from "@/lib/dates";
import type { User } from "@/lib/types";
import { COOKIE, MOBILE_TTL_DAYS, WEB_TTL_DAYS, secret } from "./config";

async function sign(userId: string, sid: string, days: number) {
  return new SignJWT({ sid }).setProtectedHeader({ alg: "HS256" }).setSubject(userId).setIssuedAt().setExpirationTime(`${days}d`).sign(secret());
}
async function newSessionRow(userId: string, kind: "web" | "mobile", days: number) {
  const ua = headers().get("user-agent")?.slice(0, 200) ?? null;
  const r = await query<{ id: string }>(
    `insert into sessions (user_id, kind, user_agent, expires_at) values ($1,$2,$3, now() + make_interval(days => $4)) returning id`, [userId, kind, ua, days]);
  return r[0].id;
}

/** Web: sets the HttpOnly cookie. */
export async function createWebSession(userId: string) {
  const sid = await newSessionRow(userId, "web", WEB_TTL_DAYS);
  cookies().set(COOKIE, await sign(userId, sid, WEB_TTL_DAYS), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * WEB_TTL_DAYS,
  });
}
/** Mobile: returns a token for the app to keep in secure storage. */
export async function createMobileToken(userId: string) {
  const sid = await newSessionRow(userId, "mobile", MOBILE_TTL_DAYS);
  return sign(userId, sid, MOBILE_TTL_DAYS);
}

async function readToken(): Promise<string | null> {
  const bearer = headers().get("authorization");
  if (bearer?.toLowerCase().startsWith("bearer ")) return bearer.slice(7).trim();
  return cookies().get(COOKIE)?.value ?? null;
}
async function parse(token: string | null): Promise<{ uid: string; sid: string } | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return payload.sub && typeof payload.sid === "string" ? { uid: payload.sub, sid: payload.sid } : null;
  } catch { return null; }
}

export async function currentSessionId() { return (await parse(await readToken()))?.sid ?? null; }

export async function getUser(): Promise<User | null> {
  const s = await parse(await readToken());
  if (!s) return null;
  const rows = await query<User & { last_seen: string }>(
    `select u.id, u.email, u.name, u.tz, u.daily_min, u.is_demo, u.onboarded, u.email_verified, (u.password_hash is not null) as has_password, s.last_seen::text as last_seen
       from sessions s join users u on u.id = s.user_id
      where s.id = $1 and s.user_id = $2 and s.revoked_at is null and s.expires_at > now()`, [s.sid, s.uid]);
  const u = rows[0];
  if (!u) return null;
  if (Date.now() - Date.parse(u.last_seen) > 3_600_000) void query(`update sessions set last_seen = now() where id = $1`, [s.sid]).catch(() => {});
  const { last_seen: _l, ...user } = u;
  return { ...user, tz: validTz(user.tz) };
}
export async function requireUser(opts: { allowUnonboarded?: boolean } = {}) {
  const u = await getUser();
  if (!u) redirect("/login");
  if (!u.onboarded && !opts.allowUnonboarded) redirect("/welcome");
  return u;
}

export async function endSession() {
  const sid = await currentSessionId();
  if (sid) await query(`update sessions set revoked_at = now() where id = $1`, [sid]);
  try { cookies().delete(COOKIE); } catch { /* not in a context that can set cookies */ }
}
export async function endAllSessions(userId: string) {
  await query(`update sessions set revoked_at = now() where user_id = $1 and revoked_at is null`, [userId]);
}
export async function clearCookie() { cookies().delete(COOKIE); }
