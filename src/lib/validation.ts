/* Shared input schemas. Used by server actions, the REST API and the tests, so web and mobile validate identically. */
import { z } from "zod";

export const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date.").refine((s) => !Number.isNaN(Date.parse(s + "T00:00:00Z")), "Use a valid date.");
export const email = z.string().trim().toLowerCase().email("Enter a valid email.").max(254);
export const password = z.string().min(8, "Use at least 8 characters.").max(100, "That password is too long.");
export const tzSchema = z.string().max(64).optional();

export const taskInput = z.object({
  title: z.string().trim().min(1, "Give the task a title.").max(160),
  goalId: z.string().uuid().nullable().default(null),
  priority: z.number().int().min(1).max(4).default(3),
  weight: z.number().int().min(1).max(5).default(2),
  due: dateStr.nullable().default(null),
});
export const taskRestoreInput = taskInput.extend({ done: z.boolean(), doneDate: dateStr.nullable() });

export const goalInput = z.object({
  title: z.string().trim().min(1, "Give the goal a title.").max(120),
  kind: z.enum(["tasks", "measured"]),
  target: z.number().finite(),
  startValue: z.number().finite().default(0),
  unit: z.string().trim().max(20).default(""),
  deadline: dateStr,
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export const settingsInput = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(60),
  dailyMin: z.number().int().min(1).max(10),
  tz: tzSchema,
});

export const signupInput = z.object({ name: z.string().trim().min(1, "Enter your name.").max(60), email, password, tz: tzSchema });
export const loginInput = z.object({ email, password: z.string().min(1, "Enter your password.").max(100), tz: tzSchema });

export const firstMessage = (e: z.ZodError) => e.issues[0]?.message ?? "Please check the details and try again.";
