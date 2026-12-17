-- Allow a blank title/topic while it's being written (e.g. "New letter" starts blank,
-- and clearing a title to retype it must still save). Still never null.
-- The app shows "Untitled" for blank ones.
alter table public.letters drop constraint if exists letters_title_check;
alter table public.letters alter column title set default '';
alter table public.videos  drop constraint if exists videos_topic_check;
alter table public.videos  alter column topic set default '';
alter table public.posts   drop constraint if exists posts_title_check;
alter table public.posts   alter column title set default '';
