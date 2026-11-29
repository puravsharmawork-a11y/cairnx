import { query } from "../db/client";
import { googleAudiences } from "./config";

export type GoogleProfile = { sub: string; email: string; name: string };

/** Find or create the user for a verified Google identity. Returns the user id. */
export async function upsertGoogleUser(p: GoogleProfile, tz?: string): Promise<string> {
  const email = p.email.toLowerCase();
  const byGoogle = await query<{ id: string }>(`select id from users where google_id = $1`, [p.sub]);
  if (byGoogle[0]) return byGoogle[0].id;
  // Link to an existing account with the same email. If that account's email was never verified, someone else may have
  // registered it with a password they know, so the password is removed when linking.
  const linked = await query<{ id: string }>(
    `update users set google_id = $2, password_hash = case when email_verified then password_hash else null end, email_verified = true
      where email = $1 returning id`, [email, p.sub]);
  if (linked[0]) return linked[0].id;
  const made = await query<{ id: string }>(
    `insert into users (email, name, google_id, tz, email_verified) values ($1,$2,$3,$4,true) returning id`,
    [email, (p.name || email.split("@")[0]).slice(0, 60), p.sub, tz && tz.length < 64 ? tz : "UTC"]);
  return made[0].id;
}

/** Verify a Google ID token (from the mobile app) with Google, and check it was issued for one of our client IDs. */
export async function verifyGoogleIdToken(idToken: string): Promise<GoogleProfile | null> {
  if (!idToken || idToken.length > 4096) return null;
  const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!r?.ok) return null;
  const t = await r.json().catch(() => null);
  if (!t?.sub || !t.email) return null;
  if (!(t.email_verified === true || t.email_verified === "true")) return null;
  if (!googleAudiences().includes(t.aud)) return null;
  if (!["accounts.google.com", "https://accounts.google.com"].includes(t.iss)) return null;
  return { sub: String(t.sub), email: String(t.email), name: String(t.name ?? "") };
}
