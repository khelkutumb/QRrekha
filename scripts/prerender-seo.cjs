const fs = require("node:fs");
const path = require("node:path");

const dist = path.resolve(process.cwd(), "dist");
const origin = "https://qrivora.pages.dev";
const baseHtml = fs.readFileSync(path.join(dist, "index.html"), "utf8");

const pages = [
  {
    path: "/",
    title: "Social Media QR Code & Free QR Generator | Qrivora",
    description: "Create a free QR code or bring Instagram, YouTube, WhatsApp and other social links together on one shareable Qrivora profile.",
    heading: "One QR. Every you.",
    intro: "Bring your public social links together on one clean page, then share that page with a single QR code. Qrivora also includes a standard QR generator for everyday destinations and information.",
    sections: [
      { heading: "One page for all your social links", paragraphs: ["Share your Instagram, YouTube, WhatsApp, Facebook, LinkedIn and other public links from one profile page. Instead of asking people to search for each account, give them one destination that is easy to open from a phone.", "You can update the links on an account-owned hosted profile when your public accounts change. The published profile is visible to anyone with its link or QR code, so only add information you intend to share."] },
      { heading: "Create QR codes for everyday uses", paragraphs: ["Use the standard QR generator for a website, text, contact card, Wi-Fi network, email, phone call, WhatsApp chat, Telegram account, map location, event, UPI payment or social account. Customize the design and download the finished code."] },
      { heading: "Choose the option that fits", paragraphs: ["A standard QR code is useful when you want to open one destination or share one piece of information. A hosted Social QR profile is useful when you want several social links on one public page. Standard QR creation does not require an account; creating and managing a hosted profile does."] }
    ],
    links: [["Create a QR code", "/create-qr"], ["UPI QR code", "/upi-qr-code-generator"], ["Build a social profile", "/how-it-works"], ["QR code guide", "/qr-code-guide"], ["QR codes for businesses", "/business-social-qr-code"]]
  },
  {
    path: "/create-qr",
    title: "Free QR Code Generator | Qrivora",
    description: "Create a free QR code for a website, UPI payment, contact, Wi-Fi, social profile and more. Customize, download and test it with Qrivora.",
    heading: "Free QR code generator",
    intro: "Create a QR code for a website or supported information type, customize its appearance, and download it for digital sharing or print. You can create a standard QR code without signing in.",
    sections: [
      { heading: "Choose what your QR code opens", paragraphs: ["Qrivora supports QR codes for websites, plain text, custom data, email, phone calls, SMS, Wi-Fi access, WhatsApp chats, Telegram accounts, contact cards, map locations, calendar events, UPI payments, social profiles and app downloads. Choose the type that matches the action you want someone to take after scanning."] },
      { heading: "Customize the design", paragraphs: ["Adjust the QR pattern, corner styles, foreground and background colors, gradient, margin and optional logo. Keep enough contrast between the code and its background. Decorative choices should never make the QR pattern difficult to recognize."] },
      { heading: "Download and test before sharing", paragraphs: ["Download the final QR image and scan that exact file with a phone. Check that the destination or information is correct, then test it at the size and distance where people will use it. A QR code stores the information you entered; it cannot repair a destination link that later changes or stops working."] }
    ],
    links: [["UPI QR code", "/upi-qr-code-generator"], ["QR code guide", "/qr-code-guide"], ["Business QR code ideas", "/business-social-qr-code"], ["Social QR profiles", "/how-it-works"]]
  },
  {
    path: "/upi-qr-code-generator",
    title: "UPI QR Code Generator | Free Payment QR | Qrivora",
    description: "Create a UPI payment QR code with a UPI ID, payee name and optional amount. Download and test it with Qrivora before sharing.",
    heading: "Free UPI QR code generator",
    intro: "Create a UPI QR code to share a payment address with compatible UPI apps. Enter the UPI ID and optional payee details, then scan-test the code before displaying it.",
    sections: [
      { heading: "What a UPI QR code contains", paragraphs: ["A UPI QR code can encode a payment address, payee name, optional amount and payment note. When someone scans it with a compatible UPI app, the app can use those details to prepare a payment. The QR code itself does not transfer money or confirm that a payment has succeeded."] },
      { heading: "Create and check your UPI payment QR", paragraphs: ["Enter the UPI ID carefully and add the payee name or amount only when appropriate. Download the QR image, scan it with a compatible payment app and check the displayed recipient and amount before sharing or printing it.", "If you are collecting payments for a business, test the final printed size and keep the code somewhere customers can scan it without obstruction."] },
      { heading: "Use payment QR codes safely", paragraphs: ["Never enter or share your UPI PIN to receive money. Verify the recipient details in your payment app before approving a transaction. Qrivora creates the QR image but does not process payments, hold funds or verify that a UPI ID belongs to a particular person or business."] }
    ],
    links: [["Create another QR type", "/create-qr"], ["QR code guide", "/qr-code-guide"], ["Business QR code ideas", "/business-social-qr-code"]]
  },
  {
    path: "/business-social-qr-code",
    title: "QR Codes for Businesses | Qrivora",
    description: "Use business QR codes for menus, business cards, storefronts, product information, customer contact and social profiles.",
    heading: "QR codes for businesses",
    intro: "Give customers a quick way to reach the information your business wants to share. A well-tested QR code can connect printed material, packaging and physical locations with useful online destinations.",
    sections: [
      { heading: "Where businesses can use QR codes", paragraphs: ["Restaurants and cafés can link to menus, opening hours, booking information and location details. Retailers can share product pages, care instructions, warranty details and customer support. Service providers can link to appointment pages, contact information and business profiles.", "A business card or storefront can use a Social QR profile to bring several public channels together, while a standard QR code can open one specific page or action."] },
      { heading: "Choose a destination customers can use", paragraphs: ["Use a page that works well on mobile and keep the information current. If the code opens a menu or product page, check that the page is public and does not require an unexpected sign-in. If it opens a payment or contact action, verify the details before printing."] },
      { heading: "Print and scan checklist", paragraphs: ["Use strong contrast, leave a clear border around the code and choose a size that matches the scanning distance. Test the final downloaded file on more than one phone and in the lighting where it will be displayed. Recheck printed codes whenever you change the destination."] }
    ],
    links: [["Create a QR code", "/create-qr"], ["QR code guide", "/qr-code-guide"], ["How Social QR works", "/how-it-works"]]
  },
  {
    path: "/how-it-works",
    title: "How Social QR Profiles Work | Qrivora",
    description: "Create a social profile, add your public links, customize your page and share everything with one Qrivora QR code.",
    heading: "How it works",
    intro: "A Qrivora Social QR profile brings several public links together on one page. Share the page address or its QR code so people can find the channels you choose to publish.",
    sections: [
      { heading: "1. Add your links", paragraphs: ["Create an account, choose a profile name and add the social accounts or websites you want people to visit. Check each destination address carefully and use public links that you control."] },
      { heading: "2. Make the page yours", paragraphs: ["Add a display name, profile details and an optional photo. Review the page as a visitor would see it. A published Social QR profile is public, so do not include passwords, private account details or information you do not want to share."] },
      { heading: "3. Share one QR code", paragraphs: ["Publish your profile, open its public page and download the QR code. Scan the downloaded image before printing it or adding it to a website, business card, event display or social post. You can return to your account to update the profile links later."] },
      { heading: "Social QR or standard QR?", paragraphs: ["Use a Social QR profile when several links should appear on one page. Use the standard QR generator when you want one code to open a website, contact card, Wi-Fi network, UPI payment or another supported destination. Standard QR creation does not require an account."] }
    ],
    links: [["Build your profile", "/hosted"], ["Create a standard QR", "/create-qr"], ["Help center", "/help"]]
  },
  {
    path: "/qr-code-guide",
    title: "QR Code Guide: Create, Test and Print | Qrivora",
    description: "Learn how to create, customize, test and share QR codes, with practical tips for reliable scanning on screens and in print.",
    heading: "QR code guide",
    intro: "A QR code works best when it opens the right destination and can be scanned easily in the place where people will use it. Follow these steps before sharing a code.",
    sections: [
      { heading: "Choose the right QR type", paragraphs: ["Decide what should happen after a scan. A website QR opens a page; a contact QR can share details; a Wi-Fi QR can help someone join a network; and a UPI QR can open a supported payment app. Use a Social QR profile when you want to share several public links from one page."] },
      { heading: "Keep the code easy to scan", paragraphs: ["Use strong contrast between the QR pattern and its background. Leave a clear border around the code, avoid stretching or cropping the image, and do not cover important parts of the pattern with text or decoration. If you add a logo, test the final output rather than assuming it will scan."] },
      { heading: "Test the final image", paragraphs: ["Scan the downloaded file on more than one phone. For printed material, test the actual printed size, viewing distance and lighting. Confirm that the destination opens quickly and works on a mobile screen."] },
      { heading: "Keep the destination available", paragraphs: ["A QR code stores the destination or data that was encoded when it was created. If a website address changes, the old code will still point to the old address. Use destinations you control and review printed codes when you update your links."] }
    ],
    links: [["Create a QR code", "/create-qr"], ["Social QR profiles", "/how-it-works"], ["Business QR ideas", "/business-social-qr-code"]]
  },
  {
    path: "/about",
    title: "About Qrivora | Simple QR Codes and Social Profiles",
    description: "Learn about Qrivora's free QR generator and social profile pages for sharing public links from one scannable destination.",
    heading: "About Qrivora",
    intro: "Qrivora makes it easier to create QR codes and share the public links people need to find you online.",
    sections: [
      { heading: "Two ways to share", paragraphs: ["The standard QR generator creates codes for websites and other supported information, including contact details, Wi-Fi, WhatsApp, UPI payments and locations. It is available without creating an account.", "A hosted Social QR profile brings several public social links together on one Qrivora page. Account holders can update or delete the profiles they own."] },
      { heading: "Designed for people and small businesses", paragraphs: ["Individuals, creators, clubs, event organisers and businesses can use a single QR code to connect a printed card, screen or physical location with the right online destination."] },
      { heading: "Share with care", paragraphs: ["Published Social QR profiles are public. Check your profile and every destination before sharing, and only publish information you are comfortable making available to anyone with the link."] }
    ],
    links: [["How it works", "/how-it-works"], ["Create a QR code", "/create-qr"], ["Contact", "/contact"]]
  },
  {
    path: "/help",
    title: "Qrivora Help Center | QR Codes and Social Profiles",
    description: "Get help creating QR codes, setting up social profiles, managing links, accessing your account and reporting unsafe profiles.",
    heading: "Help center",
    intro: "Find answers about creating standard QR codes and managing hosted Social QR profiles.",
    sections: [
      { heading: "Do I need an account to create a QR code?", paragraphs: ["No. The standard QR generator is available without signing in. An account is required to create and manage a hosted Social QR profile."] },
      { heading: "How do I create a Social QR profile?", paragraphs: ["Create an account, open the hosted profile creator, add a display name and at least one public HTTPS link, review the page and publish it."] },
      { heading: "Can anyone see my published profile?", paragraphs: ["Yes. Anyone with a published profile link or QR code can view its public details and follow its links. Do not add passwords or private information."] },
      { heading: "How do I update or remove a profile?", paragraphs: ["Sign in and open your account dashboard to manage profiles you own. You can update profile details and links or delete a profile."] },
      { heading: "What if a QR code does not scan?", paragraphs: ["Check that the code has not been stretched, cropped or printed too small. Test the original downloaded image and confirm that its destination works when opened directly."] },
      { heading: "How do I report an unsafe profile?", paragraphs: ["Use the Report a profile page or the report link on a public profile. Include the public profile address and choose the reason that best describes the concern."] }
    ],
    links: [["Report a profile", "/report"], ["Contact Qrivora", "/contact"], ["QR code guide", "/qr-code-guide"]]
  },
  {
    path: "/contact",
    title: "Contact Qrivora | Support and Feedback",
    description: "Contact Qrivora for account support, QR code questions, feedback or help with a public Social QR profile.",
    heading: "Contact Qrivora",
    intro: "We welcome questions, feedback and support requests about Qrivora.",
    sections: [
      { heading: "Email support", paragraphs: ["For general questions, account help and product feedback, email khelkutumb@gmail.com. If your request concerns a public profile, include its public Qrivora URL where relevant."] },
      { heading: "Help with QR codes", paragraphs: ["For a scanning problem, tell us whether it happens with the downloaded image or a printed copy, which device you tested and whether the destination opens when visited directly."] },
      { heading: "Keep your account secure", paragraphs: ["Never send your password, one-time verification code or private edit key in an email. For unsafe public profiles, use the dedicated report form so the concern can be reviewed."] }
    ],
    links: [["Help center", "/help"], ["Report a profile", "/report"]]
  },
  {
    path: "/privacy",
    title: "Qrivora Privacy Policy | Accounts and Public Profiles",
    description: "Understand how Qrivora handles account details, public profile information, photos, reports and third-party links.",
    heading: "Privacy policy",
    intro: "This summary explains the main information used to provide Qrivora accounts, QR codes and hosted Social QR profiles. Read the full policy in the Qrivora app for details.",
    sections: [
      { heading: "Account and profile information", paragraphs: ["Account authentication uses the information needed to let you sign in and recover access. Public profile details, photos and social links are displayed when you choose to publish them. Your account email is not shown as part of a public Social QR profile."] },
      { heading: "Reports and external services", paragraphs: ["Profile reports include the profile reference, selected reason and details you choose to submit so the concern can be reviewed. External social networks and websites have their own privacy policies and control what happens after a visitor follows their links."] },
      { heading: "Your choices", paragraphs: ["You can update or delete account-owned profiles from your account dashboard. Do not publish sensitive information on a public profile."] }
    ],
    links: [["Terms of use", "/terms"], ["Contact", "/contact"], ["Help center", "/help"]]
  },
  {
    path: "/terms",
    title: "Qrivora Terms of Use | QR Codes and Social Profiles",
    description: "Read the rules for creating QR codes, publishing social profiles, sharing links and using Qrivora responsibly.",
    heading: "Terms of use",
    intro: "Use Qrivora lawfully and responsibly. These key points summarize how standard QR creation and hosted Social QR profiles should be used.",
    sections: [
      { heading: "Your links and content", paragraphs: ["You are responsible for the names, descriptions and destinations you submit. Do not use profiles for impersonation, harassment, scams, malware, unlawful material or misleading links. Only publish information you have permission to share."] },
      { heading: "Public profiles", paragraphs: ["Published Social QR profiles are publicly accessible. Anyone who scans or receives the profile link may view its content and follow its external links. Do not use a public profile to store confidential information."] },
      { heading: "External destinations and availability", paragraphs: ["Qrivora does not control third-party websites linked from profiles. Features may change or be temporarily unavailable as the service is maintained. Keep your own copy of important links and information."] }
    ],
    links: [["Privacy policy", "/privacy"], ["Disclaimer", "/disclaimer"], ["Report a profile", "/report"]]
  },
  {
    path: "/disclaimer",
    title: "Qrivora Disclaimer | QR Codes and External Links",
    description: "Important information about QR codes, user-submitted public profiles, third-party destinations and scanning reliability.",
    heading: "Disclaimer",
    intro: "Qrivora provides QR creation tools and hosted Social QR profiles. A QR code is a convenient way to open information, not proof that a destination is safe or authentic.",
    sections: [
      { heading: "Check the destination", paragraphs: ["Always verify a QR destination before entering passwords, payment details or other sensitive information. User-submitted profile names and links are not automatically verified or endorsed by Qrivora."] },
      { heading: "Third-party services", paragraphs: ["External websites and social platforms are operated independently. Their availability, content, security and privacy practices are controlled by those providers."] },
      { heading: "Availability and scanning", paragraphs: ["We work to keep Qrivora available, but cannot guarantee uninterrupted service, error-free scanning on every device or the continued availability of external destinations."] }
    ],
    links: [["Report a profile", "/report"], ["Contact", "/contact"], ["Terms of use", "/terms"]]
  },
  {
    path: "/report",
    title: "Report a Qrivora Profile | Safety and Abuse Reports",
    description: "Report a public Qrivora profile for spam, impersonation, abusive content or suspicious links and help keep visitors safer.",
    heading: "Report a profile",
    intro: "Use the report form to flag a public Qrivora Social QR profile that may contain spam, impersonation, harassment or a suspicious destination.",
    sections: [
      { heading: "What to include", paragraphs: ["Provide the public profile address and choose the reason that best describes the concern. Add only details that help identify the issue. Do not submit passwords, payment information or unrelated personal information."] },
      { heading: "What happens next", paragraphs: ["Reports are collected for review to help protect visitors. Submitting a report does not guarantee removal or a particular response time. For other support requests, contact Qrivora directly."] }
    ],
    links: [["Contact Qrivora", "/contact"], ["Help center", "/help"]]
  }
];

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
  return '<style id="qrivora-seo-fallback-style">.qrivora-seo-fallback{max-width:760px;margin:0 auto;padding:32px 22px 64px;color:#172033;font:16px/1.7 system-ui,-apple-system,Segoe UI,sans-serif}.qrivora-seo-fallback h1{font-size:clamp(30px,5vw,44px);line-height:1.1;margin:8px 0 14px}.qrivora-seo-fallback h2{font-size:22px;line-height:1.25;margin:30px 0 10px}.qrivora-seo-fallback p{margin:0 0 14px}.qrivora-seo-fallback ul{padding-left:22px}.qrivora-seo-fallback a{color:inherit;text-decoration:underline;text-underline-offset:3px}.qrivora-seo-fallback .brand{font-size:12px;font-weight:800;letter-spacing:.16em;color:#667085}.qrivora-seo-fallback nav{border-top:1px solid #e5e7eb;margin-top:32px;padding-top:16px}.qrivora-seo-fallback nav ul{display:flex;flex-wrap:wrap;gap:10px 20px;list-style:none;padding:0}</style>' +
    '<main class="qrivora-seo-fallback"><header><p class="brand">QRIVORA</p><h1>' + escapeHtml(page.heading) + "</h1><p>" + escapeHtml(page.intro) + "</p></header>" +
    sections + '<nav aria-label="Related Qrivora pages"><h2>Explore Qrivora</h2><ul>' + links + "</ul></nav></main>";
}

for (const page of pages) {
  const canonical = origin + page.path;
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
  html = setTag(html, /<meta property="og:type" content="[^"]*"[^>]*>/iu, '<meta property="og:type" content="website">');
  html = setTag(html, /<meta property="og:site_name" content="[^"]*"[^>]*>/iu, '<meta property="og:site_name" content="Qrivora">');
  html = setTag(html, /<meta property="og:image" content="[^"]*"[^>]*>/iu, '<meta property="og:image" content="' + origin + '/qrivora-logo.svg">');
  html = setTag(html, /<meta name="twitter:card" content="[^"]*"[^>]*>/iu, '<meta name="twitter:card" content="summary">');

  const rootPattern = /<div id="root"><\/div>/u;
  if (!rootPattern.test(html)) throw new Error("Could not find the application root for " + page.path);
  html = html.replace(rootPattern, '<div id="root">' + renderFallback(page) + "</div>");

  const jsonLd = page.path === "/"
    ? { "@context": "https://schema.org", "@graph": [
        { "@type": "Organization", "@id": origin + "/#organization", name: "Qrivora", url: origin + "/" },
        { "@type": "WebSite", "@id": origin + "/#website", name: "Qrivora", url: origin + "/", publisher: { "@id": origin + "/#organization" } },
        { "@type": "WebPage", "@id": canonical + "#webpage", name: page.title, description: page.description, url: canonical, isPartOf: { "@id": origin + "/#website" } }
      ] }
    : page.path === "/create-qr"
      ? { "@context": "https://schema.org", "@type": "WebApplication", name: "Qrivora Free QR Code Generator", applicationCategory: "UtilitiesApplication", operatingSystem: "Any", url: canonical, description: page.description }
      : { "@context": "https://schema.org", "@type": "WebPage", name: page.title, description: page.description, url: canonical, isPartOf: { "@type": "WebSite", name: "Qrivora", url: origin + "/" } };
  html = html.replace("</head>", '<script id="qrivora-prerendered-structured-data" type="application/ld+json">' + JSON.stringify(jsonLd) + "</script>\n</head>");

  const output = page.path === "/" ? path.join(dist, "index.html") : path.join(dist, page.path.slice(1), "index.html");
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, html, "utf8");
}

console.log("Prerendered " + pages.length + " public Qrivora pages with route-specific initial HTML, metadata and structured data.");
