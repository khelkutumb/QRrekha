import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { createHostedProfile, parseLinkLines } from "./qrivoraApi";

type SocialLink = { id: number; label: string; url: string };

function makeSlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);
}

function normaliseUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export default function HostedProfileCreator() {
  const [displayName, setDisplayName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [links, setLinks] = useState<SocialLink[]>([{ id: 1, label: "Instagram", url: "" }]);
  const [nextLinkId, setNextLinkId] = useState(2);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ slug: string; editKey: string } | null>(null);
  const [copied, setCopied] = useState("");
  const profileUrl = result ? `${window.location.origin}/p/${result.slug}` : `${window.location.origin}/p/${slug || "your-name"}`;

  function updateLink(id: number, field: "label" | "url", value: string) {
    setLinks(current => current.map(link => link.id === id ? { ...link, [field]: value } : link));
  }

  function addLink() {
    if (links.length >= 12) return;
    setLinks(current => [...current, { id: nextLinkId, label: "", url: "" }]);
    setNextLinkId(value => value + 1);
  }

  function removeLink(id: number) {
    setLinks(current => current.filter(link => link.id !== id));
  }

  async function copyValue(value: string, kind: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
    } catch {
      setError("Copy was blocked by your browser. Select and copy the text instead.");
    }
  }

  function downloadEditKey() {
    if (!result) return;
    const file = new Blob([
      `Qrivora private edit key\nProfile: ${profileUrl}\n\n${result.editKey}\n\nKeep this key private. Anyone with it can edit or delete your profile. Qrivora cannot recover it.\n`
    ], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `qrivora-${result.slug}-edit-key.txt`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadQr() {
    const svg = document.getElementById("qrivora-created-qr");
    if (!svg) return;
    const source = new XMLSerializer().serializeToString(svg);
    const file = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `qrivora-${result?.slug || "social-profile"}-qr.svg`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const cleanSlug = slug.trim().toLowerCase();
      const filledLinks = links.filter(link => link.label.trim() || link.url.trim());
      if (!displayName.trim()) throw new Error("Enter your name to continue.");
      if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(cleanSlug)) {
        throw new Error("Your profile name must be 3–30 characters, using letters, numbers or hyphens.");
      }
      if (!filledLinks.length) throw new Error("Add at least one social link to create your profile.");
      const linkLines = filledLinks.map(link => {
        if (!link.label.trim() || !link.url.trim()) throw new Error("Complete both the platform name and URL for each link, or remove the empty row.");
        return `${link.label.trim()} | ${normaliseUrl(link.url)}`;
      }).join("\n");
      const parsedLinks = parseLinkLines(linkLines);
      const created = await createHostedProfile({
        slug: cleanSlug,
        displayName: displayName.trim(),
        headline: headline.trim(),
        bio: bio.trim(),
        links: parsedLinks
      });
      setResult({ slug: created.profile.slug, editKey: created.editKey });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create your profile. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="min-h-screen bg-slate-50 px-4 py-7 text-slate-900 sm:py-12">
    <div className="mx-auto max-w-3xl">
      <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-slate-900">← Back to Qrivora</a>
      <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm sm:mt-7">
        <div className="border-b border-slate-100 px-5 py-6 sm:px-9 sm:py-8">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-500">Your links. One profile. One QR.</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Create your social page</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">Bring your social accounts together in one shareable page. Anyone who scans your QR can open all your links.</p>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500"/>Free to create</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500"/>No account needed</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500"/>Share one QR</span>
          </div>
        </div>

        {!result ? <form onSubmit={submit} className="space-y-7 px-5 py-6 sm:px-9 sm:py-8">
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-bold tracking-tight">1. Your profile</h2>
              <p className="mt-1 text-sm text-slate-500">Choose the name people will see when they scan your QR.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">Display name
                <input required maxLength={80} value={displayName} onChange={event => {
                  const value = event.target.value;
                  setDisplayName(value);
                  if (!slugEdited) setSlug(makeSlug(value));
                }} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-normal outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10" placeholder="e.g. Rohit Sharma"/>
              </label>
              <label className="block text-sm font-semibold">Your profile address
                <input required minLength={3} maxLength={30} pattern="[a-z0-9][a-z0-9-]*[a-z0-9]" value={slug} onChange={event => {
                  setSlugEdited(true);
                  setSlug(event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "").replace(/--+/g, "-").slice(0, 30));
                }} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-normal outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10" placeholder="rohit-sharma"/>
                <span className="mt-2 block break-all text-xs font-normal text-slate-500">{window.location.host}/p/{slug || "your-name"}</span>
              </label>
            </div>
            <label className="mt-4 block text-sm font-semibold">Short headline <span className="font-normal text-slate-400">(optional)</span>
              <input maxLength={120} value={headline} onChange={event => setHeadline(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-normal outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10" placeholder="Creator · Student · Entrepreneur"/>
            </label>
            <label className="mt-4 block text-sm font-semibold">About you <span className="font-normal text-slate-400">(optional)</span>
              <textarea maxLength={1000} rows={3} value={bio} onChange={event => setBio(event.target.value)} className="mt-2 w-full resize-y rounded-xl border border-slate-300 bg-white px-4 py-3 text-base font-normal outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10" placeholder="A short introduction…"/>
            </label>
          </section>

          <div className="border-t border-slate-100"/>
          <section>
            <div className="mb-4 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold tracking-tight">2. Add your links</h2>
                <p className="mt-1 text-sm text-slate-500">Add the social profiles and websites you want people to find.</p>
              </div>
              <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{links.length}/12</span>
            </div>
            <div className="space-y-3">
              {links.map((link, index) => <div key={link.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-slate-500">Link {index + 1}</span>
                  {links.length > 1 && <button type="button" onClick={() => removeLink(link.id)} className="text-xs font-semibold text-slate-500 transition hover:text-red-600">Remove</button>}
                </div>
                <div className="grid gap-3 sm:grid-cols-[minmax(0,.75fr)_minmax(0,1.25fr)]">
                  <label className="block text-sm font-medium">Platform name
                    <input value={link.label} onChange={event => updateLink(link.id, "label", event.target.value)} maxLength={60} className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-slate-900" placeholder="Instagram"/>
                  </label>
                  <label className="block text-sm font-medium">Profile or website URL
                    <input value={link.url} onChange={event => updateLink(link.id, "url", event.target.value)} type="text" inputMode="url" className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-slate-900" placeholder="https://instagram.com/yourname"/>
                  </label>
                </div>
              </div>)}
            </div>
            <button type="button" onClick={addLink} disabled={links.length >= 12} className="mt-3 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">+ Add another link</button>
            <p className="mt-2 text-xs text-slate-500">Use a full public profile URL. Up to 12 links.</p>
          </section>

          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="border-t border-slate-100 pt-5">
            <button type="submit" disabled={busy} className="w-full rounded-xl bg-slate-900 px-5 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-slate-700 disabled:cursor-wait disabled:opacity-60">{busy ? "Creating your profile…" : "Create my social QR"}</button>
            <p className="mt-3 text-center text-xs leading-5 text-slate-500">Your profile page and QR code will be created together. No login required.</p>
          </div>
        </form> : <div className="px-5 py-7 sm:px-9 sm:py-9">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <p className="text-sm font-bold text-emerald-800">Profile created</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-emerald-950">Your social QR is ready.</h2>
            <p className="mt-2 text-sm leading-6 text-emerald-900">Your page is live. Save your private edit key before leaving this screen.</p>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-center">
            <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5">
              <div className="rounded-xl bg-white p-2"><QRCodeSVG id="qrivora-created-qr" value={profileUrl} size={220} level="H" marginSize={2}/></div>
              <p className="mt-3 text-sm font-semibold">Scan to open your page</p>
              <button type="button" onClick={downloadQr} className="mt-3 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold transition hover:bg-slate-50">Download QR code (SVG)</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold">Your public profile link</label>
                <div className="mt-2 break-all rounded-xl bg-slate-100 px-3 py-3 text-sm">{profileUrl}</div>
                <button type="button" onClick={() => copyValue(profileUrl, "link")} className="mt-2 text-sm font-semibold underline underline-offset-4">{copied === "link" ? "Copied" : copied === "copy-failed" ? "Copy unavailable — select the link above" : "Copy profile link"}</button>
              </div>
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
                <p className="text-sm font-bold text-amber-950">Private edit key</p>
                <p className="mt-1 text-xs leading-5 text-amber-900">This key is shown once. Anyone with it can edit or delete your profile. Keep it private.</p>
                <div className="mt-3 max-h-20 overflow-auto break-all rounded-lg bg-white/70 p-3 font-mono text-xs text-amber-950">{result.editKey}</div>
                <button type="button" onClick={() => copyValue(result.editKey, "key")} className="mt-3 w-full rounded-lg border border-amber-400 px-3 py-2.5 text-sm font-semibold text-amber-950">{copied === "key" ? "Copied" : copied === "copy-failed" ? "Copy unavailable — select the key above" : "Copy edit key"}</button>
                <button type="button" onClick={downloadEditKey} className="mt-2 w-full rounded-lg bg-amber-900 px-3 py-2.5 text-sm font-semibold text-white">Save edit key as a file</button>
              </div>
              <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="block rounded-xl bg-slate-900 px-5 py-3.5 text-center text-sm font-semibold text-white transition hover:bg-slate-700">Open my public page ↗</a>
              <a href={`/edit-profile?slug=${encodeURIComponent(result.slug)}`} className="block text-center text-sm font-semibold text-slate-600 underline underline-offset-4">Edit profile</a>
            </div>
          </div>
        </div>}
      </div>
    </div>
  </main>;
}
