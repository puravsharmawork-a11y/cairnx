import type { Kind } from "./engine";

export type User = {
  id: string;
  email: string;
  name: string;
  tz: string;
  daily_min: number;
  is_demo: boolean;
  onboarded: boolean;
  email_verified: boolean;
  has_password: boolean;
};

export type Goal = {
  id: string; title: string; kind: Kind; start_value: number; target: number;
  unit: string; start_date: string; deadline: string; color: string;
};
export type Task = {
  id: string; goal_id: string | null; title: string; priority: number; weight: number;
  due: string | null; done: boolean; done_date: string | null;
};
export type GoalLite = { id: string; title: string; color: string };
