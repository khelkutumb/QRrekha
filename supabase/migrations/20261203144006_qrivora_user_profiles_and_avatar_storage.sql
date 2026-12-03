create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  full_name text not null default '',
  bio text not null default '',
  avatar_url text,
  website text,
  location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint user_profiles_username_format check (username ~ '^[a-z0-9](?:[a-z0-9_-]{1,28}[a-z0-9])?$'),
  constraint user_profiles_full_name_length check (char_length(full_name) between 1 and 80),
  constraint user_profiles_bio_length check (char_length(bio) <= 500),
  constraint user_profiles_website_https check (website is null or website ~* '^https://[^[:space:]]+$'),
  constraint user_profiles_location_length check (location is null or char_length(location) <= 100)
);
alter table public.user_profiles enable row level security;
drop policy if exists "Public can view user profiles" on public.user_profiles;
create policy "Public can view user profiles" on public.user_profiles for select to anon, authenticated using (true);
drop policy if exists "Users can create their own account profile" on public.user_profiles;
create policy "Users can create their own account profile" on public.user_profiles for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can update their own account profile" on public.user_profiles;
create policy "Users can update their own account profile" on public.user_profiles for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke delete on public.user_profiles from anon, authenticated;
grant select on public.user_profiles to anon, authenticated;
grant insert, update on public.user_profiles to authenticated;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('qrivora-avatars','qrivora-avatars',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Qrivora avatars are publicly readable" on storage.objects;
create policy "Qrivora avatars are publicly readable" on storage.objects for select to anon,authenticated using (bucket_id='qrivora-avatars');
drop policy if exists "Users upload own Qrivora avatars" on storage.objects;
create policy "Users upload own Qrivora avatars" on storage.objects for insert to authenticated with check (bucket_id='qrivora-avatars' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "Users update own Qrivora avatars" on storage.objects;
create policy "Users update own Qrivora avatars" on storage.objects for update to authenticated using (bucket_id='qrivora-avatars' and (storage.foldername(name))[1]=(select auth.uid()::text)) with check (bucket_id='qrivora-avatars' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "Users delete own Qrivora avatars" on storage.objects;
create policy "Users delete own Qrivora avatars" on storage.objects for delete to authenticated using (bucket_id='qrivora-avatars' and (storage.foldername(name))[1]=(select auth.uid()::text));
