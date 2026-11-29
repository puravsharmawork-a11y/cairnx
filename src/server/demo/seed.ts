import bcrypt from "bcryptjs";
import { query } from "../db/client";
import { addDays, todayKey } from "@/lib/dates";

export const DEMO_EMAIL = "demo@crainx.app";
export const DEMO_PASSWORD = "crainx-demo";

// Points finished per day, oldest -> yesterday (28 days). Offset -6 is a rest day so the streak reads 5 + today.
const A = [2,0,3,1,0,2,2, 3,0,1,2,0,2,3, 1,0,2,2,0,3,1, 2,0,4,3,3,4,3];
const C = [0,0,0,0,0,0,0, 1,0,1,1,0,1,2, 0,1,1,0,2,1,1, 1,0,2,2,2,2,2];
const S = [0,1,0,0,1,0,0, 0,1,0,0,1,0,0, 0,0,1,0,0,1,0, 1,0,0,1,0,0,1];
const titles = {
  A: ["Draft service packages", "Design the logo", "Build the landing page", "Cold email 10 leads", "Set up invoicing", "Write the pitch deck", "Book discovery calls", "Create case study", "Set up CRM", "Outline onboarding"],
  C: ["Shortlist universities", "Collect transcripts", "Outline statement of purpose", "Request recommendation letters", "Practice interview answers", "Update CV"],
  S: ["Pay electricity bill", "Book dentist", "Clean the desk", "Plan groceries", "Call the bank"],
};

async function insertTask(uid: string, goalId: string | null, title: string, priority: number, weight: number, due: string | null, done: boolean, doneDate: string | null) {
  await query(`insert into tasks (user_id, goal_id, title, priority, weight, due, done, done_date) values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [uid, goalId, title, priority, weight, due, done, doneDate]);
}
async function insertGoal(uid: string, title: string, kind: string, start: number, target: number, unit: string, startDate: string, deadline: string, color: string) {
  const r = await query<{ id: string }>(`insert into goals (user_id, title, kind, start_value, target, unit, start_date, deadline, color) values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
    [uid, title, kind, start, target, unit, startDate, deadline, color]);
  return r[0].id;
}

export async function seedDemo(uid: string, tz: string) {
  const T = todayKey(tz), d = (n: number) => addDays(T, n);
  const agency = await insertGoal(uid, "Launch the agency", "tasks", 0, 120, "points", d(-28), d(24), "#2F7A55");
  const paper = await insertGoal(uid, "Finish research paper", "measured", 0, 5000, "words", d(-30), d(12), "#E4725F");
  const apps = await insertGoal(uid, "Prepare grad school applications", "tasks", 0, 60, "points", d(-21), d(35), "#E5AE4F");
  const run = await insertGoal(uid, "Run 100 km", "measured", 0, 100, "km", d(-26), d(20), "#5B9BEA");
  const plan: [string | null, number[], keyof typeof titles][] = [[agency, A, "A"], [apps, C, "C"], [null, S, "S"]];
  for (const [gid, arr, key] of plan) {
    arr.forEach((pts, i) => {
      if (!pts) return;
      const day = d(i - 28);
      insertTaskQueue.push(insertTask(uid, gid, titles[key][(i * 7 + pts) % titles[key].length], gid ? 2 : 4, pts, day, true, day));
    });
  }
  await Promise.all(insertTaskQueue.splice(0));
  for (const [gid, rows] of [[paper, [[-28, 300], [-21, 900], [-14, 1700], [-7, 2400], [-3, 2900], [-1, 3100]]], [run, [[-20, 12], [-14, 28], [-8, 41], [-4, 52], [-1, 58]]]] as [string, number[][]][])
    for (const [off, v] of rows) await query(`insert into measurements (goal_id, date, value) values ($1,$2,$3)`, [gid, d(off), v]);
  const open: [string | null, string, number, number, string | null][] = [
    [agency, "Send proposal to 3 leads", 1, 4, d(0)], [agency, "Record client walkthrough", 2, 3, d(0)],
    [apps, "Draft statement of purpose", 2, 4, d(0)], [null, "Reply to inbox", 4, 1, d(0)],
    [agency, "Update portfolio site", 2, 3, d(-2)], [paper, "Write the methods section", 2, 4, d(-1)],
    [null, "Renew passport", 3, 2, d(3)], [agency, "Prepare client contract", 2, 3, d(4)], [apps, "Book GRE slot", 3, 2, d(6)],
    [paper, "Revise the abstract", 3, 2, d(7)], [run, "Long run, 10 km", 3, 3, d(2)], [null, "Plan the weekend trip", 4, 1, null],
  ];
  for (const [gid, title, pr, w, due] of open) await insertTask(uid, gid, title, pr, w, due, false, null);
}
const insertTaskQueue: Promise<void>[] = [];

export async function ensureDemoUser(tz: string) {
  const found = await query<{ id: string }>(`select id from users where email = $1`, [DEMO_EMAIL]);
  if (found[0]) return found[0].id;
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const r = await query<{ id: string }>(`insert into users (email, name, password_hash, tz, is_demo, onboarded, email_verified) values ($1,'Demo user',$2,$3,true,true,true) returning id`, [DEMO_EMAIL, hash, tz]);
  await seedDemo(r[0].id, tz);
  return r[0].id;
}
export async function resetDemo(uid: string, tz: string) {
  await query(`delete from goals where user_id = $1`, [uid]);
  await query(`delete from tasks where user_id = $1`, [uid]);
  await seedDemo(uid, tz);
}
