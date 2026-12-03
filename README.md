# Qrivora

Qrivora brings multiple social profiles onto one shareable landing page and creates one QR code that opens that page.

## No-login product flow

- Downloadable profile mode runs in the browser. Export the standalone HTML page, host it at a public HTTPS URL, then generate a QR for that URL.
- Optional hosted profile mode uses a public profile URL and a private edit key. No email, password, registration or Supabase Auth account is required.
- QR output is generated in the browser in PNG and SVG formats.

## Source package

The complete React + TypeScript + Vite + Tailwind source is included in [qrivora-source.tar.gz](./qrivora-source.tar.gz). Extract it to work with the normal source tree. The Pages build extracts this source bundle before running the Vite build.

## Local development

```bash
tar -xzf qrivora-source.tar.gz
cd qrivora
npm install
cp .env.example .env.local
npm run dev
```

Set `VITE_PROFILE_API_URL` after the separate Qrivora Supabase project and `profile-api` function are ready. The browser-only downloadable and QR generator tools work without that backend.

## Infrastructure

- Cloudflare Pages project: `qrivora`
- GitHub repository: `khelkutumb/Qrivora`
- Supabase is optional for downloadable mode and is used only for persistent hosted profiles.
- No R2 bucket is needed for the current feature set.

See `qrivora/README.md` in the source bundle for the database migration, security model, SEO and pre-launch checklist.
