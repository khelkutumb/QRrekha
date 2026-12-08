import { useEffect, useState } from "react";
import { submitProfileReport } from "./qrrekhaApi";
import { AdsterraBanner, AdsterraSmartlink, PublicAdScripts, type AdsterraBannerFormat } from "./AdsterraAds";

type Page = "about" | "help" | "contact" | "privacy" | "terms" | "disclaimer" | "report" | "business" | "qr-code-guide";

const pageMeta: Record<Page, { title: string; description: string }> = {
  about: { title: "About", description: "Learn how Qrrekha creates simple QR codes and social profile pages, and how to share your links from one scannable destination." },
  help: { title: "Help center", description: "Find answers about creating QR codes, setting up social profiles, managing links, account access and reporting unsafe public profiles." },
  contact: { title: "Contact", description: "Contact Qrrekha for account help, QR code questions, feedback or support with a public social profile." },
  privacy: { title: "Privacy policy", description: "Understand how Qrrekha handles account details, public profile information, photos, reports and links to third-party services." },
  terms: { title: "Terms of use", description: "Read the rules for creating QR codes, publishing social profiles, sharing links and using Qrrekha responsibly." },
  disclaimer: { title: "Disclaimer", description: "Important information about QR codes, public profiles and third-party websites." },
  report: { title: "Report a profile", description: "Report a public Qrrekha profile for spam, impersonation, abusive content or suspicious links and help keep the community safer." },
  business: { title: "QR codes for businesses", description: "Explore practical ways to use QR codes for business cards, menus, storefronts, product information and customer contact." },
  "qr-code-guide": { title: "QR code guide", description: "Learn how to create, test and share standard black-and-white QR codes, with practical tips for reliable scanning." },
};

const bannerByPage: Partial<Record<Page, AdsterraBannerFormat>> = {
  business: "160x300",
  "qr-code-guide": "468x60",
  help: "160x600",
  contact: "320x50",
  about: "300x250",
  disclaimer: "728x90",
  terms: "native",
};

function PageShell({ page, children }: { page: Page; children: React.ReactNode }) {
  const meta = pageMeta[page];
  useEffect(() => {
    const title = `${meta.title} | Qrrekha`;
    const canonicalUrl = window.location.origin + window.location.pathname;
    document.title = title;
    const setMeta = (attribute: "name" | "property", key: string, content: string) => {
      let tag = document.querySelector(`meta[${attribute}="${key}"]`) as HTMLMetaElement | null;
      if (!tag) {
        tag = document.createElement("meta");
        tag.setAttribute(attribute, key);
        document.head.appendChild(tag);
      }
      tag.content = content;
    };
    setMeta("name", "description", meta.description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", meta.description);
    setMeta("property", "og:url", canonicalUrl);
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
    let structuredData = document.getElementById("qrrekha-page-structured-data") as HTMLScriptElement | null;
    if (!structuredData) {
      structuredData = document.createElement("script");
      structuredData.id = "qrrekha-page-structured-data";
      structuredData.type = "application/ld+json";
      document.head.appendChild(structuredData);
    }
    structuredData.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      description: meta.description,
      url: canonicalUrl,
      isPartOf: { "@type": "WebSite", name: "Qrrekha", url: window.location.origin + "/" }
    });
  }, [meta]);
  return <main className="qrrekha-info-page min-h-[70vh] px-4 py-8 sm:py-12" style={{ background: "var(--qr-bg, #f7f8fc)", color: "var(--qr-text, #172033)" }}>
    <style>{`
      .qrrekha-info-page .qrrekha-info-card { background: var(--qr-surface, #fff) !important; border-color: var(--qr-border, #e3e8f0) !important; }
      .qrrekha-info-page .text-slate-900 { color: var(--qr-text, #172033) !important; }
      .qrrekha-info-page .text-slate-700, .qrrekha-info-page .text-slate-600 { color: var(--qr-text-secondary, #46536a) !important; }
      .qrrekha-info-page .text-slate-500, .qrrekha-info-page .text-slate-400 { color: var(--qr-muted, #718096) !important; }
      .qrrekha-info-page .bg-slate-50 { background: var(--qr-surface-muted, #f1f4f9) !important; }
      .qrrekha-info-page .border-slate-200, .qrrekha-info-page .border-slate-100 { border-color: var(--qr-border, #e3e8f0) !important; }
      .qrrekha-info-page input, .qrrekha-info-page select, .qrrekha-info-page textarea { background: var(--qr-surface, #fff); color: var(--qr-text, #172033); border-color: var(--qr-border, #e3e8f0); }
    `}</style>
    <div className="mx-auto max-w-3xl">
      <a href="/" className="text-sm font-semibold text-slate-500 hover:text-slate-900">← Back to Qrrekha</a>
      <header className="qrrekha-info-card mt-6 rounded-3xl border px-6 py-8 shadow-sm sm:px-9">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-500">QRREKHA</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{meta.title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">{meta.description}</p>
      </header>
      {page !== "report" && (
        <div className="mx-auto mt-6 max-w-3xl space-y-5">
          <PublicAdScripts />
          {bannerByPage[page] && <AdsterraBanner format={bannerByPage[page]!} />}
          <AdsterraSmartlink />
        </div>
      )}
      <section className="qrrekha-info-card mt-5 rounded-3xl border px-6 py-7 shadow-sm sm:px-9 sm:py-9">
        {children}
      </section>
    </div>
  </main>;
}

function ReportForm() {
  const [profileInput, setProfileInput] = useState("");
  const [reason, setReason] = useState("spam");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function getSlug() {
    const value = profileInput.trim();
    const match = value.match(/(?:^|\/)p\/([a-z0-9-]+)\/?(?:[?#].*)?$/i);
    const slug = (match?.[1] || value).toLowerCase();
    if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])?$/.test(slug)) throw new Error("Enter a valid Qrrekha profile link or username.");
    return slug;
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      await submitProfileReport(getSlug(), reason, details.trim());
      setMessage("Your report has been sent. Thank you for helping keep Qrrekha safer.");
      setProfileInput(""); setDetails("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Your report could not be sent. Please try again.");
    } finally { setBusy(false); }
  }

  return <form onSubmit={submit} className="space-y-5">
    <p className="text-sm leading-7 text-slate-600">Use this form to report a public Qrrekha Social QR profile. Choose the closest reason and include only information that helps us identify the issue. Do not submit passwords or other private information.</p>
    <label className="block text-sm font-semibold">Profile link or username
      <input required value={profileInput} onChange={e=>setProfileInput(e.target.value)} placeholder="qrrekha.pages.dev/p/username" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-base font-normal outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"/>
    </label>
    <label className="block text-sm font-semibold">Reason
      <select value={reason} onChange={e=>setReason(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-normal outline-none focus:border-slate-900">
        <option value="spam">Spam or misleading content</option>
        <option value="abuse">Harassment or abusive content</option>
        <option value="impersonation">Impersonation</option>
        <option value="malicious-link">Suspicious or harmful link</option>
        <option value="other">Something else</option>
      </select>
    </label>
    <label className="block text-sm font-semibold">Details <span className="font-normal text-slate-400">· optional</span>
      <textarea rows={4} maxLength={2000} value={details} onChange={e=>setDetails(e.target.value)} placeholder="What should be reviewed?" className="mt-2 w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm font-normal outline-none focus:border-slate-900"/>
    </label>
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    {message && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}
    <button disabled={busy} className="w-full rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50">{busy ? "Sending report…" : "Submit report"}</button>
    <p className="text-xs leading-5 text-slate-500">Reports are rate-limited to reduce abuse. For follow-up, email <a className="font-semibold underline" href="mailto:khelkutumb@gmail.com?subject=Qrrekha%20report">khelkutumb@gmail.com</a>. Submitting a report does not guarantee immediate action.</p>
  </form>;
}

export default function InfoPage({ page }: { page: Page }) {
  if (page === "business") return <PageShell page={page}>
    <div className="space-y-5 text-sm leading-7 text-slate-700">
      <p>Give customers a quick way to reach the pages and information your business wants to share.</p>
      <div><h2 className="text-base font-bold text-slate-900">Useful places for a QR code</h2><ul className="mt-2 list-disc space-y-2 pl-5"><li>Menus, product pages and service information</li><li>Storefronts, printed materials, packaging and business cards</li><li>Contact details, websites and social profiles</li></ul></div>
      <div><h2 className="text-base font-bold text-slate-900">Create and check your code</h2><p className="mt-1">Choose the QR format that matches the information you want to share, enter the correct destination, then download your code. Scan it with a phone before printing or distributing it.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Keep destinations up to date</h2><p className="mt-1">Use links your business controls and check them regularly. A QR code only takes people to its encoded destination; it does not guarantee that the destination remains available.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Ideas for different businesses</h2><p className="mt-1">A café can link to its current menu, opening hours and location. A shop can share product details, care instructions or customer support. A service provider can make booking information, contact details and social profiles easier to find. A creator can use one Social QR page to bring several public channels together.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Before printing or displaying a code</h2><p className="mt-1">Use the standard black-on-white QR image, keep its clear border intact, and choose a size that can be scanned from the expected distance. Test the final downloaded file on more than one phone and check the destination on mobile data as well as Wi-Fi. Replace printed materials if the destination changes.</p></div>
      <a href="/create-qr" className="inline-flex rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white">Create a QR code</a>
    </div>
  </PageShell>;

  if (page === "qr-code-guide") return <PageShell page={page}>
    <div className="space-y-5 text-sm leading-7 text-slate-700">
      <ol className="list-decimal space-y-3 pl-5"><li><strong className="text-slate-900">Choose what the QR should open.</strong> Select the QR type that fits your destination or information.</li><li><strong className="text-slate-900">Enter the details carefully.</strong> Check spelling, phone numbers, URLs and any other information before generating the code.</li><li><strong className="text-slate-900">Download the standard QR.</strong> Qrrekha creates a black QR on a white background with a clear border. Save the image and test it before sharing.</li><li><strong className="text-slate-900">Test before sharing.</strong> Scan the downloaded image with a phone and confirm that it opens the right destination.</li></ol>
      <p>For a QR that opens a page containing several social links, use a hosted Social QR profile instead of a single-destination QR.</p>
      <div><h2 className="text-base font-bold text-slate-900">Static QR codes and hosted Social QR profiles</h2><p className="mt-1">The standard generator creates a static QR code: the destination is encoded directly in the pattern, not routed through a Qrrekha short link. It does not need an account, subscription or scan allowance, and it keeps working as long as the encoded destination remains available. If you change that destination, create and print a new code. A Social QR profile is different: its code opens a Qrrekha-hosted page, so you can update the links without printing again. The profile depends on the page remaining published and the Qrrekha service remaining available.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Make your QR code easier to scan</h2><p className="mt-1">Qrrekha uses black QR modules on a white background. Keep the clear border intact, avoid stretching or cropping the image, and do not place text or other objects over the code.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Choose the right size and test the final file</h2><p className="mt-1">A code on a small business card needs a different size from one displayed on a shop window. Test the exact file at the distance people will scan it, in the lighting where it will be used. Check that the destination opens quickly and is comfortable to use on a phone.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Keep the destination useful</h2><p className="mt-1">A QR code stores a destination; it does not update itself when a website address changes. Use a destination you control, keep it available, and review printed codes whenever you change your website or profile links.</p></div>
      <div className="flex flex-wrap gap-3"><a href="/create-qr" className="inline-flex rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white">Create a QR code</a><a href="/hosted" className="inline-flex rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-800">Build a social profile</a></div>
    </div>
  </PageShell>;

  if (page === "report") return <PageShell page={page}>
    <div className="mb-6 space-y-3 text-sm leading-7 text-slate-700">
      <p>Use this page to flag a public Social QR profile that may contain spam, impersonation, harassment or a suspicious destination. Include the profile URL and choose the closest reason so the review can be directed appropriately.</p>
      <p>Only report information that relates to the profile and avoid sharing passwords, payment details or unrelated personal information. Reports are reviewed to help protect visitors; submitting a report does not guarantee removal or a particular response time.</p>
    </div>
    <ReportForm />
  </PageShell>;

  if (page === "about") return <PageShell page={page}>
    <div className="space-y-5 text-sm leading-7 text-slate-700">
      <p>Qrrekha helps you make QR codes that are easy to create and easy to share.</p>
      <div><h2 className="text-base font-bold text-slate-900">QR codes for everyday use</h2><p className="mt-1">Create a QR code for the information you want to share. The standard QR generator remains available without creating an account.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">One page for your social links</h2><p className="mt-1">A Social QR profile brings your public links together on one Qrrekha page. You can create one without signing in; guests manage it with a private edit key, while account holders can manage profiles from a dashboard. Anyone with the published profile link can view it.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Built around control</h2><p className="mt-1">You can update or delete account-owned Social QR profiles from your dashboard, or use the private edit key for a guest profile. Share only information you are comfortable making public.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Who Qrrekha is for</h2><p className="mt-1">Qrrekha can be useful for individuals, creators, small businesses, clubs and event organisers who want a simple way to share public links. A single QR code can help someone move from a printed card or screen to the right online destination without typing a long address.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">What to check before sharing</h2><p className="mt-1">Always scan your QR code after downloading it, open every destination link and make sure your profile contains only information you intend to publish. Qrrekha provides the creation and profile tools; third-party platforms control their own accounts, links and privacy settings.</p></div>
    </div>
  </PageShell>;

  if (page === "help") return <PageShell page={page}>
    <div className="divide-y divide-slate-100">
      {[
        ["Do standard QR codes expire?", "No. The standard generator creates a static code that contains its destination directly. It does not depend on a Qrrekha redirect, subscription or scan allowance. It keeps working while the destination itself remains available. A hosted Social QR profile is different because it opens a page hosted by Qrrekha."],
        ["Can I change a QR code after printing it?", "A standard static QR code cannot change its encoded destination. If the destination changes, create and print a new code. A hosted Social QR profile lets you update the links on its profile page without reprinting, but the profile must remain published and the service must remain available."],
        ["Do I need an account to create a QR code?", "No. Both the standard QR generator and Social QR creator work without signing in. If you create a Social QR as a guest, save its private edit key; an account adds a dashboard for managing profiles."],
        ["How do I create a Social QR?", "Open Create a Social QR, add your display name and at least one HTTPS social link, review the page and publish it. You can do this without an account; save the private edit key shown after publishing, or sign in to manage the profile from your dashboard."],
        ["Where do I manage my Social QR?", "Open My Social QRs to manage profiles owned by your account. For a guest profile, use its private edit key on the edit page. You can update details, photos and links or delete the profile."],
        ["Can I create a personal account profile?", "Yes. Sign in and open My account profile to choose a username, name, photo, bio, website and optional location. Your public account profile uses a separate link from your Social QR pages."],
        ["How do I delete my account?", "Open My Social QRs, choose Delete account, and confirm your current password. Your account and its owned Social QR profiles will be deleted. Previously submitted safety reports may be retained where necessary."],
        ["Can anyone see my Social QR page?", "A published profile is public. Anyone with its profile link or QR code can view the display name, bio and links. Do not add passwords, private contact details or other sensitive information."],
        ["How do I report a profile?", "Use the Report a profile link in the footer or the report link on a public profile. Include its Qrrekha profile URL and choose a reason."],
        ["Why does a profile link not open?", "Check that the destination URL is correct and begins with https://. Some external services may remove, restrict or change their own pages."],
      ].map(([question, answer])=><details key={question} className="py-5 first:pt-0 last:pb-0">
        <summary className="cursor-pointer list-none pr-6 text-sm font-bold text-slate-900 marker:hidden">{question}<span className="float-right text-slate-400">+</span></summary>
        <p className="mt-3 text-sm leading-7 text-slate-600">{answer}</p>
      </details>)}
    </div>
    <p className="mt-7 border-t border-slate-100 pt-5 text-sm text-slate-600">Still stuck? For support, email <a href="mailto:khelkutumb@gmail.com?subject=Qrrekha%20support" className="font-semibold underline underline-offset-4">khelkutumb@gmail.com</a>, or <a href="/report" className="font-semibold text-slate-900 underline underline-offset-4">report a profile</a>.</p>
  </PageShell>;

  if (page === "contact") return <PageShell page={page}>
    <div className="space-y-6 text-sm leading-7 text-slate-700">
      <p>We welcome questions, feedback and support requests about Qrrekha.</p>
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-[.14em] text-slate-500">Email support</p>
        <a href="mailto:khelkutumb@gmail.com?subject=Qrrekha%20enquiry" className="mt-2 inline-flex break-all text-lg font-bold text-slate-900 underline decoration-slate-300 underline-offset-4 hover:decoration-current">khelkutumb@gmail.com</a>
        <p className="mt-2 text-sm text-slate-600">For account or profile issues, include the public profile URL where relevant. Never send your password or sign-in verification code.</p>
      </div>
      <div><h2 className="text-base font-bold text-slate-900">Reporting unsafe profiles</h2><p className="mt-1">For spam, impersonation, abusive content or suspicious links, use the dedicated <a href="/report" className="font-semibold underline underline-offset-4">Report a profile</a> page.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Account help</h2><p className="mt-1">Visit the <a href="/help" className="font-semibold underline underline-offset-4">Help Center</a> for answers about account access and Social QR profiles.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">What to include in a support request</h2><p className="mt-1">Tell us which Qrrekha page or feature you were using, what you expected to happen, and what happened instead. If the issue can be repeated, include the steps that lead to it and the type of device and browser you used. This helps us understand the problem without asking you to share private account information.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">QR code and scanning questions</h2><p className="mt-1">For a QR code that does not scan, mention whether the problem happens with the downloaded image or a printed copy, and whether the destination opens when you visit the link directly. Check that the image has not been stretched, cropped or printed too small.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Keep your account secure</h2><p className="mt-1">Never email your password, one-time verification code or private edit key. For a public profile issue, share only its public Qrrekha URL so the team can identify the page you mean.</p></div>
    </div>
  </PageShell>;

  if (page === "privacy") return <PageShell page={page}>
    <div className="space-y-5 text-sm leading-7 text-slate-700">
      <p className="text-xs text-slate-400">Last updated: December 3, 2026</p>
      <div><h2 className="text-base font-bold text-slate-900">Information used for accounts</h2><p className="mt-1">When you create a Qrrekha account, the authentication service processes your email address and account credentials so you can sign in and recover access. Qrrekha does not display your account email on your public Social QR profile.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Account profiles and photos</h2><p className="mt-1">You may add a public account profile with a username, name, bio, optional website and location, and profile photo. Profile photos are stored in Qrrekha image storage and are publicly viewable when used on a public profile. You control the details you choose to publish.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Information on Social QR profiles</h2><p className="mt-1">When you create a Social QR profile, Qrrekha stores the display name, optional headline and bio, profile address, profile photo, selected appearance settings, and social links you submit. Published profile information and links are publicly viewable by design.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Reports</h2><p className="mt-1">When you submit a profile report, Qrrekha stores the profile reference, selected reason, optional details and submission time so the report can be reviewed. Do not include passwords or unnecessary personal information in a report.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Public links and third parties</h2><p className="mt-1">Social links lead to services operated by other providers. Their privacy practices and content are controlled by those providers, not by Qrrekha. A QR code or public profile should never be treated as a private channel.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Your choices and account deletion</h2><p className="mt-1">You can edit or delete individual Social QR profiles from your account dashboard. You can also permanently delete your Qrrekha account after confirming your password; this removes your account and account-owned profiles and links. Copies of QR codes or links already shared elsewhere may still exist.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Retention</h2><p className="mt-1">Account and profile information is kept while needed to provide the service. Safety reports and related moderation records may be retained after a profile or account is deleted when reasonably necessary to investigate abuse, protect users, resolve disputes or meet legal obligations. Report references to deleted profiles are detached from the deleted profile record.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Sign-in session</h2><p className="mt-1">Qrrekha uses browser storage for your authentication session so you can remain signed in between visits. You can sign out to clear the local session on your device.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Security</h2><p className="mt-1">Qrrekha uses server-side account checks and database access controls to protect account-managed profiles. No internet service can promise absolute security, so avoid submitting sensitive information.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Advertising and Adsterra</h2><p className="mt-1">Selected public information pages display advertisements and a sponsored link served through Adsterra. When these ad scripts load, Adsterra and its partners may process technical information such as your IP address, browser and device details, the page URL, cookies or similar identifiers, and ad interactions to deliver ads, measure performance and help prevent fraud. Their processing is governed by their own privacy notices and settings. Qrrekha does not intentionally include QR content entered into the generator, generated QR payloads, account credentials, private profile edit keys or private profile-management data in advertising requests, analytics events or advertising URLs.</p></div>
    </div>
  </PageShell>;

  if (page === "disclaimer") return <PageShell page={page}>
    <div className="space-y-5 text-sm leading-7 text-slate-700">
      <p className="text-xs text-slate-400">Last updated: December 3, 2026</p>
      <div><h2 className="text-base font-bold text-slate-900">QR codes and destinations</h2><p className="mt-1">Qrrekha provides tools to generate QR codes and publish Social QR profiles. We do not control what happens after someone scans a code or follows a link. Always check the destination and verify that it belongs to the person or organisation you expect.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">User-submitted content</h2><p className="mt-1">Names, descriptions and external links on public Social QR profiles are submitted by profile owners. Their appearance on Qrrekha does not mean Qrrekha has reviewed, verified, endorsed or guaranteed that content, person, business or destination.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Third-party services</h2><p className="mt-1">External websites and platforms linked from a QR code or profile are operated independently. Their availability, security, content and privacy practices are their own responsibility.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Availability and accuracy</h2><p className="mt-1">We work to keep Qrrekha available and functioning correctly, but cannot guarantee uninterrupted service, error-free QR scanning on every device, or the continued availability and accuracy of external destinations.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Use your judgement</h2><p className="mt-1">A QR code is a convenient way to open information, not proof that the information is safe or authentic. Do not enter passwords, payment details or sensitive information on a destination unless you have independently verified it.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Contact and reporting</h2><p className="mt-1">If you find a profile that appears abusive, misleading or unsafe, <a href="/report" className="font-semibold underline underline-offset-4">report it here</a>. For other enquiries, visit <a href="/contact" className="font-semibold underline underline-offset-4">Contact Qrrekha</a>.</p></div>
    </div>
  </PageShell>;

  return <PageShell page="terms">
    <div className="space-y-5 text-sm leading-7 text-slate-700">
      <p className="text-xs text-slate-400">Last updated: December 3, 2026</p>
      <div><h2 className="text-base font-bold text-slate-900">Using Qrrekha</h2><p className="mt-1">Use Qrrekha lawfully and do not attempt to disrupt, probe, overload or bypass its security controls. Both standard QR and Social QR creation work without an account. Guest Social QR profiles are managed with a private edit key; accounts provide dashboard management.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Your content and links</h2><p className="mt-1">You are responsible for the names, text and destinations you submit. Do not use profiles for impersonation, harassment, scams, malware, unlawful material or misleading links. Only publish information you have permission to share.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Public profiles</h2><p className="mt-1">Published Social QR profiles are publicly accessible. Anyone who scans or receives the profile link may view its content and follow its external links. Do not use a public profile to store confidential or sensitive information.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">External services</h2><p className="mt-1">Qrrekha does not control third-party websites linked from profiles. Check the destination before sharing a QR code and exercise normal care when opening external links.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Advertisements</h2><p className="mt-1">Selected public information pages may display advertisements and sponsored links provided by third parties. Those providers may process technical information and ad interactions under their own terms and privacy notices. Sponsored links are labelled as advertisements; review a destination before opening it.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Changes and availability</h2><p className="mt-1">Features may be updated, changed or temporarily unavailable as the service is maintained. Keep your own copy of important links and information.</p></div>
      <div><h2 className="text-base font-bold text-slate-900">Reporting concerns</h2><p className="mt-1">Use the <a href="/report" className="font-semibold text-slate-900 underline underline-offset-4">Report a profile</a> page to flag public profiles that appear to violate these rules. Reports are reviewed, but submission does not guarantee a particular outcome or response time.</p></div>
    </div>
  </PageShell>;
}