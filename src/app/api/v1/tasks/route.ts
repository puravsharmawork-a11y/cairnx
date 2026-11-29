import { authed, send } from "@/server/http/guard";
import { ok, route } from "@/server/http/respond";
import { createTask, listTasks } from "@/server/services/tasks";

export const dynamic = "force-dynamic";
export const GET = route(async (req) => {
  const u = await authed();
  const sp = new URL(req.url).searchParams;
  const status = sp.get("status") === "done" ? "done" : sp.get("status") === "all" ? "all" : "open";
  return ok({ tasks: await listTasks(u, { status, limit: Number(sp.get("limit")) || 500 }) });
});
export const POST = route(async (req) => { const u = await authed(); return send(await createTask(u, await req.json().catch(() => null)), 201); });
