const groups = [
  {
    title: "Learn",
    links: [
      { href: "/create-qr", label: "QR code generator" },
      { href: "/upi-qr-code-generator", label: "UPI QR code" },
      { href: "/business-social-qr-code", label: "For businesses" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/qr-code-guide", label: "QR code guide" },
      { href: "/help", label: "Help center" },
    ],
  },
  {
    title: "Qrivora",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
      { href: "/disclaimer", label: "Disclaimer" },
      { href: "/report", label: "Report a profile" },
      { href: "mailto:khelkutumb@gmail.com?subject=Qrivora%20support", label: "Email support" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer
      className="qrivora-footer border-t px-4 py-4 sm:py-5"
      style={{
        background: "var(--qr-surface, #ffffff)",
        color: "var(--qr-text-secondary, #46536a)",
        borderColor: "var(--qr-border, #e3e8f0)",
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
        <div className="grid flex-1 grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 sm:gap-y-2">
          {groups.map((group) => (
            <nav key={group.title} aria-label={`${group.title} links`} className="min-w-0">
              <h2
                className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em]"
                style={{ color: "var(--qr-muted, #718096)" }}
              >
                {group.title}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium">
                {group.links.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="whitespace-nowrap transition-colors hover:underline hover:underline-offset-4"
                    style={{ color: "var(--qr-text-secondary, #46536a)" }}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </nav>
          ))}
        </div>
        <p
          className="shrink-0 text-[11px] sm:pt-0.5"
          style={{ color: "var(--qr-muted, #718096)" }}
        >
          © {new Date().getFullYear()} Qrivora
        </p>
      </div>
    </footer>
  );
}
