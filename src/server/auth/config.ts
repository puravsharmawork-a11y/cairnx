export const COOKIE = process.env.NODE_ENV === "production" ? "__Host-crainx_session" : "crainx_session";
export const WEB_TTL_DAYS = 30;
export const MOBILE_TTL_DAYS = 90;
export const demoEnabled = () => process.env.ENABLE_DEMO === "true";
export const googleEnabled = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
export const appUrl = () => (process.env.APP_URL || "").replace(/\/$/, "");
/** Client IDs accepted when the Android/iOS app sends a Google ID token. */
export const googleAudiences = () =>
  [process.env.GOOGLE_CLIENT_ID, ...(process.env.GOOGLE_MOBILE_CLIENT_IDS ?? "").split(",")].map((s) => s?.trim()).filter(Boolean) as string[];

export function secret() {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 32) return new TextEncoder().encode(s);
  if (process.env.NODE_ENV === "production" && !process.env.ALLOW_LOCAL_DB) throw new Error("AUTH_SECRET (32+ characters) is required in production.");
  return new TextEncoder().encode("dev-only-secret-change-me-dev-only-secret");
}
