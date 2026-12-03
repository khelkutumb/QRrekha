import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { createHostedProfile, parseLinkLines } from "./qrivoraApi";
import { qrivoraSupabase } from "./qrivoraAuth";

type SocialLink = { id: number; label: string; url: string };
const platforms = ["Instagram", "YouTube", "Facebook", "WhatsApp", "LinkedIn", "X", "Snapchat", "Website"];

function makeSlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30).replace(/-+$/g, "");
}
function cleanUrl(value: string) {
  const input = value.trim();
  if (!input) return "";
  let url: URL;
  try { url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`); }
  catch { throw new Error("Enter a valid web address, such as instagram.com/yourname."); }
  const host = url.hostname.toLowerCase();
  if (url.protocol !== "https:" || url.username || url.password || !host.includes(".") ||
    host === "localhost" || host.endsWith(".localhost") ||
    /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.includes(":")) {
    throw new Error("Use a public HTTPS link, such as instagram.com/yourname.");
  }
  return url.href;
}

export default function HostedProfileCreator() {
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [nextId, setNextId] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ slug: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    qrivoraSupabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      if (!data.user) {
        const next = encodeURIComponent("/hosted");
        window.location.replace(`/login?next=${next}`);
      } else setReady(true);
    }).catch(() => window.location.replace("/login?next=%2Fhosted"));
    return () => { active = false; };
  }, []);

  const profileUrl = result ? `${window.location.origin}/p/${result.slug}` : `${window.location.origin}/p/${slug || "your-name"}`;
  const filledLinks = useMemo(() => links.filter(link => link.url.trim()), [links]);

  function addLink(label: string) {
    if (links.length >= 12) return;
    setLinks(current => [...current, { id: nextId, label, url: "" }]);
    setNextId(id => id + 1);
  }
  function updateLink(id: number, field: "label" | "url", value: string) {
    setLinks(current => current.map(link => link.id === id ? { ...link, [field]: value } : link));
  }
  function removeLink(id: number) { setLinks(current => current.filter(link => link.id !== id)); }

  function continueToLinks() {
    setError("");
    if (!displayName.trim()) return setError("Add your name to continue.");
    if (!/^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(slug)) return setError("Your profile link needs 3–30 letters, numbers or hyphens.");
    setStep(2);
  }
  function continueToPreview() {
    setError("");
    if (!filledLinks.length) return setError("Add at least one social link.");
    try {
      for (const link of filledLinks) {
        if (!link.label.trim()) throw new Error("Add a name for each social link.");
        cleanUrl(link.url);
      }
      setStep(3);
    } catch (e) { setError(e instanceof Error ? e.message : "Check your links."); }
  }

  async function publish() {
    setBusy(true); setError("");
    try {
      const lines = filledLinks.map(link => `${link.label.trim()} | ${cleanUrl(link.url)}`).join("\n");
      const created = await createHostedProfile({
        slug: slug.trim().toLowerCase(),
        displayName: displayName.trim(),
        headline: headline.trim(),
        bio: bio.trim(),
        links: parseLinkLines(lines),
      });
      setResult({ slug: created.profile.slug });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not publish your Social QR. Try again.");
    } finally { setBusy(false); }
  }

  async function copyLink() {
    try { await navigator.clipboard.writeText(profileUrl); setCopied(true); }
    catch { setError("Copy is unavailable in this browser. You can select the profile link to copy it."); }
  }
  function downloadQr() {
    const svg = document.getElementById("qrivora-published-qr");
    if (!svg) return;
    const source = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([source], { type: "image/svg+xml;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = `qrivora-${result?.slug || "social-qr"}.svg`; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  if (!ready) return <main className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">Opening your Social QR creator…</main>;

  return <main className="min-h-screen bg-slate-50 px-4 py-7 text-slate-900 sm:py-10">
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center justify-between gap-3">
        <a href="/account" className="text-sm font-semibold text-slate-500 hover:text-slate-900">← My account</a>
        <span className="text-xs font-semibold text-slate-400">SOCIAL QR</span>
      </div>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,.8fr)]">
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {!result ? <>
            <div className="border-b border-slate-100 px-5 py-6 sm:px-8">
              <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-500">ONE PROFILE. ALL YOUR LINKS.</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Create your Social QR</h1>
              <p className="mt-2 text-sm text-slate-600">A single link and QR code for all the places people can find you.</p>
              <div className="mt-6 flex items-center gap-2">
                {[{n:1,label:"Your name"},{n:2,label:"Your links"},{n:3,label:"Publish"}].map(item => <div key={item.n} className="flex min-w-0 flex-1 items-center gap-2">
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${step >= item.n ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500"}`}>{step > item.n ? "✓" : item.n}</span>
                  <span className={`hidden truncate text-xs font-semibold sm:block ${step >= item.n ? "text-slate-900" : "text-slate-400"}`}>{item.label}</span>
                  {item.n < 3 && <span className="h-px flex-1 bg-slate-200"/>}
                </div>)}
              </div>
            </div>
            <div className="px-5 py-6 sm:px-8 sm:py-8">
              {step === 1 && <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold">Let’s set up your page</h2>
                  <p className="mt-1 text-sm text-slate-500">Start with the name people will recognise.</p>
                </div>
                <label className="block text-sm font-semibold">Your name
                  <input autoFocus required maxLength={80} value={displayName} onChange={e=>{setDisplayName(e.target.value);if(!slugEdited)setSlug(makeSlug(e.target.value));}} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3.5 text-base font-normal outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10" placeholder="e.g. Rohit Sharma"/>
                </label>
                <label className="block text-sm font-semibold">Your profile link
                  <div className="mt-2 flex items-center overflow-hidden rounded-xl border border-slate-300 focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10">
                    <span className="whitespace-nowrap bg-slate-50 px-3 py-3.5 text-xs text-slate-500">qrivora.pages.dev/p/</span>
                    <input required value={slug} onChange={e=>{setSlugEdited(true);setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"").replace(/--+/g,"-").slice(0,30));}} className="min-w-0 flex-1 px-3 py-3.5 text-sm font-semibold outline-none" placeholder="rohit-sharma"/>
                  </div>
                  <span className="mt-2 block text-xs font-normal text-slate-500">We’ll suggest this from your name. You can change it.</span>
                </label>
                <label className="block text-sm font-semibold">Short headline <span className="font-normal text-slate-400">· optional</span>
                  <input maxLength={120} value={headline} onChange={e=>setHeadline(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-normal outline-none focus:border-slate-900" placeholder="Designer · Creator · Student"/>
                </label>
                <label className="block text-sm font-semibold">A little about you <span className="font-normal text-slate-400">· optional</span>
                  <textarea rows={2} maxLength={300} value={bio} onChange={e=>setBio(e.target.value)} className="mt-2 w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm font-normal outline-none focus:border-slate-900" placeholder="Creator, student, business owner…"/>
                </label>
                <button onClick={continueToLinks} className="w-full rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white hover:bg-slate-700">Continue to links <span aria-hidden="true">→</span></button>
              </div>}

              {step === 2 && <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold">Where can people find you?</h2>
                  <p className="mt-1 text-sm text-slate-500">Choose your platforms, then paste your profile links.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {platforms.map(platform => <button key={platform} type="button" onClick={()=>addLink(platform)} disabled={links.length>=12} className="rounded-full border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-900 hover:bg-slate-50 disabled:opacity-40">+ {platform}</button>)}
                </div>
                {links.length > 0 && <div className="space-y-3">
                  {links.map((link,index)=><div key={link.id} className="rounded-2xl border border-slate-200 p-3.5">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-semibold">{link.label || `Social link ${index+1}`}</span>
                      <button type="button" onClick={()=>removeLink(link.id)} className="text-xs font-semibold text-slate-400 hover:text-red-600">Remove</button>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-[.75fr_1.25fr]">
                      <input aria-label="Platform name" value={link.label} onChange={e=>updateLink(link.id,"label",e.target.value)} maxLength={60} className="min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-900" placeholder="Platform"/>
                      <input aria-label={`${link.label || "Social"} URL`} value={link.url} onChange={e=>updateLink(link.id,"url",e.target.value)} inputMode="url" className="min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-slate-900" placeholder="Paste your profile URL"/>
                    </div>
                  </div>)}
                </div>}
                <div className="flex gap-3">
                  <button onClick={()=>{setError("");setStep(1);}} className="rounded-xl border border-slate-300 px-5 py-3.5 text-sm font-semibold">Back</button>
                  <button onClick={continueToPreview} className="flex-1 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white hover:bg-slate-700">Preview my page <span aria-hidden="true">→</span></button>
                </div>
              </div>}

              {step === 3 && <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold">Ready to go live?</h2>
                  <p className="mt-1 text-sm text-slate-500">Check your page preview, then publish your Social QR.</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Your public link</p>
                  <p className="mt-1 break-all text-sm font-semibold">{profileUrl}</p>
                  <p className="mt-3 text-xs text-slate-500">{filledLinks.length} social links · Managed from your Qrivora account</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={()=>{setError("");setStep(2);}} className="rounded-xl border border-slate-300 px-5 py-3.5 text-sm font-semibold">Back</button>
                  <button onClick={publish} disabled={busy} className="flex-1 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50">{busy ? "Publishing…" : "Publish my Social QR"}</button>
                </div>
              </div>}
              {error && <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            </div>
          </> : <div className="px-5 py-7 sm:px-8 sm:py-9">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <p className="text-sm font-bold text-emerald-800">Your page is live</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-emerald-950">Your Social QR is ready.</h2>
              <p className="mt-2 text-sm text-emerald-900">Share your profile link or download the QR code.</p>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
              <div className="mx-auto rounded-2xl border border-slate-200 bg-white p-4">
                <QRCodeSVG id="qrivora-published-qr" value={profileUrl} size={190} level="H" marginSize={2}/>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Public profile link</p>
                <p className="mt-2 break-all rounded-xl bg-slate-100 p-3 text-sm font-semibold">{profileUrl}</p>
                <button onClick={copyLink} className="mt-2 text-sm font-semibold underline underline-offset-4">{copied ? "Copied" : "Copy link"}</button>
                <button onClick={downloadQr} className="mt-4 block w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-700">Download QR code</button>
                <a href={profileUrl} target="_blank" rel="noreferrer" className="mt-3 block text-center text-sm font-semibold text-slate-600 underline underline-offset-4">View public page</a>
              </div>
            </div>
            <a href="/account" className="mt-7 block rounded-xl border border-slate-300 px-4 py-3 text-center text-sm font-semibold">Go to my account</a>
          </div>}
        </section>

        {!result && <aside className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Live preview</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-500">PUBLIC PAGE</span>
          </div>
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-slate-200 text-xl font-bold text-slate-500">{displayName.trim().slice(0,1).toUpperCase() || "Y"}</div>
            <h3 className="mt-3 text-center text-xl font-bold">{displayName.trim() || "Your name"}</h3>
            {headline && <p className="mt-1 text-center text-xs font-medium text-slate-500">{headline}</p>}
            {bio && <p className="mt-2 text-center text-xs leading-5 text-slate-500">{bio}</p>}
            <div className="mt-4 space-y-2">
              {(filledLinks.length ? filledLinks : [{id:0,label:"Your social link",url:""}]).map(link=><div key={link.id} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-center text-xs font-semibold text-slate-600">{link.label || "Social link"} <span className="opacity-40">↗</span></div>)}
            </div>
          </div>
          <p className="mt-3 break-all text-center text-xs text-slate-400">{profileUrl}</p>
          <p className="mt-4 text-xs leading-5 text-slate-500">Your page stays connected to your account. You can update your links whenever you need.</p>
        </aside>}
      </div>
    </div>
  </main>;
}
