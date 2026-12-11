-- ============================================================================
-- Supabase PostgreSQL Schema for btapplab (Glassmorphism Task App)
-- Generated from src/context/AuthContext.tsx, src/hooks/useTasks.ts, src/types/task.ts
-- ============================================================================

-- 1. PROFILES TABLE
-- Stores public user profile metadata linked 1:1 to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.profiles is 'User profiles synchronized with auth.users';

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- RLS Policies for profiles
drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. AUTO-CREATE PROFILE TRIGGER ON SIGNUP
-- Automatically populates public.profiles when a user registers via supabase.auth.signUp
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(excluded.full_name, public.profiles.full_name),
        avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 3. TASKS TABLE
-- Stores user tasks; id is text and created_at is bigint (epoch ms) to match client useTasks.ts
create table if not exists public.tasks (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text not null check (category in ('Work', 'Personal', 'Health', 'Study', 'Finance')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  due_date text,
  completed boolean not null default false,
  created_at bigint not null default (extract(epoch from now()) * 1000)::bigint
);

comment on table public.tasks is 'User tasks with category, priority, due date preset, and epoch-ms created_at';

-- Indexes for common queries in useTasks.ts
create index if not exists idx_tasks_user_created_at
  on public.tasks (user_id, created_at desc);

create index if not exists idx_tasks_user_category
  on public.tasks (user_id, category);

-- Enable RLS on tasks
alter table public.tasks enable row level security;

-- RLS Policies for tasks
drop policy if exists "Users can view their own tasks" on public.tasks;
create policy "Users can view their own tasks"
  on public.tasks
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own tasks" on public.tasks;
create policy "Users can insert their own tasks"
  on public.tasks
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own tasks" on public.tasks;
create policy "Users can update their own tasks"
  on public.tasks
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own tasks" on public.tasks;
create policy "Users can delete their own tasks"
  on public.tasks
  for delete
  using (auth.uid() = user_id);
