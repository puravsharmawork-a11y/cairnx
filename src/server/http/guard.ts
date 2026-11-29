import { NextResponse } from "next/server";
import { getUser } from "@/server/auth";
import { HttpError } from "./respond";
import type { User } from "@/lib/types";

/** The signed-in user (cookie or Bearer token), or a clean 401. */
export async function authed(): Promise<User> {
  const u = await getUser();
  if (!u) throw new HttpError(401, "Your session ended. Please sign in again.");
  return u;
}
/** Convert a service result into the standard JSON envelope. */
export function send(r: any, status = 200) {
  const h = { "Cache-Control": "no-store" };
  if (!r.ok) return NextResponse.json({ ok: false, error: r.error }, { status: r.status ?? 400, headers: h });
  return NextResponse.json({ ok: true, ...(r.data !== undefined ? { data: r.data } : {}) }, { status, headers: h });
}
