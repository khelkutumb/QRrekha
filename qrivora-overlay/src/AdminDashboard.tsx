import { useEffect, useState } from "react";
import { fetchAdminReports, moderateProfileReport, unpublishReportedProfile, type ProfileReport } from "./qrivoraApi";
import { qrivoraSupabase } from "./qrivoraAuth";

const reasonLabels: Record<string, string> = {
  spam: "Spam or misleading content",
  abuse: "Harassment or abuse",
  impersonation: "Impersonation",
  "malicious-link": "Suspicious or harmful link",
  other: "Other",
};

export default function AdminDashboard() {
  const [reports, setReports] = useState<ProfileReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    setLoading(true); setError("");
    try {
      const { data } = await qrivoraSupabase.auth.getUser();
      if (!data.user) {
        window.location.replace("/login?next=%2Fadmin");
        return;
      }
      setReports(await fetchAdminReports());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load moderation reports.");
    } finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  async function update(report: ProfileReport, status: "reviewed" | "dismissed") {
    setBusy(report.id); setError(""); setMessage("");
    try {
      await moderateProfileReport(report.id, status);
      setReports(current => current.map(item => item.id === report.id ? { ...item, status, reviewed_at: new Date().toISOString() } : item));
      setMessage("Report updated.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to update report."); }
    finally { setBusy(""); }
  }

  async function takeDown(report: ProfileReport) {
    if (!window.confirm(`Unpublish the profile /p/${report.profile_slug}? Visitors will no longer be able to open it.`)) return;
    setBusy(report.id); setError(""); setMessage("");
    try {
      await unpublishReportedProfile(report.id);
      setReports(current => current.map(item => item.id === report.id ? { ...item, status: "reviewed", reviewed_at: new Date().toISOString() } : item));
      setMessage(`The profile /p/${report.profile_slug} is now unpublished.`);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to unpublish this profile."); }
    finally { setBusy(""); }
  }

  async function signOut() {
    await qrivoraSupabase.auth.signOut();
    window.location.replace("/");
  }

  return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:py-12">
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center justify-between gap-3">
        <a href="/" className="text-sm font-semibold text-slate-500 hover:text-slate-900">← Qrivora</a>
        <button onClick={signOut} className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold">Log out</button>
      </div>
      <header className="mt-7">
        <p className="text-xs font-bold uppercase tracking-[.16em] text-slate-500">RESTRICTED ACCESS</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Profile moderation</h1>
        <p className="mt-2 text-sm text-slate-600">Review abuse reports and unpublish profiles that violate Qrivora’s rules.</p>
      </header>
      {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{message}</p>}
      {loading ? <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">Loading reports…</div>
      : error.includes("Administrator access") ? <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-8 text-center"><h2 className="text-lg font-bold">Administrator access required</h2><p className="mt-2 text-sm text-slate-600">This account has not been granted Qrivora moderation access.</p></div>
      : reports.length === 0 ? <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">No reports have been submitted.</div>
      : <div className="mt-7 space-y-4">
        {reports.map(report => <article key={report.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h2 className="font-bold">{reasonLabels[report.reason] || report.reason}</h2><a href={`/p/${report.profile_slug}`} target="_blank" rel="noreferrer" className="mt-1 inline-block text-sm font-semibold underline underline-offset-4">/p/{report.profile_slug}</a></div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${report.status === "new" ? "bg-amber-50 text-amber-800" : report.status === "reviewed" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{report.status}</span>
          </div>
          <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">{report.details || "No additional details provided."}</p>
          <p className="mt-3 text-xs text-slate-400">Submitted {new Date(report.created_at).toLocaleString()}{report.reviewed_at ? ` · Reviewed ${new Date(report.reviewed_at).toLocaleString()}` : ""}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {report.status === "new" && <>
              <button disabled={!!busy} onClick={() => void update(report, "reviewed")} className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{busy === report.id ? "Saving…" : "Mark reviewed"}</button>
              <button disabled={!!busy} onClick={() => void update(report, "dismissed")} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold disabled:opacity-50">Dismiss</button>
              <button disabled={!!busy || !report.profile_id} onClick={() => void takeDown(report)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-50">Unpublish profile</button>
            </>}
          </div>
        </article>)}
      </div>}
    </div>
  </main>;
}
