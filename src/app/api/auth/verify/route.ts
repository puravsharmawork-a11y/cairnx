import { NextRequest, NextResponse } from "next/server";
import { appUrl } from "@/server/auth";
import { consumeToken } from "@/server/auth/tokens";
import { query } from "@/server/db/client";

export async function GET(req: NextRequest) {
  const origin = appUrl() || req.nextUrl.origin;
  try {
    const uid = await consumeToken(req.nextUrl.searchParams.get("token") ?? "", "verify");
    if (!uid) return NextResponse.redirect(new URL("/login?error=verify", origin));
    await query(`update users set email_verified = true where id = $1`, [uid]);
    return NextResponse.redirect(new URL("/today?verified=1", origin));
  } catch (e) { console.error("[verify]", e); return NextResponse.redirect(new URL("/login?error=server", origin)); }
}
