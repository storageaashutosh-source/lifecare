-- Reward ledger foundation. Apply after the core LIFECARE Supabase migration.
create table public.reward_events (
  id bigint generated always as identity primary key,
  user_id integer not null references public.users(id) on delete cascade,
  action_key text not null,
  points integer not null check (points > 0 and points <= 100),
  created_at timestamptz not null default now(),
  constraint reward_events_user_action_unique unique (user_id, action_key)
);

create index reward_events_user_id_idx on public.reward_events(user_id);
alter table public.reward_events enable row level security;
grant select on public.reward_events to authenticated;

create policy "Users can read their own reward events"
  on public.reward_events for select to authenticated
  using (exists (
    select 1 from public.users u
    where u.id = reward_events.user_id and u.supabase_uid = (select auth.uid())
  ));

-- No client insert/update/delete policy: points are awarded by the trusted API only.
