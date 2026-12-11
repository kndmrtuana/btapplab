-- ============================================================================
-- Supabase PostgreSQL Schema for Vocab Garden (vocab-garden/)
-- Generated from vocab-garden/src/types/vocab.ts & vocab-garden/src/hooks/useVocab.ts
-- ============================================================================

-- 1. PROFILES TABLE
-- Shared user profile table linked 1:1 to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now())
);

comment on table public.profiles is 'User profiles synchronized with auth.users';

alter table public.profiles enable row level security;

drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- 2. VOCAB META TABLE (1:1 per user)
-- Stores garden progress, CEFR level, dewdrops, daily goal, and day streak
create table if not exists public.vocab_meta (
  user_id uuid primary key references auth.users(id) on delete cascade,
  user_level text not null default 'B1' check (user_level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  dewdrops integer not null default 45 check (dewdrops >= 0),
  daily_reviewed_count integer not null default 0 check (daily_reviewed_count >= 0),
  daily_goal integer not null default 10 check (daily_goal > 0),
  day_streak integer not null default 1 check (day_streak >= 0),
  last_active_date date not null default current_date,
  updated_at timestamptz not null default timezone('utc', now())
);

comment on table public.vocab_meta is 'Per-user garden stats, CEFR level, dewdrops, and daily streak';

alter table public.vocab_meta enable row level security;

drop policy if exists "Users can view their own vocab_meta" on public.vocab_meta;
create policy "Users can view their own vocab_meta"
  on public.vocab_meta for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own vocab_meta" on public.vocab_meta;
create policy "Users can insert their own vocab_meta"
  on public.vocab_meta for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own vocab_meta" on public.vocab_meta;
create policy "Users can update their own vocab_meta"
  on public.vocab_meta for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. VOCAB WORDS TABLE (1:N per user)
-- Composite PK (user_id, id) allows each user to seed initialWords (e.g. w-a1-1) without collisions
create table if not exists public.vocab_words (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  word text not null,
  phonetic text,
  part_of_speech text not null,
  meaning_tr text not null,
  level text not null check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  category text not null check (category in ('Daily', 'Business', 'Travel', 'Academic', 'Idioms', 'Custom')),
  examples jsonb not null default '[]'::jsonb,
  streak integer not null default 0 check (streak >= 0),
  is_known boolean not null default false,
  added_date date not null default current_date,
  last_reviewed_at bigint,
  is_custom boolean not null default false,
  cambridge_url text,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

comment on table public.vocab_words is 'User vocabulary cards with growth streak, CEFR level, and 2 bilingual examples';

create index if not exists idx_vocab_words_user_added_date
  on public.vocab_words (user_id, added_date desc);

create index if not exists idx_vocab_words_user_level_category
  on public.vocab_words (user_id, level, category);

create index if not exists idx_vocab_words_user_known
  on public.vocab_words (user_id, is_known);

alter table public.vocab_words enable row level security;

drop policy if exists "Users can view their own vocab_words" on public.vocab_words;
create policy "Users can view their own vocab_words"
  on public.vocab_words for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own vocab_words" on public.vocab_words;
create policy "Users can insert their own vocab_words"
  on public.vocab_words for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own vocab_words" on public.vocab_words;
create policy "Users can update their own vocab_words"
  on public.vocab_words for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own vocab_words" on public.vocab_words;
create policy "Users can delete their own vocab_words"
  on public.vocab_words for delete
  using (auth.uid() = user_id);

-- 4. QUIZ SESSIONS TABLE (1:N per user)
-- Records completed quiz runs, bonus dewdrops, and per-word outcomes
create table if not exists public.quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null default 'smart_level_known' check (mode in ('smart_level_known', 'known_only', 'level_only')),
  total_questions integer not null check (total_questions > 0),
  correct_count integer not null check (correct_count >= 0),
  bonus_dewdrops integer not null default 0 check (bonus_dewdrops >= 0),
  word_results jsonb not null default '[]'::jsonb,
  completed_at timestamptz not null default timezone('utc', now())
);

comment on table public.quiz_sessions is 'History of completed vocabulary quizzes and dewdrop rewards';

create index if not exists idx_quiz_sessions_user_completed_at
  on public.quiz_sessions (user_id, completed_at desc);

alter table public.quiz_sessions enable row level security;

drop policy if exists "Users can view their own quiz_sessions" on public.quiz_sessions;
create policy "Users can view their own quiz_sessions"
  on public.quiz_sessions for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own quiz_sessions" on public.quiz_sessions;
create policy "Users can insert their own quiz_sessions"
  on public.quiz_sessions for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own quiz_sessions" on public.quiz_sessions;
create policy "Users can delete their own quiz_sessions"
  on public.quiz_sessions for delete
  using (auth.uid() = user_id);

-- 5. AUTO-PROVISION TRIGGER FOR NEW USERS
-- Creates both public.profiles and public.vocab_meta rows when a user signs up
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

  insert into public.vocab_meta (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
