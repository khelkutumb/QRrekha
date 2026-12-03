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
  return <footer className="qrivora-footer border-t border-slate-200 bg-white px-4 py-9 text-slate-600">
    <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <a href="/" className="text-base font-extrabold tracking-tight text-slate-900">Qrivora</a>
        <p className="mt-1 text-xs leading-5">Simple QR codes. One link for your social presence.</p>
      </div>
      <nav aria-label="Footer navigation" className="flex max-w-2xl flex-wrap gap-x-5 gap-y-3 text-xs font-semibold">
        {links.map(link => <a key={link.href} href={link.href} className="transition hover:text-slate-950 hover:underline hover:underline-offset-4">{link.label}</a>)}
      </nav>
      <p className="text-xs text-slate-400">© {new Date().getFullYear()} Qrivora</p>
    </div>
  </footer>;
}
