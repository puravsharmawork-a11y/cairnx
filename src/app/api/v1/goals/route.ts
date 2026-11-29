import { loadAll } from "@/server/data";
import { authed, send } from "@/server/http/guard";
import { ok, route } from "@/server/http/respond";
import { createGoal } from "@/server/services/goals";

export const dynamic = "force-dynamic";
export const GET = route(async () => { const u = await authed(); const d = await loadAll(u); return ok({ goals: d.goals }); });
export const POST = route(async (req) => { const u = await authed(); return send(await createGoal(u, await req.json().catch(() => null)), 201); });
