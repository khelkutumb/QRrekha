# Build helper

Cloudflare Pages reconstructs the original frontend source archive before the Vite build. The archive currently has an entrypoint mismatch: `src/main.tsx` imports the app as a default export, while `src/App.tsx` exports the component by name. The Pages build runs `ensure-default-app-export.cjs` after extraction to add the compatible default export without changing the archived source chunks.
