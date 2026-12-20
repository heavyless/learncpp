-- ============================================================================
-- easycompcode.com — Hardened PostgreSQL Schema for Supabase (Free Tier)
-- Supports: Google OAuth, GitHub OAuth, Discord OAuth, Email Magic Link
-- Security: Strict RLS (Row Level Security), payload size limits, type checks,
--           no anonymous access, safe delete cascade on auth.users.
-- ============================================================================
-- SETUP (2 MINUTES):
--   1. Create a free project at https://supabase.com
--   2. Open SQL Editor -> New Query -> paste this file -> Run
--   3. Open Authentication -> Providers: enable Google / GitHub / Discord
--   4. Copy Project URL and anon public key into config.js (or in site modal)
-- ============================================================================

create table if not exists public.user_progress (
  user_id         uuid primary key references auth.users(id) on delete cascade,
  display_name    text not null default '' check (char_length(display_name) <= 64),
  solved          jsonb not null default '[]'::jsonb
                    check (jsonb_typeof(solved) = 'array' and pg_column_size(solved) <= 65536),
  bookmarks       jsonb not null default '[]'::jsonb
                    check (jsonb_typeof(bookmarks) = 'array' and pg_column_size(bookmarks) <= 65536),
  user_notes      jsonb not null default '{}'::jsonb
                    check (jsonb_typeof(user_notes) = 'object' and pg_column_size(user_notes) <= 262144),
  roadmap         jsonb not null default '[]'::jsonb
                    check (jsonb_typeof(roadmap) = 'array' and pg_column_size(roadmap) <= 32768),
  courses_done    jsonb not null default '[]'::jsonb
                    check (jsonb_typeof(courses_done) = 'array' and pg_column_size(courses_done) <= 65536),
  external_solved jsonb not null default '[]'::jsonb
                    check (jsonb_typeof(external_solved) = 'array' and pg_column_size(external_solved) <= 65536),
  activity        jsonb not null default '{}'::jsonb
                    check (jsonb_typeof(activity) = 'object' and pg_column_size(activity) <= 65536),
  cards_known     jsonb not null default '[]'::jsonb
                    check (jsonb_typeof(cards_known) = 'array' and pg_column_size(cards_known) <= 32768),
  quiz_best       integer not null default 0 check (quiz_best >= 0 and quiz_best <= 1000),
  updated_at      timestamptz not null default now()
);

-- Keep updated_at honest server-side
create or replace function public.touch_user_progress_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at := now();
  new.user_id := auth.uid();
  return new;
end;
$$;

drop trigger if exists trg_user_progress_touch on public.user_progress;
create trigger trg_user_progress_touch
  before insert or update on public.user_progress
  for each row execute function public.touch_user_progress_updated_at();

-- Strict Row Level Security (RLS)
alter table public.user_progress enable row level security;
alter table public.user_progress force row level security;

-- Revoke public/anon table privileges completely
revoke all on public.user_progress from public;
revoke all on public.user_progress from anon;
grant select, insert, update, delete on public.user_progress to authenticated;

-- Granular per-operation policies bound strictly to auth.uid()
drop policy if exists "progress_select_own" on public.user_progress;
create policy "progress_select_own"
  on public.user_progress for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "progress_insert_own" on public.user_progress;
create policy "progress_insert_own"
  on public.user_progress for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "progress_update_own" on public.user_progress;
create policy "progress_update_own"
  on public.user_progress for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "progress_delete_own" on public.user_progress;
create policy "progress_delete_own"
  on public.user_progress for delete
  to authenticated
  using (auth.uid() = user_id);

-- Public read-only leaderboard view (exposes NO emails, notes, or private IDs)
create or replace view public.public_leaderboard
with (security_invoker = false)
as
  select
    case
      when char_length(trim(display_name)) > 0 then trim(display_name)
      else 'coder_' || left(md5(user_id::text), 6)
    end as handle,
    jsonb_array_length(solved) as solved_count,
    jsonb_array_length(courses_done) as lessons_count,
    quiz_best,
    updated_at
  from public.user_progress
  where jsonb_array_length(solved) > 0 or jsonb_array_length(courses_done) > 0
  order by solved_count desc, lessons_count desc, quiz_best desc
  limit 50;

revoke all on public.public_leaderboard from public;
grant select on public.public_leaderboard to anon, authenticated;
