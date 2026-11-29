import { endSession } from "@/server/auth";
import { ok, route } from "@/server/http/respond";
export const dynamic = "force-dynamic";
export const POST = route(async () => { await endSession(); return ok(); });
