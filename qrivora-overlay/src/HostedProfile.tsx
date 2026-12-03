import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { fetchHostedProfile, type ProfilePayload } from "./qrivoraApi";

export default function HostedProfile({ slug }: { slug: string }) {
  const [data, setData] = useState<ProfilePayload | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const url = window.location.href;
  useEffect(() => {
    let live = true;
    fetchHostedProfile(slug).then(value => { if (live) setData(value); })
      .catch(e => { if (live) setError(e.message || "Profile not found."); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [slug]);
  if (loading) return <main className="min-h-screen grid place-items-center bg-slate-50 text-slate-600">Loading profile…</main>;
  if (error || !data) return <main className="min-h-screen grid place-items-center bg-slate-50 p-6"><div className="max-w-md rounded-3xl bg-white p-8 text-center shadow-sm"><h1 className="text-2xl font-semibold text-slate-900">Profile unavailable</h1><p className="mt-3 text-slate-600">{error || "This profile may be unpublished or no longer exist."}</p><a className="mt-6 inline-flex rounded-full bg-slate-900 px-5 py-3 text-white" href="/">Open Qrivora</a></div></main>;
  const { profile, links } = data;
  const theme = profile.theme || { mode: "light", background: "#ffffff", surface: "#f5f5f5", text: "#171717", accent: "#171717" };
  return <main className="min-h-screen px-4 py-8 sm:py-14" style={{ background: theme.background, color: theme.text }}>
    <div className="mx-auto max-w-xl overflow-hidden rounded-[2rem] border border-black/5 shadow-xl" style={{ background: theme.surface }}>
      {profile.cover_url && <img src={profile.cover_url} alt="" className="h-36 w-full object-cover" />}
      <div className="px-5 pb-7 pt-7 text-center sm:px-10 sm:pb-8 sm:pt-8">
        {profile.avatar_url ? <img src={profile.avatar_url} alt="" className="mx-auto mb-5 h-24 w-24 rounded-full object-cover ring-4 ring-white/80" /> : <div className="mx-auto mb-5 grid h-24 w-24 place-items-center rounded-full bg-black/5 text-3xl font-semibold">{profile.display_name.slice(0,1).toUpperCase()}</div>}
        <h1 className="text-3xl font-bold tracking-tight">{profile.display_name}</h1>
        {profile.headline && <p className="mt-2 text-base opacity-70">{profile.headline}</p>}
        {profile.bio && <p className="mx-auto mt-4 max-w-md whitespace-pre-wrap text-sm leading-7 opacity-80">{profile.bio}</p>}
        <div className="mt-7 grid gap-3">
          {links.map(link => <a key={link.id || link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-center rounded-2xl px-5 py-3 font-semibold transition hover:-translate-y-0.5" style={{ background: theme.background, color: theme.text, border: "1px solid rgba(0,0,0,.08)" }}>{link.label}<span className="ml-2 opacity-50">↗</span></a>)}
        </div>
        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="rounded-2xl bg-white p-3"><QRCodeSVG value={url} size={132} /></div>
          <p className="text-xs opacity-60">Scan to open this profile</p>
          <button onClick={() => navigator.clipboard?.writeText(url)} className="rounded-full border border-current/20 px-4 py-2 text-sm font-medium">Copy profile link</button>
        </div>
      </div>
    </div>
    <p className="mt-6 text-center text-xs opacity-50">Made with <a href="/" className="font-semibold underline underline-offset-4">Qrivora</a></p>
  </main>;
}
