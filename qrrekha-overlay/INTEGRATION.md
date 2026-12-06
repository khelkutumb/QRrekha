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

The frontend uses only the Supabase publishable key. Profile photo uploads request a five-minute, one-use token from the Edge Function, then upload to the `qrrekha-media` Worker. The Worker validates the origin, file size, image type and file signature, asks the Edge Function to atomically consume the token, and writes the image to the bound R2 bucket. Public image delivery is served from the Worker. The service-role key remains inside the Edge Function; Supabase stores only hashed, expiring upload tokens. Public profile reports are validated and rate-limited by the Edge Function and are stored in a table with no direct public or authenticated-user access. Social profile links must use public HTTPS destinations. The build installs pinned versions of `qrcode.react` and `@supabase/supabase-js`, and generates the public sitemap, robots.txt and site metadata.


## Advertising integration

Adsterra placements are implemented in `src/AdsterraAds.tsx` and mounted by the public information-page shell. The six banner sizes and the Native Banner are assigned one per selected information page; the Popunder and Social Bar scripts load only on those public information pages. The Smartlink is displayed as an explicitly labelled sponsored link.

Ad placements are intentionally excluded from the QR generator, hosted-profile creation, public profile, sign-in, account and dashboard flows. The Privacy Policy discloses Adsterra's potential processing of technical and advertising-interaction data and states that QR payloads and private account/profile-management data are not intentionally included in advertising requests or URLs.
