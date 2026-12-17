-- Let signed-in users reach the tables at all. Row-level security (init migration)
-- still limits every row to its owner. Newer Supabase projects don't grant this
-- automatically for tables created in SQL, so it has to be explicit.
-- The anon role stays without any access.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.letters, public.videos, public.posts to authenticated;
-- For server-side scripts (the Notion import in step 10 runs with the service role).
grant select, insert, update, delete on public.letters, public.videos, public.posts to service_role;
