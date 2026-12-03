-- Public Social QR data is served only through qrivora-api, which explicitly
-- selects safe profile fields and validates publication status. Do not expose
-- base tables directly through PostgREST.
revoke select on table public.profiles from anon, authenticated;
revoke select on table public.profile_links from anon, authenticated;
