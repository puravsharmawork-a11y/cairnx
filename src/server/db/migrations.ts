/* Ordered, append-only migrations. Never edit a shipped entry; add a new one.
   Every statement is idempotent so two cold starts racing each other are harmless. */
export const MIGRATIONS: { id: number; name: string; sql: string }[] = [
  {
    id: 1, name: "base schema",
    sql: `
create table if not exists users (
  id uuid primary key default gen_random_uuid(), email text unique not null, name text not null,
  password_hash text, google_id text unique, tz text not null default 'UTC', daily_min int not null default 1,
  is_demo boolean not null default false, created_at timestamptz not null default now());
create table if not exists goals (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references users(id) on delete cascade,
  title text not null, kind text not null check (kind in ('tasks','measured')),
  start_value double precision not null default 0, target double precision not null, unit text not null default '',
  start_date date not null, deadline date not null, color text not null default '#2F7A55',
  created_at timestamptz not null default now());
create index if not exists goals_user on goals(user_id);
create table if not exists measurements (
  id uuid primary key default gen_random_uuid(), goal_id uuid not null references goals(id) on delete cascade,
  date date not null, value double precision not null, unique (goal_id, date));
create table if not exists tasks (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references users(id) on delete cascade,
  goal_id uuid references goals(id) on delete set null, title text not null,
  priority smallint not null default 3 check (priority between 1 and 4),
  weight smallint not null default 2 check (weight between 1 and 5),
  due date, done boolean not null default false, done_date date, created_at timestamptz not null default now());
create index if not exists tasks_user on tasks(user_id);`,
  },
  {
    id: 2, name: "sessions, auth tokens, rate limits, onboarding",
    sql: `
alter table users add column if not exists onboarded boolean not null default false;
alter table users add column if not exists email_verified boolean not null default false;
update users set onboarded = true where is_demo or id in (select user_id from goals union select user_id from tasks);
update users set email_verified = true where google_id is not null or is_demo;
create table if not exists sessions (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references users(id) on delete cascade,
  kind text not null default 'web' check (kind in ('web','mobile')), user_agent text,
  created_at timestamptz not null default now(), last_seen timestamptz not null default now(),
  expires_at timestamptz not null, revoked_at timestamptz);
create index if not exists sessions_user on sessions(user_id);
create table if not exists auth_tokens (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references users(id) on delete cascade,
  kind text not null check (kind in ('reset','verify')), token_hash text not null unique,
  expires_at timestamptz not null, used_at timestamptz, created_at timestamptz not null default now());
create index if not exists auth_tokens_user on auth_tokens(user_id, kind);
create table if not exists rate_limits (key text primary key, count int not null, reset_at timestamptz not null);`,
  },
  {
    id: 3, name: "composite indexes for the hot queries",
    sql: `
create index if not exists tasks_user_due on tasks(user_id, due);
create index if not exists tasks_user_done_date on tasks(user_id, done_date);
create index if not exists tasks_goal on tasks(goal_id);
create index if not exists measurements_goal_date on measurements(goal_id, date);`,
  },
];
