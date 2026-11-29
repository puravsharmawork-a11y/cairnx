import { z } from "zod";
import { getUser } from "@/server/auth";
import * as account from "@/server/services/account";
import { authed, send } from "@/server/http/guard";
import { body, fail, ok, route } from "@/server/http/respond";
import { settingsInput } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const GET = route(async () => ok({ user: await authed() }));
export const PATCH = route(async (req) => {
  const u = await authed();
  const b = await body(req, settingsInput.partial().extend({ onboarded: z.boolean().optional() }));
  const r = await account.updateSettings(u, { name: b.name ?? u.name, dailyMin: b.dailyMin ?? u.daily_min, tz: b.tz });
  if (!r.ok) return send(r);
  if (b.onboarded && !u.onboarded) await account.completeOnboarding(u);
  return ok({ user: await getUser() });
});
export const DELETE = route(async () => {
  const r = await account.deleteAccount(await authed());
  return r.ok ? ok() : fail(r.error);
});
