Hosted profile routes are wired into the Vite entry point by `scripts/integrate-hosted-profiles.cjs`.

Routes:
- `/p/:slug` — public Social QR profile.
- `/hosted` — authenticated Social QR creation flow.
- `/login` and `/signup` — Supabase Auth screens.
- `/forgot-password` and `/reset-password` — account recovery.
- `/account` — signed-in user's Social QR dashboard.
- `/edit-profile?slug=:slug` — account-owned profile editor.

Normal QR generation remains in the original app and does not require an account. Social QR profiles are tied to the signed-in Supabase Auth user through `profiles.owner_id`; public profile pages remain readable without sign-in.

The frontend uses only the Supabase publishable key. The service-role key remains inside the Edge Function. The build installs pinned versions of `qrcode.react` and `@supabase/supabase-js`.
