# Qrivora

Qrivora combines public social profiles into one mobile-friendly landing page and QR code.

## No-login modes

- **Downloadable profile:** build and export a standalone HTML profile in the browser. Host it at a public HTTPS URL, then create a QR code pointing to that URL. The code works only while the destination remains hosted.
- **Hosted profile (optional):** use a permanent public profile URL and a private random edit key. No email, password, login or registration is required. The separate Supabase backend is optional and still needs to be provisioned before this mode can be enabled.

## Source archive

The complete React + TypeScript + Vite + Tailwind source is split into base64 chunks:
`qrivora-source.part-00` through `qrivora-source.part-13`.

Extract it and run locally:

```bash
cat qrivora-source.part-* | base64 -d | tar -xz
cd qrivora
npm install
cp .env.example .env.local
npm run dev
```

The Cloudflare Pages project extracts the same archive with Node.js 22's built-in Base64 decoder, then runs the Vite production bundler.

## Dedicated infrastructure

- GitHub: `khelkutumb/Qrivora`
- Cloudflare Pages: `qrivora.pages.dev`
- Supabase: optional, awaiting organization confirmation
- R2 is not required for the current design; profile pictures are referenced by URL and profile data is small.

Read `qrivora/README.md` inside the archive for implementation details, database migration, security model, SEO and launch checklist.
