import { NextResponse } from "next/server";
import { getUser } from "@/server/auth";
import { query } from "@/server/db/client";
import { GOAL_COLS, TASK_COLS } from "@/server/data";
import { fail, route } from "@/server/http/respond";

export const dynamic = "force-dynamic";
export const GET = route(async () => {
  const u = await getUser();
  if (!u) return fail("Sign in first.", 401);
  const [goals, tasks, measurements] = await Promise.all([
    query(`select ${GOAL_COLS} from goals where user_id = $1`, [u.id]),
    query(`select ${TASK_COLS} from tasks where user_id = $1`, [u.id]),
    query(`select m.goal_id, m.date::text as date, m.value::float8 as value from measurements m join goals g on g.id = m.goal_id where g.user_id = $1`, [u.id]),
  ]);
  return new NextResponse(JSON.stringify({ exportedAt: new Date().toISOString(), user: { name: u.name, email: u.email }, goals, tasks, measurements }, null, 2),
    { headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="crainx-export.json"', "Cache-Control": "no-store" } });
});
