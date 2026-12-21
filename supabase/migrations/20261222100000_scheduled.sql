-- Scheduled (22 Dec 2026): a "Scheduled" step before Posted / Published on posts, letters and videos,
-- with the date and time it goes out. The app turns anything scheduled into Posted / Published once
-- that time has passed.
-- Widens three status checks (every existing value stays allowed) and adds three columns. Nothing is
-- dropped or rewritten. Safe to run twice.

-- Posts already have post_date and post_time.
alter table public.posts drop constraint if exists posts_status_check;
alter table public.posts
  add constraint posts_status_check check (status in ('planned', 'drafted', 'ready', 'scheduled', 'posted'));

-- Letters: publish_date already exists; add the time.
alter table public.letters drop constraint if exists letters_stage_check;
alter table public.letters
  add constraint letters_stage_check check (stage in ('idea', 'next_up', 'drafted', 'scheduled', 'published'));

alter table public.letters add column if not exists publish_time text;   -- 'HH:MM', local time
alter table public.letters drop constraint if exists letters_publish_time_check;
alter table public.letters
  add constraint letters_publish_time_check check (publish_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');

-- Videos: no date yet; add date and time.
alter table public.videos drop constraint if exists videos_status_check;
alter table public.videos
  add constraint videos_status_check check (status in ('idea', 'shot', 'edited', 'ready', 'scheduled', 'posted'));

alter table public.videos add column if not exists publish_date date;
alter table public.videos add column if not exists publish_time text;    -- 'HH:MM', local time
alter table public.videos drop constraint if exists videos_publish_time_check;
alter table public.videos
  add constraint videos_publish_time_check check (publish_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');
