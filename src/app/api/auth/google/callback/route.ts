import { NextRequest, NextResponse } from "next/server";
import { appUrl, createWebSession, googleEnabled } from "@/server/auth";
import { upsertGoogleUser } from "@/server/auth/google";

export async function GET(req: NextRequest) {
  const origin = appUrl() || req.nextUrl.origin;
  const fail = (code: string) => { const r = NextResponse.redirect(new URL(`/login?error=${code}`, origin)); r.cookies.delete("g_state"); return r; };
  try {
    if (!googleEnabled()) return fail("google_off");
    const sp = req.nextUrl.searchParams;
    if (sp.get("error")) return fail(sp.get("error") === "access_denied" ? "google_cancelled" : "google");
    const code = sp.get("code"), state = sp.get("state");
    if (!code || !state || state !== req.cookies.get("g_state")?.value) return fail("google_state");
    const tok = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({ code, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, redirect_uri: `${origin}/api/auth/google/callback`, grant_type: "authorization_code" }),
    }).then((r) => r.json()).catch(() => null);
    if (!tok?.access_token) return fail("google");
    const info = await fetch("https://openidconnect.googleapis.com/v1/userinfo", { headers: { Authorization: `Bearer ${tok.access_token}` }, signal: AbortSignal.timeout(10_000) }).then((r) => r.json()).catch(() => null);
    if (!info?.sub || !info.email) return fail("google");
    if (info.email_verified !== true) return fail("google_unverified");
    const tz = req.cookies.get("g_tz")?.value;
    const id = await upsertGoogleUser({ sub: String(info.sub), email: String(info.email), name: String(info.name ?? "") }, tz);
    const res = NextResponse.redirect(new URL("/today", origin));
    // The session cookie is set through next/headers inside createWebSession, which attaches to this response.
    await createWebSession(id);
    res.cookies.delete("g_state"); res.cookies.delete("g_tz");
    return res;
  } catch (e) {
    console.error("[google-callback]", e);
    return fail("server");
  }
}
