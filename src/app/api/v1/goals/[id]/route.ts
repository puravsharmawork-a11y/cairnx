import { authed, send } from "@/server/http/guard";
import { route } from "@/server/http/respond";
import { removeGoal, updateGoal } from "@/server/services/goals";

export const dynamic = "force-dynamic";
export const PATCH = route(async (req, ctx: { params: { id: string } }) => { const u = await authed(); return send(await updateGoal(u, ctx.params.id, await req.json().catch(() => null))); });
export const DELETE = route(async (_req, ctx: { params: { id: string } }) => { const u = await authed(); return send(await removeGoal(u, ctx.params.id)); });
