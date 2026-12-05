# Qrrekha deployment notes

Cloudflare Pages project: `qrivora`  
Production URL: `https://qrivora.pages.dev`  
Repository: `khelkutumb/Qrivora`

The Pages build reconstructs the React app archive from `qrivora-source.part-00` through `qrivora-source.part-13`, extracts it into `qrivora/`, and runs the Vite production build.

For the hosted-profile feature, configure the Vite app with:

```env
VITE_QRIVORA_API_URL=https://wymsoqrqptqdggcjrtlg.supabase.co/functions/v1/qrivora-api
```

Do not place any Supabase service-role or secret key in a Vite variable.

The Supabase Edge Function is deployed separately at `/functions/v1/qrivora-api`. The Pages frontend can be deployed independently of the database function.
