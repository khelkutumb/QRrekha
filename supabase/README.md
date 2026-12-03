# Qrivora Supabase backend

Project: `socialhelp` (`wymsoqrqptqdggcjrtlg`, Mumbai).

API base:
`https://wymsoqrqptqdggcjrtlg.supabase.co/functions/v1/qrivora-api`

## Endpoints

- `GET ?slug=<slug>`: return a published profile and active links.
- `POST { action: "create", slug, displayName, headline?, bio?, avatarUrl?, coverUrl?, theme?, links? }`: create a hosted profile. The response contains a 256-bit edit key exactly once.
- `POST { action: "update", slug, editKey, ... }`: update profile data and optionally replace the links array.
- `POST { action: "rotate-key", slug, editKey }`: rotate the edit key.
- `POST { action: "delete", slug, editKey }`: delete the profile.

No Supabase Auth account is required. The private edit key is hashed with SHA-256 before it is stored. The Edge Function uses the platform-provided service-role credential; it must never be included in frontend code.

## Data model

- `public.profiles`: public profile data; only published rows can be read by public roles.
- `public.profile_links`: HTTPS social/contact links; only active links on published profiles are readable.
- `public.profile_edit_keys`: private hashes, with no anon/authenticated grants.
- `public.api_rate_limits`: hashed caller keys and rate-limit counters, with no anon/authenticated grants.

All tables have RLS enabled. The service role is used only inside the Edge Function. The database does not store QR image files; the frontend generates QR codes client-side.

## Frontend configuration

Set the API endpoint in the Vite frontend as:

```env
VITE_QRIVORA_API_URL=https://wymsoqrqptqdggcjrtlg.supabase.co/functions/v1/qrivora-api
```

Never add a service-role key or secret key to a `VITE_*` variable.
