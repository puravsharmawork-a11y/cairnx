import { loadAll } from "@/server/data";
import { authed } from "@/server/http/guard";
import { ok, route } from "@/server/http/respond";
import { buildSummary } from "@/server/summary";

export const dynamic = "force-dynamic";
/** Everything the Today screen and the home-screen widgets need, in one small response. */
export const GET = route(async () => { const u = await authed(); return ok(buildSummary(u, await loadAll(u))); });
