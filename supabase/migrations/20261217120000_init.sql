-- Queue: initial schema (SPEC.md + decisions of 2026-12-17).
-- Single user. Every row has an owner; row-level security lets a signed-in user
-- see and change only their own rows, and the anon role gets nothing at all.
-- Sign-ups are disabled in Supabase Auth, so the only user is Nuria.

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- letters
-- ---------------------------------------------------------------------------
create table public.letters (
  id             uuid primary key default gen_random_uuid(),
  owner          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title          text not null check (length(trim(title)) > 0),
  idea_no        int,
  stage          text not null default 'idea'
                   check (stage in ('idea', 'next_up', 'drafted', 'published')),
  format         text check (format in ('video_essay', 'essay', 'guide', 'making_post')),
  pillar         text check (pillar in ('thinking', 'making', 'sharing')),
  main_job       text check (main_job in ('attention', 'authority', 'conversion', 'all_three')),
  first_win      text,
  publish_date   date,
  substack_url   text,
  talking_points text,
  script_notes   text,
  small_sections text,
  what_happened  text,
  notion_id      text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (owner, notion_id)
);

create index letters_owner_idx on public.letters (owner);
create index letters_publish_date_idx on public.letters (publish_date);

create trigger letters_updated_at
  before update on public.letters
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- videos
-- ---------------------------------------------------------------------------
create table public.videos (
  id             uuid primary key default gen_random_uuid(),
  owner          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  topic          text not null check (length(trim(topic)) > 0),
  status         text not null default 'idea'
                   check (status in ('idea', 'shot', 'edited', 'ready', 'posted')),
  letter_id      uuid references public.letters (id) on delete set null,
  youtube_url    text,
  talking_points text,
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index videos_owner_idx on public.videos (owner);
create index videos_letter_id_idx on public.videos (letter_id);

create trigger videos_updated_at
  before update on public.videos
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- posts
-- substack_letter and youtube are deliberately not platforms: letters and
-- videos hold their own publish date and link.
-- ---------------------------------------------------------------------------
create table public.posts (
  id         uuid primary key default gen_random_uuid(),
  owner      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title      text not null check (length(trim(title)) > 0),
  platform   text not null
               check (platform in ('note', 'linkedin', 'tiktok', 'ig_reel', 'ig_carousel')),
  status     text not null default 'planned'
               check (status in ('planned', 'drafted', 'ready', 'posted')),
  post_date  date,
  hook       text,
  angle      text check (angle in ('launch', 'callback', 'test', 'reply')),
  link       text,
  draft      text,
  -- Deleting a letter or video keeps its posts, unlinked.
  letter_id  uuid references public.letters (id) on delete set null,
  video_id   uuid references public.videos (id) on delete set null,
  notion_id  text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner, notion_id),
  -- A post is made from a letter OR a video (or neither), never both.
  constraint posts_one_source check (num_nonnulls(letter_id, video_id) <= 1)
);

create index posts_owner_idx on public.posts (owner);
create index posts_letter_id_idx on public.posts (letter_id);
create index posts_video_id_idx on public.posts (video_id);
create index posts_post_date_idx on public.posts (post_date);

create trigger posts_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row-level security: owner only. Nothing for anon.
-- ---------------------------------------------------------------------------
alter table public.letters enable row level security;
alter table public.videos  enable row level security;
alter table public.posts   enable row level security;

revoke all on public.letters, public.videos, public.posts from anon;

create policy "Owner can do everything with their letters"
  on public.letters for all to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));

create policy "Owner can do everything with their videos"
  on public.videos for all to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));

create policy "Owner can do everything with their posts"
  on public.posts for all to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()));
