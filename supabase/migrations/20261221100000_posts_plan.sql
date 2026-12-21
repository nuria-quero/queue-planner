-- Queue V2 (21 Dec 2026): posts become the plan for every channel, not only what's cut from a letter.
-- Each post can now say when (with a time), why (audience + goal), how (steps + asset link) and what kind
-- of post it is when it doesn't come from a letter or video. Adds columns only; nothing is changed or dropped.
alter table public.posts
  add column if not exists post_time  text,   -- 'HH:MM', local time
  add column if not exists kind       text,   -- what a standalone post is about
  add column if not exists audience   text,   -- who it's for
  add column if not exists goal       text,   -- why: what it should do
  add column if not exists how        text,   -- format and steps to make it (markdown)
  add column if not exists asset_link text;   -- Figma frame, cover or video file

alter table public.posts drop constraint if exists posts_post_time_check;
alter table public.posts
  add constraint posts_post_time_check check (post_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');

alter table public.posts drop constraint if exists posts_kind_check;
alter table public.posts
  add constraint posts_kind_check
  check (kind in ('project', 'talk', 'teaching', 'process', 'studio', 'news', 'thought'));

alter table public.posts drop constraint if exists posts_audience_check;
alter table public.posts
  add constraint posts_audience_check
  check (audience in ('agencies', 'clients', 'organisers', 'consultancy', 'beginners'));

-- One more platform: a single-image Instagram post.
alter table public.posts drop constraint if exists posts_platform_check;
alter table public.posts
  add constraint posts_platform_check
  check (platform in ('note', 'linkedin', 'tiktok', 'ig_reel', 'ig_carousel', 'ig_post'));
