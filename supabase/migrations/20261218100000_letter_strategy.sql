-- Strategy info on letters, from the editorial strategy (16 Dec 2026): the 30 ideas plus the January plan.
-- All optional. Filled by scripts/strategy (an UPDATE-only SQL file), then editable on the letter page
-- in the "From the strategy" card. Adds columns only; nothing is changed or dropped.
alter table public.letters
  add column if not exists premise_angle      text,
  add column if not exists why_readers_care   text,
  add column if not exists builds             text,
  add column if not exists suggested_format   text,
  add column if not exists strategy_territory text,
  add column if not exists strategy_ref       int,   -- the idea's number in the strategy (1–30)
  add column if not exists strategy_rank      int,   -- position in the strategy's top 10
  add column if not exists strategy_score     int,   -- total score, out of 35
  add column if not exists strategy_why_here  text,
  add column if not exists strategy_status    text,  -- 'hold' or 'cut'; empty = neither
  add column if not exists strategy_note      text,
  add column if not exists conversion_hook    text,
  add column if not exists notes_plan         text;

alter table public.letters drop constraint if exists letters_strategy_status_check;
alter table public.letters
  add constraint letters_strategy_status_check check (strategy_status in ('cut', 'hold'));
