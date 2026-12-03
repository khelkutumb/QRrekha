# Qrivora

Qrivora combines a person's social profiles into one public landing page and creates one QR code that opens that page.

## Product behaviour

- The downloadable profile builder runs in the browser with no account or login.
- The standalone HTML file must be hosted at a public HTTPS URL before its QR code can be relied on by other people.
- Hosted profiles are optional. When the Qrivora Supabase service is provisioned, they use a public URL and a private random edit key instead of passwords or registration.
- QR images are generated in the browser as PNG or SVG.

## Stack

React, TypeScript, Vite, Tailwind CSS, Cloudflare Pages, and Supabase Postgres/Edge Functions for optional hosted profiles.

## Import the source package

The project source archive is supplied with the project handoff. Extract its contents so `package.json`, `index.html`, `src/`, `public/` and `supabase/` are at the repository root. Cloudflare Pages is configured to run:

```bash
npm install --no-audit --no-fund
npm run build
```

## Infrastructure

- Cloudflare Pages: `qrivora.pages.dev`
- Dedicated repository: `khelkutumb/Qrivora`
- Supabase: separate Qrivora project pending organization selection
- R2 is intentionally not provisioned because profile data is small and avatars are external image URLs.

See the source package's `README.md` for development, database migration, security, SEO and pre-launch instructions.
