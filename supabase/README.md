# Supabase setup (one-off)

1. Create a **new** Supabase project for Queue.
2. **SQL Editor**: run `migrations/20261217120000_init.sql`, then `migrations/20261217130000_grants.sql`, then `migrations/20261217140000_allow_blank_titles.sql` (run them in filename order).
3. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up". Leave the Email provider on.
4. **Authentication → URL Configuration**: Site URL `http://localhost:5173`; add `http://localhost:5173/**` to Redirect URLs. (After deploying, set the Site URL to the Netlify address and add it to Redirect URLs too: see the Deploy section of the main README.)
5. **Authentication → Users → Add user → Create new user**: your email, any long password (never used), "Auto Confirm User" on.
6. **SQL Editor**: run `seed.sql` (sample data). Later, `clear-sample-data.sql` removes exactly those rows.
7. Copy `.env.example` to `.env` with the project URL and the anon (publishable) key. Restart `npm run dev`.

`seed.sql` and `clear-sample-data.sql` are generated: `npm run seed:generate`.
