-- The letter page now has one text section, "Notes", stored in letters.script_notes.
-- This moves any text in talking_points, small_sections and what_happened into it, each under its old
-- heading, in the order the page used to show them:
--   ## Talking points / ## Script and notes / ## Small sections / ## What happened
-- then empties those three columns. The columns themselves stay (nothing is dropped).
--
-- Only letters with text in one of the three other sections are touched. A letter whose only text was
-- already in script_notes keeps it exactly as it is, with no heading added.
-- Safe to run more than once, and before or after the Notion import: once a letter's text is merged,
-- the three columns are empty and the letter is skipped next time.
update public.letters
set
  script_notes = concat_ws(
    E'\n\n',
    case when nullif(btrim(talking_points, E' \n\r\t'), '') is not null then E'## Talking points\n\n' || btrim(talking_points, E' \n\r\t') end,
    case when nullif(btrim(script_notes, E' \n\r\t'), '') is not null then E'## Script and notes\n\n' || btrim(script_notes, E' \n\r\t') end,
    case when nullif(btrim(small_sections, E' \n\r\t'), '') is not null then E'## Small sections\n\n' || btrim(small_sections, E' \n\r\t') end,
    case when nullif(btrim(what_happened, E' \n\r\t'), '') is not null then E'## What happened\n\n' || btrim(what_happened, E' \n\r\t') end
  ),
  talking_points = null,
  small_sections = null,
  what_happened = null
where nullif(btrim(talking_points, E' \n\r\t'), '') is not null
   or nullif(btrim(small_sections, E' \n\r\t'), '') is not null
   or nullif(btrim(what_happened, E' \n\r\t'), '') is not null;

comment on column public.letters.script_notes is
  'Notes: the letter page''s one text section (markdown). talking_points, small_sections and what_happened are no longer used.';
