-- Reward ledger foundation. Apply after the core LIFECARE Supabase migration.
create table if not exists public.reward_events (
  id bigint generated always as identity primary key,
  user_id bigint not null references public.users(id) on delete cascade,
  action_key text not null,
  points integer not null check (points > 0 and points <= 100),
  created_at timestamptz not null default now(),
  constraint reward_events_user_action_unique unique (user_id, action_key)
);
alter table public.reward_events enable row level security;
create policy "Users can read their own reward events"
  on public.reward_events for select
  using (user_id = public.lifecare_user_id());
-- Writes are server-authoritative through the authenticated API; no client insert policy.
