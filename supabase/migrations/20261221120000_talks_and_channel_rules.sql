-- Queue V2, "Not done yet" (21 Dec 2026): talks and pitches, and channel rules editable in the app.
-- Adds two tables and one optional column on posts. Nothing is changed or dropped.
-- Same pattern as the other tables: every row has an owner, row-level security lets a signed-in user see
-- and change only their own rows, anon gets nothing. Safe to run twice.

-- ---------------------------------------------------------------------------
-- talks: talks, pitches, workshops and juries
-- ---------------------------------------------------------------------------
create table if not exists public.talks (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null default '',
  kind        text not null default 'talk'
                check (kind in ('talk', 'pitch', 'workshop', 'jury')),
  event       text,
  status      text not null default 'idea'
                check (status in ('idea', 'pitched', 'confirmed', 'done', 'declined')),
  event_date  date,
  deadline    date,   -- when the pitch or application is due
  fee_note    text,
  link        text,
  notes       text,   -- markdown
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists talks_owner_idx on public.talks (owner);

drop trigger if exists talks_updated_at on public.talks;
create trigger talks_updated_at
  before update on public.talks
  for each row execute function public.set_updated_at();

-- A post can be about a talk. Independent of "made from" (a letter or a video).
-- Deleting a talk keeps its posts, unlinked.
alter table public.posts
  add column if not exists talk_id uuid references public.talks (id) on delete set null;
create index if not exists posts_talk_id_idx on public.posts (talk_id);

-- ---------------------------------------------------------------------------
-- channel_rules: rhythm per week, default time and best days, one row per channel
-- (the channels themselves, and which platforms belong to each, stay in src/data/channels.ts)
-- ---------------------------------------------------------------------------
create table if not exists public.channel_rules (
  id            uuid primary key default gen_random_uuid(),
  owner         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  channel       text not null check (channel in ('substack', 'tiktok', 'instagram', 'linkedin')),
  -- Posts a week, not counting the letter. Both empty = not decided: counted, never flagged.
  per_week_min  int check (per_week_min >= 0),
  per_week_max  int check (per_week_max >= 0),
  default_time  text not null default '09:00'
                  check (default_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  -- Weekdays that tend to do best: 1 = Monday … 7 = Sunday.
  best_days     int[] not null default '{}'
                  check (best_days <@ array[1, 2, 3, 4, 5, 6, 7]),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (owner, channel),
  constraint channel_rules_week_order check (per_week_min is null or per_week_max is null or per_week_min <= per_week_max)
);

create index if not exists channel_rules_owner_idx on public.channel_rules (owner);

drop trigger if exists channel_rules_updated_at on public.channel_rules;
create trigger channel_rules_updated_at
  before update on public.channel_rules
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row-level security and grants, as for the other tables
-- ---------------------------------------------------------------------------
alter table public.talks         enable row level security;
alter table public.channel_rules enable row level security;

revoke all on public.talks, public.channel_rules from anon;
grant select, insert, update, delete on public.talks, public.channel_rules to authenticated;
grant select, insert, update, delete on public.talks, public.channel_rules to service_role;

drop policy if exists "Owner can do everything with their talks" on public.talks;
create policy "Owner can do everything with their talks"
  on public.talks for all to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));

drop policy if exists "Owner can do everything with their channel rules" on public.channel_rules;
create policy "Owner can do everything with their channel rules"
  on public.channel_rules for all to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Seed the channel rules with the values that were in src/data/channels.ts.
-- Rules you've already got are left alone (on conflict do nothing).
-- ---------------------------------------------------------------------------
insert into public.channel_rules (owner, channel, per_week_min, per_week_max, default_time, best_days)
select u.id, r.channel, r.per_week_min, r.per_week_max, r.default_time, r.best_days
from auth.users u
cross join (values
  ('substack',  3,          4,          '09:00', '{}'::int[]),
  ('tiktok',    2,          3,          '19:00', '{2,3,6}'::int[]),
  ('instagram', null::int,  null::int,  '18:00', '{3}'::int[]),
  ('linkedin',  null::int,  null::int,  '16:00', '{3,5}'::int[])
) as r (channel, per_week_min, per_week_max, default_time, best_days)
on conflict (owner, channel) do nothing;
