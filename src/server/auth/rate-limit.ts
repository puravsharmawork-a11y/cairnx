/* Fixed-window limiter stored in Postgres, so it holds across serverless instances and restarts. */
import { query } from "../db/client";

export async function rateLimit(key: string, max: number, windowSec = 60): Promise<boolean> {
  try {
    const r = await query<{ count: number }>(
      `insert into rate_limits (key, count, reset_at) values ($1, 1, now() + make_interval(secs => $2))
       on conflict (key) do update set
         count = case when rate_limits.reset_at < now() then 1 else rate_limits.count + 1 end,
         reset_at = case when rate_limits.reset_at < now() then now() + make_interval(secs => $2) else rate_limits.reset_at end
       returning count`, [key, windowSec]);
    if (Math.random() < 0.02) void query(`delete from rate_limits where reset_at < now() - interval '1 hour'`).catch(() => {});
    return (r[0]?.count ?? 1) <= max;
  } catch (e) {
    console.error("[rate-limit] failed open:", (e as Error).message); // never lock everyone out because the limiter broke
    return true;
  }
}
export const clientIp = (req: Request) =>
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
