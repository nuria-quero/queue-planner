# Supabase setup (one-off)

1. Create a **new** Supabase project for Queue.
2. **SQL Editor**: run `migrations/20261217120000_init.sql`, then `migrations/20261217130000_grants.sql`, then `migrations/20261217140000_allow_blank_titles.sql` (run them in filename order).
3. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up". Leave the Email provider on.
4. **Authentication → URL Configuration**: Site URL `http://localhost:5173`; add `http://localhost:5173/**` to Redirect URLs. (After deploying, set the Site URL to the Netlify address and add it to Redirect URLs too: see the Deploy section of the main README.)
5. **Authentication → Users → Add user → Create new user**: your email, any long password (never used), "Auto Confirm User" on.
6. **SQL Editor**: run `seed.sql` (sample data). Later, `clear-sample-data.sql` removes exactly those rows.
7. Copy `.env.example` to `.env` with the project URL and the anon (publishable) key. Restart `npm run dev`.

`seed.sql` and `clear-sample-data.sql` are generated: `npm run seed:generate`.

## Later migrations

Run any newer file in `migrations/` in the SQL Editor, in filename order, before deploying the code that needs it:

- `20261218090000_merge_letter_notes.sql`, `20261218100000_letter_strategy.sql`
- `20261221100000_posts_plan.sql` (V2: time, type, audience, why, how and asset link on posts, plus the `ig_post` platform). Adds columns only.
- `20261221120000_talks_and_channel_rules.sql` (V2: the `talks` table, `posts.talk_id`, and the `channel_rules` table seeded with the current rhythm, times and best days). Adds only; safe to run twice.
- `20261222100000_scheduled.sql` (the "Scheduled" status on posts, letters and videos, `letters.publish_time`, `videos.publish_date` and `videos.publish_time`). Widens three status checks and adds columns; safe to run twice.
