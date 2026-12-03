const links = [
  { href: "/about", label: "About" },
  { href: "/help", label: "Help" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/report", label: "Report a profile" },
];

export default function SiteFooter() {
  return <footer className="qrivora-footer border-t px-4 py-9" style={{ background: "var(--qr-surface, #ffffff)", color: "var(--qr-text-secondary, #46536a)", borderColor: "var(--qr-border, #e3e8f0)" }}>
    <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <a href="/" className="text-base font-extrabold tracking-tight" style={{ color: "var(--qr-text, #172033)" }}>Qrivora</a>
        <p className="mt-1 text-xs leading-5">Simple QR codes. One link for your social presence.</p>
      </div>
      <nav aria-label="Footer navigation" className="flex max-w-2xl flex-wrap gap-x-5 gap-y-3 text-xs font-semibold">
        {links.map(link => <a key={link.href} href={link.href} className="transition hover:underline hover:underline-offset-4" style={{ color: "var(--qr-text-secondary, #46536a)" }}>{link.label}</a>)}
      </nav>
      <p className="text-xs" style={{ color: "var(--qr-muted, #718096)" }}>© {new Date().getFullYear()} Qrivora</p>
    </div>
  </footer>;
}
