/* Helpers every route handler uses, so errors look the same everywhere and never leak internals. */
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { firstMessage } from "@/lib/validation";

export const ok = <T extends object>(data: T = {} as T, status = 200) => NextResponse.json({ ok: true, ...data }, { status, headers: { "Cache-Control": "no-store" } });
export const fail = (error: string, status = 400, extra: object = {}) => NextResponse.json({ ok: false, error, ...extra }, { status, headers: { "Cache-Control": "no-store" } });

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }

/** Wrap a handler: turns thrown errors into clean JSON and logs the real cause with a request id. */
export function route<A extends unknown[]>(fn: (req: Request, ...a: A) => Promise<Response>) {
  return async (req: Request, ...a: A): Promise<Response> => {
    try { return await fn(req, ...a); }
    catch (e) {
      if (e instanceof HttpError) return fail(e.message, e.status);
      if (e instanceof ZodError) return fail(firstMessage(e), 400);
      const id = Math.random().toString(36).slice(2, 10);
      console.error(`[api:${id}] ${req.method} ${new URL(req.url).pathname}`, e);
      return fail("Something went wrong on our side. Please try again.", 500, { requestId: id });
    }
  };
}

export async function body<T>(req: Request, schema: ZodType<T>): Promise<T> {
  const raw = await req.json().catch(() => { throw new HttpError(400, "Send a JSON body."); });
  const p = schema.safeParse(raw);
  if (!p.success) throw new HttpError(400, firstMessage(p.error));
  return p.data;
}

/** CSRF defence for cookie-authenticated writes: if the browser says which site sent the request, it must be ours.
    Requests with an Authorization header (the mobile app) carry no ambient cookie, so they are exempt. */
export function sameOrigin(req: Request) {
  if (req.headers.get("authorization")) return;
  const origin = req.headers.get("origin");
  if (!origin) return;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let o: string; try { o = new URL(origin).host; } catch { throw new HttpError(403, "Request blocked."); }
  if (o !== host) throw new HttpError(403, "Request blocked.");
}
