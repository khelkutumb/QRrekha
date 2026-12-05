# Qrrekha deployment notes

Cloudflare Pages project: `qrrekha`  
Production URL: `https://qrrekha.pages.dev`  
Repository: `khelkutumb/QRrekha`

The Pages build reconstructs the React app archive from the `qrrekha-source.part-00` through `qrrekha-source.part-13` chunks, extracts it into the build workspace, and runs the Vite production build. The chunk filenames are historical build-artifact names, not the product name.

For the hosted-profile feature, configure the Vite app with:

```env
VITE_QRREKHA_API_URL=https://wymsoqrqptqdggcjrtlg.supabase.co/functions/v1/qrrekha-api
```

Do not place any Supabase service-role or secret key in a Vite variable.

The Supabase Edge Function is deployed separately at `/functions/v1/qrrekha-api`. The retired legacy endpoint is no longer used. All clients must call `qrrekha-api`. The Pages build also copies the Qrrekha overlay's public assets (including the current logo) into the app's public directory. The Pages frontend can be deployed independently of the database function.
