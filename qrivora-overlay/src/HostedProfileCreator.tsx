import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { createHostedProfile, parseLinkLines } from "./qrivoraApi";

export default function HostedProfileCreator() {
  const [displayName, setDisplayName] = useState("");
  const [slug, setSlug] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [linksText, setLinksText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{slug:string; editKey:string} | null>(null);
  const profileUrl = result ? `${window.location.origin}/p/${result.slug}` : "";
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const cleanSlug = slug.trim().toLowerCase();
      const created = await createHostedProfile({ slug: cleanSlug, displayName, headline, bio, links: parseLinkLines(linksText) });
      setResult({ slug: created.profile.slug, editKey: created.editKey });
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to create profile."); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:py-16">
    <div className="mx-auto max-w-2xl">
      <a href="/" className="text-sm font-semibold text-slate-500 hover:text-slate-900">← Back to Qrivora</a>
      <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-slate-500">No account required</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Create your hosted profile</h1>
        <p className="mt-3 text-slate-600">Bring your links together on one page. Your private edit key is issued once and is not recoverable.</p>
        {!result ? <form onSubmit={submit} className="mt-8 space-y-5">
          <label className="block text-sm font-semibold">Your name<input required maxLength={80} value={displayName} onChange={e=>setDisplayName(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" placeholder="Alex Morgan"/></label>
          <label className="block text-sm font-semibold">Profile URL slug<input required minLength={3} maxLength={30} pattern="[a-z0-9][a-z0-9-]*[a-z0-9]" value={slug} onChange={e=>setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,""))} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" placeholder="alex-morgan"/><span className="mt-1 block text-xs font-normal text-slate-500">Your link: {window.location.origin}/p/{slug || "your-name"}</span></label>
          <label className="block text-sm font-semibold">Headline<input maxLength={120} value={headline} onChange={e=>setHeadline(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" placeholder="Designer · Creator · Founder"/></label>
          <label className="block text-sm font-semibold">About you<textarea maxLength={1000} rows={4} value={bio} onChange={e=>setBio(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" placeholder="A short introduction…"/></label>
          <label className="block text-sm font-semibold">Social links<textarea rows={5} value={linksText} onChange={e=>setLinksText(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" placeholder={"Instagram | https://instagram.com/yourname\nLinkedIn | https://linkedin.com/in/yourname\nWebsite | https://example.com"}/><span className="mt-1 block text-xs font-normal text-slate-500">One per line: Label | https://your-link</span></label>
          {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className="w-full rounded-xl bg-slate-900 px-5 py-4 font-semibold text-white disabled:opacity-60">{busy ? "Creating…" : "Create hosted profile"}</button>
        </form> : <div className="mt-8 space-y-5">
          <div className="rounded-2xl bg-emerald-50 p-5 text-emerald-900"><h2 className="text-xl font-bold">Your profile is ready</h2><p className="mt-1 text-sm">Save your edit key now. It is shown only once.</p></div>
          <div className="flex justify-center rounded-2xl border border-slate-200 p-6"><QRCodeSVG value={profileUrl} size={180}/></div>
          <label className="block text-sm font-semibold">Public profile URL<div className="mt-2 flex gap-2"><input readOnly value={profileUrl} className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-3 font-normal"/><button onClick={()=>navigator.clipboard?.writeText(profileUrl)} className="rounded-xl border border-slate-300 px-4">Copy</button></div></label>
          <label className="block text-sm font-semibold">Private edit key<div className="mt-2 break-all rounded-xl border border-amber-300 bg-amber-50 p-4 font-mono text-xs font-normal text-amber-950">{result.editKey}</div></label>
          <button onClick={()=>navigator.clipboard?.writeText(result.editKey)} className="w-full rounded-xl border border-slate-300 px-5 py-3 font-semibold">Copy edit key</button>
          <a href={profileUrl} className="block rounded-xl bg-slate-900 px-5 py-4 text-center font-semibold text-white">View your profile</a>
          <a href={`/edit-profile?slug=${encodeURIComponent(result.slug)}`} className="block text-center text-sm font-semibold underline">Open profile editor</a>
        </div>}
      </div>
    </div>
  </main>;
}
