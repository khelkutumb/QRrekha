alter table public.profiles
  drop constraint if exists profiles_owner_id_fkey;

alter table public.profiles
  add constraint profiles_owner_id_fkey
  foreign key (owner_id) references auth.users(id) on delete cascade;
