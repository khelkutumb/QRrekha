alter table public.profiles
  add column if not exists owner_id uuid references auth.users(id) on delete set null;

create index if not exists profiles_owner_id_created_at_idx
  on public.profiles(owner_id, created_at desc)
  where owner_id is not null;

drop policy if exists "Owners can read their own profiles" on public.profiles;
create policy "Owners can read their own profiles"
  on public.profiles for select to authenticated
  using (owner_id = (select auth.uid()));

comment on column public.profiles.owner_id is
  'Supabase Auth account that owns and manages this social profile. Null is reserved for legacy key-managed profiles.';
