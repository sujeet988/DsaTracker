-- AlgoTrail database. Paste this whole file into Supabase > SQL Editor > New query > Run.
-- Safe to run again: it only creates what is missing and re-applies the security rules.
-- Then run supabase/seed.sql to load the courses and questions.

-- ---------- Content (readable by everyone, changed only by admins) ----------

create table if not exists subjects (
  id text primary key,
  name text not null,
  slug text not null unique,
  status text not null check (status in ('active', 'soon'))
);

create table if not exists courses (
  id text primary key,
  subject_id text not null references subjects (id),
  title text not null,
  slug text not null unique,
  description text not null default '',
  icon text,
  status text not null check (status in ('draft', 'published', 'soon')),
  access_level text not null check (access_level in ('free', 'paid')),
  required_entitlement text
);

-- A "module" is a roadmap pattern (Arrays & Hashing, Graphs...).
create table if not exists modules (
  id text primary key,
  course_id text not null references courses (id) on delete cascade,
  title text not null,
  sort_order int not null default 0
);

create table if not exists items (
  id text primary key,
  kind text not null check (kind in ('question', 'quiz', 'lesson', 'coding', 'ai')),
  module_id text not null references modules (id) on delete cascade,
  title text not null,
  sort_order int not null default 0,
  link text,
  difficulty text check (difficulty in ('Easy', 'Medium', 'Hard')),
  extra jsonb not null default '{}'
);

create table if not exists plans (
  id text primary key,
  name text not null,
  billing_type text not null check (billing_type in ('free', 'recurring', 'lifetime', 'custom')),
  interval text check (interval in ('month', 'year')),
  price_minor int,
  currency text,
  entitlements text[] not null default '{}',
  is_public boolean not null default true,
  features text[] not null default '{}'
);

create table if not exists quizzes (
  id text primary key,
  subject_id text not null references subjects (id),
  title text not null,
  description text,
  required_entitlement text,
  questions jsonb not null default '[]'
);

-- ---------- People ----------

-- One row per signed-up user (created by the trigger below). Email and Google share one row.
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null,
  role text not null default 'learner' check (role in ('learner', 'admin')),
  avatar_url text,
  provider text not null default 'password' check (provider in ('password', 'google')),
  monthly_goal int not null default 20,
  created_at timestamptz not null default now()
);

-- Emails listed here become admins when they first sign up. Add yours before your first login.
create table if not exists admin_emails (email text primary key);

create table if not exists item_progress (
  user_id uuid not null references profiles (id) on delete cascade,
  item_id text not null references items (id) on delete cascade,
  status text not null default 'todo' check (status in ('todo', 'attempted', 'solved')),
  solved_at timestamptz,
  bookmarked boolean not null default false,
  note text,
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  plan_id text not null references plans (id),
  status text not null check (status in ('active', 'trialing', 'past_due', 'canceled', 'expired')),
  current_period_end timestamptz,
  source text not null check (source in ('payment', 'coupon', 'admin_grant'))
);

create table if not exists quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  quiz_id text not null references quizzes (id) on delete cascade,
  answers jsonb not null,
  score int not null,
  total int not null,
  completed_at timestamptz not null default now()
);

-- ---------- Helpers ----------

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
$$;

-- Creates the profile when someone signs up (email or Google). The role comes only from admin_emails.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, name, role, avatar_url, provider)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    case when exists (select 1 from admin_emails a where lower(a.email) = lower(new.email)) then 'admin' else 'learner' end,
    new.raw_user_meta_data ->> 'avatar_url',
    case when new.raw_app_meta_data ->> 'provider' = 'google' then 'google' else 'password' end
  );
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- ---------- Security rules (Row Level Security) ----------
-- The browser only holds the public key, so these rules are what actually protect the data.

alter table subjects enable row level security;
alter table courses enable row level security;
alter table modules enable row level security;
alter table items enable row level security;
alter table plans enable row level security;
alter table quizzes enable row level security;
alter table profiles enable row level security;
alter table admin_emails enable row level security;
alter table item_progress enable row level security;
alter table subscriptions enable row level security;
alter table quiz_attempts enable row level security;

-- Content: everyone reads, admins change.
drop policy if exists "read subjects" on subjects;
create policy "read subjects" on subjects for select using (true);
drop policy if exists "admin subjects" on subjects;
create policy "admin subjects" on subjects for all using (is_admin()) with check (is_admin());

drop policy if exists "read courses" on courses;
create policy "read courses" on courses for select using (status <> 'draft' or is_admin());
drop policy if exists "admin courses" on courses;
create policy "admin courses" on courses for all using (is_admin()) with check (is_admin());

drop policy if exists "read modules" on modules;
create policy "read modules" on modules for select using (true);
drop policy if exists "admin modules" on modules;
create policy "admin modules" on modules for all using (is_admin()) with check (is_admin());

drop policy if exists "read items" on items;
create policy "read items" on items for select using (true);
drop policy if exists "admin items" on items;
create policy "admin items" on items for all using (is_admin()) with check (is_admin());

drop policy if exists "read quizzes" on quizzes;
create policy "read quizzes" on quizzes for select using (true);
drop policy if exists "admin quizzes" on quizzes;
create policy "admin quizzes" on quizzes for all using (is_admin()) with check (is_admin());

-- Plans: public ones for everyone; a private plan only for admins and the people on it.
drop policy if exists "read plans" on plans;
create policy "read plans" on plans for select using (
  is_public or is_admin()
  or exists (select 1 from subscriptions s where s.plan_id = plans.id and s.user_id = auth.uid())
);
drop policy if exists "admin plans" on plans;
create policy "admin plans" on plans for all using (is_admin()) with check (is_admin());

-- Profiles: you see yourself, admins see everyone. Nobody inserts or deletes from the browser.
drop policy if exists "read profiles" on profiles;
create policy "read profiles" on profiles for select using (id = auth.uid() or is_admin());
drop policy if exists "update own profile" on profiles;
create policy "update own profile" on profiles for update using (id = auth.uid()) with check (id = auth.uid());
-- Only name and goal can be edited from the browser. The role can never be.
revoke update on profiles from anon, authenticated;
grant update (name, monthly_goal) on profiles to authenticated;

-- admin_emails has no policy on purpose: no one can read it from the browser.

-- Progress and quiz attempts: your own rows only.
drop policy if exists "own progress" on item_progress;
create policy "own progress" on item_progress for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "read attempts" on quiz_attempts;
create policy "read attempts" on quiz_attempts for select using (user_id = auth.uid() or is_admin());
drop policy if exists "add attempt" on quiz_attempts;
create policy "add attempt" on quiz_attempts for insert with check (user_id = auth.uid());

-- Subscriptions: you read yours; only admins grant or remove plans (payments will use a server later).
drop policy if exists "read subscriptions" on subscriptions;
create policy "read subscriptions" on subscriptions for select using (user_id = auth.uid() or is_admin());
drop policy if exists "admin subscriptions" on subscriptions;
create policy "admin subscriptions" on subscriptions for all using (is_admin()) with check (is_admin());
