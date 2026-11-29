/* One-time tokens for password reset and email verification. Only a SHA-256 hash is stored. */
import { createHash, randomBytes } from "node:crypto";
import { query } from "../db/client";

const hash = (t: string) => createHash("sha256").update(t).digest("hex");

export async function issueToken(userId: string, kind: "reset" | "verify", minutes: number) {
  const token = randomBytes(32).toString("base64url");
  await query(`update auth_tokens set used_at = now() where user_id = $1 and kind = $2 and used_at is null`, [userId, kind]);
  await query(`insert into auth_tokens (user_id, kind, token_hash, expires_at) values ($1,$2,$3, now() + make_interval(mins => $4))`, [userId, kind, hash(token), minutes]);
  return token;
}
/** Marks the token used and returns its user, or null if it is unknown, used or expired. */
export async function consumeToken(token: string, kind: "reset" | "verify") {
  if (!token || token.length > 200) return null;
  const r = await query<{ user_id: string }>(
    `update auth_tokens set used_at = now() where token_hash = $1 and kind = $2 and used_at is null and expires_at > now() returning user_id`, [hash(token), kind]);
  return r[0]?.user_id ?? null;
}
