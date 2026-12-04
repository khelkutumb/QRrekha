import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { createHostedProfile, parseLinkLines } from "./qrivoraApi";
import { uploadProfileAvatar } from "./qrivoraApi";

type SocialLink = { id: number; label: string; url: string };
const platforms = ["Instagram", "YouTube", "WhatsApp", "Facebook", "LinkedIn", "TikTok", "X", "Snapchat", "Threads", "Telegram", "Pinterest", "Website"];
const examples: Record<string, string> = {
  Instagram: "instagram.com/username", YouTube: "youtube.com/@channel", WhatsApp: "wa.me/919876543210",
  Facebook: "facebook.com/yourprofile", LinkedIn: "linkedin.com/in/yourname", TikTok: "tiktok.com/@username",
  X: "x.com/username", Snapchat: "snapchat.com/add/username", Threads: "threads.net/@username",
  Telegram: "t.me/username", Pinterest: "pinterest.com/username", Website: "yourwebsite.com"
};
function makeSlug(value: string) {
  return value.toLowerCase().trim().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30).replace(/-+$/g, "");
}
function cleanUrl(value: string) {
  const raw = value.trim();
  if (!raw) throw new Error("Add a link or remove the empty row.");
  let url: URL;
  try { url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : "https://" + raw); }
  catch { throw new Error("That link doesn't look right. Check the address and try again."); }
  if (url.protocol !== "https:" || !url.hostname.includes(".") || url.username || url.password ||
    url.hostname === "localhost" || url.hostname.endsWith(".localhost") || url.hostname.endsWith(".local") ||
    url.hostname.endsWith(".internal") || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(url.hostname) || url.hostname.includes(":")) {
    throw new Error("Use a public website address, such as instagram.com/yourname.");
  }
  return url.href;
}

export default function HostedProfileCreator() {
  const [displayName, setDisplayName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [nextId, setNextId] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{slug:string;editKey?:string}|null>(null);
  const [editKeyStorageWarning, setEditKeyStorageWarning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeSection, setActiveSection] = useState<"profile"|"links">("profile");

  const filledLinks = useMemo(() => links.filter(link => link.url.trim()), [links]);
  const origin = typeof window !== "undefined" ? window.location.origin : "https://qrivora.pages.dev";
  const profileUrl = result ? origin + "/p/" + result.slug : origin + "/p/" + (slug || "your-name");
  const initials = displayName.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase() || "QR";
  const progress = (displayName.trim() ? 1 : 0) + (filledLinks.length ? 1 : 0);

  function addLink(label: string) {
    if (links.length >= 10) return;
    setLinks(current => [...current, {id:nextId,label,url:""}]);
    setNextId(id => id + 1);
    setActiveSection("links");
    setError("");
  }
  function updateLink(id:number, field:"label"|"url", value:string) {
    setLinks(current => current.map(link => link.id === id ? {...link,[field]:value} : link));
    setError("");
  }
  function removeLink(id:number) { setLinks(current => current.filter(link => link.id !== id)); setError(""); }
  function moveLink(id:number, direction:-1|1) {
    setLinks(current => {
      const index = current.findIndex(link => link.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function uploadAvatar(file?: File) {
    if (!file) return;
    if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) { setError("Choose a JPG, PNG or WebP image under 5 MB."); return; }
    setUploadingAvatar(true); setError("");
    try {
      const publicUrl = await uploadProfileAvatar(file);
      setAvatarUrl(publicUrl);
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to upload profile photo."); }
    finally { setUploadingAvatar(false); }
  }

  async function publish(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!displayName.trim()) { setActiveSection("profile"); return setError("Add the name people should see on your profile."); }
    if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(slug)) { setActiveSection("profile"); return setError("Your profile address must be 3–30 characters, using letters, numbers or hyphens."); }
    if (!links.length) { setActiveSection("links"); return setError("Add at least one social link to continue."); }
    if (filledLinks.length !== links.length) { setActiveSection("links"); return setError("Complete or remove each empty link row."); }
    let cleanLinks: string[];
    try {
      cleanLinks = filledLinks.map(link => {
        if (!link.label.trim()) throw new Error("Give each link a name, such as Instagram or Website.");
        return cleanUrl(link.url);
      });
    } catch(e) { setActiveSection("links"); return setError(e instanceof Error ? e.message : "Check your links."); }
    setBusy(true);
    try {
      const lines = filledLinks.map((link,i) => link.label.trim() + " | " + cleanLinks[i]).join("\n");
      const created = await createHostedProfile({
        slug:slug.trim().toLowerCase(), displayName:displayName.trim(), headline:headline.trim(), bio:bio.trim(),
        links:parseLinkLines(lines), avatarUrl,
      });
      let editKeySaved = true;
      if (created.editKey) {
        try {
          window.localStorage.setItem("qrivora:edit-key:" + created.profile.slug, created.editKey);
        } catch {
          // Browser storage can be disabled; this must never hide a profile the API already created.
          editKeySaved = false;
        }
      }
      setEditKeyStorageWarning(!editKeySaved);
      setResult({slug:created.profile.slug, editKey:created.editKey});
      window.scrollTo({top:0,behavior:"smooth"});
    } catch(e) {
      setError(e instanceof Error ? e.message : "We couldn't publish your Social QR. Please try again.");
    } finally { setBusy(false); }
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(profileUrl); setCopied(true); }
    catch { setError("Copy isn't available here. Select the profile address and copy it."); }
  }
  function downloadEditKey() {
    if (!result?.editKey) return;
    const content = `Qrivora private edit key\nProfile: ${profileUrl}\n\n${result.editKey}\n\nKeep this key private. Anyone with it can edit or delete your profile. Qrivora cannot recover it.\n`;
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `qrivora-${result.slug}-edit-key.txt`; a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadQr() {
    const svg=document.getElementById("qrivora-published-qr");
    if(!svg) return;
    const source=new XMLSerializer().serializeToString(svg);
    const url=URL.createObjectURL(new Blob([source],{type:"image/svg+xml;charset=utf-8"}));
    const a=document.createElement("a"); a.href=url; a.download="qrivora-"+(result?.slug||"social-qr")+".svg"; a.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  if(result) return <main className="min-h-screen bg-[#f6f7f9] px-4 py-10 text-slate-900"><section className="mx-auto max-w-xl rounded-[28px] border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-10">
    <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-2xl font-bold text-emerald-700">✓</div>
    <p className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-emerald-700">Published successfully</p>
    <h1 className="mt-2 text-3xl font-bold tracking-tight">Your Social QR is ready.</h1>
    <p className="mt-2 text-sm leading-6 text-slate-500">Your profile is live. Share the QR or link wherever people need to find you.</p>
    <div className="mx-auto mt-7 inline-block rounded-3xl border border-slate-100 bg-white p-4 shadow-sm"><QRCodeSVG id="qrivora-published-qr" value={profileUrl} size={220} level="H" marginSize={2}/></div>
    <p className="mt-5 break-all rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold">{profileUrl}</p>
    <div className="mt-4 grid grid-cols-2 gap-2"><button onClick={()=>void copyLink()} className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold">{copied?"Copied ✓":"Copy link"}</button><button onClick={downloadQr} className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white">Download QR</button></div>
    <a href={profileUrl} target="_blank" rel="noreferrer" className="mt-5 inline-block text-sm font-semibold text-slate-600 underline underline-offset-4">View public profile ↗</a>
    <a href={"/edit-profile?slug="+encodeURIComponent(result.slug)} className="mt-6 block rounded-xl bg-slate-100 px-5 py-3.5 text-sm font-bold text-slate-900 hover:bg-slate-200">Edit this Social QR</a>{result.editKey&&<div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left"><p className="text-sm font-bold text-amber-900">Private edit key — save it</p><p className="mt-1 text-xs leading-5 text-amber-800">{editKeyStorageWarning ? "Browser storage is unavailable, so this key could not be saved automatically. Download the backup or copy the key before leaving this page. " : "This key is stored in this browser and is shown only now. Anyone with it can edit or delete this profile. Save a copy somewhere safe. "}Anyone with this key can edit or delete this profile.</p><p className="mt-3 break-all rounded-lg bg-white p-3 font-mono text-xs text-amber-950">{result.editKey}</p><button type="button" onClick={()=>void navigator.clipboard.writeText(result.editKey||"")} className="mt-3 text-xs font-bold text-amber-900 underline">Copy edit key</button><button type="button" onClick={downloadEditKey} className="ml-4 mt-3 text-xs font-bold text-amber-900 underline">Download backup file</button></div>}{!result.editKey&&<a href="/account" className="mt-3 block text-sm font-semibold text-slate-500 underline">Go to My Social QRs</a>}
    <button type="button" onClick={()=>window.location.assign("/hosted")} className="mt-4 text-xs font-semibold text-slate-500 underline underline-offset-4">Create another profile</button>
  </section></main>;

  return <main className="min-h-screen bg-[#f6f7f9] px-4 pb-28 pt-5 text-slate-900 sm:pb-12 sm:pt-8">
    <div className="mx-auto max-w-6xl">
      <div className="flex items-center justify-between">
        <a href="/account" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-slate-950">← <span>My Social QRs</span></a>
        <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-bold tracking-[.16em] text-slate-500">QRIVORA SOCIAL</span>
      </div>

      <header className="mt-7 flex flex-col justify-between gap-5 sm:mt-10 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-indigo-600">Your digital identity, in one QR</p>
          <h1 className="mt-2 text-3xl font-bold tracking-[-.04em] sm:text-4xl">Make your page yours.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">Bring all your important links together. Add your details, arrange your links, and see your page take shape as you go.</p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600 transition-all" style={{width:(progress/2*100)+"%"}}/></div>
          <span className="text-xs font-semibold text-slate-500">{progress}/2 essentials</span>
        </div>
      </header>

      <form onSubmit={publish} className="mt-7 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <section className="overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,.04)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
              <div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-indigo-600">01 · Your identity</p><h2 className="mt-1 text-lg font-bold tracking-tight">The basics</h2></div>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700">A</span>
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-[minmax(0,1fr)_150px] sm:p-7">
              <div className="space-y-4">
                <label className="block text-sm font-semibold">Display name <span className="text-rose-500">*</span>
                  <input autoFocus required maxLength={80} value={displayName} onChange={e=>{setDisplayName(e.target.value);if(!slugEdited)setSlug(makeSlug(e.target.value));}} placeholder="e.g. Rohit Sharma" className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-base font-medium outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"/>
                </label>
                <label className="block text-sm font-semibold">Profile address
                  <div className="mt-2 flex overflow-hidden rounded-xl border border-slate-200 bg-slate-50 focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10">
                    <span className="flex shrink-0 items-center border-r border-slate-200 bg-slate-100 px-3 text-[11px] text-slate-500">/p/</span>
                    <input value={slug} onChange={e=>{setSlugEdited(true);setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"").replace(/--+/g,"-").slice(0,30));}} placeholder="your-name" className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm font-semibold outline-none"/>
                  </div>
                  <span className="mt-1.5 block text-xs font-normal text-slate-400">Auto-filled from your name. Change it to customise your public link.</span>
                </label>
                <label className="block text-sm font-semibold">Headline <span className="font-normal text-slate-400">· optional</span>
                  <input maxLength={120} value={headline} onChange={e=>setHeadline(e.target.value)} placeholder="What do you do?" className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-normal outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"/>
                </label>
                <label className="block text-sm font-semibold">Short introduction <span className="font-normal text-slate-400">· optional</span>
                  <textarea rows={3} maxLength={180} value={bio} onChange={e=>setBio(e.target.value)} placeholder="A little about you, your work or what you do…" className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-normal leading-6 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"/>
                  <span className="mt-1 block text-right text-[11px] font-normal text-slate-400">{bio.length}/180</span>
                </label>
              </div>
              <div className="flex flex-row items-center gap-3 rounded-2xl bg-[#f5f6ff] p-4 sm:flex-col sm:justify-center sm:text-center">
                <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white text-xl font-bold text-indigo-700 shadow-sm ring-1 ring-indigo-100">{avatarUrl?<img src={avatarUrl} alt="Profile photo preview" className="h-full w-full object-cover"/>:initials}</div>
                <div><p className="text-xs font-bold text-slate-700">Your profile identity</p><p className="mt-1 text-[11px] leading-5 text-slate-500">Your name and intro appear at the top of your public page.</p><label className="mt-2 inline-flex cursor-pointer rounded-lg border border-indigo-200 bg-white px-3 py-2 text-[11px] font-semibold text-indigo-700">{uploadingAvatar?"Uploading…":avatarUrl?"Change photo":"Add profile photo"}<input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={uploadingAvatar} onChange={e=>void uploadAvatar(e.target.files?.[0])}/></label>{avatarUrl&&<button type="button" onClick={()=>setAvatarUrl(null)} className="ml-2 text-[11px] font-semibold text-rose-600">Remove</button>}</div>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,.04)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
              <div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-indigo-600">02 · Your destinations</p><h2 className="mt-1 whitespace-nowrap break-normal text-lg font-bold tracking-tight [overflow-wrap:normal]">Add your links</h2><p className="mt-1 break-normal text-xs text-slate-500 [overflow-wrap:normal]">Choose the profiles you want to share.</p></div>
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700">B</span>
            </div>
            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap gap-2">
                {platforms.filter(p=>!links.some(l=>l.label.toLowerCase()===p.toLowerCase())).map(p=><button key={p} type="button" onClick={()=>addLink(p)} disabled={links.length>=10} className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40">＋ {p}</button>)}
                {links.length>=10&&<span className="self-center text-xs text-slate-400">Maximum 10 links</span>}
              </div>
              {!links.length&&<div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center"><div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-white text-xl text-indigo-600 shadow-sm">↗</div><p className="mt-3 text-sm font-semibold text-slate-700">Your links will appear here</p><p className="mt-1 text-xs text-slate-400">Pick a platform above to add your first one.</p></div>}
              <div className="mt-4 space-y-3">
                {links.map((link,i)=><div key={link.id} className="rounded-2xl border border-slate-200 bg-white p-3.5 transition focus-within:border-indigo-200">
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-lg bg-slate-100 text-[10px] font-bold text-slate-600">{link.label.slice(0,2).toUpperCase()||"↗"}</span><span className="text-xs font-bold text-slate-700">{link.label||"Custom link"}</span><span className="text-[10px] text-slate-300">#{i+1}</span></div>
                    <div className="flex items-center gap-1"><button type="button" aria-label="Move link up" disabled={i===0} onClick={()=>moveLink(link.id,-1)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-25">↑</button><button type="button" aria-label="Move link down" disabled={i===links.length-1} onClick={()=>moveLink(link.id,1)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-25">↓</button><button type="button" aria-label="Remove link" onClick={()=>removeLink(link.id)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600">×</button></div>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-[.65fr_1.35fr]">
                    <input aria-label="Link name" maxLength={60} value={link.label} onChange={e=>updateLink(link.id,"label",e.target.value)} placeholder="Platform name" className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-indigo-400 focus:bg-white"/>
                    <input aria-label={link.label+" URL"} type="text" inputMode="url" value={link.url} onChange={e=>updateLink(link.id,"url",e.target.value)} placeholder={examples[link.label]||"Paste your full link"} className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-indigo-400 focus:bg-white"/>
                  </div>
                </div>)}
              </div>
              {links.length>0&&<button type="button" onClick={()=>addLink("Website")} disabled={links.length>=10} className="mt-4 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-40">＋ Add another link</button>}
            </div>
          </section>

          {error&&<p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
          <div className="hidden sm:block"><button type="submit" disabled={busy || uploadingAvatar} className="w-full rounded-2xl bg-slate-950 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-slate-900/10 transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60">{busy?"Creating your Social QR…":"Create my Social QR  →"}</button><p className="mt-3 text-center text-[11px] text-slate-400">You can edit your profile and links anytime after publishing.</p></div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-5">
          <section className="overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,.04)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-indigo-600">Live preview</p><h2 className="mt-1 text-sm font-bold">This is how it looks</h2></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">LIVE</span></div>
            <div className="bg-[#f6f7fb] p-4 sm:p-5">
              <div className="mx-auto max-w-[290px] overflow-hidden rounded-[25px] border border-slate-200 bg-white shadow-sm">
                <div className="h-2 bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-400"/>
                <div className="px-5 pb-6 pt-7 text-center">
                  <div className="mx-auto grid h-[68px] w-[68px] place-items-center rounded-[22px] bg-indigo-50 text-xl font-bold text-indigo-700 ring-1 ring-indigo-100">{initials}</div>
                  <h3 className="mt-4 break-words text-xl font-bold tracking-tight text-slate-900">{displayName.trim()||"Your name"}</h3>
                  <p className="mt-1 text-[11px] text-slate-400">@{slug||"your-username"}</p>
                  {bio&&<p className="mt-3 break-words text-xs leading-5 text-slate-500">{bio}</p>}
                  <div className="mt-5 space-y-2.5">
                    {(links.length?links:[{id:0,label:"Your social link",url:""}]).map(link=><div key={link.id} className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-3 text-left"><span className="truncate text-xs font-semibold text-slate-700">{link.label||"Social link"}</span><span className="ml-2 text-xs text-slate-400">↗</span></div>)}
                  </div>
                  <p className="mt-5 text-[9px] font-semibold tracking-[.12em] text-slate-300">MADE WITH QRIVORA</p>
                </div>
              </div>
              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3 text-center"><p className="text-[10px] font-bold uppercase tracking-[.12em] text-slate-400">Your public address</p><p className="mt-1 break-all text-xs font-semibold text-slate-700">{profileUrl}</p></div>
            </div>
          </section>
          <section className="rounded-[22px] border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-700">⌁</div><div><h3 className="text-sm font-bold">One QR. All your links.</h3><p className="mt-0.5 text-xs text-slate-500">A single scan opens your profile.</p></div></div>
            <p className="mt-3 text-xs leading-5 text-slate-500">Your profile is public after publishing. Keep personal or private information off your page.</p>
          </section>
        </aside>
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 backdrop-blur sm:hidden"><button type="submit" disabled={busy} className="w-full rounded-xl bg-slate-950 px-5 py-3.5 text-sm font-bold text-white disabled:opacity-50">{busy?"Creating your Social QR…":"Create my Social QR  →"}</button></div>
      </form>
    </div>
  </main>;
}
