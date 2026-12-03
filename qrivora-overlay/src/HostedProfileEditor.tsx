import { useEffect, useState } from "react";
import { deleteHostedProfile, fetchHostedProfile, parseLinkLines, rotateHostedProfileKey, updateHostedProfile } from "./qrivoraApi";

export default function HostedProfileEditor() {
  const params = new URLSearchParams(window.location.search);
  const [slug,setSlug] = useState(params.get("slug") || "");
  const [editKey,setEditKey] = useState("");
  const [displayName,setDisplayName] = useState("");
  const [headline,setHeadline] = useState("");
  const [bio,setBio] = useState("");
  const [linksText,setLinksText] = useState("");
  const [loaded,setLoaded] = useState(false);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const [newKey,setNewKey] = useState("");
  const [error,setError] = useState("");
  async function load() {
    setBusy(true); setError(""); setMessage("");
    try {
      const data = await fetchHostedProfile(slug.trim().toLowerCase());
      setDisplayName(data.profile.display_name); setHeadline(data.profile.headline || ""); setBio(data.profile.bio || "");
      setLinksText(data.links.map(x=>`${x.label} | ${x.url}`).join("\n")); setLoaded(true);
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to load profile."); }
    finally { setBusy(false); }
  }
  useEffect(()=>{ if (params.get("slug")) setSlug(params.get("slug")!); },[]);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      await updateHostedProfile({ slug:slug.trim().toLowerCase(), editKey, displayName, headline, bio, links:parseLinkLines(linksText) });
      setMessage("Profile updated successfully.");
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to update profile."); }
    finally { setBusy(false); }
  }
  async function rotate() {
    if (!confirm("Rotate your edit key? The current key will stop working.")) return;
    setBusy(true); setError(""); setMessage("");
    try { const r=await rotateHostedProfileKey(slug.trim().toLowerCase(),editKey); setEditKey(r.editKey); setNewKey(r.editKey); setMessage("New edit key issued. Copy and save it now; the previous key no longer works."); }
    catch(e) { setError(e instanceof Error ? e.message : "Unable to rotate key."); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!confirm("Permanently delete this hosted profile? This cannot be undone.")) return;
    setBusy(true); setError(""); setMessage("");
    try { await deleteHostedProfile(slug.trim().toLowerCase(),editKey); window.location.href="/"; }
    catch(e) { setError(e instanceof Error ? e.message : "Unable to delete profile."); }
    finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:py-14"><div className="mx-auto max-w-2xl">
    <a href="/" className="text-sm font-semibold text-slate-500">← Back to Qrivora</a>
    <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:mt-6 sm:p-10">
      <h1 className="text-3xl font-bold tracking-tight">Edit hosted profile</h1>
      <p className="mt-2 text-slate-600">Enter your profile slug and private edit key. Your key stays in this page only.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">Profile slug<input value={slug} onChange={e=>setSlug(e.target.value.toLowerCase())} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal"/></label>
        <label className="text-sm font-semibold">Private edit key<input type="password" value={editKey} onChange={e=>setEditKey(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal" placeholder="64-character key"/></label>
      </div>
      <button onClick={load} disabled={busy || !slug} className="mt-4 rounded-xl border border-slate-300 px-5 py-3 font-semibold disabled:opacity-50">{busy ? "Loading…" : "Load profile"}</button>
      {newKey && <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-amber-900">New edit key — save it now</p><p className="mt-2 break-all font-mono text-xs text-amber-950">{newKey}</p><button type="button" onClick={()=>navigator.clipboard?.writeText(newKey)} className="mt-3 rounded-lg border border-amber-400 px-3 py-2 text-sm font-semibold text-amber-950">Copy new key</button></div>}
      {loaded && <form onSubmit={save} className="mt-7 space-y-4">
        <label className="block text-sm font-semibold">Display name<input value={displayName} maxLength={80} onChange={e=>setDisplayName(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal"/></label>
        <label className="block text-sm font-semibold">Headline<input value={headline} maxLength={120} onChange={e=>setHeadline(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal"/></label>
        <label className="block text-sm font-semibold">About<textarea rows={4} maxLength={1000} value={bio} onChange={e=>setBio(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal"/></label>
        <label className="block text-sm font-semibold">Social links<textarea rows={5} value={linksText} onChange={e=>setLinksText(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 font-normal"/><span className="mt-1 block text-xs font-normal text-slate-500">One per line: Label | https://your-link</span></label>
        <button disabled={busy} className="w-full rounded-xl bg-slate-900 px-5 py-4 font-semibold text-white disabled:opacity-50">{busy ? "Saving…" : "Save changes"}</button>
        <button type="button" onClick={rotate} disabled={busy} className="w-full rounded-xl border border-slate-300 px-5 py-3 font-semibold">Rotate edit key</button>
        <button type="button" onClick={remove} disabled={busy} className="w-full rounded-xl border border-red-200 px-5 py-3 font-semibold text-red-700">Delete hosted profile</button>
      </form>}
      {message && <p className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      {error && <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    </div>
  </div></main>;
}
