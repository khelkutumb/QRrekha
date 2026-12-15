const SITEMAP = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n  <url><loc>https://qrrekha.pages.dev/</loc></url>\n  <url><loc>https://qrrekha.pages.dev/create-qr/</loc></url>\n  <url><loc>https://qrrekha.pages.dev/upi-qr-code-generator/</loc></url>\n  <url><loc>https://qrrekha.pages.dev/business-social-qr-code/</loc></url>\n  <url><loc>https://qrrekha.pages.dev/qr-code-guide/</loc></url>\n  <url><loc>https://qrrekha.pages.dev/about/</loc></url>\n  <url><loc>https://qrrekha.pages.dev/help/</loc></url>\n  <url><loc>https://qrrekha.pages.dev/contact/</loc></url>\n  <url><loc>https://qrrekha.pages.dev/privacy/</loc></url>\n  <url><loc>https://qrrekha.pages.dev/terms/</loc></url>\n  <url><loc>https://qrrekha.pages.dev/disclaimer/</loc></url>\n  <url><loc>https://qrrekha.pages.dev/report/</loc></url>\n</urlset>\n";

export function onRequest({ request }) {
  const headers = new Headers({
    "Content-Type": "application/xml; charset=utf-8",
    "Cache-Control": "public, max-age=3600, s-maxage=3600",
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "all"
  });

  return new Response(request.method === "HEAD" ? null : SITEMAP, {
    status: 200,
    headers
  });
}
