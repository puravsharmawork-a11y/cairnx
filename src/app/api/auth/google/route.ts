import { NextRequest, NextResponse } from "next/server";
import { appUrl, googleEnabled } from "@/server/auth";

export async function GET(req: NextRequest) {
  const origin = appUrl() || req.nextUrl.origin;
  if (!googleEnabled()) return NextResponse.redirect(new URL("/login?error=google_off", origin));
  const state = crypto.randomUUID();
  const tz = req.nextUrl.searchParams.get("tz") ?? "";
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!, redirect_uri: `${origin}/api/auth/google/callback`,
    response_type: "code", scope: "openid email profile", state, prompt: "select_account",
  }).toString();
  const res = NextResponse.redirect(url);
  const opts = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", maxAge: 600, path: "/" };
  res.cookies.set("g_state", state, opts);
  if (tz) res.cookies.set("g_tz", tz.slice(0, 64), opts);
  return res;
}
