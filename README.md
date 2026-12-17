# Queue

A private, single-user content tracker for the QUE Newsletter: letters, ideas, videos and the posts made from
them. What it does and why is in [SPEC.md](SPEC.md).

Built with Vite, React, TypeScript and Tailwind. Data lives in Supabase (Postgres with row-level security,
magic-link login). Hosted on Netlify.

## Run it locally

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the two values (see below).
3. `npm run dev` and open <http://localhost:5173>.

Other commands: `npm run build`, `npm run lint`, `npm run seed:generate` (rebuilds the sample data SQL),
`npm run import:dry` / `npm run import:sql` (the one-off Notion import, see
[scripts/notion-import/README.md](scripts/notion-import/README.md)).

## Environment variables

Both are needed locally (in `.env`) and on Netlify:

| Name | Where to find it in Supabase |
|---|---|
| `VITE_SUPABASE_URL` | Project Settings → Data API → Project URL (`https://<ref>.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Project Settings → API Keys → the **publishable** (anon) key |

Both end up in the browser, which is fine: row-level security means only the signed-in owner can read or
change anything. **Never** use the `service_role` / secret key anywhere in this app.

## Database

Set-up steps and the order to run the SQL files are in [supabase/README.md](supabase/README.md).

## Deploy to Netlify

`netlify.toml` already sets the build (`npm run build`, publish `dist`, Node 26) and the single-page redirect,
so refreshing `/letters` serves the app instead of a 404.

1. **GitHub**: create an empty **private** repository (no README, .gitignore or licence), then from this folder:
   ```
   git remote add origin https://github.com/<you>/queue-app.git
   git push -u origin main
   ```
2. **Netlify**: Add new project → Import an existing project → GitHub → pick the repo. Netlify reads the build
   settings from `netlify.toml`; leave them as they are.
3. Before the first deploy, under **Environment variables**, add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` with the same values as your `.env`. (They're read at build time, so if you add
   or change them later, trigger a new deploy: Deploys → Trigger deploy → Deploy site.)
4. Deploy. Note the site's address, e.g. `https://<name>.netlify.app` (you can rename it under
   Site configuration → Change site name).
5. **Supabase** → Authentication → URL Configuration:
   - **Site URL**: the Netlify address.
   - **Redirect URLs**: add `https://<name>.netlify.app/**` and keep `http://localhost:5173/**` for local work.

   Without this, the magic link would send you back to localhost.
6. Open the Netlify address on your phone, sign in with the magic link, and check a deep link refresh
   (e.g. `/letters`).

Every push to `main` redeploys automatically.
