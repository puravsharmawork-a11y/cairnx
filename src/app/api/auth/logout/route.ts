import { NextResponse } from "next/server";
import { endSession } from "@/server/auth";
import { sameOrigin } from "@/server/http/respond";

export async function POST(req: Request) {
  try { sameOrigin(req); await endSession(); } catch (e) { console.error("[logout]", e); }
  return NextResponse.redirect(new URL("/", process.env.APP_URL || req.url), 303);
}
