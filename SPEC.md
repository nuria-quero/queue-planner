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


---

# V2: the plan for every channel (21 Dec 2026)

Queue stops being only a newsletter tracker. It is the one place that says what goes out on every channel:
what, where, when, how and why. Built for Nuria only. Claude does the planning with her in the "QUE Socials"
project; Queue holds the plan and shows it. It still never posts and never generates.

## Posts are the core
New columns on `posts` (migration `20261221100000_posts_plan.sql`, adds only):
- `post_time` text 'HH:MM': when, next to `post_date`.
- `kind`: project | talk | teaching | process | studio | news | thought. What a post is about when it doesn't
  come from a letter or video (work posts for @que.studio, LinkedIn on its own).
- `audience`: agencies | clients | organisers | consultancy | beginners. Who it's for.
- `goal` text: why, what the post should do.
- `how` text: format and steps to make it.
- `asset_link` text: Figma frame, cover or video file. `link` stays the live post.
- `draft` is shown as "Copy": the caption or text, ready to paste, with a copy button.
- One more platform: `ig_post` (single image).

## Channel rules (table `channel_rules`, edited on the Strategy tab)
Four channels: Substack (notes, plus the letter), TikTok, Instagram (reel, carousel, post), LinkedIn. Which
platforms belong to which channel stays in code (`src/data/channels.ts`); the rest is one row per channel in
`channel_rules` (migration `20261221120000_talks_and_channel_rules.sql`, adds only, seeded with the values
below): `per_week_min` and `per_week_max` (both empty = not decided, never flagged; one set = exactly that
many), `default_time` 'HH:MM', and `best_days` (1 = Monday … 7 = Sunday).
Seed: Substack 3–4 a week at 09:00; TikTok 2–3 at 19:00, best Tue, Wed, Sat; Instagram not decided, 18:00,
best Wed; LinkedIn not decided, 16:00, best Wed, Fri. Slots are starting points from general 2026 studies;
change them when there are real numbers.
The "Channels" section on the Strategy tab edits them (autosave). Home's week view and the default time
filled in when a post gets a date both read from the table. If the migration hasn't run, the app uses the
built-in values above and says so; if a channel's row is missing, the app adds it.

## Home
1. Post today: what goes out today in time order, with the why, the asset and a copy-text button. Up to five
   earlier posts that aren't marked as out.
2. This week's letter.
3. The week per channel: one row per channel, Monday to Sunday, counts against each channel's rhythm,
   free best days hatched. Steps week by week.
4. On the shelf and Next best move, as before.

## Active, backlog, posted
Nothing is hidden for good; views start on what's active.
- Posts: active = has a date, or is drafted or ready. Backlog = planned with no date. Posted = out.
- Ideas: starts on ideas in play; the strategy's top 10 and what's on hold or cut are one click away.
- Letters: starts without raw ideas; "With raw ideas" shows everything.

## Planning with Claude (`/plan`)
- Copy out: "Copy week" (Home and /plan) puts the week as text on the clipboard, to paste into the chat.
  Besides the letter and posts, it lists TALKS AND PITCHES: talks that are idea, pitched or confirmed, soonest
  first, each with the date that matters, kind, status, title, event and its 8-character id. A post about a
  talk shows "about talk: <title>".
- Paste in: a JSON block from Claude, checked and previewed before anything is saved.

```json
{ "posts": [ {
  "title": "Tokyo 2020: boarding passes", "platform": "ig_carousel",
  "date": "2027-01-12", "time": "18:00", "status": "planned",
  "type": "project", "audience": "clients", "why": "…", "how": "…",
  "hook": "…", "angle": "launch", "copy": "…", "asset": "https://…",
  "letter": "#12", "talk": "a1b2c3d4"
} ] }
```
`title` and `platform` are needed for a new post. An `id` (the 8 characters from "Copy week") updates that
post instead, with only the fields given. `letter` is an idea number or the letter's exact title. `talk` is
the talk's 8-character id or its exact title; it links the post to that talk, alongside any letter. A letter or
talk that isn't found is noted in the preview and left unlinked.

## Talks and pitches (`/talks`)
Table `talks` (same migration): `title`, `kind` (talk | pitch | workshop | jury), `event`, `status`
(idea | pitched | confirmed | done | declined), `event_date`, `deadline`, `fee_note`, `link`, `notes`.
- The Talks tab lists them grouped by status, in that order, with a quick-add (title plus kind). Each row
  shows the kind, the event, how many posts are about it, the date that matters (the deadline while it's an
  idea or pitched, the event date after that) and the status, changeable in place.
- A talk's page edits everything inline with autosave, like a post, and lists the posts about it.
- Posts can link to a talk ("About a talk", column `posts.talk_id`). This is separate from "Made from": a post
  can come from a letter and be about a talk. Deleting a talk keeps its posts, unlinked.

## Scheduled (migration `20261222100000_scheduled.sql`)
A "Scheduled" step (teal) just before the end on posts, letters and videos:
posts planned → drafted → ready → scheduled → posted; letters … drafted → scheduled → published;
videos … ready → scheduled → posted.
- Posts already have a date and time. Letters get `publish_time`; videos get `publish_date` and `publish_time`
  (all 'HH:MM', local time). Each detail page shows the date and time in Properties.
- Choosing Scheduled on a dated post with no time fills in the channel's default time; on a letter, the letter
  slot (08:30). Under the time, a line says when it turns to Posted / Published, or asks for a date.
- Once the date and time have passed, the app turns it to Posted / Published by itself: on load, every minute
  while open, and when the tab comes back into view. No time set: at the end of that day. No date: never.
  It only runs while the app is open somewhere; anything that went out meanwhile turns over the next time it is.
- The one-click "Move to" on videos skips Scheduled (it needs a date): Ready goes to Posted.

## Not done yet
Videos on the week view (they now have a date when scheduled, but aren't shown there yet).
