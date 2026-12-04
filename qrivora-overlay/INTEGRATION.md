Hosted profile routes are wired into the Vite entry point by `scripts/integrate-hosted-profiles.cjs`.

Routes:
- `/p/:slug` — public Social QR profile.
- `/about`, `/help`, `/report`, `/privacy`, `/terms` — public information, support and safety pages.
- `/hosted` — Social QR creation flow; no account is required. Guests receive a one-time private edit key, while signed-in users can manage profiles from their account.
- `/login` and `/signup` — Supabase Auth screens.
- `/forgot-password` and `/reset-password` — account recovery.
- `/account` — signed-in user's Social QR dashboard.
- `/edit-profile?slug=:slug` — profile editor protected by the signed-in owner session or the guest profile’s private edit key.

Normal QR generation remains separate and does not require an account. Social QR creation also works without login: guest profiles use a cryptographically random one-time edit key whose SHA-256 hash is stored server-side. Signed-in users may optionally create account-owned profiles through `profiles.owner_id`. Public profile pages remain readable without sign-in.

The frontend uses only the Supabase publishable key. Profile photo uploads use short-lived, one-file signed upload tokens issued by the Edge Function, so guest profile creation does not require an account. The service-role key remains inside the Edge Function. Public profile reports are validated and rate-limited by the Edge Function and are stored in a table with no direct public or authenticated-user access. Social profile links must use public HTTPS destinations. The build installs pinned versions of `qrcode.react` and `@supabase/supabase-js`, and generates the public sitemap, robots.txt and site metadata.
