import { useEffect, useState } from "react";
import { deleteHostedProfile, fetchManageProfile, parseLinkLines, updateHostedProfile } from "./qrrekhaApi";
import { uploadProfileAvatar } from "./qrrekhaApi";

export default function HostedProfileEditor() {
  const slug = new URLSearchParams(window.location.search).get("slug") || "";
  const [editKey,setEditKey] = useState(()=>localStorage.getItem("qrrekha:edit-key:" + slug) || localStorage.getItem("qrivora:edit-key:" + slug) || "");
  const [displayName,setDisplayName] = useState("");
  const [headline,setHeadline] = useState("");
  const [bio,setBio] = useState("");
  const [avatarUrl,setAvatarUrl] = useState<string|null>(null);
  const [uploadingAvatar,setUploadingAvatar] = useState(false);
  const [links,setLinks] = useState<Array<{label:string;url:string}>>([]);
  const [isPublished,setIsPublished] = useState(true);
  const [loading,setLoading] = useState(true);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [message,setMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        if (!slug) throw new Error("No profile was selected.");
        const savedKey = localStorage.getItem("qrrekha:edit-key:" + slug) || localStorage.getItem("qrivora:edit-key:" + slug) || editKey;
        const profile = await fetchManageProfile(slug, savedKey);
        if (!active) return;
        setDisplayName(profile.display_name);
        setHeadline(profile.headline || "");
        setBio(profile.bio || "");
        setAvatarUrl(profile.avatar_url || null);
        setLinks(profile.links.map(link => ({ label: link.label, url: link.url })));
        setIsPublished(profile.is_published);
      } catch (e) { if (active) setError(e instanceof Error ? e.message : "Unable to load profile."); }
      finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [slug]);

  async function uploadAvatar(file?: File) {
    if (!file) return;
    if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Choose a JPG, PNG or WebP image under 5 MB."); return;
    }
    setUploadingAvatar(true); setError(""); setMessage("");
    try {
      const publicUrl = await uploadProfileAvatar(file);
      setAvatarUrl(publicUrl);
      setMessage("Photo uploaded. Save changes to update your public Social QR.");
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to upload profile photo."); }
    finally { setUploadingAvatar(false); }
  }

  function moveLink(index:number, direction:-1|1) {
    setLinks(current => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const lines = links.filter(x=>x.url.trim()).map(x=>`${x.label.trim()} | ${x.url.trim()}`).join("\n");
      const parsedLinks = parseLinkLines(lines);
      if (!parsedLinks.length) throw new Error("Add at least one social link before saving.");
      await updateHostedProfile({ slug, editKey: localStorage.getItem("qrrekha:edit-key:" + slug) || localStorage.getItem("qrivora:edit-key:" + slug) || "", displayName, headline, bio, avatarUrl, isPublished, links: parsedLinks });
      setMessage("Your profile has been updated.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save changes."); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!window.confirm("Permanently delete this Social QR profile? This cannot be undone.")) return;
    setBusy(true); setError("");
    try { await deleteHostedProfile(slug, localStorage.getItem("qrrekha:edit-key:" + slug) || localStorage.getItem("qrivora:edit-key:" + slug) || ""); localStorage.removeItem("qrrekha:edit-key:" + slug); localStorage.removeItem("qrivora:edit-key:" + slug); window.location.replace("/"); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to delete profile."); }
    finally { setBusy(false); }
  }

  if (loading) return <main className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">Loading your profile…</main>;
  if (error && !displayName) return <main className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10"><div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-sm"><h1 className="text-xl font-bold text-slate-900">Profile unavailable</h1><p role="alert" className="mt-3 text-sm leading-6 text-slate-600">{error}</p>{slug&&<div className="mt-5 text-left"><label className="block text-xs font-semibold text-slate-700">Have your private edit key? Paste it here<input value={editKey} onChange={e=>setEditKey(e.target.value.trim())} autoComplete="off" spellCheck={false} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 font-mono text-xs" placeholder="64-character private edit key"/></label><button type="button" onClick={()=>{localStorage.setItem("qrrekha:edit-key:"+slug,editKey);window.location.reload();}} disabled={!/^[a-f0-9]{64}$/.test(editKey)} className="mt-3 w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white disabled:opacity-40">Unlock profile</button></div>}<a href={`/login?next=${encodeURIComponent(window.location.pathname+window.location.search)}`} className="mt-5 inline-flex text-sm font-semibold text-slate-600 underline">Sign in to manage an account-owned profile</a><a href="/" className="mt-4 block text-xs text-slate-500 underline">Back to Qrrekha</a></div></main>;
  return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:py-12">
    <div className="mx-auto max-w-2xl">
      <a href="/account" className="text-sm font-semibold text-slate-500 hover:text-slate-900">← My account</a>
      <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-500">MANAGE YOUR SOCIAL QR</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Edit your profile</h1>
        <p className="mt-2 break-all text-sm text-slate-500">{window.location.host}/p/{slug}</p>
        {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <form onSubmit={save} className="mt-7 space-y-4">
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 p-4">
            <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-slate-100 text-xl font-bold text-slate-400">{avatarUrl ? <img src={avatarUrl} alt="Social QR profile" className="h-full w-full object-cover"/> : displayName.slice(0,2).toUpperCase()}</div>
            <div><p className="text-sm font-bold">Profile photo</p><p className="mt-1 text-xs text-slate-500">JPG, PNG or WebP · up to 5 MB</p><label className="mt-2 inline-flex cursor-pointer rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold">{uploadingAvatar?"Uploading…":"Upload photo"}<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploadingAvatar} onChange={e=>void uploadAvatar(e.target.files?.[0])}/></label>{avatarUrl&&<button type="button" onClick={()=>setAvatarUrl(null)} className="ml-3 text-xs font-semibold text-rose-600">Remove</button>}</div>
          </div>

          <label className="block text-sm font-semibold">Display name
            <input required maxLength={80} value={displayName} onChange={e=>setDisplayName(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-base font-normal outline-none focus:border-slate-900"/>
          </label>
          <label className="block text-sm font-semibold">Short headline <span className="font-normal text-slate-400">· optional</span>
            <input maxLength={120} value={headline} onChange={e=>setHeadline(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-base font-normal outline-none focus:border-slate-900"/>
          </label>
          <label className="block text-sm font-semibold">About you <span className="font-normal text-slate-400">· optional</span>
            <textarea rows={3} maxLength={1000} value={bio} onChange={e=>setBio(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-normal outline-none focus:border-slate-900"/>
          </label>
          <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-4 text-sm">
            <input type="checkbox" checked={isPublished} onChange={e=>setIsPublished(e.target.checked)} className="mt-0.5 h-4 w-4 accent-slate-900"/>
            <span><span className="block font-semibold text-slate-900">Publish this profile</span><span className="mt-1 block text-xs leading-5 text-slate-500">When turned off, visitors can no longer open the public profile. You can publish it again later.</span></span>
          </label>
          <div>
            <div className="mb-3 flex items-center justify-between"><h2 className="text-sm font-bold">Social links</h2><button type="button" onClick={()=>setLinks(current=>[...current,{label:"",url:""}])} disabled={links.length>=12} className="text-xs font-semibold underline underline-offset-4 disabled:opacity-40">+ Add link</button></div>
            <div className="space-y-3">
              {links.map((link,index)=><div key={index} className="rounded-xl border border-slate-200 p-3">
                <div className="mb-2 flex items-center justify-between gap-2"><span className="text-xs font-semibold text-slate-500">Link {index+1}</span><div className="flex items-center gap-2"><button type="button" aria-label="Move link up" disabled={index===0} onClick={()=>moveLink(index,-1)} className="rounded-md px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100 disabled:opacity-30">↑</button><button type="button" aria-label="Move link down" disabled={index===links.length-1} onClick={()=>moveLink(index,1)} className="rounded-md px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100 disabled:opacity-30">↓</button><button type="button" onClick={()=>setLinks(current=>current.filter((_,i)=>i!==index))} className="text-xs font-semibold text-slate-400 hover:text-red-600">Remove</button></div></div>
                <div className="grid gap-2 sm:grid-cols-[.75fr_1.25fr]">
                  <input aria-label="Platform name" value={link.label} onChange={e=>setLinks(current=>current.map((x,i)=>i===index?{...x,label:e.target.value}:x))} maxLength={60} placeholder="Instagram" className="min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-900"/>
                  <input aria-label="Social profile URL" value={link.url} onChange={e=>setLinks(current=>current.map((x,i)=>i===index?{...x,url:e.target.value}:x))} inputMode="url" placeholder="https://…" className="min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-900"/>
                </div>
              </div>)}
            </div>
          </div>
          {message && <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
          <button disabled={busy || uploadingAvatar} className="w-full rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50">{busy?"Saving…":"Save changes"}</button>
          <button type="button" onClick={remove} disabled={busy} className="w-full rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-700 disabled:opacity-50">Delete profile</button>
        </form>
      </div>
    </div>
  </main>;
}
