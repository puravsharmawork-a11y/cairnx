import { z } from "zod";
import { authed, send } from "@/server/http/guard";
import { body, route } from "@/server/http/respond";
import { logProgress } from "@/server/services/goals";

export const dynamic = "force-dynamic";
export const POST = route(async (req, ctx: { params: { id: string } }) => {
  const u = await authed();
  const { value } = await body(req, z.object({ value: z.number().finite() }));
  return send(await logProgress(u, ctx.params.id, value));
});
