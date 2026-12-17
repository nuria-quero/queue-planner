# Notion import

Copies the **Letters** and **Posts** databases from "QUE Newsletter HQ" into Queue, once.
Nothing else in Notion is read (not the ideas backlog doc). The script only reads Notion and never writes to
Supabase: it produces `out/import.sql`, which you read and then paste into the Supabase SQL editor.

## 1. Get a read-only Notion token (once)

1. Go to <https://www.notion.so/profile/integrations> → **New integration**.
2. Name it `Queue import`, pick your workspace, type **Internal**. Save.
3. Under **Capabilities** tick only **Read content**. Untick update and insert content, and choose
   **No user information**. Save.
4. Copy the **Internal integration secret** (starts with `ntn_`).
5. In the project folder, copy `.env.import.example` to `.env.import` and paste it after `NOTION_TOKEN=`.
   `.env.import` is git-ignored.
6. In Notion, open **QUE Newsletter HQ** → `•••` (top right) → **Connections** → add `Queue import`.
   The Letters and Posts databases inside it are included.

When the import is done you can delete the integration in the same settings page.

## 2. Dry run

```
npm run import:dry
```

Reads Notion, saves a snapshot in `.cache/notion.json`, and prints what it would import: counts, every letter
with its stage, pillar, publish date and number of posts, the posts, any videos it would create, the
Substack-letter posts folded into letters, and everything it couldn't map or split. The same report is saved
in `out/dry-run.txt`, and every letter's split sections in full in `out/dry-run-sections.md`.

`npm run import:dry -- --cached` prints the report again from the snapshot without reading Notion.

## 3. Generate the SQL

```
npm run import:sql
```

Writes `out/import.sql` from the **same snapshot** you reviewed (it doesn't read Notion again). If you've changed
Notion since, run the dry run again first.

## 4. Run it in Supabase, in this order

1. All three migrations in `supabase/migrations/` (the third, `…_allow_blank_titles.sql`, is needed too).
2. `supabase/clear-sample-data.sql`: removes the sample rows from seed.sql (and only those).
3. `scripts/notion-import/out/import.sql`.

The import only inserts. It's one block: if anything fails, nothing is added. Running it again skips pages that
were already imported, so it never duplicates and never overwrites edits you've made in Queue.

## How Notion maps to Queue

- **Letters**: Letter → title, Idea # → idea_no, Format, Pillar, Main job, First win, Publish date, Substack link.
  Territory is dropped. Stage: Talking points, Recorded and Edited become **Drafted**.
- **Letter page body** is split at its headings: Talking points, Script and notes, Small sections, What happened.
  Anything else (text above the first heading, "Cuts and Notes", any other heading) goes into Script and notes
  under its heading, so nothing is lost. Untouched template prompts ("On my desk:", "Views, subscribers from
  Notes…") are left out.
- **Posts**: Note, LinkedIn and TikTok posts become posts, linked to their letter; the page body becomes the draft.
- **Substack letter** posts aren't imported as posts: their date and link fill the letter's publish date and
  Substack link when those are empty (differences are reported).
- **YouTube** posts aren't imported as posts: each becomes a video linked to its letter, with its link.
  Videos have no date, so the post date goes into the video's notes. A letter's own YouTube link does the same.
- Every letter and post keeps its Notion page id (`notion_id`).
