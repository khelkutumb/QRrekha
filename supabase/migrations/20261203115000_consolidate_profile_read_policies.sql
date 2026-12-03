drop policy if exists "Owners can read their own profiles" on public.profiles;
drop policy if exists "Published profiles are publicly readable" on public.profiles;

create policy "Public can read published profiles"
  on public.profiles for select to anon
  using (is_published = true);

create policy "Users can read published or own profiles"
  on public.profiles for select to authenticated
  using (is_published = true or owner_id = (select auth.uid()));
