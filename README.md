# Qrrekha

Qrrekha creates a clean, mobile-friendly social profile page and a QR code that opens it.

## Product modes

- **Downloadable profile:** create a self-contained profile page in the browser and export it as HTML. Host that file at a public HTTPS URL, then create a QR code for that URL. The destination must remain hosted for the QR code to work.
- **Hosted profile:** create a permanent Qrrekha profile URL without email, password, login or registration. A cryptographically random private edit key is issued once; only its SHA-256 hash is stored by the backend.

## Infrastructure

- **Frontend:** React + TypeScript + Vite + Tailwind
- **GitHub:** https://github.com/khelkutumb/QRrekha
- **Cloudflare Pages:** https://qrrekha.pages.dev
- **Backend:** Qrrekha Supabase backend (Mumbai region), project ref `wymsoqrqptqdggcjrtlg`
- **API:** `https://wymsoqrqptqdggcjrtlg.supabase.co/functions/v1/qrrekha-api`
- **Storage:** the active Edge Function uses the `qrrekha-avatars` bucket. The old `qrivora-avatars` bucket is an empty compatibility resource for the legacy API alias.

## Hosted profile API

- `GET ?slug=<slug>` — read a published public profile and its active links.
- `POST { action: "create", ... }` — create a profile; returns its edit key once.
- `POST { action: "update", slug, editKey, ... }` — update profile details, links, theme and publication state.
- `POST { action: "rotate-key", slug, editKey }` — rotate the private edit key.
- `POST { action: "delete", slug, editKey }` — delete the profile.

The frontend includes hosted profile routes: `/hosted` to create a profile, `/p/:slug` for its public page, and `/edit-profile` to manage it. It also generates a QR code for each hosted profile. The API validates profile slugs, limits text and link counts, accepts HTTPS URLs only, applies request rate limits, and temporarily locks edit access after repeated invalid keys. Public database roles can only read published profiles and active links. Edit-key hashes and rate-limit counters are service-role-only.

The Edge Function uses the platform-provided `SUPABASE_SERVICE_ROLE_KEY`; it must never be copied into frontend environment variables or committed to Git.

## Source archive

The original React + TypeScript + Vite + Tailwind source is split into base64 chunks named `qrivora-source.part-00` through `qrivora-source.part-13`. These are retained as legacy build-artifact filenames; they are not the product or repository name.

Extract it and run locally:

```bash
cat qrivora-source.part-* | base64 -d | tar -xz
cd qrivora
npm install
cp .env.example .env.local
npm run dev
```

The Cloudflare Pages project extracts the same archive with Node.js 22 before running the Vite production bundler.

## Database migrations

The applied Qrrekha migrations are stored under `supabase/migrations`. Historical migration filenames retain their original names to preserve migration history. The active hosted API is deployed as `qrrekha-api`.

## Production deployment

Production site: https://qrrekha.pages.dev  
Current backend endpoint: `qrrekha-api`. The legacy `qrivora-api` endpoint remains active temporarily as a compatibility alias; do not use it for new deployments.
