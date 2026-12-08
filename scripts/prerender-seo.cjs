const fs = require("node:fs");
const path = require("node:path");

const dist = path.resolve(process.cwd(), "dist");
const origin = "https://qrrekha.pages.dev";
const baseHtml = fs.readFileSync(path.join(dist, "index.html"), "utf8");

const pages = [
  {
    path: "/",
    title: "QR Code Generator & Social QR Profiles | QRrekha",
    description: "Create free QR codes for websites, contact details, Wi-Fi and UPI, or bring your public social links together on one shareable QRrekha profile.",
    heading: "One QR. Every destination.",
    intro: "Create a QR code for the things you share every day — from a website or UPI link to a complete page for all your socials. Simple to make, easy to share.",
    sections: [
      { heading: "One page for all your social links", paragraphs: ["Share your Instagram, YouTube, WhatsApp, Facebook, LinkedIn and other public links from one profile page. Instead of asking people to search for each account, give them one destination that is easy to open from a phone.", "You can update the links on an account-owned hosted profile when your public accounts change. The published profile is visible to anyone with its link or QR code, so only add information you intend to share."] },
      { heading: "Create QR codes for everyday uses", paragraphs: ["Use the standard QR generator for a website, text, contact card, Wi-Fi network, email, phone call, WhatsApp chat, Telegram account, map location, event, UPI payment or social account. Every standard QR is black on white and ready to download."] },
      { heading: "Choose the option that fits", paragraphs: ["A standard QR code is useful when you want to open one destination or share one piece of information. A hosted Social QR profile is useful when you want several social links on one public page. Both can be created without signing in. Guest Social QR profiles use a private edit key; accounts add dashboard management."] }
    ],
    links: [["Create a QR code", "/create-qr"], ["UPI QR code", "/upi-qr-code-generator"], ["Build a social profile", "/hosted"], ["QR code guide", "/qr-code-guide"], ["QR codes for businesses", "/business-social-qr-code"]]
  },
  {
    path: "/create-qr",
    title: "Free QR Code Generator | QRrekha",
    description: "Create a free black-and-white QR code for a website, UPI payment, contact, Wi-Fi, social profile and more. Download and test it with QRrekha.",
    heading: "Free QR code generator",
    intro: "Create a standard black-and-white QR code for a website or supported information type. Download it for digital sharing or print without signing in.",
    sections: [
      { heading: "Choose what your QR code opens", paragraphs: ["QRrekha supports QR codes for websites, plain text, custom data, email, phone calls, SMS, Wi-Fi access, WhatsApp chats, Telegram accounts, contact cards, map locations, calendar events, UPI payments, social profiles and app downloads. Choose the type that matches the action you want someone to take after scanning."] },
      { heading: "Standard black-and-white design", paragraphs: ["Every standard QR code uses black modules on a white background with a clear quiet zone. This consistent design keeps the code simple and easy to scan; there are no colour, pattern, gradient or logo settings."] },
      { heading: "Download and test before sharing", paragraphs: ["Download the final QR image and scan that exact file with a phone. Check that the destination or information is correct, then test it at the size and distance where people will use it. A QR code stores the information you entered; it cannot repair a destination link that later changes or stops working."] }
    ],
    links: [["UPI QR code", "/upi-qr-code-generator"], ["QR code guide", "/qr-code-guide"], ["Business QR code ideas", "/business-social-qr-code"], ["Social QR profiles", "/hosted"]]
  },
  {
    path: "/upi-qr-code-generator",
    title: "UPI QR Code Generator | Free Payment QR | QRrekha",
    description: "Create a UPI payment QR code with a UPI ID, payee name and optional amount. Download and test it with QRrekha before sharing.",
    heading: "Free UPI QR code generator",
    intro: "Create a UPI QR code to share a payment address with compatible UPI apps. Enter the UPI ID and optional payee details, then scan-test the code before displaying it.",
    sections: [
      { heading: "What a UPI QR code contains", paragraphs: ["A UPI QR code can encode a payment address, payee name, optional amount and payment note. When someone scans it with a compatible UPI app, the app can use those details to prepare a payment. The QR code itself does not transfer money or confirm that a payment has succeeded."] },
      { heading: "Create and check your UPI payment QR", paragraphs: ["Enter the UPI ID carefully and add the payee name or amount only when appropriate. Download the QR image, scan it with a compatible payment app and check the displayed recipient and amount before sharing or printing it.", "If you are collecting payments for a business, test the final printed size and keep the code somewhere customers can scan it without obstruction."] },
      { heading: "Use payment QR codes safely", paragraphs: ["Never enter or share your UPI PIN to receive money. Verify the recipient details in your payment app before approving a transaction. QRrekha creates the QR image but does not process payments, hold funds or verify that a UPI ID belongs to a particular person or business."] }
    ],
    links: [["Create another QR type", "/create-qr"], ["QR code guide", "/qr-code-guide"], ["Business QR code ideas", "/business-social-qr-code"]]
  },
  {
    path: "/business-social-qr-code",
    title: "QR Codes for Businesses | QRrekha",
    description: "Use business QR codes for menus, business cards, storefronts, product information, customer contact and social profiles.",
    heading: "QR codes for businesses",
    intro: "Give customers a quick way to reach the information your business wants to share. A well-tested QR code can connect printed material, packaging and physical locations with useful online destinations.",
    sections: [
      { heading: "Where businesses can use QR codes", paragraphs: ["Restaurants and cafés can link to menus, opening hours, booking information and location details. Retailers can share product pages, care instructions, warranty details and customer support. Service providers can link to appointment pages, contact information and business profiles.", "A business card or storefront can use a Social QR profile to bring several public channels together, while a standard QR code can open one specific page or action."] },
      { heading: "Choose a destination customers can use", paragraphs: ["Use a page that works well on mobile and keep the information current. If the code opens a menu or product page, check that the page is public and does not require an unexpected sign-in. If it opens a payment or contact action, verify the details before printing."] },
      { heading: "Print and scan checklist", paragraphs: ["Use strong contrast, leave a clear border around the code and choose a size that matches the scanning distance. Test the final downloaded file on more than one phone and in the lighting where it will be displayed. Recheck printed codes whenever you change the destination."] }
    ],
    links: [["Create a QR code", "/create-qr"], ["QR code guide", "/qr-code-guide"], ["Create a Social QR", "/hosted"]]
  },
  {
    path: "/qr-code-guide",
    title: "QR Code Guide: Create, Test and Print | QRrekha",
    description: "Learn how static QR codes work, when they keep working, how hosted Social QR profiles differ, and how to test a code before printing or sharing.",
    heading: "QR code guide",
    intro: "A QR code works best when it opens the right destination and can be scanned easily in the place where people will use it. Follow these steps before sharing a code.",
    sections: [
      { heading: "Choose the right QR type", paragraphs: ["Decide what should happen after a scan. A website QR opens a page; a contact QR can share details; a Wi-Fi QR can help someone join a network; and a UPI QR can open a supported payment app. Use a Social QR profile when you want to share several public links from one page."] },
      { heading: "Keep the code easy to scan", paragraphs: ["QRrekha uses black QR modules on a white background with a clear quiet zone. Keep that border intact, avoid stretching or cropping the image, and do not cover the pattern with text or other objects."] },
      { heading: "Test the final image", paragraphs: ["Scan the downloaded file on more than one phone. For printed material, test the actual printed size, viewing distance and lighting. Confirm that the destination opens quickly and works on a mobile screen."] },
      { heading: "Static QR codes and hosted Social QR profiles", paragraphs: ["The standard QR generator creates a static code: the destination is encoded directly in the pattern, not routed through a Qrrekha short link. It does not need an account, subscription or scan allowance. It keeps working as long as the encoded destination remains available. If you change that destination, create and print a new code.", "A Social QR profile is different. Its code opens a Qrrekha-hosted profile page, so you can update the links on that page without printing a new code. The profile depends on the page remaining published and the Qrrekha service remaining available."] },
      { heading: "Keep the destination available", paragraphs: ["A QR code stores the destination or data that was encoded when it was created. If a website address changes, the old code will still point to the old address. Use destinations you control and review printed codes when you update your links."] }
    ],
    links: [["Create a QR code", "/create-qr"], ["Social QR profiles", "/hosted"], ["Business QR ideas", "/business-social-qr-code"]]
  },
  {
    path: "/about",
    title: "About | Simple QR Codes and Social Profiles",
    description: "Learn about QRrekha's free QR generator and social profile pages for sharing public links from one scannable destination.",
    heading: "About QRrekha",
    intro: "QRrekha makes it easier to create QR codes and share the public links people need to find you online.",
    sections: [
      { heading: "Two ways to share", paragraphs: ["The standard QR generator creates codes for websites and other supported information, including contact details, Wi-Fi, WhatsApp, UPI payments and locations. It is available without creating an account.", "A hosted Social QR profile brings several public social links together on one QRrekha page. Guests manage profiles with a private edit key; account holders can manage profiles from their dashboard."] },
      { heading: "Designed for people and small businesses", paragraphs: ["Individuals, creators, clubs, event organisers and businesses can use a single QR code to connect a printed card, screen or physical location with the right online destination."] },
      { heading: "Share with care", paragraphs: ["Published Social QR profiles are public. Check your profile and every destination before sharing, and only publish information you are comfortable making available to anyone with the link."] }
    ],
    links: [["Social QR profiles", "/hosted"], ["Create a QR code", "/create-qr"], ["Contact", "/contact"]]
  },
  {
    path: "/help",
    title: "QRrekha Help Center | QR Codes and Social Profiles",
    description: "Get help creating QR codes, setting up social profiles, managing links, accessing your account and reporting unsafe profiles.",
    heading: "Help center",
    intro: "Find answers about creating standard QR codes and managing hosted Social QR profiles.",
    sections: [
      { heading: "Do standard QR codes expire?", paragraphs: ["No. The standard generator creates a static code that contains its destination directly. It does not depend on a Qrrekha redirect, subscription or scan allowance. It keeps working while the destination itself remains available. A hosted Social QR profile is different because it opens a page hosted by Qrrekha."] },
      { heading: "Can I change a QR code after printing it?", paragraphs: ["A standard static QR code cannot change its encoded destination. If the destination changes, create and print a new code. A hosted Social QR profile lets you update the links on its profile page without reprinting, but the profile must remain published and the service must remain available."] },
      { heading: "Do I need an account to create a QR code?", paragraphs: ["No. Both standard QR and Social QR creation work without signing in. Guest Social QR profiles use a private edit key; an account adds dashboard management."] },
      { heading: "How do I create a Social QR profile?", paragraphs: ["Open the hosted profile creator, add a display name and at least one public HTTPS link, review the page and publish it. Save the private edit key shown after publishing, or sign in to manage the profile from your dashboard."] },
      { heading: "Can anyone see my published profile?", paragraphs: ["Yes. Anyone with a published profile link or QR code can view its public details and follow its links. Do not add passwords or private information."] },
      { heading: "How do I update or remove a profile?", paragraphs: ["Sign in and open your account dashboard to manage account-owned profiles. For a guest profile, use its private edit key. You can update profile details and links or delete a profile."] },
      { heading: "What if a QR code does not scan?", paragraphs: ["Check that the code has not been stretched, cropped or printed too small. Test the original downloaded image and confirm that its destination works when opened directly."] },
      { heading: "How do I report an unsafe profile?", paragraphs: ["Use the Report a profile page or the report link on a public profile. Include the public profile address and choose the reason that best describes the concern."] }
    ],
    links: [["Report a profile", "/report"], ["Contact QRrekha", "/contact"], ["QR code guide", "/qr-code-guide"]]
  },
  {
    path: "/contact",
    title: "Contact QRrekha | Support and Feedback",
    description: "Contact QRrekha for account support, QR code questions, feedback or help with a public Social QR profile.",
    heading: "Contact QRrekha",
    intro: "We welcome questions, feedback and support requests about QRrekha.",
    sections: [
      { heading: "Email support", paragraphs: ["For general questions, account help and product feedback, email khelkutumb@gmail.com. If your request concerns a public profile, include its public QRrekha URL where relevant."] },
      { heading: "Help with QR codes", paragraphs: ["For a scanning problem, tell us whether it happens with the downloaded image or a printed copy, which device you tested and whether the destination opens when visited directly."] },
      { heading: "Keep your account secure", paragraphs: ["Never send your password, one-time verification code or private edit key in an email. For unsafe public profiles, use the dedicated report form so the concern can be reviewed."] }
    ],
    links: [["Help center", "/help"], ["Report a profile", "/report"]]
  },
  {
    path: "/privacy",
    title: "Privacy Policy | Accounts and Public Profiles",
    description: "Understand how QRrekha handles account details, public profile information, photos, reports and third-party links.",
    heading: "Privacy policy",
    intro: "This summary explains the main information used to provide QRrekha accounts, QR codes and hosted Social QR profiles. Read the full policy in the QRrekha app for details.",
    sections: [
      { heading: "Account and profile information", paragraphs: ["Account authentication uses the information needed to let you sign in and recover access. Public profile details, photos and social links are displayed when you choose to publish them. Your account email is not shown as part of a public Social QR profile."] },
      { heading: "Reports and external services", paragraphs: ["Profile reports include the profile reference, selected reason and details you choose to submit so the concern can be reviewed. External social networks and websites have their own privacy policies and control what happens after a visitor follows their links."] },
      { heading: "Your choices", paragraphs: ["You can update or delete account-owned profiles from your account dashboard. Do not publish sensitive information on a public profile."] }
    ],
    links: [["Terms of use", "/terms"], ["Contact", "/contact"], ["Help center", "/help"]]
  },
  {
    path: "/terms",
    title: "Terms of Use | QR Codes and Social Profiles",
    description: "Read the rules for creating QR codes, publishing social profiles, sharing links and using QRrekha responsibly.",
    heading: "Terms of use",
    intro: "Use QRrekha lawfully and responsibly. These key points summarize how standard QR creation and hosted Social QR profiles should be used.",
    sections: [
      { heading: "Your links and content", paragraphs: ["You are responsible for the names, descriptions and destinations you submit. Do not use profiles for impersonation, harassment, scams, malware, unlawful material or misleading links. Only publish information you have permission to share."] },
      { heading: "Public profiles", paragraphs: ["Published Social QR profiles are publicly accessible. Anyone who scans or receives the profile link may view its content and follow its external links. Do not use a public profile to store confidential information."] },
      { heading: "External destinations and availability", paragraphs: ["QRrekha does not control third-party websites linked from profiles. Features may change or be temporarily unavailable as the service is maintained. Keep your own copy of important links and information."] }
    ],
    links: [["Privacy policy", "/privacy"], ["Disclaimer", "/disclaimer"], ["Report a profile", "/report"]]
  },
  {
    path: "/disclaimer",
    title: "QRrekha Disclaimer | QR Codes and External Links",
    description: "Important information about QR codes, user-submitted public profiles, third-party destinations and scanning reliability.",
    heading: "Disclaimer",
    intro: "QRrekha provides QR creation tools and hosted Social QR profiles. A QR code is a convenient way to open information, not proof that a destination is safe or authentic.",
    sections: [
      { heading: "Check the destination", paragraphs: ["Always verify a QR destination before entering passwords, payment details or other sensitive information. User-submitted profile names and links are not automatically verified or endorsed by QRrekha."] },
      { heading: "Third-party services", paragraphs: ["External websites and social platforms are operated independently. Their availability, content, security and privacy practices are controlled by those providers."] },
      { heading: "Availability and scanning", paragraphs: ["We work to keep QRrekha available, but cannot guarantee uninterrupted service, error-free scanning on every device or the continued availability of external destinations."] }
    ],
    links: [["Report a profile", "/report"], ["Contact", "/contact"], ["Terms of use", "/terms"]]
  },
  {
    path: "/report",
    title: "Report a Profile | Safety and Abuse Reports",
    description: "Report a public QRrekha profile for spam, impersonation, abusive content or suspicious links and help keep visitors safer.",
    heading: "Report a profile",
    intro: "Use the report form to flag a public QRrekha Social QR profile that may contain spam, impersonation, harassment or a suspicious destination.",
    sections: [
      { heading: "What to include", paragraphs: ["Provide the public profile address and choose the reason that best describes the concern. Add only details that help identify the issue. Do not submit passwords, payment information or unrelated personal information."] },
      { heading: "What happens next", paragraphs: ["Reports are collected for review to help protect visitors. Submitting a report does not guarantee removal or a particular response time. For other support requests, contact QRrekha directly."] }
    ],
    links: [["Contact QRrekha", "/contact"], ["Help center", "/help"]]
  }
];

const supplementalSections = {
  "/contact": [
    { heading: "Help us understand the issue", paragraphs: ["For a QR scanning problem, tell us whether the issue occurs with the downloaded image, an on-screen code or a printed copy. Include the device and QR scanning app you tested, the approximate printed size if relevant, and whether the destination works when opened directly in a browser.", "For account or hosted-profile support, include the public profile URL where possible. Never include your password, one-time verification code, private edit key or payment credentials in a support request."] },
    { heading: "Feedback and safety concerns", paragraphs: ["Suggestions about supported QR types, accessibility or profile management are welcome. If you believe a public profile is unsafe, use the dedicated report form and include the public profile address and the reason for the report.", "QRrekha cannot recover access to third-party social accounts or control the availability of external websites. Contact the relevant provider for issues with an external account or destination."] }
  ],
  "/disclaimer": [
    { heading: "A QR code does not verify a destination", paragraphs: ["A QR image can encode a web address, payment address or other information, but it does not prove that the destination is genuine or safe. Before entering credentials or payment details, check the address and the information shown by the app that opens it.", "Names, descriptions, photos and links in public Social QR profiles may be submitted by users. A profile appearing on QRrekha should not be treated as an endorsement or identity verification."] },
    { heading: "Payment and third-party limitations", paragraphs: ["A UPI QR code can prepare payment details in a compatible payment app, but QRrekha does not transfer money, hold funds or confirm that a payment has succeeded. Verify the payee and amount in your payment app before approving a transaction.", "QRrekha does not control external social networks, websites, payment apps or network providers. Their content, privacy practices and availability are governed by their own providers."] }
  ],
  "/report": [
    { heading: "What should be reported", paragraphs: ["Report a public profile when it appears to involve impersonation, spam, phishing, malware, harassment, misleading destinations or other content that may put visitors at risk. Include the public QRrekha profile address and choose the closest matching report reason.", "Only provide information needed to identify the profile and explain the concern. Do not submit passwords, payment credentials, private edit keys or unrelated personal information."] },
    { heading: "Review and response expectations", paragraphs: ["Reports are collected so the relevant profile can be reviewed. Submitting a report does not automatically remove a profile and does not guarantee a particular outcome or response time. Additional information may be needed to assess a report.", "If you are in immediate danger or have shared financial or account credentials with a suspicious destination, contact the relevant platform, bank or local authority directly."] }
  ],
  "/terms": [
    { heading: "Accounts, profiles and user-submitted links", paragraphs: ["You are responsible for the content and destinations you submit to a Social QR profile. Publish only information you have permission to share, and make sure the profile does not impersonate another person or organisation. Published profiles are public and may be viewed by anyone who has the link or scans its QR code.", "Keep private edit keys secure. Anyone who obtains a guest profile's edit key may be able to manage that profile, so do not post it publicly or include it in a QR code."] },
    { heading: "Responsible use and service availability", paragraphs: ["Do not use QRrekha to distribute scams, malware, unlawful material, harassment or deceptive payment requests. Do not attempt to bypass rate limits, access controls or security protections, or interfere with the service for other visitors.", "Features and availability may change as the service is maintained. QRrekha does not guarantee that an external destination will remain available or that a QR code will work if the destination is removed or changed."] }
  ]
};


function canonicalPath(routePath) { return routePath === "/" ? "/" : routePath.replace(/\/+$/u, "") + "/"; }

const sourceSitemap = fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8");
const sourceLocations = sourceSitemap.split("<loc>").slice(1).map(entry => entry.split("</loc>")[0].trim());
if (!sourceLocations.length) throw new Error("Sitemap contains no URLs; refusing to prerender an empty site.");
const sourcePaths = sourceLocations.map(location => {
  const url = new URL(location);
  if (url.protocol !== "https:" || url.origin !== origin || url.search || url.hash) {
    throw new Error("Sitemap URL must use the canonical HTTPS origin without query or hash: " + location);
  }
  return url.pathname === "/" ? "/" : url.pathname.replace(/\/+$/u, "");
});
if (new Set(sourcePaths).size !== sourcePaths.length) throw new Error("Source sitemap contains duplicate routes.");

const pagePaths = pages.map(page => page.path);
if (new Set(pagePaths).size !== pagePaths.length) throw new Error("Public QRrekha page paths must be unique.");
if (new Set(pages.map(page => page.title)).size !== pages.length) throw new Error("Public page titles must be unique.");
const obsoleteRoutes = sourcePaths.filter(route => !pagePaths.includes(route));
if (obsoleteRoutes.some(route => route !== "/how-it-works")) {
  throw new Error("Sitemap routes without public page content: " + obsoleteRoutes.join(", "));
}

const canonicalSitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  pages.map(page => "  <url><loc>" + origin + canonicalPath(page.path) + "</loc></url>").join("\n") +
  "\n</urlset>\n";
fs.writeFileSync(path.join(dist, "sitemap.xml"), canonicalSitemap, "utf8");

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function setTag(html, expression, replacement) {
  return expression.test(html) ? html.replace(expression, replacement) : html.replace("</head>", replacement + "\n</head>");
}

function renderFallback(page) {
  const sections = page.sections.map(section => {
    const paragraphs = (section.paragraphs || []).map(text => "<p>" + escapeHtml(text) + "</p>").join("");
    const list = section.items ? "<ul>" + section.items.map(item => "<li>" + escapeHtml(item) + "</li>").join("") + "</ul>" : "";
    return "<section><h2>" + escapeHtml(section.heading) + "</h2>" + paragraphs + list + "</section>";
  }).join("");
  const links = (page.links || []).map(([label, href]) => '<li><a href="' + escapeHtml(href) + '">' + escapeHtml(label) + "</a></li>").join("");
  return '<style id="qrrekha-seo-fallback-style">.qrrekha-seo-fallback{max-width:760px;margin:0 auto;padding:32px 22px 64px;color:#172033;font:16px/1.7 system-ui,-apple-system,Segoe UI,sans-serif}.qrrekha-seo-fallback h1{font-size:clamp(30px,5vw,44px);line-height:1.1;margin:8px 0 14px}.qrrekha-seo-fallback h2{font-size:22px;line-height:1.25;margin:30px 0 10px}.qrrekha-seo-fallback p{margin:0 0 14px}.qrrekha-seo-fallback ul{padding-left:22px}.qrrekha-seo-fallback a{color:inherit;text-decoration:underline;text-underline-offset:3px}.qrrekha-seo-fallback .brand{font-size:12px;font-weight:800;letter-spacing:.16em;color:#667085}.qrrekha-seo-fallback nav{border-top:1px solid #e5e7eb;margin-top:32px;padding-top:16px}.qrrekha-seo-fallback nav ul{display:flex;flex-wrap:wrap;gap:10px 20px;list-style:none;padding:0}</style>' +
    '<main class="qrrekha-seo-fallback"><header><p class="brand">QRREKHA</p><h1>' + escapeHtml(page.heading) + "</h1><p>" + escapeHtml(page.intro) + "</p></header>" +
    sections + '<nav aria-label="Related QRrekha pages"><h2>Explore QRrekha</h2><ul>' + links + "</ul></nav></main>";
}

for (const page of pages) {
  if (supplementalSections[page.path]) page.sections.push(...supplementalSections[page.path]);
  const titleBody = page.title
    .replace(/\s*\|\s*QRrekha$/u, "")
    .replace(/^QRrekha\s*[|—–-]\s*/u, "")
    .replace(/\s*[—–]\s*/gu, " | ");
  page.title = "QRrekha | " + titleBody;
  const canonical = origin + canonicalPath(page.path);
  let html = baseHtml;
  html = setTag(html, /<title>[\s\S]*?<\/title>/iu, "<title>" + escapeHtml(page.title) + "</title>");
  html = setTag(html, /<meta name="description" content="[^"]*"[^>]*>/iu, '<meta name="description" content="' + escapeHtml(page.description) + '">');
  html = setTag(html, /<link rel="canonical" href="[^"]*"[^>]*>/iu, '<link rel="canonical" href="' + escapeHtml(canonical) + '">');
  html = setTag(html, /<meta property="og:title" content="[^"]*"[^>]*>/iu, '<meta property="og:title" content="' + escapeHtml(page.title) + '">');
  html = setTag(html, /<meta property="og:description" content="[^"]*"[^>]*>/iu, '<meta property="og:description" content="' + escapeHtml(page.description) + '">');
  html = setTag(html, /<meta property="og:url" content="[^"]*"[^>]*>/iu, '<meta property="og:url" content="' + escapeHtml(canonical) + '">');
  html = setTag(html, /<meta name="twitter:title" content="[^"]*"[^>]*>/iu, '<meta name="twitter:title" content="' + escapeHtml(page.title) + '">');
  html = setTag(html, /<meta name="twitter:description" content="[^"]*"[^>]*>/iu, '<meta name="twitter:description" content="' + escapeHtml(page.description) + '">');
  html = setTag(html, /<meta name="robots" content="[^"]*"[^>]*>/iu, '<meta name="robots" content="index, follow, max-image-preview:large">');
  html = setTag(html, /<link rel="icon"[^>]*>/iu, '<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png">');
  html = setTag(html, /<meta property="og:type" content="[^"]*"[^>]*>/iu, '<meta property="og:type" content="website">');
  html = setTag(html, /<meta property="og:site_name" content="[^"]*"[^>]*>/iu, '<meta property="og:site_name" content="QRrekha">');
  html = setTag(html, /<meta property="og:image" content="[^"]*"[^>]*>/iu, '<meta property="og:image" content="' + origin + '/qrrekha-logo.svg">');
  html = setTag(html, /<meta name="twitter:card" content="[^"]*"[^>]*>/iu, '<meta name="twitter:card" content="summary">');

  const rootPattern = /<div id="root"><\/div>/u;
  if (!rootPattern.test(html)) throw new Error("Could not find the application root for " + page.path);
  html = html.replace(rootPattern, '<div id="root">' + renderFallback(page) + "</div>");

  const jsonLd = page.path === "/"
    ? { "@context": "https://schema.org", "@graph": [
        { "@type": "Organization", "@id": origin + "/#organization", name: "QRrekha", url: origin + "/" },
        { "@type": "WebSite", "@id": origin + "/#website", name: "QRrekha", alternateName: ["QRrekha QR", "qrrekha.pages.dev"], url: origin + "/", publisher: { "@id": origin + "/#organization" } },
        { "@type": "WebPage", "@id": canonical + "#webpage", name: page.title, description: page.description, url: canonical, isPartOf: { "@id": origin + "/#website" } }
      ] }
    : page.path === "/create-qr"
      ? { "@context": "https://schema.org", "@type": "WebApplication", name: "QRrekha Free QR Code Generator", applicationCategory: "UtilitiesApplication", operatingSystem: "Any", url: canonical, description: page.description }
      : { "@context": "https://schema.org", "@type": "WebPage", name: page.title, description: page.description, url: canonical, isPartOf: { "@type": "WebSite", name: "QRrekha", url: origin + "/" } };
  html = html.replace("</head>", '<script id="qrrekha-prerendered-structured-data" type="application/ld+json">' + JSON.stringify(jsonLd) + "</script>\n</head>");

  const output = page.path === "/" ? path.join(dist, "index.html") : path.join(dist, page.path.slice(1), "index.html");
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, html, "utf8");
}

console.log("Prerendered " + pages.length + " public QRrekha pages with route-specific initial HTML, metadata and structured data.");
require("./generate-brand-icons.cjs");
