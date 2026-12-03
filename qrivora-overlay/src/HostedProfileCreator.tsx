import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { createHostedProfile, parseLinkLines } from "./qrivoraApi";
import { qrivoraSupabase } from "./qrivoraAuth";

type SocialLink = { id: number; label: string; url: string };
const platforms = ["Instagram", "YouTube", "WhatsApp", "Facebook", "LinkedIn", "TikTok", "X", "Snapchat", "Threads", "Telegram", "Pinterest", "Website"];
function makeSlug(value: string) {
  return value.toLowerCase().trim().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30).replace(/-+$/g, "");
}
function cleanUrl(value: string) {
  const raw = value.trim();
  if (!raw) throw new Error("Add a link before publishing.");
  let url: URL;
  try { url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : "https://" + raw); }
  catch { throw new Error("One of your links doesn’t look right. Check it and try again."); }
  if (url.protocol !== "https:" || !url.hostname.includes(".") || url.username || url.password ||
    url.hostname === "localhost" || url.hostname.endsWith(".localhost") || url.hostname.endsWith(".local") ||
    url.hostname.endsWith(".internal") || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(url.hostname) ||
    url.hostname.includes(":")) throw new Error("Use a public website link starting with https://.");
  return url.href;
}

export default function HostedProfileCreator() {
  const [ready, setReady] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [bio, setBio] = useState("");
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [nextId, setNextId] = useState(1);
  const [showBio, setShowBio] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{slug:string}|null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    qrivoraSupabase.auth.getUser().then(({data}) => {
      if (!active) return;
      if (!data.user) window.location.replace("/login?next=%2Fhosted");
      else setReady(true);
    }).catch(() => window.location.replace("/login?next=%2Fhosted"));
    return () => { active = false; };
  }, []);

  const filledLinks = useMemo(() => links.filter(link => link.url.trim()), [links]);
  const profileUrl = result ? window.location.origin + "/p/" + result.slug : window.location.origin + "/p/" + (slug || "your-name");
  function addLink(label: string) {
    if (links.length >= 10) return;
    setLinks(current => [...current, {id:nextId,label,url:""}]);
    setNextId(id => id + 1);
  }
  function updateLink(id:number, field:"label"|"url", value:string) {
    setLinks(current => current.map(link => link.id === id ? {...link,[field]:value} : link));
  }
  function removeLink(id:number) { setLinks(current => current.filter(link => link.id !== id)); }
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
  function linkPlaceholder(label:string) {
    const examples:Record<string,string> = {
      Instagram:"instagram.com/username", YouTube:"youtube.com/@channel",
      WhatsApp:"wa.me/919876543210", Facebook:"facebook.com/yourprofile",
      LinkedIn:"linkedin.com/in/yourname", TikTok:"tiktok.com/@username",
      X:"x.com/username", Snapchat:"snapchat.com/add/username",
      Threads:"threads.net/@username", Telegram:"t.me/username",
      Pinterest:"pinterest.com/username", Website:"yourwebsite.com"
    };
    return examples[label] || "https://…";
  }

  async function publish(event: React.FormEvent) {
    event.preventDefault(); setError("");
    if (!displayName.trim()) return setError("Add the name you want people to see.");
    if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(slug)) return setError("Your profile address needs 3–30 letters, numbers or hyphens.");
    if (!filledLinks.length) return setError("Add at least one social link.");
    if (filledLinks.length !== links.length) return setError("Finish or remove the empty social link.");
    let cleanLinks: string[];
    try {
      cleanLinks = filledLinks.map(link => {
        if (!link.label.trim()) throw new Error("Give each link a name, such as Instagram or Website.");
        return cleanUrl(link.url);
      });
    } catch(e) { return setError(e instanceof Error ? e.message : "Check your links."); }
    setBusy(true);
    try {
      const lines = filledLinks.map((link,i) => link.label.trim() + " | " + cleanLinks[i]).join("\n");
      const created = await createHostedProfile({
        slug:slug.trim().toLowerCase(), displayName:displayName.trim(), headline:"", bio:bio.trim(),
        links:parseLinkLines(lines),
      });
      setResult({slug:created.profile.slug});
    } catch(e) {
      setError(e instanceof Error ? e.message : "We couldn’t publish your Social QR. Please try again.");
    } finally { setBusy(false); }
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(profileUrl); setCopied(true); }
    catch { setError("Copy isn’t available in this browser. Select the profile address to copy it."); }
  }
  function downloadQr() {
    const svg=document.getElementById("qrivora-published-qr");
    if(!svg) return;
    const source=new XMLSerializer().serializeToString(svg);
    const url=URL.createObjectURL(new Blob([source],{type:"image/svg+xml;charset=utf-8"}));
    const a=document.createElement("a"); a.href=url; a.download="qrivora-"+(result?.slug||"social-qr")+".svg"; a.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  if(!ready) return <main className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">Getting your Social QR ready…</main>;
  if(result) return <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900"><section className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-9">
    <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-2xl text-emerald-700">✓</div>
    <h1 className="mt-4 text-2xl font-bold">Your Social QR is live</h1>
    <p className="mt-2 text-sm text-slate-500">Your page is published. Share the link or QR code anywhere.</p>
    <div className="mx-auto mt-6 inline-block rounded-2xl border border-slate-200 bg-white p-4"><QRCodeSVG id="qrivora-published-qr" value={profileUrl} size={210} level="H" marginSize={2}/></div>
    <p className="mt-4 break-all rounded-xl bg-slate-50 p-3 text-sm font-semibold">{profileUrl}</p>
    <div className="mt-4 grid grid-cols-2 gap-2"><button onClick={()=>void copyLink()} className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold">{copied?"Copied":"Copy link"}</button><button onClick={downloadQr} className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">Download QR</button></div>
    <a href={profileUrl} target="_blank" rel="noreferrer" className="mt-4 block text-sm font-semibold underline underline-offset-4">Open public profile</a>
    <a href="/account" className="mt-6 block rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold">My Social QRs</a>
  </section></main>;

  return <main className="min-h-screen bg-slate-50 px-4 pb-28 pt-7 text-slate-900 sm:pb-12 sm:pt-10">
    <div className="mx-auto max-w-6xl">
      <div className="flex items-center justify-between"><a href="/account" className="text-sm font-semibold text-slate-500 hover:text-slate-900">← My Social QRs</a><span className="text-xs font-bold tracking-[.14em] text-slate-400">SOCIAL QR</span></div>
      <header className="mt-6 max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-slate-500">ONE LINK. ALL YOUR SOCIALS.</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Build your Social QR</h1><p className="mt-2 text-sm leading-6 text-slate-600">Add your name and links. See your page as you build it, then publish in one step.</p></header>
      <form onSubmit={publish} className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-sm font-bold text-white">1</span><div><h2 className="font-bold">Your profile</h2><p className="text-xs text-slate-500">How people will recognise you</p></div></div>
            <label className="mt-5 block text-sm font-semibold">Name or business name<input autoFocus required maxLength={80} value={displayName} onChange={e=>{setDisplayName(e.target.value);if(!slugEdited)setSlug(makeSlug(e.target.value));}} placeholder="e.g. Rohit Sharma" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3.5 text-base font-normal outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"/></label>
            <label className="mt-4 block text-sm font-semibold">Your public address<div className="mt-2 flex overflow-hidden rounded-xl border border-slate-300 focus-within:border-slate-900"><span className="flex items-center bg-slate-50 px-3 text-xs text-slate-500">qrivora.pages.dev/p/</span><input required value={slug} onChange={e=>{setSlugEdited(true);setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"").replace(/--+/g,"-").slice(0,30));}} placeholder="your-name" className="min-w-0 flex-1 px-3 py-3 text-sm font-semibold outline-none"/></div><span className="mt-1.5 block text-xs font-normal text-slate-500">Suggested from your name. You can customise it.</span></label>
            <div className="mt-4"><button type="button" onClick={()=>setShowBio(v=>!v)} className="text-sm font-semibold text-slate-600 underline underline-offset-4">{showBio||bio?"Edit short bio":"＋ Add a short bio (optional)"}</button>{(showBio||bio)&&<textarea rows={3} maxLength={300} value={bio} onChange={e=>setBio(e.target.value)} placeholder="A short introduction…" className="mt-3 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-900"/>}</div>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-sm font-bold text-white">2</span><div><h2 className="font-bold">Your social links</h2><p className="text-xs text-slate-500">Add the places you want people to visit · up to 10</p></div></div>
            <div className="mt-5 flex flex-wrap gap-2">{platforms.filter(p=>!links.some(l=>l.label.toLowerCase()===p.toLowerCase())).map(p=><button key={p} type="button" onClick={()=>addLink(p)} disabled={links.length>=10} className="rounded-full border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-slate-900 hover:bg-slate-50 disabled:opacity-40">＋ {p}</button>)}</div>
            {links.length===0&&<div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center"><p className="text-sm font-semibold text-slate-700">Add your first link</p><p className="mt-1 text-xs text-slate-500">Choose a platform above to get started.</p></div>}
            <div className="mt-4 space-y-3">{links.map((link,i)=><div key={link.id} className="rounded-xl border border-slate-200 p-3"><div className="mb-2 flex items-center justify-between"><span className="text-xs font-bold text-slate-500">{link.label || "LINK"} · {i+1} OF {links.length}</span><div className="flex items-center gap-3"><button type="button" aria-label="Move link up" disabled={i===0} onClick={()=>moveLink(link.id,-1)} className="text-xs font-semibold text-slate-500 disabled:opacity-30">↑</button><button type="button" aria-label="Move link down" disabled={i===links.length-1} onClick={()=>moveLink(link.id,1)} className="text-xs font-semibold text-slate-500 disabled:opacity-30">↓</button><button type="button" onClick={()=>removeLink(link.id)} className="text-xs font-semibold text-red-600">Remove</button></div></div><div className="grid gap-2 sm:grid-cols-[.65fr_1.35fr]"><input aria-label="Link label" maxLength={60} value={link.label} onChange={e=>updateLink(link.id,"label",e.target.value)} placeholder="Platform name" className="min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-slate-900"/><input aria-label={link.label+" URL"} type="text" inputMode="url" value={link.url} onChange={e=>updateLink(link.id,"url",e.target.value)} placeholder={linkPlaceholder(link.label)} className="min-w-0 rounded-lg border border-slate-300 px-3 py-3 text-sm outline-none focus:border-slate-900"/></div></div>)}</div>
            {links.length>0&&<button type="button" onClick={()=>addLink("Website")} disabled={links.length>=10} className="mt-3 text-xs font-semibold text-slate-600 underline underline-offset-4 disabled:opacity-40">＋ Add another link</button>}
          </section>
          {error&&<p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="hidden w-full rounded-xl bg-slate-900 px-5 py-4 text-sm font-bold text-white hover:bg-slate-700 disabled:opacity-50 sm:block">{busy?"Publishing your page…":"Publish Social QR →"}</button>
        </div>
        <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-5">
          <div className="flex items-center justify-between"><h2 className="text-sm font-bold">Live preview</h2><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">PUBLIC PAGE</span></div>
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-5"><div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-slate-200 text-xl font-bold text-slate-600">{displayName.trim().slice(0,1).toUpperCase()||"Y"}</div><h3 className="mt-3 text-center text-xl font-bold">{displayName.trim()||"Your name"}</h3>{bio&&<p className="mt-2 text-center text-xs leading-5 text-slate-500">{bio}</p>}<div className="mt-5 space-y-2">{(links.length?links:[{id:0,label:"Your social link",url:""}]).map(link=><div key={link.id} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-center text-xs font-semibold">{link.label||"Social link"} <span className="text-slate-400">↗</span></div>)}</div></div>
          <p className="mt-3 break-all text-center text-xs text-slate-400">{profileUrl}</p><p className="mt-4 text-xs leading-5 text-slate-500">Your profile is public when published. You can edit or unpublish it anytime from My Social QRs. Before printing, scan your downloaded QR with another phone to test it.</p>
        </aside>
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 backdrop-blur sm:hidden"><button type="submit" disabled={busy} className="w-full rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-bold text-white disabled:opacity-50">{busy?"Publishing…":"Publish Social QR →"}</button></div>
      </form>
    </div>
  </main>;
}
