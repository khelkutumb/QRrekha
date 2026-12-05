create table if not exists public.qrrekha_upload_tokens (
  id uuid primary key default gen_random_uuid(),
  path text not null unique check (path ~ '^social/[0-9a-f-]{36}[.](jpg|png|webp)$'),
  token_hash text not null check (token_hash ~ '^[a-f0-9]{64}$'),
  content_type text not null check (content_type = any (array['image/jpeg','image/png','image/webp'])),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists qrrekha_upload_tokens_expires_at_idx
  on public.qrrekha_upload_tokens (expires_at);

alter table public.qrrekha_upload_tokens enable row level security;
revoke all on table public.qrrekha_upload_tokens from public, anon, authenticated;
grant all on table public.qrrekha_upload_tokens to service_role;
