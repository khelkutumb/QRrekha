-- Qrivora schema replacing the empty Socialhelp application schema.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

drop table if exists public.calendar_items cascade;
drop table if exists public.content_templates cascade;
drop table if exists public.generated_content cascade;
drop table if exists public.usage_events cascade;
drop table if exists public.workspaces cascade;
drop table if exists public.profiles cascade;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  display_name text not null,
  headline text not null default '',
  bio text not null default '',
  avatar_url text,
  cover_url text,
  theme jsonb not null default '{"mode":"light","accent":"#171717","background":"#ffffff","surface":"#f5f5f5","text":"#171717"}'::jsonb,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_slug_format check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$'),
  constraint profiles_display_name_length check (char_length(display_name) between 1 and 80),
  constraint profiles_headline_length check (char_length(headline) <= 120),
  constraint profiles_bio_length check (char_length(bio) <= 1000),
  constraint profiles_theme_object check (jsonb_typeof(theme) = 'object')
);

create table public.profile_links (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  platform text not null,
  label text not null,
  url text not null,
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint profile_links_platform_length check (char_length(platform) between 1 and 40),
  constraint profile_links_label_length check (char_length(label) between 1 and 60),
  constraint profile_links_https check (url ~* '^https://[^[:space:]]+$'),
  constraint profile_links_position check (position between 0 and 100)
);
create index profile_links_profile_position_idx on public.profile_links(profile_id, position, created_at);

create table private.profile_edit_keys (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  key_hash text not null,
  failed_attempts integer not null default 0,
  locked_until timestamptz,
  created_at timestamptz not null default now(),
  rotated_at timestamptz not null default now(),
  constraint profile_edit_keys_hash_format check (key_hash ~ '^[a-f0-9]{64}$'),
  constraint profile_edit_keys_attempts check (failed_attempts between 0 and 20)
);

alter table public.profiles enable row level security;
alter table public.profile_links enable row level security;
alter table private.profile_edit_keys enable row level security;
create policy "Published profiles are publicly readable" on public.profiles for select to anon, authenticated using (is_published = true);
create policy "Links of published profiles are publicly readable" on public.profile_links for select to anon, authenticated using (
  is_active = true and exists (select 1 from public.profiles p where p.id = profile_links.profile_id and p.is_published = true)
);
revoke all on public.profiles from anon, authenticated;
revoke all on public.profile_links from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant select on public.profile_links to anon, authenticated;
revoke all on private.profile_edit_keys from public, anon, authenticated;
grant select, insert, update, delete on private.profile_edit_keys to service_role;
grant select, insert, update, delete on public.profiles, public.profile_links to service_role;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end; $$;
revoke all on function public.set_updated_at() from public, anon, authenticated;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
comment on table public.profiles is 'Public Qrivora profile pages. Private edit credentials are stored separately in the private schema.';
comment on table public.profile_links is 'Social and contact links displayed on a Qrivora public profile.';
comment on table private.profile_edit_keys is 'Hashed one-time-issued profile edit keys; never exposed through the public Data API.';
