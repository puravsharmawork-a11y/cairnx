import { z } from "zod";
import { authed, send } from "@/server/http/guard";
import { body, route } from "@/server/http/respond";
import { setTaskDone } from "@/server/services/tasks";

export const dynamic = "force-dynamic";
export const POST = route(async (req, ctx: { params: { id: string } }) => {
  const u = await authed();
  const { done } = await body(req, z.object({ done: z.boolean() }));
  return send(await setTaskDone(u, ctx.params.id, done));
});
