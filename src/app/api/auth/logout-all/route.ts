import { NextResponse } from "next/server";
import { endAllSessions, endSession, getUser } from "@/server/auth";
import { sameOrigin } from "@/server/http/respond";

export async function POST(req: Request) {
  try { sameOrigin(req); const u = await getUser(); if (u) { await endAllSessions(u.id); await endSession(); } } catch (e) { console.error("[logout-all]", e); }
  return NextResponse.redirect(new URL("/login", process.env.APP_URL || req.url), 303);
}
