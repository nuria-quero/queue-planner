# QUE Content Platform: build spec (V1, for Claude Code)

Private tracker for the QUE Newsletter and everything made from it. Replaces the Notion setup. Layout reference: Otto (left sidebar, clean cards, one "next best move"). Target: build in January 2027.

## Principle
The letter is the only weekly commitment. Videos and shorts live in a "bank" with no deadlines. The app tracks and shows; it never nags, never posts, never generates. If it takes more than 10 minutes a week to keep up to date, it's too big.

## Content model
```
Letter (weekly, centre)
├── Posts: Notes (from the written piece), LinkedIn (optional)
Video (timeless bank, optional link to a letter)
└── Posts: TikTok / IG reels cut from the video, YouTube itself
```
Videos end with "read more in my Substack". They never depend on a letter's timing.

## Stack
- Vite + React + TypeScript, Tailwind. Inter throughout.
- Supabase (NEW project, separate from her other builds): Postgres + Auth.
- Netlify: deploy from a git repo, env vars for the Supabase URL and anon key.
- Auth: Supabase magic link, single user. Row Level Security: only the owner's user id can read or write anything. No public pages.

## Schema (Postgres)
All tables have `id uuid pk default gen_random_uuid()`, `owner uuid default auth.uid()`, `created_at`, `updated_at`.

**letters**
- title text, idea_no int
- stage text: idea | next_up | drafted | published (default idea)
- format text: video_essay | essay | guide | making_post
- pillar text: thinking | making | sharing
- main_job text: attention | authority | conversion | all_three
- first_win text
- publish_date date
- substack_url text
- script_notes text (markdown): the letter's Notes. talking_points, small_sections and what_happened still exist but are no longer used; migration 20261218090000 merged them into script_notes under their old headings.

**videos**
- topic text, status text: idea | shot | edited | ready | posted (default idea)
- letter_id uuid null references letters
- youtube_url text, talking_points text, notes text

**posts**
- title text, platform text: substack_letter | youtube | tiktok | ig_reel | note | linkedin | ig_carousel
- status text: planned | drafted | ready | posted (default planned)
- post_date date, hook text, angle text: launch | callback | test | reply, link text, draft text (markdown)
- letter_id uuid null, video_id uuid null (at most one set)

Dropped from Notion: Territory. Kept: Main job, Pillar, First win, Idea #, Hook, Angle.

## Screens (left sidebar, 5 tabs)
1. **Home**
   - "This week": the letter due Friday (stage, first win) and its notes still to plan.
   - "On the shelf": counts of videos ready, posts ready, nothing posted lately (a gentle count, never "overdue").
   - One "Next best move" card (simple rules: no letter drafted this week → write it; else a ready post to publish; else a video to shoot).
2. **Letters**: table and board (by stage). Letter page: properties on the right, one markdown section called Notes, then posts from this letter and videos on this topic at the bottom.
3. **Ideas**: letters in stage idea / next_up, shown as cards with pillar and first win. Quick-add for a raw idea. Promote to next_up in one click.
4. **Videos**: the bank as a shelf grouped by status. Video page: topic, talking points, linked letter (optional), shorts planned from it (creates posts).
5. **Posts**: list and calendar, filter by platform and status. Quick status change inline.

## Editing (build in step 8, once Supabase is connected)
Every page is editable. No save buttons anywhere.
- **Properties inline:** on letter, video and post pages, every property (stage/status, pillar, format, main job, dates, links, first win, idea #, hook, angle, linked letter, etc.) is changed in place, right where it's shown.
- **Markdown sections:** Notes (letters) and talking points, notes (videos) are editable text areas that autosave as she types.
- **Saved indicator:** a small, quiet "Saving…" / "Saved" indicator replaces the save button.
- **From cards and boards:** stage/status can also be changed straight from cards and boards, not only on the page.
- **Delete:** letters, videos and posts can be deleted, always behind a confirmation.

## Design
Otto-inspired: warm light-grey background with a faint dot grid, white rounded cards, black primary buttons, small coloured status chips, generous spacing. Left sidebar with the lowercase "queue" wordmark on top and her name at the bottom. Mobile: sidebar collapses to a bottom bar. No dark mode in V1.

## Notion import (one-off script)
- Source: Notion Letters and Posts databases under "QUE Newsletter HQ". Needs a Notion integration token shared with that page (ask Nuria), run locally.
- Map Letters properties 1:1 (drop Territory). Old stages Talking points / Recorded / Edited map to drafted; Published stays published.
- Page bodies convert to markdown into talking_points / script_notes / small_sections / what_happened by their headings. (Since merged into Notes by migration 20261218090000; run it after the import.)
- Posts import with platform, status, date, hook, angle, link, and keep the letter relation.
- Idempotent (store the Notion page id in a `notion_id` column), dry-run mode first.
- After the import she stops using Notion.

## Out of scope for V1
Creator-style import, AI generation inside the app (her Claude skills already do this), analytics, auto-posting, trial reels, B-roll sorting, multi-user, public pages.

## Phase 2 ideas
Creator styles, LinkedIn and carousel generators, a monthly "what landed" note, generation inside the app, Notion-style templates for a new letter.

## Done when
- She can add a letter, move it through stages, and see it on Home.
- She can log a video as shot, edited, ready, posted, with or without a letter.
- She can plan shorts and notes from a letter or video and tick them off.
- Her Notion letters and posts are imported and match.
- It's live on Netlify behind login, and works on her phone.
