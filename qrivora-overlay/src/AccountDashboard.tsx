import { useEffect, useState } from "react";
import { deleteHostedProfile, fetchMyProfiles, type OwnedProfile } from "./qrivoraApi";
import { qrivoraSupabase } from "./qrivoraAuth";

export default function AccountDashboard() {
  const [profiles, setProfiles] = useState<OwnedProfile[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busySlug, setBusySlug] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const { data } = await qrivoraSupabase.auth.getUser();
      if (!data.user) { window.location.replace("/login?next=%2Faccount"); return; }
      setEmail(data.user.email || "");
      setProfiles(await fetchMyProfiles());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load your profiles.");
    } finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  async function remove(profile: OwnedProfile) {
    if (!window.confirm(`Delete the Social QR profile "${profile.display_name}"? This cannot be undone.`)) return;
    setBusySlug(profile.slug); setError("");
    try {
      await deleteHostedProfile(profile.slug, "");
      setProfiles(current => current.filter(item => item.slug !== profile.slug));
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to delete this profile."); }
    finally { setBusySlug(""); }
  }

  async function signOut() {
    await qrivoraSupabase.auth.signOut();
    window.location.replace("/");
  }

  return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:py-12">
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center justify-between gap-3">
        <a href="/" className="text-sm font-semibold text-slate-500 hover:text-slate-900">← Qrivora</a>
        <button onClick={signOut} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white">Log out</button>
      </div>
      <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-500">YOUR ACCOUNT</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">My Social QRs</h1>
          <p className="mt-2 text-sm text-slate-600">{email}</p>
        </div>
        <a href="/hosted" className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700">Create a Social QR</a>
      </div>
      {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {loading ? <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading your profiles…</div>
      : profiles.length === 0 ? <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-2xl">⌁</div>
        <h2 className="mt-4 text-xl font-bold">Your first Social QR starts here</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">Add your social links once. Share one profile link or QR to help people find you.</p>
        <a href="/hosted" className="mt-6 inline-flex rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white">Create my Social QR</a>
      </div>
      : <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {profiles.map(profile => <article key={profile.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold">{profile.display_name}</h2>
              <p className="mt-1 break-all text-xs text-slate-500">qrivora.pages.dev/p/{profile.slug}</p>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${profile.is_published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{profile.is_published ? "Live" : "Unpublished"}</span>
          </div>
          <p className="mt-3 text-sm text-slate-500">{profile.links.length} social {profile.links.length === 1 ? "link" : "links"}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {profile.is_published
              ? <a href={`/p/${profile.slug}`} target="_blank" rel="noreferrer" className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white">View profile</a>
              : <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">Not public</span>}
            <a href={`/edit-profile?slug=${encodeURIComponent(profile.slug)}`} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold">Edit</a>
            <button onClick={()=>void remove(profile)} disabled={busySlug===profile.slug} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">{busySlug===profile.slug ? "Deleting…" : "Delete"}</button>
          </div>
        </article>)}
      </div>}
    </div>
  </main>;
}
