# Frontend integration

Use the Qrrekha Edge Function API at `https://wymsoqrqptqdggcjrtlg.supabase.co/functions/v1/qrrekha-api`.

Configure the frontend with `VITE_QRREKHA_API_URL`; do not use the retired `VITE_QRIVORA_API_URL` setting.

The hosted profile creator should call `POST` with `action: "create"` and store the returned edit key securely on the user's device. It is displayed only once by the API. The profile page reads public data with `GET ?slug=<slug>`. The editor uses the key with `action: "update"`, `"rotate-key"` or `"delete"`.

The app must never request or bundle a service-role key. QR images should be generated client-side from either the hosted profile URL or the user's own hosted HTML profile URL.
