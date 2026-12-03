-- Make the edit-key table accessible only to trusted backend code and add atomic API rate limiting.
alter table private.profile_edit_keys set schema public;
alter table public.profile_edit_keys enable row level security;
revoke all on public.profile_edit_keys from public, anon, authenticated;
grant select, insert, update, delete on public.profile_edit_keys to service_role;

create table public.api_rate_limits (
  key_hash text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0,
  constraint api_rate_limits_hash_format check (key_hash ~ '^[a-f0-9]{64}$'),
  constraint api_rate_limits_count check (request_count >= 0)
);
alter table public.api_rate_limits enable row level security;
revoke all on public.api_rate_limits from public, anon, authenticated;
grant select, insert, update, delete on public.api_rate_limits to service_role;

create or replace function public.consume_rate_limit(p_key_hash text, p_limit integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare v_started timestamptz; v_count integer;
begin
  if p_key_hash !~ '^[a-f0-9]{64}$' or p_limit < 1 or p_window_seconds < 1 then return false; end if;
  insert into public.api_rate_limits(key_hash, window_started_at, request_count)
  values (p_key_hash, now(), 0) on conflict (key_hash) do nothing;
  select window_started_at, request_count into v_started, v_count
  from public.api_rate_limits where key_hash = p_key_hash for update;
  if now() >= v_started + make_interval(secs => p_window_seconds) then
    update public.api_rate_limits set window_started_at = now(), request_count = 1 where key_hash = p_key_hash;
    return true;
  end if;
  update public.api_rate_limits set request_count = request_count + 1
  where key_hash = p_key_hash returning request_count into v_count;
  return v_count <= p_limit;
end;
$$;
revoke all on function public.consume_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text, integer, integer) to service_role;
comment on table public.profile_edit_keys is 'Private profile edit-key hashes. No anon or authenticated grants; access only through trusted server-side code.';
comment on table public.api_rate_limits is 'Hashed caller keys and rolling request counters for public Qrivora endpoints.';
